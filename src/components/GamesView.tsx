"use client";
import { useMemo, useState } from "react";
import { ArrowRight, RotateCcw, Star } from "lucide-react";
import { allWords, getWord, lessons } from "@/lib/lessons";
import type { GameResult } from "@/lib/types";
import MemoryGame from "./games/MemoryGame";
import McqGame, { type McqMode } from "./games/McqGame";
import SpellGame from "./games/SpellGame";

type GameId = "memory" | "picture" | "listen" | "spell" | "blitz";
const GAMES: { id: GameId; title: string; emoji: string; desc: string; color: string }[] = [
  { id: "memory", title: "Kartu Memori", emoji: "🃏", desc: "Pasangkan kata Arab dengan gambar & artinya.", color: "mint" },
  { id: "picture", title: "Tebak Gambar", emoji: "🖼️", desc: "Lihat gambar, pilih bahasa Arabnya.", color: "peach" },
  { id: "listen", title: "Dengar & Pilih", emoji: "🎧", desc: "Dengarkan kata Arab, pilih artinya.", color: "blue" },
  { id: "spell", title: "Susun Huruf", emoji: "🔤", desc: "Susun huruf Arab menjadi kata yang benar.", color: "lilac" },
  { id: "blitz", title: "Kilat 60 Detik", emoji: "⚡", desc: "Jawab secepat mungkin dalam 1 menit!", color: "yellow" }
];

type Props = { onAttempt: (a: { chapterId: string; game: string; score: number; total: number; stars: number; wrong: string[] }) => void };

export default function GamesView({ onAttempt }: Props) {
  const [game, setGame] = useState<GameId | null>(null);
  const [chap, setChap] = useState("all");
  const [phase, setPhase] = useState<"pick" | "play" | "result">("pick");
  const [result, setResult] = useState<GameResult | null>(null);
  const [round, setRound] = useState(0);
  const words = useMemo(() => (chap === "all" ? allWords : lessons.find((l) => l.id === chap)!.words), [chap]);
  const meta = GAMES.find((g) => g.id === game);

  function finish(r: GameResult) {
    setResult(r); setPhase("result");
    onAttempt({ chapterId: chap, game: game!, ...r });
  }
  const start = () => { setRound((n) => n + 1); setResult(null); setPhase("play"); };

  if (phase === "play" && game) {
    return (
      <div className="activity-shell">
        <div className="quiz-top"><span className="section-kicker">{meta!.emoji} {meta!.title.toUpperCase()}</span><button className="back-link inline" onClick={() => setPhase("pick")}>✕ Keluar</button></div>
        <div key={round}>
          {game === "memory" && <MemoryGame words={words} onFinish={finish} />}
          {(game === "picture" || game === "listen" || game === "blitz") && <McqGame words={words} mode={game as McqMode} onFinish={finish} />}
          {game === "spell" && <SpellGame words={words} onFinish={finish} />}
        </div>
      </div>
    );
  }

  if (phase === "result" && result && game) {
    const pctv = result.total ? Math.round((result.score / result.total) * 100) : 0;
    const wrongWords = result.wrong.map((id) => getWord(id)).filter(Boolean);
    return (
      <div className="activity-shell result-shell">
        <div className="result-emoji">{pctv >= 80 ? "🏆" : pctv >= 50 ? "🎉" : "💪"}</div>
        <h1>{pctv >= 80 ? "Luar biasa!" : pctv >= 50 ? "Bagus sekali!" : "Ayo coba lagi!"}</h1>
        <p className="activity-intro">{meta!.title} · Skor <b>{result.score}/{result.total || 0}</b></p>
        <div className="earned"><Star size={20} fill="currentColor" /> +{result.stars} bintang</div>
        {wrongWords.length > 0 && <>
          <div className="auth-label" style={{ marginTop: 22 }}>Kata yang perlu diulang</div>
          <div className="wrong-list">{wrongWords.slice(0, 8).map((w) => w && <span key={w.id} className="wrong-chip"><span>{w.emoji}</span><b className="arabic">{w.arabic}</b><small>{w.meaning}</small></span>)}</div>
        </>}
        <div className="lesson-controls" style={{ justifyContent: "center", marginTop: 26 }}>
          <button className="secondary-btn" onClick={() => setPhase("pick")}>Pilih game lain</button>
          <button className="cta" onClick={start}><RotateCcw size={17} /> Main lagi</button>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <span className="section-kicker">ARENA BERMAIN</span>
      <h1 className="page-title">Waktunya bermain! 🧩</h1>
      <p className="activity-intro">Pilih permainan, pilih dunia, lalu kumpulkan bintang!</p>
      <div className="game-picker">
        {GAMES.map((g) => (
          <button key={g.id} className={`game-card world-${g.color} ${game === g.id ? "picked" : ""}`} onClick={() => setGame(g.id)} aria-pressed={game === g.id}>
            <span className="game-emoji">{g.emoji}</span><b>{g.title}</b><small>{g.desc}</small>
          </button>
        ))}
      </div>
      <div className={`panel ${game ? "" : "disabled"}`}>
        <div className="auth-label">Pilih dunia</div>
        <div className="chips">
          <button className={`chip ${chap === "all" ? "on" : ""}`} onClick={() => setChap("all")}>🌍 Semua dunia</button>
          {lessons.map((l) => <button key={l.id} className={`chip ${chap === l.id ? "on" : ""}`} onClick={() => setChap(l.id)}>{l.emoji} {l.title}</button>)}
        </div>
        <button className="cta" disabled={!game} onClick={start} style={{ marginTop: 16 }}>{game ? `Mainkan ${meta!.title}` : "Pilih permainan dulu"} <ArrowRight size={17} /></button>
      </div>
    </div>
  );
}
