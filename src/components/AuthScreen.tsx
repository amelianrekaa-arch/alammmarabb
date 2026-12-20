"use client";
import { useEffect, useState } from "react";
import { GraduationCap, Smile, ArrowRight, Trash2, Info } from "lucide-react";
import { db } from "@/lib/db";
import type { Profile, Role } from "@/lib/types";

export default function AuthScreen({ onDone }: { onDone: (p: Profile) => void }) {
  const remote = db.remote();
  const [role, setRole] = useState<Role>("student");
  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="auth-brand"><span className="brand-mark">ع</span><div><b>Aalam Arabi</b><small>Petualangan Bahasa Arab</small></div></div>
        <h1>Selamat datang! 👋</h1>
        <p className="auth-sub">Siapa yang akan belajar hari ini?</p>
        <div className="role-switch" role="tablist">
          <button role="tab" aria-selected={role === "student"} className={role === "student" ? "on" : ""} onClick={() => setRole("student")}><Smile size={18} /> Aku Siswa</button>
          <button role="tab" aria-selected={role === "teacher"} className={role === "teacher" ? "on" : ""} onClick={() => setRole("teacher")}><GraduationCap size={18} /> Aku Guru</button>
        </div>
        {remote ? <RemoteForm role={role} onDone={onDone} /> : <LocalForm role={role} onDone={onDone} />}
      </div>
    </div>
  );
}

/* ------------------------------ Mode Supabase ------------------------------ */
function RemoteForm({ role, onDone }: { role: Role; onDone: (p: Profile) => void }) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [f, setF] = useState({ name: "", email: "", password: "", teacherCode: "", classCode: "" });
  const [err, setErr] = useState(""), [info, setInfo] = useState(""), [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setInfo(""); setBusy(true);
    try {
      if (mode === "login") onDone(await db.signIn(f.email, f.password));
      else {
        if (!f.name.trim()) throw new Error("Nama lengkap wajib diisi.");
        onDone(await db.signUp({ name: f.name, role, email: f.email, password: f.password, teacherCode: f.teacherCode, classCode: f.classCode }));
      }
    } catch (x) {
      const m = (x as Error).message;
      if (m === "CONFIRM_EMAIL") { setInfo("Pendaftaran berhasil! Cek email kamu untuk konfirmasi, lalu masuk."); setMode("login"); }
      else setErr(m);
    } finally { setBusy(false); }
  }
  return (
    <form onSubmit={submit} className="auth-form">
      <div className="mini-tabs">
        <button type="button" className={mode === "login" ? "on" : ""} onClick={() => setMode("login")}>Masuk</button>
        <button type="button" className={mode === "register" ? "on" : ""} onClick={() => setMode("register")}>Daftar</button>
      </div>
      {mode === "register" && <label>Nama lengkap<input value={f.name} onChange={set("name")} placeholder={role === "student" ? "Nama siswa" : "Nama guru"} required /></label>}
      <label>Email<input type="email" value={f.email} onChange={set("email")} placeholder="nama@email.com" autoComplete="email" required /></label>
      <label>Kata sandi<input type="password" value={f.password} onChange={set("password")} placeholder="Minimal 6 karakter" autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={6} required /></label>
      {mode === "register" && role === "teacher" && <label>Kode guru<input value={f.teacherCode} onChange={set("teacherCode")} placeholder="Diberikan oleh admin sekolah" required /></label>}
      {mode === "register" && role === "student" && <label>Kode kelas <em>(opsional, dari gurumu)</em><input value={f.classCode} onChange={set("classCode")} placeholder="Contoh: A1B2C3" maxLength={10} /></label>}
      {err && <div className="form-msg bad">{err}</div>}
      {info && <div className="form-msg ok">{info}</div>}
      <button className="cta wide" disabled={busy}>{busy ? "Tunggu sebentar…" : mode === "login" ? "Masuk" : "Buat akun"} <ArrowRight size={17} /></button>
    </form>
  );
}

/* -------------------------------- Mode demo -------------------------------- */
function LocalForm({ role, onDone }: { role: Role; onDone: (p: Profile) => void }) {
  const [list, setList] = useState<Profile[]>([]);
  const [name, setName] = useState(""), [pin, setPin] = useState("");
  const [pickT, setPickT] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const refresh = () => setList(db.localProfiles());
  useEffect(refresh, []);
  const mine = list.filter((p) => p.role === role && !p.id.startsWith("demo-"));

  async function enter(id: string, p?: string) {
    setErr("");
    try { onDone(await db.localLogin(id, p)); } catch (x) { setErr((x as Error).message); }
  }
  async function create(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    try { onDone(await db.localCreate({ name, role, pin })); } catch (x) { setErr((x as Error).message); }
  }
  return (
    <div className="auth-form">
      <div className="demo-note"><Info size={16} /><span><b>Mode demo.</b> Data tersimpan di browser perangkat ini. Untuk kelas di banyak perangkat, aktifkan Supabase (lihat README).</span></div>
      {mine.length > 0 && <>
        <div className="auth-label">{role === "student" ? "Pilih namamu" : "Pilih akun guru"}</div>
        <div className="profile-list">
          {mine.map((p) => (
            <div key={p.id} className="profile-item">
              <button className="profile-pick" onClick={() => (role === "teacher" ? setPickT(pickT === p.id ? null : p.id) : enter(p.id))}>
                <span className="avatar">{p.name.charAt(0).toUpperCase()}</span><b>{p.name}</b><ArrowRight size={16} />
              </button>
              {role === "student" && <button className="icon-del" aria-label={`Hapus ${p.name}`} onClick={() => { if (confirm(`Hapus profil ${p.name} beserta progresnya?`)) { db.deleteLocal(p.id); refresh(); } }}><Trash2 size={15} /></button>}
              {role === "teacher" && pickT === p.id && (
                <form className="pin-row" onSubmit={(e) => { e.preventDefault(); enter(p.id, pin); }}>
                  <input type="password" value={pin} onChange={(e) => setPin(e.target.value)} placeholder="PIN guru" autoFocus />
                  <button className="cta small">Masuk</button>
                </form>
              )}
            </div>
          ))}
        </div>
      </>}
      <form onSubmit={create}>
        <div className="auth-label">{mine.length ? (role === "student" ? "Atau tambah siswa baru" : "Atau buat akun guru baru") : (role === "student" ? "Buat profil siswa" : "Buat akun guru")}</div>
        <div className="pin-row">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder={role === "student" ? "Nama siswa" : "Nama guru"} maxLength={40} required />
          {role === "teacher" && <input type="password" value={pin} onChange={(e) => setPin(e.target.value)} placeholder="Buat PIN (min. 4)" required />}
        </div>
        {err && <div className="form-msg bad">{err}</div>}
        <button className="cta wide" style={{ marginTop: 12 }}>Mulai <ArrowRight size={17} /></button>
      </form>
    </div>
  );
}
