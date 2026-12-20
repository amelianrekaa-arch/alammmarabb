"use client";
import { useState } from "react";
import { Flame, Star, Volume2 } from "lucide-react";
import { getLesson, lessons } from "@/lib/lessons";
import { speak } from "@/lib/arabic";
import { KKM, badges, fmtDateTime, hardWords, level, pct, streak, summarize } from "@/lib/stats";
import { db } from "@/lib/db";
import type { Attempt, Profile, Progress } from "@/lib/types";

type Props = { user: Profile; progress: Progress; attempts: Attempt[]; onJoined: (p: Profile) => void; openLearn: (id: string) => void; openEval: (id: string) => void };
const GAME_NAME: Record<string, string> = { memory: "Kartu Memori", picture: "Tebak Gambar", listen: "Dengar & Pilih", spell: "Susun Huruf", blitz: "Kilat 60 Detik" };

export default function MeView({ user, progress, attempts, onJoined, openLearn, openEval }: Props) {
  const sd = { profile: user, progress, attempts };
  const sum = summarize(sd);
  const lv = level(progress.stars);
  const bd = badges(sd);
  const st = streak(attempts);
  const weak = hardWords([sd], 6);
  const [code, setCode] = useState(""), [msg, setMsg] = useState(""), [busy, setBusy] = useState(false);
  const pctLv = lv.next ? Math.min(100, Math.round(((progress.stars - lv.from) / (lv.next - lv.from)) * 100)) : 100;

  async function join(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMsg("");
    try { onJoined(await db.joinClass(user, code)); setCode(""); setMsg("Berhasil bergabung ke kelas! 🎉"); }
    catch (x) { setMsg((x as Error).message); } finally { setBusy(false); }
  }

  return (
    <div className="page">
      <span className="section-kicker">RAPORKU</span>
      <h1 className="page-title">Dasbor {user.name.split(" ")[0]} 🌟</h1>

      <section className="me-hero">
        <div className="avatar big">{user.name.charAt(0).toUpperCase()}</div>
        <div className="me-info">
          <b>{user.name}</b>
          <small>{user.className ? `Kelas: ${user.className}` : "Belum bergabung ke kelas"}</small>
          <div className="level-line"><span className="level-chip">👑 Level {lv.n} · {lv.name}</span></div>
          <div className="xp"><span style={{ width: `${pctLv}%` }} /></div>
          <small>{lv.next ? `${progress.stars}/${lv.next} bintang menuju level berikutnya` : "Level tertinggi tercapai!"}</small>
        </div>
      </section>

      <section className="stats-grid four">
        <div className="stat-card stat-yellow"><span className="stat-icon">⭐</span><div><b>{progress.stars}</b><small>Bintang</small></div></div>
        <div className="stat-card stat-mint"><span className="stat-icon">🗺️</span><div><b>{sum.completed}/{lessons.length}</b><small>Dunia selesai</small></div></div>
        <div className="stat-card stat-blue"><span className="stat-icon">🎓</span><div><b>{sum.evalAvg ?? "—"}</b><small>Rata-rata evaluasi</small></div></div>
        <div className="stat-card stat-pink"><span className="stat-icon"><Flame size={22} /></span><div><b>{st}</b><small>Hari beruntun</small></div></div>
      </section>

      <section className="panel">
        <h2 className="panel-title">Nilai per bab</h2>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Bab</th><th>Kata dipelajari</th><th>Nilai evaluasi</th><th>Status</th><th /></tr></thead>
            <tbody>
              {sum.per.map((p) => {
                const l = getLesson(p.id)!;
                return (
                  <tr key={p.id}>
                    <td><b>{l.emoji} {l.title}</b></td>
                    <td><div className="mini-bar"><span style={{ width: `${(p.viewed / p.total) * 100}%` }} /></div><small>{p.viewed}/{p.total}</small></td>
                    <td>{p.best === null ? <span className="muted">Belum</span> : <span className={`score-pill ${p.passed ? "ok" : "no"}`}>{p.best}</span>}{p.tries > 1 && <small className="muted"> · {p.tries}×</small>}</td>
                    <td>{p.passed ? <span className="tag ok">Lulus ✓</span> : p.best !== null ? <span className="tag no">Remedial</span> : p.completed ? <span className="tag info">Siap evaluasi</span> : p.viewed > 0 ? <span className="tag warn">Sedang belajar</span> : <span className="tag">Belum mulai</span>}</td>
                    <td className="right">{p.completed ? <button className="link-btn" onClick={() => openEval(p.id)}>Evaluasi</button> : <button className="link-btn" onClick={() => openLearn(p.id)}>Belajar</button>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="hint-text">Lulus bila nilai evaluasi ≥ {KKM}. Kamu boleh mengulang evaluasi kapan saja untuk memperbaiki nilai.</p>
      </section>

      <section className="two-col">
        <div className="panel">
          <h2 className="panel-title">Lencanaku 🏅</h2>
          <div className="badge-grid">
            {bd.map((b) => <div key={b.id} className={`badge ${b.earned ? "earned" : ""}`} title={b.desc}><span>{b.earned ? b.emoji : "🔒"}</span><b>{b.title}</b><small>{b.desc}</small></div>)}
          </div>
        </div>
        <div className="panel">
          <h2 className="panel-title">Kata yang perlu diulang 🔁</h2>
          {weak.length === 0 ? <p className="muted">Belum ada kata yang salah. Pertahankan! 💪</p> :
            <div className="wrong-list">{weak.map(({ word: w, n }) => <button key={w.id} className="wrong-chip" onClick={() => speak(w.arabic)}><span>{w.emoji}</span><b className="arabic">{w.arabic}</b><small>{w.meaning} · salah {n}×</small><Volume2 size={13} /></button>)}</div>}
          <h2 className="panel-title" style={{ marginTop: 22 }}>Aktivitas terakhir</h2>
          {attempts.length === 0 ? <p className="muted">Belum ada aktivitas. Yuk mulai bermain!</p> :
            <ul className="activity-list">{attempts.slice(0, 6).map((a) => (
              <li key={a.id}><span>{a.kind === "evaluation" ? "🎓" : "🎮"}</span><div><b>{a.kind === "evaluation" ? `Evaluasi ${getLesson(a.chapterId)?.title ?? ""}` : GAME_NAME[a.game ?? ""] ?? "Permainan"}</b><small>{fmtDateTime(a.at)}</small></div><span className={a.kind === "evaluation" ? `score-pill ${pct(a) >= KKM ? "ok" : "no"}` : "score-pill"}>{a.kind === "evaluation" ? pct(a) : `${a.score}/${a.total}`}</span></li>
            ))}</ul>}
        </div>
      </section>

      {db.remote() && !user.classId && (
        <section className="panel">
          <h2 className="panel-title">Gabung ke kelas</h2>
          <p className="muted">Masukkan kode kelas dari gurumu agar progresmu bisa dilihat guru.</p>
          <form className="pin-row" onSubmit={join}>
            <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Kode kelas, misal A1B2C3" maxLength={10} required />
            <button className="cta small" disabled={busy}>Gabung</button>
          </form>
          {msg && <div className={`form-msg ${msg.includes("Berhasil") ? "ok" : "bad"}`}>{msg}</div>}
        </section>
      )}
      <p className="hint-text" style={{ textAlign: "center" }}><Star size={12} style={{ display: "inline" }} /> Terus belajar sedikit demi sedikit setiap hari!</p>
    </div>
  );
}
