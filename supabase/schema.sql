-- Jalankan di Supabase SQL Editor.
-- Auth user disiapkan melalui Supabase Auth. Untuk versi kelas, buat akun siswa dengan kebijakan privasi yang sesuai.
create table if not exists public.learning_progress (
  student_id uuid primary key references auth.users(id) on delete cascade,
  stars integer not null default 0 check (stars >= 0),
  completed_lessons text[] not null default '{}',
  updated_at timestamptz not null default now()
);
alter table public.learning_progress enable row level security;
create policy "Students can read own progress" on public.learning_progress
 for select using (auth.uid() = student_id);
create policy "Students can insert own progress" on public.learning_progress
 for insert with check (auth.uid() = student_id);
create policy "Students can update own progress" on public.learning_progress
 for update using (auth.uid() = student_id) with check (auth.uid() = student_id);
