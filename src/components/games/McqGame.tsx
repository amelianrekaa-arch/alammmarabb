"use client";
import { useEffect, useRef, useState } from "react";
import { Volume2, Timer } from "lucide-react";
import type { Word } from "@/lib/lessons";
import { hasArabicVoice, pick, speak } from "@/lib/arabic";
import { makeQuestion, type QType, type Question } from "@/lib/quiz";
import { getWord } from "@/lib/lessons";
import type { GameResult } from "@/lib/types";

export type McqMode = "picture" | "listen" | "blitz";
const ROUNDS = 10, BLITZ_SECONDS = 60;

function nextBlitz(words: Word[], last?: string): Question {
  const w = pick(words.filter((x) => x.id !== last), 1)[0] ?? words[0];
  const types: QType[] = w.pic ? ["ar2id", "id2ar", "pic2ar"] : ["ar2id", "id2ar"];
  return makeQuestion(w, words, types[Math.floor(Math.random() * types.length)]);
}
function buildRound(words: Word[], mode: McqMode): Question[] {
  if (mode === "picture") return pick(words.filter((w) => w.pic), ROUNDS).map((w) => makeQuestion(w, words, "pic2ar"));
  return pick(words, ROUNDS).map((w) => makeQuestion(w, words, "listen2id"));
}

export default function McqGame({ words, mode, onFinish }: { words: Word[]; mode: McqMode; onFinish: (r: GameResult) => void }) {
  const blitz = mode === "blitz";
  const [qs] = useState<Question[]>(() => (blitz ? [] : buildRound(words, mode)));
  const [q, setQ] = useState<Question>(() => (blitz ? nextBlitz(words) : qs[0]));
  const [i, setI] = useState(0);
  const [sel, setSel] = useState<string | null>(null);
  const [correct, setCorrect] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [combo, setCombo] = useState(0);
  const [left, setLeft] = useState(BLITZ_SECONDS);
  const stats = useRef({ correct: 0, answered: 0, wrong: new Set<string>() });
  const done = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const total = blitz ? 0 : qs.length;

  const finish = () => {
    if (done.current) return;
    done.current = true;
    const s = stats.current;
    onFinish({ score: s.correct, total: blitz ? s.answered : total, stars: Math.min(10, s.correct), wrong: [...s.wrong] });
  };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => { if (mode === "listen" && q.speak) speak(q.speak); }, [q, mode]);
  useEffect(() => {
    if (!blitz) return;
    const t = setInterval(() => setLeft((l) => l - 1), 1000);
    return () => clearInterval(t);
  }, [blitz]);
  useEffect(() => { if (blitz && left <= 0) finish(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [left, blitz]);

  function choose(opt: string) {
    if (sel !== null || done.current) return;
    setSel(opt);
    const ok = opt === q.answer;
    const s = stats.current;
    s.answered++; setAnswered(s.answered);
    if (ok) { s.correct++; setCorrect(s.correct); setCombo((c) => c + 1); } else { s.wrong.add(q.wordId); setCombo(0); }
    if (!blitz) { const w = getWord(q.wordId); if (w) speak(w.arabic); }
    timers.current.push(setTimeout(() => {
      if (done.current) return;
      if (blitz) { setQ(nextBlitz(words, q.wordId)); setSel(null); return; }
      if (i + 1 >= total) { finish(); return; }
      setI(i + 1); setQ(qs[i + 1]); setSel(null);
    }, blitz ? 500 : 1300));
  }

  return (
    <div>
      <div className="game-stats">
        {blitz
          ? <><span className={`timer ${left <= 10 ? "low" : ""}`}><Timer size={15} /> <b>{Math.max(0, left)}</b> dtk</span><span>✅ Benar: <b>{correct}</b></span><span>🔥 Kombo: <b>{combo}</b></span></>
          : <><span>Soal <b>{i + 1}/{total}</b></span><span>✅ Benar: <b>{correct}</b></span></>}
      </div>
      {!blitz && <div className="quiz-progress"><span style={{ width: `${((i + (sel ? 1 : 0)) / total) * 100}%` }} /></div>}
      {blitz && <div className="quiz-progress"><span className="timebar" style={{ width: `${Math.max(0, left) / BLITZ_SECONDS * 100}%` }} /></div>}

      <div className="question-card">
        {q.emoji && <div className="question-emoji">{q.emoji}</div>}
        {q.speak && <button className="big-speaker" onClick={() => speak(q.speak!)} aria-label="Putar suara"><Volume2 size={34} /></button>}
        {q.showArabic && <div className="arabic q-arabic">{q.showArabic}</div>}
        <h2>{q.prompt}</h2>
        {mode === "listen" && !hasArabicVoice() && <p className="hint-text">Kalau suara tidak keluar, perangkatmu mungkin belum punya suara Arab. Setelah menjawab, kata Arabnya tetap ditampilkan.</p>}
      </div>
      <div className="answer-grid">
        {q.options.map((o) => {
          const state = sel === null ? "" : o === q.answer ? "correct" : o === sel ? "wrong" : "dim";
          return <button key={o} disabled={sel !== null} onClick={() => choose(o)} className={`answer ${state}`}><span className={q.optionsArabic ? "arabic" : ""}>{o}</span><span>{state === "correct" ? "✓" : state === "wrong" ? "✗" : ""}</span></button>;
        })}
      </div>
      {sel !== null && !blitz && (
        <div className={`feedback ${sel === q.answer ? "good" : "try"}`}>
          {sel === q.answer ? "Benar! Hebat! 🎉" : <>Jawaban yang benar: <b className={q.optionsArabic ? "arabic" : ""}>{q.answer}</b></>}
        </div>
      )}
    </div>
  );
}
