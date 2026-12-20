"use client";
import { useMemo, useState } from "react";
import { Search, Volume2 } from "lucide-react";
import { lessons } from "@/lib/lessons";
import { speak, strip } from "@/lib/arabic";

export default function VocabView() {
  const [ch, setCh] = useState("all");
  const [q, setQ] = useState("");
  const list = useMemo(() => {
    const n = q.trim().toLowerCase();
    return lessons.filter((l) => ch === "all" || l.id === ch).map((l) => ({
      ...l,
      words: l.words.filter((w) => !n || w.meaning.toLowerCase().includes(n) || w.latin.toLowerCase().includes(n) || strip(w.arabic).includes(strip(n)))
    })).filter((l) => l.words.length);
  }, [ch, q]);
  const total = list.reduce((s, l) => s + l.words.length, 0);
  return (
    <div className="page">
      <span className="section-kicker">PERPUSTAKAAN KATA</span>
      <h1 className="page-title">Kosakata per bab 📚</h1>
      <p className="activity-intro">{lessons.length} bab · {lessons.reduce((s, l) => s + l.words.length, 0)} kosakata. Ketuk kata untuk mendengar pelafalannya.</p>
      <div className="toolbar">
        <label className="search"><Search size={16} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari kata (Arab, latin, atau arti)…" /></label>
      </div>
      <div className="chips">
        <button className={`chip ${ch === "all" ? "on" : ""}`} onClick={() => setCh("all")}>Semua</button>
        {lessons.map((l) => <button key={l.id} className={`chip ${ch === l.id ? "on" : ""}`} onClick={() => setCh(l.id)}>{l.emoji} {l.title}</button>)}
      </div>
      {list.map((l) => (
        <section key={l.id} className="vocab-section">
          <h2><span>{l.emoji}</span> {l.title} <span className="arabic">{l.arabicTitle}</span><small>{l.words.length} kata</small></h2>
          <div className="vocab-grid">
            {l.words.map((w) => (
              <button key={w.id} className="vocab-card" onClick={() => speak(w.arabic)}>
                <span className="v-emoji">{w.emoji}</span>
                <b className="arabic">{w.arabic}</b>
                <span className="v-latin">{w.latin}</span>
                <span className="v-mean">{w.meaning}</span>
                <Volume2 size={14} className="v-icon" />
              </button>
            ))}
          </div>
        </section>
      ))}
      {total === 0 && <div className="empty">Kata tidak ditemukan 🔎</div>}
    </div>
  );
}
