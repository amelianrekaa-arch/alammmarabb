"use client";
import { useEffect, useRef, useState } from "react";
import { Delete, RotateCcw, Volume2 } from "lucide-react";
import type { Word } from "@/lib/lessons";
import { pick, shuffle, speak, strip } from "@/lib/arabic";
import type { GameResult } from "@/lib/types";

const ROUNDS = 6;
export const spellable = (w: Word) => { const n = strip(w.arabic).length; return !w.arabic.includes(" ") && n >= 3 && n <= 7; };

function Round({ w, onDone }: { w: Word; onDone: (ok: boolean) => void }) {
  const target = strip(w.arabic);
  const [tiles] = useState(() => {
    let t = shuffle([...target].map((ch, k) => ({ ch, k })));
    for (let n = 0; n < 6 && t.map((x) => x.ch).join("") === target; n++) t = shuffle(t);
    return t;
  });
  const [picked, setPicked] = useState<number[]>([]);
  const [status, setStatus] = useState<"idle" | "wrong" | "right" | "reveal">("idle");
  const [tries, setTries] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => { speak(w.arabic); }, [w]);

  const typed = picked.map((i) => tiles[i].ch).join("");
  function tap(i: number) {
    if (status !== "idle" || picked.includes(i)) return;
    const next = [...picked, i];
    setPicked(next);
    if (next.length < tiles.length) return;
    const t = next.map((x) => tiles[x].ch).join("");
    if (t === target) { setStatus("right"); speak(w.arabic); timer.current = setTimeout(() => onDone(tries === 0), 1300); }
    else if (tries >= 1) { setStatus("reveal"); timer.current = setTimeout(() => onDone(false), 2200); }
    else { setStatus("wrong"); setTries(1); timer.current = setTimeout(() => { setPicked([]); setStatus("idle"); }, 800); }
  }
  return (
    <div className="spell-box">
      <div className="spell-hint"><span className="spell-emoji">{w.emoji}</span><b>{w.meaning}</b><button className="listen-btn" onClick={() => speak(w.arabic)}><Volume2 size={15} /> Dengar</button></div>
      <div className={`spell-answer ${status}`} aria-live="polite">
        <span className="arabic">{status === "right" || status === "reveal" ? w.arabic : typed || "…"}</span>
      </div>
      {status === "wrong" && <div className="feedback try">Belum tepat, coba sekali lagi!</div>}
      {status === "reveal" && <div className="feedback try">Jawaban yang benar ditampilkan di atas. Semangat!</div>}
      {status === "right" && <div className="feedback good">Benar! Hebat! 🎉</div>}
      <div className="tile-row" dir="rtl">
        {tiles.map((t, i) => <button key={i} className={`tile arabic ${picked.includes(i) ? "used" : ""}`} disabled={picked.includes(i) || status !== "idle"} onClick={() => tap(i)}>{t.ch}</button>)}
      </div>
      <div className="spell-actions">
        <button className="secondary-btn" disabled={!picked.length || status !== "idle"} onClick={() => setPicked((p) => p.slice(0, -1))}><Delete size={16} /> Hapus</button>
        <button className="secondary-btn" disabled={!picked.length || status !== "idle"} onClick={() => setPicked([])}><RotateCcw size={16} /> Ulang</button>
      </div>
    </div>
  );
}

export default function SpellGame({ words, onFinish }: { words: Word[]; onFinish: (r: GameResult) => void }) {
  const [queue] = useState(() => pick(words.filter(spellable), ROUNDS));
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const wrong = useRef<string[]>([]);
  const correct = useRef(0);
  const done = useRef(false);

  function next(ok: boolean) {
    if (ok) { correct.current++; setScore(correct.current); } else wrong.current.push(queue[i].id);
    if (i + 1 >= queue.length) {
      if (!done.current) { done.current = true; onFinish({ score: correct.current, total: queue.length, stars: correct.current, wrong: wrong.current }); }
    } else setI(i + 1);
  }
  if (!queue.length) return <div className="empty">Bab ini belum punya kata yang cocok untuk permainan susun huruf.</div>;
  return (
    <div>
      <div className="game-stats"><span>Kata <b>{i + 1}/{queue.length}</b></span><span>✅ Benar: <b>{score}</b></span></div>
      <div className="quiz-progress"><span style={{ width: `${(i / queue.length) * 100}%` }} /></div>
      <p className="activity-intro" style={{ textAlign: "center" }}>Ketuk huruf-huruf sesuai urutan untuk menyusun kata. Mulai dari huruf pertama (sisi kanan).</p>
      <Round key={queue[i].id} w={queue[i]} onDone={next} />
    </div>
  );
}
