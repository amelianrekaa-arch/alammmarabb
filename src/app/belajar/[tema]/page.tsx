"use client";
import { use, useEffect, useState } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Volume2 } from "lucide-react";
import { lessons, speakArabic } from "@/lib/data";
import { WordCard } from "@/components/word-card";
import { getLocalProgress, toggleLearnedWord } from "@/lib/storage";

export default function LessonPage({ params }: { params: Promise<{ tema: string }> }) {
  const { tema } = use(params);
  const lesson = lessons.find((l) => l.slug === tema);
  const [learnedWords, setLearnedWords] = useState<string[]>([]);
  const [bestScore, setBestScore] = useState<number | null>(null);

  useEffect(() => {
    const p = getLocalProgress();
    setLearnedWords(p.learnedWords);
    const attempts = p.quizResults.filter((q) => q.slug === tema);
    if (attempts.length > 0) {
      setBestScore(Math.max(...attempts.map((a) => a.score)));
    }
  }, [tema]);

  if (!lesson) notFound();

  async function handleToggle(wordId: string) {
    const updated = await toggleLearnedWord(wordId, lesson!.slug);
    setLearnedWords(updated.learnedWords);
  }

  const chapterLearnedCount = lesson.words.filter((w) => learnedWords.includes(w.id)).length;

  return (
    <div className="mx-auto max-w-4xl space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link href="/belajar" className="font-bold text-orange-600 hover:underline">
          ← Kembali ke daftar bab
        </Link>
        <div className="flex items-center gap-3 text-xs font-bold">
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-emerald-800">
            Hafalan: {chapterLearnedCount}/{lesson.words.length} kata
          </span>
          {bestScore !== null && (
            <span className="rounded-full bg-mango px-3 py-1 text-ink">
              Nilai Evaluasi Tertinggi: {bestScore}/100
            </span>
          )}
        </div>
      </div>

      {/* Header Bab */}
      <div className={`${lesson.color} rounded-[2rem] p-7 text-center shadow-sm`}>
        <span className="inline-block rounded-full bg-white/85 px-4 py-1 text-xs font-extrabold uppercase tracking-wider text-ink">
          Materi Bab {lesson.chapter}
        </span>
        <div className="mt-3 text-6xl">{lesson.emoji}</div>
        <p className="arabic mt-3 text-3xl font-bold">{lesson.arabic}</p>
        <h1 className="text-3xl font-extrabold">{lesson.title}</h1>
        <p className="mt-1 text-slate-700">{lesson.subtitle}</p>
      </div>

      {/* Daftar 10 Kosakata */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-2xl font-extrabold">
            Kosakata Bab {lesson.chapter} ({lesson.words.length} Kata)
          </h2>
          <span className="text-xs text-slate-500">Klik tombol speaker untuk mendengar pelafalan</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {lesson.words.map((w) => (
            <WordCard
              key={w.id}
              word={w}
              learned={learnedWords.includes(w.id)}
              onToggleLearned={handleToggle}
            />
          ))}
        </div>
      </section>

      {/* Percakapan Singkat */}
      <section className="rounded-3xl bg-white p-6 shadow-soft">
        <p className="font-bold text-orange-600">💬 PERCAKAPAN SINGKAT (HIWAR)</p>
        <h3 className="text-xl font-extrabold">Ayo Praktikkan Kalimatnya!</h3>
        <div className="mt-4 space-y-3">
          {lesson.dialogues.map((d, idx) => (
            <div
              key={idx}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-cream p-4"
            >
              <div>
                <span className="rounded-full bg-orange-200 px-2.5 py-0.5 text-xs font-extrabold text-ink">
                  {d.speaker}
                </span>
                <p className="mt-1 font-bold text-ink">{d.meaning}</p>
                <p className="text-xs text-slate-500">{d.pronunciation}</p>
              </div>
              <div className="flex items-center gap-3">
                <p className="arabic text-2xl font-bold text-ink">{d.arabic}</p>
                <button
                  onClick={() => speakArabic(d.arabic)}
                  className="grid h-10 w-10 place-items-center rounded-full bg-sky text-ink hover:scale-105"
                  aria-label="Dengarkan percakapan"
                >
                  <Volume2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Tombol Aksi Lanjut ke Game & Evaluasi Bab Ini */}
      <div className="flex flex-wrap gap-3 pt-2">
        <Link
          href={`/permainan?bab=${lesson.slug}`}
          className="rounded-full bg-ink px-6 py-3 font-bold text-white shadow-sm hover:opacity-95"
        >
          🎮 Main Game Bab {lesson.chapter}
        </Link>
        <Link
          href={`/kuis?bab=${lesson.slug}`}
          className="rounded-full bg-mango px-6 py-3 font-bold text-ink shadow-sm hover:brightness-95"
        >
          📝 Kerjakan Evaluasi Bab {lesson.chapter}
        </Link>
      </div>
    </div>
  );
}
