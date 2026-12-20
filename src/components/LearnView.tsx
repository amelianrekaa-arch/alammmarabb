"use client";
import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, Volume2, ListChecks, Check } from "lucide-react";
import { lessons } from "@/lib/lessons";
import { speak } from "@/lib/arabic";
import type { Progress } from "@/lib/types";

type Props = {
  progress: Progress; chapter: string; setChapter: (id: string) => void;
  markViewed: (wordId: string) => void; complete: (chapterId: string) => void;
  goEval: (chapterId: string) => void; goHome: () => void;
};

export default function LearnView({ progress, chapter, setChapter, markViewed, complete, goEval, goHome }: Props) {
  const lesson = lessons.find((l) => l.id === chapter)!;
  const [index, setIndex] = useState(0);
  const word = lesson.words[index];
  const viewedCount = lesson.words.filter((w) => progress.viewed.includes(w.id)).length;
  const done = progress.completed.includes(chapter);
  const all = viewedCount === lesson.words.length;

  useEffect(() => { setIndex(0); }, [chapter]);
  useEffect(() => { markViewed(word.id); }, [word.id, markViewed]);

  return (
    <>
      <button className="back-link" onClick={goHome}>← Kembali ke peta petualangan</button>
      <div className="chips" role="tablist" aria-label="Pilih dunia">
        {lessons.map((l) => <button key={l.id} role="tab" aria-selected={l.id === chapter} className={`chip ${l.id === chapter ? "on" : ""}`} onClick={() => setChapter(l.id)}>{l.emoji} {l.title}{progress.completed.includes(l.id) && <Check size={13} />}</button>)}
      </div>
      <div className="lesson-shell">
        <div className="lesson-heading">
          <div><span className="section-kicker">DUNIA BELAJAR</span><h1>{lesson.emoji} {lesson.title}</h1><div className="arabic">{lesson.arabicTitle}</div></div>
          <span className="lesson-count">Kartu {index + 1} dari {lesson.words.length}</span>
        </div>
        <div className="lesson-progress"><span style={{ width: `${((index + 1) / lesson.words.length) * 100}%` }} /></div>

        <div className="flashcard">
          <div className="flashcard-spark">✦</div>
          <div className="flash-emoji">{word.emoji}</div>
          <div className="arabic flash-arabic">{word.arabic}</div>
          <h2>{word.latin}</h2>
          <p>Artinya: <b>{word.meaning}</b></p>
          <button className="listen-btn" onClick={() => speak(word.arabic)}><Volume2 size={17} /> Dengarkan suara</button>
          <div className="example-box">
            <small>CONTOH KALIMAT</small>
            <div className="arabic">{word.sentence}</div>
            <p className="sentence-id">{word.sentenceId}</p>
            <button onClick={() => speak(word.sentence)}>🔊 Dengarkan kalimat</button>
          </div>
        </div>

        <div className="lesson-controls">
          <button className="secondary-btn" disabled={index === 0} onClick={() => setIndex((i) => i - 1)}>Sebelumnya</button>
          {index < lesson.words.length - 1
            ? <button className="cta" onClick={() => setIndex((i) => i + 1)}>Berikutnya <ArrowRight size={17} /></button>
            : done
              ? <button className="cta" onClick={() => goEval(chapter)}>Ikuti evaluasi <ListChecks size={17} /></button>
              : <button className="cta" disabled={!all} onClick={() => complete(chapter)}>Selesaikan dunia +10⭐ <CheckCircle2 size={17} /></button>}
        </div>
        {index === lesson.words.length - 1 && !done && !all && <p className="hint-text">Lihat semua {lesson.words.length} kartu dulu ya. Baru {viewedCount} yang kamu lihat.</p>}

        <div className="word-dots" aria-label="Daftar kata">
          {lesson.words.map((w, i) => (
            <button key={w.id} onClick={() => setIndex(i)} className={`dot ${i === index ? "now" : ""} ${progress.viewed.includes(w.id) ? "seen" : ""}`} title={w.meaning} aria-label={`Kartu ${i + 1}: ${w.meaning}`}>{w.emoji}</button>
          ))}
        </div>
        <p className="hint-text">{viewedCount}/{lesson.words.length} kata sudah dilihat{done ? " · dunia ini sudah selesai ✅" : ""}</p>
        {done && <div className="done-banner">🎉 Hebat! Sekarang uji kemampuanmu di evaluasi bab ini. <button className="cta small" onClick={() => goEval(chapter)}>Mulai evaluasi</button></div>}
      </div>
    </>
  );
}
