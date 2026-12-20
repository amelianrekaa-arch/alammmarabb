"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertTriangle, ArrowDown, ArrowUp, Copy, Download, Plus, RefreshCw, Search, Trash2, Users, X } from "lucide-react";
import { db } from "@/lib/db";
import { getLesson, lessons } from "@/lib/lessons";
import { KKM, chapterClassStats, fmtDate, fmtDateTime, hardWords, pct, summarize } from "@/lib/stats";
import { speak } from "@/lib/arabic";
import type { ClassInfo, Profile, StudentData } from "@/lib/types";

type SortKey = "name" | "stars" | "completed" | "evalAvg" | "la";
const GAME_NAME: Record<string, string> = { memory: "Kartu Memori", picture: "Tebak Gambar", listen: "Dengar & Pilih", spell: "Susun Huruf", blitz: "Kilat 60 Detik" };

export default function TeacherView({ user }: { user: Profile }) {
  const remote = db.remote();
  const [classes, setClasses] = useState<ClassInfo[]>([]);
  const [cid, setCid] = useState<string>("");
  const [data, setData] = useState<StudentData[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<{ k: SortKey; dir: 1 | -1 }>({ k: "name", dir: 1 });
  const [sel, setSel] = useState<string | null>(null);
  const [newName, setNewName] = useState("");
  const [copied, setCopied] = useState(false);

  const loadClasses = useCallback(async () => {
    try {
      const cs = await db.listClasses(user);
      setClasses(cs);
      setCid((c) => c || cs[0]?.id || "");
      if (!cs.length) setLoading(false);
    } catch (x) { setErr((x as Error).message); setLoading(false); }
  }, [user]);
  useEffect(() => { loadClasses(); }, [loadClasses]);

  const loadData = useCallback(async () => {
    if (!cid) return;
    setLoading(true); setErr("");
    try { setData(await db.classData(cid)); } catch (x) { setErr((x as Error).message); } finally { setLoading(false); }
  }, [cid]);
  useEffect(() => { loadData(); }, [loadData]);

  const cls = classes.find((c) => c.id === cid);
  const rows = useMemo(() => data.map((d) => ({ d, s: summarize(d) })), [data]);
  const filtered = useMemo(() => {
    const n = q.trim().toLowerCase();
    const list = rows.filter((r) => !n || r.d.profile.name.toLowerCase().includes(n));
    const val = (r: (typeof rows)[number]) => sort.k === "name" ? r.d.profile.name.toLowerCase() : sort.k === "stars" ? r.s.stars : sort.k === "completed" ? r.s.completed : sort.k === "evalAvg" ? (r.s.evalAvg ?? -1) : (r.s.la ?? 0);
    return [...list].sort((a, b) => (val(a) > val(b) ? 1 : val(a) < val(b) ? -1 : 0) * sort.dir);
  }, [rows, q, sort]);

  const n = rows.length;
  const avgAll = (() => { const v = rows.filter((r) => r.s.evalAvg !== null); return v.length ? Math.round(v.reduce((s, r) => s + (r.s.evalAvg as number), 0) / v.length) : null; })();
  const completion = n ? Math.round((rows.reduce((s, r) => s + r.s.completed, 0) / (n * lessons.length)) * 100) : 0;
  const active7 = rows.filter((r) => r.s.inactiveDays !== null && r.s.inactiveDays < 7).length;
  const chapters = useMemo(() => chapterClassStats(data), [data]);
  const hard = useMemo(() => hardWords(data, 8), [data]);
  const attention = rows.filter((r) => r.s.needsAttention);
  const selected = rows.find((r) => r.d.profile.id === sel);

  const th = (k: SortKey, label: string) => (
    <th><button className="th-btn" onClick={() => setSort((s) => ({ k, dir: s.k === k ? (s.dir === 1 ? -1 : 1) : k === "name" ? 1 : -1 }))}>{label}{sort.k === k && (sort.dir === 1 ? <ArrowUp size={12} /> : <ArrowDown size={12} />)}</button></th>
  );

  async function createClass(e: React.FormEvent) {
    e.preventDefault();
    try { const c = await db.createClass(user, newName); setNewName(""); setClasses((x) => [...x, c]); setCid(c.id); } catch (x) { setErr((x as Error).message); }
  }
  function copyCode() { if (cls) { navigator.clipboard?.writeText(cls.code); setCopied(true); setTimeout(() => setCopied(false), 1500); } }

  function exportCsv() {
    const head = ["Nama", "Bintang", "Bab selesai", "Rata-rata evaluasi", ...lessons.map((l) => `Nilai ${l.title}`), "Terakhir aktif"];
    const lines = rows.map((r) => [r.d.profile.name, r.s.stars, r.s.completed, r.s.evalAvg ?? "", ...r.s.per.map((p) => p.best ?? ""), r.s.la ? new Date(r.s.la).toISOString().slice(0, 10) : ""]);
    const csv = [head, ...lines].map((l) => l.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = `rekap-${(cls?.name ?? "kelas").replace(/\W+/g, "-")}.csv`; a.click(); URL.revokeObjectURL(url);
  }

  return (
    <div className="page wide">
      <div className="teacher-head">
        <div><span className="section-kicker">DASBOR GURU</span><h1 className="page-title">Halo, {user.name.split(" ")[0]}! 👋</h1><p className="activity-intro">Pantau perkembangan belajar dan hasil evaluasi siswa.</p></div>
        <div className="teacher-actions">
          {remote && classes.length > 0 && <select value={cid} onChange={(e) => { setCid(e.target.value); setSel(null); }} aria-label="Pilih kelas">{classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>}
          {cls && remote && <button className="code-chip" onClick={copyCode} title="Salin kode kelas"><span>Kode kelas</span><b>{cls.code}</b><Copy size={14} />{copied && <em>Tersalin!</em>}</button>}
          <button className="secondary-btn" onClick={loadData}><RefreshCw size={15} /> Muat ulang</button>
          <button className="secondary-btn" onClick={exportCsv} disabled={!n}><Download size={15} /> Ekspor CSV</button>
        </div>
      </div>

      {!remote && (
        <div className="demo-note wide-note">
          <AlertTriangle size={16} />
          <span><b>Mode demo:</b> dasbor ini hanya menampilkan siswa yang memakai <u>browser/perangkat ini</u>. Untuk memantau siswa dari perangkat mereka sendiri, aktifkan Supabase (lihat README).</span>
          <span className="demo-actions">
            <button className="link-btn" onClick={() => { db.seedDemo(); loadData(); }}>Muat data contoh</button>
            <button className="link-btn" onClick={() => { db.clearDemo(); setSel(null); loadData(); }}><Trash2 size={13} /> Hapus data contoh</button>
          </span>
        </div>
      )}
      {err && <div className="form-msg bad">{err}</div>}

      {remote && classes.length === 0 && !loading && (
        <section className="panel center-panel">
          <h2 className="panel-title">Buat kelas pertamamu</h2>
          <p className="muted">Setelah dibuat, bagikan kode kelas ke siswa agar mereka bisa bergabung.</p>
          <form className="pin-row" onSubmit={createClass}><input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Contoh: Kelas 3A" required maxLength={60} /><button className="cta small"><Plus size={15} /> Buat kelas</button></form>
        </section>
      )}
      {remote && classes.length > 0 && (
        <form className="new-class" onSubmit={createClass}><input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Tambah kelas baru…" maxLength={60} /><button className="secondary-btn small" disabled={!newName.trim()}><Plus size={14} /> Tambah</button></form>
      )}

      {(cid || !remote) && (loading ? <div className="empty">Memuat data kelas…</div> : n === 0 ? (
        <div className="empty"><Users size={34} /><p><b>Belum ada siswa di kelas ini.</b></p><p className="muted">{remote ? "Bagikan kode kelas ke siswa agar mereka bergabung." : "Minta siswa membuat profil di perangkat ini, atau klik “Muat data contoh” untuk melihat tampilan dasbor."}</p></div>
      ) : (
        <>
          <section className="stats-grid four">
            <div className="stat-card stat-blue"><span className="stat-icon">👩‍🎓</span><div><b>{n}</b><small>Jumlah siswa</small></div></div>
            <div className="stat-card stat-yellow"><span className="stat-icon">🎓</span><div><b>{avgAll ?? "—"}</b><small>Rata-rata nilai evaluasi</small></div></div>
            <div className="stat-card stat-mint"><span className="stat-icon">🗺️</span><div><b>{completion}%</b><small>Ketuntasan materi</small></div></div>
            <div className="stat-card stat-pink"><span className="stat-icon">⚡</span><div><b>{active7}/{n}</b><small>Aktif 7 hari terakhir</small></div></div>
          </section>

          <section className="two-col wide-left">
            <div className="panel">
              <h2 className="panel-title">Hasil evaluasi per bab</h2>
              <div className="chapter-bars">
                {chapters.map((c) => (
                  <div key={c.chapter.id} className="cbar">
                    <span className="cb-name">{c.chapter.emoji} {c.chapter.title}</span>
                    <div className="cb-track"><span className={c.avg === null ? "" : c.avg >= KKM ? "ok" : "no"} style={{ width: `${c.avg ?? 0}%` }} /><i style={{ left: `${KKM}%` }} title={`KKM ${KKM}`} /></div>
                    <span className="cb-val">{c.avg ?? "—"}</span>
                    <small className="cb-meta">{c.takers ? `${c.takers} siswa · lulus ${c.passRate}%` : "belum ada"}</small>
                  </div>
                ))}
              </div>
              <p className="hint-text">Garis putus-putus = KKM ({KKM}). Nilai = rata-rata nilai terbaik tiap siswa.</p>
            </div>
            <div className="stack">
              <div className="panel">
                <h2 className="panel-title"><AlertTriangle size={17} /> Perlu perhatian ({attention.length})</h2>
                {attention.length === 0 ? <p className="muted">Semua siswa berjalan baik 🎉</p> :
                  <ul className="attn-list">{attention.slice(0, 6).map((r) => <li key={r.d.profile.id}><button onClick={() => setSel(r.d.profile.id)}><b>{r.d.profile.name}</b><small>{r.s.reason}</small></button></li>)}</ul>}
              </div>
              <div className="panel">
                <h2 className="panel-title">Kata tersulit 🔁</h2>
                {hard.length === 0 ? <p className="muted">Belum ada data jawaban salah.</p> :
                  <div className="wrong-list">{hard.map(({ word: w, n: c }) => <button key={w.id} className="wrong-chip" onClick={() => speak(w.arabic)}><span>{w.emoji}</span><b className="arabic">{w.arabic}</b><small>{w.meaning} · {c}×</small></button>)}</div>}
              </div>
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <h2 className="panel-title">Daftar siswa</h2>
              <label className="search"><Search size={15} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama siswa…" /></label>
            </div>
            <div className="table-wrap">
              <table className="table hover">
                <thead><tr>{th("name", "Nama")}{th("stars", "Bintang")}{th("completed", "Bab selesai")}{th("evalAvg", "Rata-rata evaluasi")}{th("la", "Terakhir aktif")}<th>Status</th></tr></thead>
                <tbody>
                  {filtered.map(({ d, s }) => (
                    <tr key={d.profile.id} onClick={() => setSel(d.profile.id)} className={sel === d.profile.id ? "sel" : ""}>
                      <td><span className="avatar sm">{d.profile.name.charAt(0).toUpperCase()}</span> <b>{d.profile.name}</b></td>
                      <td>⭐ {s.stars}</td>
                      <td>{s.completed}/{lessons.length}</td>
                      <td>{s.evalAvg === null ? <span className="muted">—</span> : <span className={`score-pill ${s.evalAvg >= KKM ? "ok" : "no"}`}>{s.evalAvg}</span>}</td>
                      <td>{fmtDate(s.la)}</td>
                      <td>{s.needsAttention ? <span className="tag warn">Perlu perhatian</span> : <span className="tag ok">Baik</span>}</td>
                    </tr>
                  ))}
                  {filtered.length === 0 && <tr><td colSpan={6} className="muted center">Tidak ada siswa yang cocok.</td></tr>}
                </tbody>
              </table>
            </div>
          </section>

          {selected && (
            <section className="panel detail">
              <div className="panel-head">
                <h2 className="panel-title"><span className="avatar sm">{selected.d.profile.name.charAt(0).toUpperCase()}</span> {selected.d.profile.name}</h2>
                <button className="icon-btn" onClick={() => setSel(null)} aria-label="Tutup detail"><X size={16} /></button>
              </div>
              <div className="detail-grid">
                <div>
                  <h3 className="sub-title">Perkembangan per bab</h3>
                  <table className="table compact">
                    <thead><tr><th>Bab</th><th>Dipelajari</th><th>Nilai</th><th>Percobaan</th></tr></thead>
                    <tbody>{selected.s.per.map((p) => <tr key={p.id}><td>{getLesson(p.id)!.emoji} {getLesson(p.id)!.title}</td><td>{p.viewed}/{p.total}{p.completed && " ✓"}</td><td>{p.best === null ? <span className="muted">—</span> : <span className={`score-pill ${p.passed ? "ok" : "no"}`}>{p.best}</span>}</td><td>{p.tries}</td></tr>)}</tbody>
                  </table>
                </div>
                <div>
                  <h3 className="sub-title">Aktivitas terbaru</h3>
                  {selected.d.attempts.length === 0 ? <p className="muted">Belum ada aktivitas.</p> :
                    <ul className="activity-list">{[...selected.d.attempts].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 7).map((a) => (
                      <li key={a.id}><span>{a.kind === "evaluation" ? "🎓" : "🎮"}</span><div><b>{a.kind === "evaluation" ? `Evaluasi ${getLesson(a.chapterId)?.title ?? ""}` : `${GAME_NAME[a.game ?? ""] ?? "Game"} · ${a.chapterId === "all" ? "Semua dunia" : getLesson(a.chapterId)?.title ?? ""}`}</b><small>{fmtDateTime(a.at)}</small></div><span className={a.kind === "evaluation" ? `score-pill ${pct(a) >= KKM ? "ok" : "no"}` : "score-pill"}>{a.kind === "evaluation" ? pct(a) : `${a.score}/${a.total}`}</span></li>
                    ))}</ul>}
                  <h3 className="sub-title" style={{ marginTop: 16 }}>Kata yang sering salah</h3>
                  {(() => { const w = hardWords([selected.d], 6); return w.length === 0 ? <p className="muted">Belum ada.</p> : <div className="wrong-list">{w.map(({ word, n: c }) => <span key={word.id} className="wrong-chip"><span>{word.emoji}</span><b className="arabic">{word.arabic}</b><small>{word.meaning} · {c}×</small></span>)}</div>; })()}
                </div>
              </div>
            </section>
          )}
        </>
      ))}
    </div>
  );
}
