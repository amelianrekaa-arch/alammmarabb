"use client";
import { useEffect, useState } from "react";
import { lessons } from "@/lib/data";
import { LessonCard } from "@/components/lesson-card";
import { getLocalProgress } from "@/lib/storage";

export default function LearnPage() {
  const [learnedWords, setLearnedWords] = useState<string[]>([]);

  useEffect(() => {
    setLearnedWords(getLocalProgress().learnedWords);
  }, []);

  return (
    <div>
      <p className="font-bold text-orange-600">📚 MATERI PEMBELAJARAN PER BAB</p>
      <h1 className="text-4xl font-extrabold">Pilih Bab Belajarmu</h1>
      <p className="mb-7 mt-2 text-slate-500">
        Setiap bab berisi 10 kosakata berharakat, contoh kalimat, percakapan singkat, dan evaluasi khusus bab.
      </p>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {lessons.map((l) => {
          const count = l.words.filter((w) => learnedWords.includes(w.id)).length;
          return <LessonCard key={l.slug} lesson={l} learnedCount={count} />;
        })}
      </div>
    </div>
  );
}
