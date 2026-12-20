"use client";
import { useMemo, useState } from "react";
import { ArrowRight, Lock, RotateCcw, Star, Volume2 } from "lucide-react";
import { getLesson, getWord, lessons } from "@/lib/lessons";
import { buildEvaluation, type Question } from "@/lib/quiz";
import { speak } from "@/lib/arabic";
import { KKM, chapterStat, pct } from "@/lib/stats";
import type { Attempt, Progress } from "@/lib/types";

type Props = {
  progress: Progress; attempts: Attempt[];
  onAttempt: (a: { chapterId: string; kind: "evaluation"; score: number; total: number; stars: number; wrong: string[] }) => void;
  goLearn: (chapterId: string) => void; initialChapter?: string | null;
};

const grade = (p: number) => p >= 90 ? { t: "Luar biasa! 🏆", c: "gold" } : p >= 80 ? { t: "Bagus sekali! 🎉", c: "good" } : p >= KKM ? { t: "Lulus! 👍", c: "good" } : { t: "Belum lulus, ayo coba lagi 💪", c: "try" };

export default function EvalView({ progress, attempts, onAttempt, goLearn, initialChapter }: Props) {
  const [chapter, setChapter] = useState<string | null>(initialChapter ?? null);
  const [qs, setQs] = useState<Question[]>(() => (initialChapter ? buildEvaluation(initialChapter) : []));
  const [i, setI] = useState(0);
  const [ans, setAns] = useState<Record<number, string>>({});
  const [done, setDone] = useState<{ score: number; stars: number; passedFirst: boolean } | null>(null);
  const sd = useMemo(() => ({ profile: { id: "me", name: "", role: "student" as const, classId: null }, progress, attempts }), [progress, attempts]);

  function start(id: string) { setChapter(id); setQs(buildEvaluation(id)); setI(0); setAns({}); setDone(null); }

  function submit() {
    const score = qs.reduce((s, q, k) => s + (ans[k] === q.answer ? 1 : 0), 0);
    const prev = attempts.filter((a) => a.kind === "evaluation" && a.chapterId === chapter);
    const prevBest = prev.length ? Math.max(...prev.map((a) => a.score)) : 0;
    const hadPass = prev.some((a) => pct(a) >= KKM);
    const passed = (score / qs.length) * 100 >= KKM;
    const stars = Math.max(0, score - prevBest) * 2 + (passed && !hadPass ? 10 : 0);
    const wrong = qs.filter((q, k) => ans[k] !== q.answer).map((q) => q.wordId);
    onAttempt({ chapterId: chapter!, kind: "evaluation", score, total: qs.length, stars, wrong });
    setDone({ score, stars, passedFirst: passed && !hadPass });
  }

  /* ----------------------------- pilih bab ----------------------------- */
  if (!chapter) {
    return (
      <div className="page">
        <span className="section-kicker">EVALUASI BAB</span>
        <h1 className="page-title">Uji kemampuanmu! 🏆</h1>
        <p className="activity-intro">Setiap bab punya 10 soal. Nilai minimal untuk lulus: <b>{KKM}</b>. Selesaikan belajar dunia dulu untuk membuka evaluasinya.</p>
        <div className="eval-list">
          {lessons.map((l) => {
            const st = chapterStat(sd, l.id);
            const open = st.completed;
            return (
              <div key={l.id} className={`eval-row ${open ? "" : "locked"}`}>
                <span className="eval-emoji">{l.emoji}</span>
                <div className="eval-info">
                  <b>{l.title}</b>
                  <small>{st.best === null ? (open ? "Belum dikerjakan" : `Belajar dulu: ${st.viewed}/${st.total} kata`) : `Nilai terbaik ${st.best} · ${st.tries}× dikerjakan`}</small>
                </div>
                {st.best !== null && <span className={`score-pill ${st.passed ? "ok" : "no"}`}>{st.best}</span>}
                {open
                  ? <button className="cta small" onClick={() => start(l.id)}>{st.tries ? "Ulangi" : "Mulai"} <ArrowRight size={15} /></button>
                  : <button className="secondary-btn small" onClick={() => goLearn(l.id)}><Lock size={14} /> Belajar dulu</button>}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const lesson = getLesson(chapter)!;
  if (!qs.length) return null;

  /* ------------------------------ hasil ------------------------------- */
  if (done) {
    const p = Math.round((done.score / qs.length) * 100);
    const g = grade(p);
    return (
      <div className="quiz-shell result-shell">
        <span className="section-kicker">HASIL EVALUASI · {lesson.title.toUpperCase()}</span>
        <div className={`ring ${g.c}`} style={{ ["--p" as string]: p }}><div><b>{p}</b><small>dari 100</small></div></div>
        <h1>{g.t}</h1>
        <p className="activity-intro">Benar {done.score} dari {qs.length} soal · Nilai minimal lulus {KKM}</p>
        <div className="earned"><Star size={20} fill="currentColor" /> +{done.stars} bintang{done.passedFirst ? " (termasuk bonus lulus pertama!)" : ""}</div>
        <div className="review">
          {qs.map((q, k) => {
            const ok = ans[k] === q.answer; const w = getWord(q.wordId)!;
            return (
              <div key={k} className={`review-row ${ok ? "ok" : "bad"}`}>
                <span className="r-mark">{ok ? "✓" : "✗"}</span>
                <span className="r-word"><span>{w.emoji}</span> <b className="arabic">{w.arabic}</b> <small>{w.meaning}</small></span>
                {!ok && <span className="r-ans">Jawabanmu: <span className={q.optionsArabic ? "arabic" : ""}>{ans[k] ?? "—"}</span></span>}
                <button className="icon-btn" onClick={() => speak(w.arabic)} aria-label="Dengarkan"><Volume2 size={15} /></button>
              </div>
            );
          })}
        </div>
        <div className="lesson-controls" style={{ justifyContent: "center", flexWrap: "wrap" }}>
          <button className="secondary-btn" onClick={() => setChapter(null)}>Daftar evaluasi</button>
          {p < KKM && <button className="secondary-btn" onClick={() => goLearn(chapter)}>Pelajari lagi</button>}
          <button className="cta" onClick={() => start(chapter)}><RotateCcw size={17} /> Ulangi evaluasi</button>
        </div>
      </div>
    );
  }

  /* ------------------------------ soal -------------------------------- */
  const q = qs[i];
  const last = i === qs.length - 1;
  const answeredAll = Object.keys(ans).length === qs.length;
  return (
    <div className="quiz-shell">
      <div className="quiz-top"><span className="section-kicker">EVALUASI · {lesson.title.toUpperCase()}</span><button className="back-link inline" onClick={() => { if (confirm("Keluar dari evaluasi? Jawabanmu tidak akan disimpan.")) setChapter(null); }}>✕ Keluar</button></div>
      <div className="quiz-progress"><span style={{ width: `${((i + 1) / qs.length) * 100}%` }} /></div>
      <div className="game-stats"><span>Soal <b>{i + 1}/{qs.length}</b></span><span>Terjawab: <b>{Object.keys(ans).length}</b></span></div>
      <div className="question-card">
        {q.emoji && <div className="question-emoji">{q.emoji}</div>}
        {q.showArabic && <div className="arabic q-arabic">{q.showArabic}</div>}
        <h2>{q.prompt}</h2>
      </div>
      <div className="answer-grid">
        {q.options.map((o) => <button key={o} onClick={() => setAns({ ...ans, [i]: o })} className={`answer ${ans[i] === o ? "selected" : ""}`}><span className={q.optionsArabic ? "arabic" : ""}>{o}</span><span>{ans[i] === o ? "●" : "○"}</span></button>)}
      </div>
      <div className="lesson-controls">
        <button className="secondary-btn" disabled={i === 0} onClick={() => setI(i - 1)}>Sebelumnya</button>
        {last
          ? <button className="cta" disabled={!answeredAll} onClick={submit}>{answeredAll ? "Selesai & lihat nilai" : "Jawab semua soal dulu"} <ArrowRight size={17} /></button>
          : <button className="cta" disabled={!ans[i]} onClick={() => setI(i + 1)}>Berikutnya <ArrowRight size={17} /></button>}
      </div>
    </div>
  );
}
