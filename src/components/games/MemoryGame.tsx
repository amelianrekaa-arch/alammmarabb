"use client";
import { useEffect, useRef, useState } from "react";
import type { Word } from "@/lib/lessons";
import { pick, shuffle, speak } from "@/lib/arabic";
import type { GameResult } from "@/lib/types";

type Card = { key: string; wordId: string; face: "ar" | "pic"; word: Word };

export default function MemoryGame({ words, onFinish }: { words: Word[]; onFinish: (r: GameResult) => void }) {
  const [cards] = useState<Card[]>(() => {
    const ws = pick(words, Math.min(6, words.length));
    return shuffle(ws.flatMap((w) => [
      { key: w.id + "a", wordId: w.id, face: "ar" as const, word: w },
      { key: w.id + "b", wordId: w.id, face: "pic" as const, word: w }
    ]));
  });
  const pairs = cards.length / 2;
  const [open, setOpen] = useState<string[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const wrong = useRef(new Set<string>());
  const locked = useRef(false);
  const finished = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function flip(c: Card) {
    if (locked.current || open.includes(c.key) || matched.includes(c.wordId)) return;
    if (c.face === "ar") speak(c.word.arabic);
    const next = [...open, c.key];
    setOpen(next);
    if (next.length < 2) return;
    setMoves((m) => m + 1);
    locked.current = true;
    const [a, b] = next.map((k) => cards.find((x) => x.key === k)!);
    if (a.wordId === b.wordId) {
      timers.current.push(setTimeout(() => { setMatched((m) => [...m, a.wordId]); setOpen([]); locked.current = false; }, 450));
    } else {
      wrong.current.add(a.wordId); wrong.current.add(b.wordId);
      timers.current.push(setTimeout(() => { setOpen([]); locked.current = false; }, 900));
    }
  }

  useEffect(() => {
    if (matched.length === pairs && !finished.current) {
      finished.current = true;
      const score = Math.max(1, pairs - Math.floor(Math.max(0, moves - pairs) / 3));
      timers.current.push(setTimeout(() => onFinish({ score, total: pairs, stars: score, wrong: [...wrong.current] }), 700));
    }
  }, [matched, pairs, moves, onFinish]);

  return (
    <div>
      <div className="game-stats"><span>🎯 Pasangan: <b>{matched.length}/{pairs}</b></span><span>👆 Langkah: <b>{moves}</b></span></div>
      <div className="mem-grid">
        {cards.map((c) => {
          const shown = open.includes(c.key) || matched.includes(c.wordId);
          return (
            <button key={c.key} className={`mem-card ${shown ? "shown" : ""} ${matched.includes(c.wordId) ? "ok" : ""}`} onClick={() => flip(c)} aria-label={shown ? (c.face === "ar" ? c.word.arabic : c.word.meaning) : "Kartu tertutup"}>
              <span className="mem-inner">
                <span className="mem-back">✦</span>
                <span className="mem-front">
                  {c.face === "ar" ? <b className="arabic mem-ar">{c.word.arabic}</b> : <><span className="mem-emoji">{c.word.emoji}</span><small>{c.word.meaning}</small></>}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <p className="hint-text">Pasangkan kata Arab dengan gambar dan artinya. Makin sedikit langkah, makin banyak bintang!</p>
    </div>
  );
}
