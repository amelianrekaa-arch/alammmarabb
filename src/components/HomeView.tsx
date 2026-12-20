"use client";
import { ArrowRight, CheckCircle2, ChevronRight, Compass, Crown, Flame, Map, Sparkles } from "lucide-react";
import { lessons } from "@/lib/lessons";
import { chapterStat, level } from "@/lib/stats";
import type { Attempt, Profile, Progress } from "@/lib/types";

type Props = { user: Profile; progress: Progress; attempts: Attempt[]; openChapter: (id: string) => void; goEval: () => void; goLearn: () => void };

export default function HomeView({ user, progress, attempts, openChapter, goEval, goLearn }: Props) {
  const sd = { profile: user, progress, attempts };
  const lv = level(progress.stars);
  const pctDone = Math.round((progress.completed.length / lessons.length) * 100);
  const next = lessons.find((l) => !progress.completed.includes(l.id));
  const firstName = user.name.split(" ")[0];
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow"><Sparkles size={14} /> TEMPAT BELAJAR PALING SERU!</span>
          <h1>Hai, {firstName}!<br />Siap menjelajah<br /><em>dunia Arab?</em></h1>
          <p>Belajar kosakata Bahasa Arab jadi petualangan penuh warna. Kumpulkan bintang, mainkan game, dan taklukkan evaluasi tiap bab!</p>
          <button className="cta" onClick={() => (next ? openChapter(next.id) : goLearn())}>{progress.viewed.length ? "Lanjutkan petualangan" : "Mulai petualangan"} <ArrowRight size={18} /></button>
          <div className="hero-proof"><span>🌟 Belajar sambil bermain</span><span>🎧 Dengar & tirukan</span></div>
        </div>
        <div className="hero-art" aria-hidden="true"><div className="sun" /><div className="cloud cloud-a" /><div className="cloud cloud-b" /><div className="rainbow">🌈</div><div className="island"><div className="palm">🌴</div><div className="castle">🏰</div><div className="mascot">🐻</div><div className="book-float">📚</div><div className="star-float">⭐</div></div><div className="hero-sticker">يَلَّا نَتَعَلَّمُ!<small>Yuk belajar!</small></div></div>
      </section>

      <section className="welcome-row"><div><span className="section-kicker">PETUALANGANMU</span><h2>Terus melangkah, ya!</h2></div><div className="level-chip"><Crown size={17} /> Level {lv.n} · {lv.name}</div></section>
      <section className="stats-grid">
        <div className="stat-card stat-yellow"><span className="stat-icon">⭐</span><div><b>{progress.stars}</b><small>Bintang terkumpul</small></div><Sparkles className="stat-deco" /></div>
        <div className="stat-card stat-mint"><span className="stat-icon">🗺️</span><div><b>{progress.completed.length}/{lessons.length}</b><small>Dunia dijelajahi</small></div><Compass className="stat-deco" /></div>
        <div className="stat-card stat-pink"><span className="stat-icon">🔥</span><div><b>{pctDone}%</b><small>Perjalanan selesai</small></div><Flame className="stat-deco" /></div>
      </section>

      <section className="map-heading"><div><span className="section-kicker">PETA PETUALANGAN</span><h2>Pilih dunia yang ingin kamu jelajahi!</h2><p>Setiap dunia punya 20 kata, permainan, dan evaluasi.</p></div><span className="map-badge"><Map size={16} /> {lessons.length} Dunia seru</span></section>
      <section className="world-grid">
        {lessons.map((l, i) => {
          const st = chapterStat(sd, l.id);
          return (
            <button key={l.id} onClick={() => openChapter(l.id)} className={`world-card world-${l.color}`}>
              <div className="world-top"><span className="world-number">{String(i + 1).padStart(2, "0")}</span>{st.completed ? <span className="done"><CheckCircle2 size={14} /> Selesai</span> : <span className="world-open">JELAJAHI <ArrowRight size={13} /></span>}</div>
              <div className="world-emoji">{l.emoji}</div>
              <h3>{l.title}</h3>
              <div className="arabic world-arabic">{l.arabicTitle}</div>
              <p>{l.description}</p>
              <div className="mini-bar light"><span style={{ width: `${(st.viewed / st.total) * 100}%` }} /></div>
              <div className="world-bottom"><span>{st.viewed}/{st.total} kata{st.best !== null ? ` · nilai ${st.best}` : ""}</span><span className="world-arrow"><ArrowRight size={18} /></span></div>
            </button>
          );
        })}
      </section>
      <section className="mission-card"><div className="mission-icon">🎁</div><div><span className="section-kicker">MISI HARI INI</span><h3>Selesaikan satu dunia lalu ikuti evaluasinya!</h3><p>Selesai belajar +10 bintang · Lulus evaluasi pertama +10 bintang bonus.</p></div><button onClick={goEval}>Ambil tantangan <ChevronRight size={17} /></button></section>
    </>
  );
}
