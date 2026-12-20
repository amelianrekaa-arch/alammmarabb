-- =====================================================================
--  Aalam Arabi v2 — skema Supabase
--  Jalankan seluruh isi file ini di Supabase > SQL Editor (aman dijalankan ulang).
--  SEBELUM dipakai di kelas: ganti kode guru di bagian "app_settings" di bawah.
-- =====================================================================

-- 1) Pengaturan rahasia (tidak bisa dibaca lewat API publik karena RLS aktif tanpa policy)
create table if not exists public.app_settings (key text primary key, value text not null);
alter table public.app_settings enable row level security;
insert into public.app_settings (key, value) values ('teacher_code', 'GURU-ARAB-2026') on conflict (key) do nothing;
-- Untuk mengganti kode guru:  update public.app_settings set value = 'KODE-BARU-ANDA' where key = 'teacher_code';

-- 2) Tabel
create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  code text not null unique default upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6)),
  teacher_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role text not null check (role in ('student', 'teacher')),
  class_id uuid references public.classes(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.learning_progress (
  student_id uuid primary key references auth.users(id) on delete cascade,
  stars integer not null default 0 check (stars >= 0),
  completed_lessons text[] not null default '{}',
  updated_at timestamptz not null default now()
);
alter table public.learning_progress add column if not exists viewed_words text[] not null default '{}';

create table if not exists public.attempts (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references auth.users(id) on delete cascade,
  chapter_id text not null,
  kind text not null check (kind in ('evaluation', 'game')),
  game text,
  score integer not null check (score >= 0),
  total integer not null check (total >= 0),
  stars integer not null default 0 check (stars between 0 and 40),
  wrong text[] not null default '{}',
  created_at timestamptz not null default now(),
  check (score <= total)
);
create index if not exists attempts_student_idx on public.attempts (student_id, created_at desc);
create index if not exists profiles_class_idx on public.profiles (class_id);

-- 3) Fungsi bantu (security definer agar RLS tidak saling memanggil / rekursif)
create or replace function public.my_role() returns text
language sql security definer stable set search_path = public as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function public.my_class_id() returns uuid
language sql security definer stable set search_path = public as $$
  select class_id from public.profiles where id = auth.uid()
$$;

create or replace function public.is_teacher_of(sid uuid) returns boolean
language sql security definer stable set search_path = public as $$
  select exists (
    select 1 from public.profiles p join public.classes c on c.id = p.class_id
    where p.id = sid and c.teacher_id = auth.uid()
  )
$$;

-- 4) Profil otomatis saat akun dibuat. Peran "guru" hanya diberikan bila kode guru benar.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  want text := coalesce(new.raw_user_meta_data->>'role', 'student');
  final_role text := 'student';
  real_code text;
begin
  if want = 'teacher' then
    select value into real_code from public.app_settings where key = 'teacher_code';
    if real_code is null or coalesce(new.raw_user_meta_data->>'teacher_code', '') <> real_code then
      raise exception 'invalid_teacher_code';
    end if;
    final_role := 'teacher';
  end if;
  insert into public.profiles (id, full_name, role)
  values (new.id, coalesce(nullif(trim(new.raw_user_meta_data->>'name'), ''), 'Pengguna'), final_role);
  if final_role = 'student' then
    insert into public.learning_progress (student_id) values (new.id) on conflict do nothing;
  end if;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- 5) Siswa bergabung ke kelas lewat kode (tidak perlu membuka daftar kelas)
create or replace function public.join_class(p_code text) returns uuid
language plpgsql security definer set search_path = public as $$
declare cid uuid;
begin
  if auth.uid() is null then raise exception 'Belum masuk.'; end if;
  if coalesce(public.my_role(), '') <> 'student' then raise exception 'Hanya siswa yang bisa bergabung ke kelas.'; end if;
  select id into cid from public.classes where code = upper(trim(p_code));
  if cid is null then raise exception 'Kode kelas tidak ditemukan.'; end if;
  update public.profiles set class_id = cid where id = auth.uid();
  return cid;
end $$;
revoke all on function public.join_class(text) from public, anon;
grant execute on function public.join_class(text) to authenticated;

-- 6) Row Level Security
alter table public.profiles enable row level security;
alter table public.classes enable row level security;
alter table public.learning_progress enable row level security;
alter table public.attempts enable row level security;

-- Hapus policy lama (dari versi 1 / jalankan ulang)
drop policy if exists "Students can read own progress" on public.learning_progress;
drop policy if exists "Students can insert own progress" on public.learning_progress;
drop policy if exists "Students can update own progress" on public.learning_progress;
drop policy if exists profiles_select on public.profiles;
drop policy if exists classes_teacher_all on public.classes;
drop policy if exists classes_student_select on public.classes;
drop policy if exists progress_select on public.learning_progress;
drop policy if exists progress_insert on public.learning_progress;
drop policy if exists progress_update on public.learning_progress;
drop policy if exists attempts_select on public.attempts;
drop policy if exists attempts_insert on public.attempts;

-- profiles: baca milik sendiri atau siswa di kelas guru tsb. Tidak ada policy insert/update dari klien
-- (mencegah siswa mengubah role/kelas sendiri; kelas diganti lewat join_class).
create policy profiles_select on public.profiles for select
  using (id = auth.uid() or public.is_teacher_of(id));

create policy classes_teacher_all on public.classes for all
  using (teacher_id = auth.uid() and public.my_role() = 'teacher')
  with check (teacher_id = auth.uid() and public.my_role() = 'teacher');
create policy classes_student_select on public.classes for select
  using (id = public.my_class_id());

create policy progress_select on public.learning_progress for select
  using (student_id = auth.uid() or public.is_teacher_of(student_id));
create policy progress_insert on public.learning_progress for insert
  with check (student_id = auth.uid() and public.my_role() = 'student');
create policy progress_update on public.learning_progress for update
  using (student_id = auth.uid()) with check (student_id = auth.uid());

create policy attempts_select on public.attempts for select
  using (student_id = auth.uid() or public.is_teacher_of(student_id));
create policy attempts_insert on public.attempts for insert
  with check (student_id = auth.uid() and public.my_role() = 'student');
