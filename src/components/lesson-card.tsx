import Link from "next/link";
import type { Lesson } from "@/lib/data";

export function LessonCard({ lesson, learnedCount = 0 }: { lesson: Lesson; learnedCount?: number }) {
  const total = lesson.words.length;
  const pct = Math.round((learnedCount / total) * 100);

  return (
    <Link
      href={`/belajar/${lesson.slug}`}
      className="group flex flex-col justify-between rounded-[2rem] border border-white bg-white p-4 shadow-soft transition hover:-translate-y-1 hover:shadow-lg"
    >
      <div>
        <div className={`${lesson.color} relative mb-3 grid aspect-[16/9] place-items-center rounded-3xl text-6xl`}>
          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-extrabold text-ink">
            Bab {lesson.chapter}
          </span>
          {lesson.emoji}
        </div>
        <p className="arabic text-right text-xl font-bold text-slate-700">{lesson.arabic}</p>
        <h3 className="mt-1 text-xl font-extrabold">{lesson.title}</h3>
        <p className="text-sm text-slate-500">{lesson.subtitle}</p>
      </div>

      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between text-xs font-bold text-slate-500">
          <span>{total} kosakata · 5 soal evaluasi</span>
          <span className="text-orange-600">{learnedCount}/{total} dihafal</span>
        </div>
        <div className="mb-3 h-2 overflow-hidden rounded-full bg-orange-100">
          <div
            className="h-full rounded-full bg-emerald-400 transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-orange-600">Buka materi & evaluasi</span>
          <span className="grid h-8 w-8 place-items-center rounded-full bg-mango transition group-hover:translate-x-1">
            →
          </span>
        </div>
      </div>
    </Link>
  );
}
