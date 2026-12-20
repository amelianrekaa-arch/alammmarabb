import { getSupabase } from "./supabase";
import { lessons } from "./lessons";
import { emptyProgress, type Attempt, type ClassInfo, type Profile, type Progress, type Role, type StudentData } from "./types";
import { uid } from "./arabic";

/* ------------------------------------------------------------------ *
 *  Lapisan data tunggal. Dua mode:
 *   - remote : Supabase (akun asli, banyak perangkat, dashboard guru sungguhan)
 *   - lokal  : localStorage (mode demo, data hanya di browser ini)
 * ------------------------------------------------------------------ */

const KEY = "aalam:v2";
export const LOCAL_CLASS: ClassInfo = { id: "local", name: "Kelas di Perangkat Ini", code: "LOKAL" };

type Local = { profiles: Profile[]; pins: Record<string, string>; progress: Record<string, Progress>; attempts: Attempt[]; currentId: string | null };
const blank = (): Local => ({ profiles: [], pins: {}, progress: {}, attempts: [], currentId: null });

function read(): Local {
  try { const v = localStorage.getItem(KEY); if (v) return { ...blank(), ...JSON.parse(v) }; } catch { /* abaikan */ }
  return blank();
}
function write(d: Local) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* penyimpanan penuh/diblokir */ } }

async function sha(s: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(buf)).map((x) => x.toString(16).padStart(2, "0")).join("");
}

const mapAuthError = (m: string) => {
  if (/invalid login/i.test(m)) return "Email atau kata sandi salah.";
  if (/already registered|already been registered/i.test(m)) return "Email ini sudah terdaftar. Silakan masuk.";
  if (/invalid_teacher_code|database error/i.test(m)) return "Kode guru tidak valid.";
  if (/at least 6/i.test(m)) return "Kata sandi minimal 6 karakter.";
  if (/valid email|invalid email/i.test(m)) return "Format email tidak valid.";
  if (/rate limit/i.test(m)) return "Terlalu banyak percobaan. Coba lagi beberapa menit lagi.";
  return m;
};

/* ----------------------------- remote mappers ---------------------------- */
/* eslint-disable @typescript-eslint/no-explicit-any */
const toProgress = (r: any): Progress => r
  ? { stars: r.stars ?? 0, viewed: r.viewed_words ?? [], completed: r.completed_lessons ?? [], updatedAt: r.updated_at }
  : emptyProgress();
const toAttempt = (r: any): Attempt => ({
  id: r.id, studentId: r.student_id, chapterId: r.chapter_id, kind: r.kind, game: r.game,
  score: r.score, total: r.total, stars: r.stars, wrong: r.wrong ?? [], at: r.created_at
});
const toProfile = (r: any): Profile => ({
  id: r.id, name: r.full_name, role: r.role, classId: r.class_id ?? null,
  className: Array.isArray(r.classes) ? r.classes[0]?.name : r.classes?.name
});

async function fetchProfile(id: string): Promise<Profile> {
  const sb = getSupabase()!;
  const { data, error } = await sb.from("profiles").select("id,full_name,role,class_id,classes(name)").eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Profil belum dibuat. Pastikan supabase/schema.sql sudah dijalankan.");
  return toProfile(data);
}

/* --------------------------------- API ----------------------------------- */
export const db = {
  remote: () => getSupabase() !== null,

  /** Pulihkan sesi saat halaman dibuka. */
  async init(): Promise<Profile | null> {
    const sb = getSupabase();
    if (sb) {
      const { data } = await sb.auth.getSession();
      return data.session ? fetchProfile(data.session.user.id) : null;
    }
    const d = read();
    const p = d.profiles.find((x) => x.id === d.currentId);
    return p && p.role === "student" ? p : null; // guru wajib PIN lagi setiap membuka
  },

  async signUp(a: { name: string; role: Role; email: string; password: string; teacherCode?: string; classCode?: string }): Promise<Profile> {
    const sb = getSupabase()!;
    const { data, error } = await sb.auth.signUp({
      email: a.email.trim(), password: a.password,
      options: { data: { name: a.name.trim(), role: a.role, teacher_code: a.teacherCode ?? "" } }
    });
    if (error) throw new Error(mapAuthError(error.message));
    if (!data.session || !data.user) throw new Error("CONFIRM_EMAIL");
    if (a.role === "student" && a.classCode?.trim()) {
      const { error: e2 } = await sb.rpc("join_class", { p_code: a.classCode });
      if (e2) throw new Error(e2.message);
    }
    return fetchProfile(data.user.id);
  },

  async signIn(email: string, password: string): Promise<Profile> {
    const sb = getSupabase()!;
    const { data, error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw new Error(mapAuthError(error.message));
    return fetchProfile(data.user.id);
  },

  async signOut() {
    const sb = getSupabase();
    if (sb) await sb.auth.signOut();
    else { const d = read(); d.currentId = null; write(d); }
  },

  /* ------------------------------ mode lokal ------------------------------ */
  localProfiles(): Profile[] { return read().profiles; },

  async localCreate(a: { name: string; role: Role; pin?: string }): Promise<Profile> {
    const d = read();
    const name = a.name.trim();
    if (!name) throw new Error("Nama tidak boleh kosong.");
    if (d.profiles.some((p) => p.name.toLowerCase() === name.toLowerCase() && p.role === a.role)) throw new Error("Nama itu sudah dipakai.");
    if (a.role === "teacher" && (!a.pin || a.pin.length < 4)) throw new Error("PIN guru minimal 4 karakter.");
    const p: Profile = { id: uid(), name, role: a.role, classId: LOCAL_CLASS.id, className: LOCAL_CLASS.name };
    d.profiles.push(p);
    if (a.role === "teacher") d.pins[p.id] = await sha(a.pin!);
    else {
      d.progress[p.id] = emptyProgress();
      // Impor progres dari versi lama (v1) agar siswa lama tidak kehilangan bintang.
      try {
        const old = JSON.parse(localStorage.getItem("aalam-progress") ?? "null");
        if (old && !d.profiles.some((x) => x.role === "student" && x.id !== p.id)) {
          d.progress[p.id] = { stars: Number(old.stars) || 0, viewed: [], completed: Array.isArray(old.completed) ? old.completed : [] };
        }
      } catch { /* abaikan */ }
    }
    d.currentId = p.id;
    write(d);
    return p;
  },

  async localLogin(id: string, pin?: string): Promise<Profile> {
    const d = read();
    const p = d.profiles.find((x) => x.id === id);
    if (!p) throw new Error("Profil tidak ditemukan.");
    if (p.role === "teacher" && (await sha(pin ?? "")) !== d.pins[id]) throw new Error("PIN salah.");
    d.currentId = id; write(d);
    return p;
  },

  deleteLocal(id: string) {
    const d = read();
    d.profiles = d.profiles.filter((p) => p.id !== id);
    d.attempts = d.attempts.filter((a) => a.studentId !== id);
    delete d.progress[id]; delete d.pins[id];
    if (d.currentId === id) d.currentId = null;
    write(d);
  },

  /* ------------------------------ data siswa ------------------------------ */
  async loadOwn(p: Profile): Promise<{ progress: Progress; attempts: Attempt[] }> {
    const sb = getSupabase();
    if (sb) {
      const [pr, at] = await Promise.all([
        sb.from("learning_progress").select("*").eq("student_id", p.id).maybeSingle(),
        sb.from("attempts").select("*").eq("student_id", p.id).order("created_at", { ascending: false }).limit(500)
      ]);
      if (pr.error) throw new Error(pr.error.message);
      if (at.error) throw new Error(at.error.message);
      return { progress: toProgress(pr.data), attempts: (at.data ?? []).map(toAttempt) };
    }
    const d = read();
    return { progress: d.progress[p.id] ?? emptyProgress(), attempts: d.attempts.filter((a) => a.studentId === p.id).sort((a, b) => b.at.localeCompare(a.at)) };
  },

  async saveProgress(p: Profile, progress: Progress) {
    const sb = getSupabase();
    const stamp = new Date().toISOString();
    if (sb) {
      const { error } = await sb.from("learning_progress").upsert({
        student_id: p.id, stars: progress.stars, completed_lessons: progress.completed,
        viewed_words: progress.viewed, updated_at: stamp
      }, { onConflict: "student_id" });
      if (error) throw new Error(error.message);
      return;
    }
    const d = read(); d.progress[p.id] = { ...progress, updatedAt: stamp }; write(d);
  },

  async addAttempt(a: Attempt) {
    const sb = getSupabase();
    if (sb) {
      const { error } = await sb.from("attempts").insert({
        id: a.id, student_id: a.studentId, chapter_id: a.chapterId, kind: a.kind, game: a.game,
        score: a.score, total: a.total, stars: a.stars, wrong: a.wrong, created_at: a.at
      });
      if (error) throw new Error(error.message);
      return;
    }
    const d = read(); d.attempts.push(a); write(d);
  },

  async joinClass(p: Profile, code: string): Promise<Profile> {
    const sb = getSupabase();
    if (!sb) return p;
    const { error } = await sb.rpc("join_class", { p_code: code });
    if (error) throw new Error(error.message);
    return fetchProfile(p.id);
  },

  /* ------------------------------- data guru ------------------------------ */
  async listClasses(p: Profile): Promise<ClassInfo[]> {
    const sb = getSupabase();
    if (!sb) return [LOCAL_CLASS];
    const { data, error } = await sb.from("classes").select("id,name,code").eq("teacher_id", p.id).order("created_at");
    if (error) throw new Error(error.message);
    return data ?? [];
  },

  async createClass(p: Profile, name: string): Promise<ClassInfo> {
    const sb = getSupabase()!;
    const { data, error } = await sb.from("classes").insert({ name: name.trim(), teacher_id: p.id }).select("id,name,code").single();
    if (error) throw new Error(error.message);
    return data;
  },

  async classData(classId: string): Promise<StudentData[]> {
    const sb = getSupabase();
    if (!sb) {
      const d = read();
      return d.profiles.filter((p) => p.role === "student").map((p) => ({
        profile: p, progress: d.progress[p.id] ?? emptyProgress(), attempts: d.attempts.filter((a) => a.studentId === p.id)
      }));
    }
    const { data: profs, error } = await sb.from("profiles").select("id,full_name,role,class_id").eq("class_id", classId).eq("role", "student").order("full_name");
    if (error) throw new Error(error.message);
    const ids = (profs ?? []).map((x: any) => x.id);
    if (!ids.length) return [];
    const [pr, at] = await Promise.all([
      sb.from("learning_progress").select("*").in("student_id", ids),
      sb.from("attempts").select("*").in("student_id", ids).order("created_at", { ascending: false }).limit(5000)
    ]);
    if (pr.error) throw new Error(pr.error.message);
    if (at.error) throw new Error(at.error.message);
    return (profs ?? []).map((x: any) => ({
      profile: toProfile(x),
      progress: toProgress((pr.data ?? []).find((r: any) => r.student_id === x.id)),
      attempts: (at.data ?? []).filter((r: any) => r.student_id === x.id).map(toAttempt)
    }));
  },

  /* ------------------------------ data contoh ------------------------------ */
  seedDemo() {
    const d = read();
    if (d.profiles.some((p) => p.id.startsWith("demo-"))) return;
    const names = ["Aisyah", "Budi", "Citra", "Dimas", "Eka", "Farhan", "Gita", "Hana", "Ilham", "Jihan", "Kirana", "Luthfi"];
    let s = 42;
    const rnd = () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;
    names.forEach((name, i) => {
      const id = `demo-${i}`;
      const ability = 0.4 + rnd() * 0.55;
      const idle = rnd() < 0.2 ? 9 + Math.floor(rnd() * 10) : Math.floor(rnd() * 5);
      const chaptersDone = i === 11 ? 0 : 1 + Math.floor(rnd() * lessons.length);
      const prog: Progress = { stars: 0, viewed: [], completed: [] };
      lessons.forEach((l, li) => {
        if (li < chaptersDone) {
          prog.viewed.push(...l.words.map((w) => w.id)); prog.completed.push(l.id); prog.stars += 10;
          const tries = 1 + Math.floor(rnd() * 2);
          for (let t = 0; t < tries; t++) {
            const score = Math.max(2, Math.min(10, Math.round((ability + (rnd() - 0.5) * 0.35 + t * 0.08) * 10)));
            const wrong = l.words.slice().sort(() => rnd() - 0.5).slice(0, 10 - score).map((w) => w.id);
            const stars = score * 2;
            prog.stars += stars;
            d.attempts.push({ id: uid(), studentId: id, chapterId: l.id, kind: "evaluation", game: null, score, total: 10, stars, wrong, at: new Date(Date.now() - (idle + Math.floor(rnd() * 8)) * 864e5).toISOString() });
          }
        } else if (li === chaptersDone && i !== 11) prog.viewed.push(...l.words.slice(0, Math.floor(rnd() * 12)).map((w) => w.id));
      });
      const games = ["memory", "picture", "listen", "spell", "blitz"];
      for (let g = 0; g < Math.floor(rnd() * 6); g++) {
        const l = lessons[Math.floor(rnd() * Math.max(1, chaptersDone))];
        const total = 10, score = Math.round((ability + (rnd() - 0.5) * 0.3) * total);
        prog.stars += score;
        d.attempts.push({ id: uid(), studentId: id, chapterId: l.id, kind: "game", game: games[Math.floor(rnd() * 5)], score, total, stars: score, wrong: l.words.slice(0, Math.max(0, total - score)).map((w) => w.id), at: new Date(Date.now() - (idle + Math.floor(rnd() * 5)) * 864e5).toISOString() });
      }
      prog.updatedAt = new Date(Date.now() - idle * 864e5).toISOString();
      d.profiles.push({ id, name, role: "student", classId: LOCAL_CLASS.id, className: LOCAL_CLASS.name });
      d.progress[id] = prog;
    });
    write(d);
  },

  clearDemo() {
    const d = read();
    d.profiles = d.profiles.filter((p) => !p.id.startsWith("demo-"));
    d.attempts = d.attempts.filter((a) => !a.studentId.startsWith("demo-"));
    Object.keys(d.progress).filter((k) => k.startsWith("demo-")).forEach((k) => delete d.progress[k]);
    write(d);
  }
};
