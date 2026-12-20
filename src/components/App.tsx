"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { BookOpen, Gamepad2, Library, ListChecks, LayoutDashboard, LogOut, Menu, Star, House, Users } from "lucide-react";
import { db } from "@/lib/db";
import { lessons } from "@/lib/lessons";
import { uid } from "@/lib/arabic";
import { emptyProgress, type Attempt, type Profile, type Progress } from "@/lib/types";
import AuthScreen from "./AuthScreen";
import HomeView from "./HomeView";
import LearnView from "./LearnView";
import VocabView from "./VocabView";
import GamesView from "./GamesView";
import EvalView from "./EvalView";
import MeView from "./MeView";
import TeacherView from "./TeacherView";

type View = "home" | "learn" | "vocab" | "games" | "eval" | "me" | "teacher";
const STUDENT_NAV = [["home", "Beranda", House], ["learn", "Belajar", BookOpen], ["vocab", "Kosakata", Library], ["games", "Permainan", Gamepad2], ["eval", "Evaluasi", ListChecks], ["me", "Rapor", LayoutDashboard]] as const;
const TEACHER_NAV = [["teacher", "Dasbor Kelas", Users], ["vocab", "Kosakata", Library]] as const;

export default function App() {
  const [booting, setBooting] = useState(true);
  const [user, setUser] = useState<Profile | null>(null);
  const [view, setView] = useState<View>("home");
  const [chapter, setChapter] = useState(lessons[0].id);
  const [evalChapter, setEvalChapter] = useState<string | null>(null);
  const [progress, setProgress] = useState<Progress>(emptyProgress());
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [ready, setReady] = useState(false);
  const [menu, setMenu] = useState(false);
  const [gamesKey, setGamesKey] = useState(0);
  const [toast, setToast] = useState("");
  const pRef = useRef(progress);
  pRef.current = progress;

  const say = useCallback((m: string) => { setToast(m); setTimeout(() => setToast(""), 3200); }, []);

  const enter = useCallback(async (p: Profile) => {
    setUser(p); setMenu(false);
    if (p.role === "teacher") { setView("teacher"); setReady(false); return; }
    setView("home"); setReady(false);
    try {
      const own = await db.loadOwn(p);
      setProgress(own.progress); pRef.current = own.progress; setAttempts(own.attempts);
    } catch (x) { say("Gagal memuat progres: " + (x as Error).message); }
    setReady(true);
  }, [say]);

  useEffect(() => {
    db.init().then((p) => { if (p) return enter(p); }).catch(() => {}).finally(() => setBooting(false));
  }, [enter]);

  // Simpan progres (ditunda sedikit supaya tidak menulis berkali-kali saat membuka kartu).
  useEffect(() => {
    if (!user || user.role !== "student" || !ready) return;
    const t = setTimeout(() => db.saveProgress(user, progress).catch((x) => say("Gagal menyimpan: " + x.message)), db.remote() ? 700 : 0);
    return () => clearTimeout(t);
  }, [progress, user, ready, say]);

  const markViewed = useCallback((id: string) => {
    if (pRef.current.viewed.includes(id)) return;
    setProgress((p) => (p.viewed.includes(id) ? p : { ...p, viewed: [...p.viewed, id] }));
  }, []);

  const complete = useCallback((id: string) => {
    if (pRef.current.completed.includes(id)) return;
    setProgress((p) => (p.completed.includes(id) ? p : { ...p, stars: p.stars + 10, completed: [...p.completed, id] }));
    say("Dunia selesai! +10 bintang ⭐");
  }, [say]);

  const recordAttempt = useCallback((a: { chapterId: string; kind?: "evaluation" | "game"; game?: string; score: number; total: number; stars: number; wrong: string[] }) => {
    if (!user) return;
    const full: Attempt = { id: uid(), studentId: user.id, chapterId: a.chapterId, kind: a.kind ?? "game", game: a.game ?? null, score: a.score, total: a.total, stars: a.stars, wrong: a.wrong, at: new Date().toISOString() };
    setAttempts((x) => [full, ...x]);
    if (a.stars) setProgress((p) => ({ ...p, stars: p.stars + a.stars }));
    db.addAttempt(full).catch((x) => say("Gagal menyimpan hasil: " + x.message));
  }, [user, say]);

  async function logout() {
    if (user?.role === "student" && ready) { try { await db.saveProgress(user, pRef.current); } catch { /* lanjut keluar */ } }
    await db.signOut();
    setUser(null); setProgress(emptyProgress()); setAttempts([]); setReady(false); setMenu(false);
  }

  const go = (v: View) => { if (v === "games") setGamesKey((k) => k + 1); setView(v); setMenu(false); window.scrollTo({ top: 0 }); };
  const openChapter = (id: string) => { setChapter(id); go("learn"); };
  const openEval = (id?: string) => { setEvalChapter(id ?? null); go("eval"); };

  if (booting) return <div className="boot"><span className="brand-mark">ع</span><p>Memuat petualangan…</p></div>;
  if (!user) return <AuthScreen onDone={enter} />;

  const nav = user.role === "teacher" ? TEACHER_NAV : STUDENT_NAV;
  return (
    <main className="min-h-screen pb-16">
      <header className="topbar"><div className="shell flex items-center justify-between py-3">
        <button onClick={() => go(user.role === "teacher" ? "teacher" : "home")} className="brand"><span className="brand-mark">ع</span><span><b>Aalam Arabi</b><small>{user.role === "teacher" ? "Ruang Guru" : "Petualangan Bahasa Arab"}</small></span></button>
        <nav className="desktop-nav">{nav.map(([id, label, Icon]) => <button key={id} onClick={() => (id === "eval" ? openEval() : go(id))} className={view === id ? "active" : ""}><Icon size={17} />{label}</button>)}</nav>
        <div className="top-actions">
          {user.role === "student" && <span className="star-pill"><Star size={15} fill="currentColor" />{progress.stars} <span className="hide-mobile">Bintang</span></span>}
          <span className="user-chip hide-mobile"><span className="avatar sm">{user.name.charAt(0).toUpperCase()}</span>{user.name.split(" ")[0]}</span>
          <button className="icon-btn" onClick={logout} aria-label="Keluar" title="Keluar"><LogOut size={17} /></button>
          <button className="mobile-menu" onClick={() => setMenu(!menu)} aria-label="Menu"><Menu /></button>
        </div>
      </div>{menu && <div className="mobile-nav">{nav.map(([id, label, Icon]) => <button key={id} onClick={() => (id === "eval" ? openEval() : go(id))}><Icon size={17} />{label}</button>)}</div>}</header>

      <div className="shell">
        {user.role === "student" && !ready && <div className="empty">Memuat progresmu…</div>}
        {user.role === "student" && ready && <>
          {view === "home" && <HomeView user={user} progress={progress} attempts={attempts} openChapter={openChapter} goEval={() => openEval()} goLearn={() => go("learn")} />}
          {view === "learn" && <LearnView progress={progress} chapter={chapter} setChapter={setChapter} markViewed={markViewed} complete={complete} goEval={(id) => openEval(id)} goHome={() => go("home")} />}
          {view === "games" && <GamesView key={gamesKey} onAttempt={recordAttempt} />}
          {view === "eval" && <EvalView key={evalChapter ?? "list"} progress={progress} attempts={attempts} onAttempt={recordAttempt} goLearn={openChapter} initialChapter={evalChapter} />}
          {view === "me" && <MeView user={user} progress={progress} attempts={attempts} onJoined={setUser} openLearn={openChapter} openEval={(id) => openEval(id)} />}
        </>}
        {view === "vocab" && <VocabView />}
        {user.role === "teacher" && view === "teacher" && <TeacherView user={user} />}
        <footer className="footer"><span className="footer-mark">ع</span><div><b>Aalam Arabi</b><small>Belajar sedikit demi sedikit, jadi pintar setiap hari.</small></div><span className="footer-heart">Dibuat dengan 💗</span></footer>
      </div>
      {toast && <div className="toast" role="status">{toast}</div>}
    </main>
  );
}
