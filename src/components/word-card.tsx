"use client";
import { Volume2, CheckCircle2 } from "lucide-react";
import { speakArabic, type WordItem } from "@/lib/data";

export function WordCard({
  word,
  learned = false,
  onToggleLearned
}: {
  word: WordItem;
  learned?: boolean;
  onToggleLearned?: (id: string) => void;
}) {
  return (
    <div
      className={`flex flex-col justify-between rounded-2xl border p-4 shadow-sm transition ${
        learned ? "border-emerald-300 bg-emerald-50/50" : "border-orange-100 bg-white"
      }`}
    >
      <div className="flex items-center gap-3">
        <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-orange-50 text-3xl">
          {word.emoji}
        </div>
        <div className="min-w-0 flex-1">
          <p className="arabic text-2xl font-bold text-ink">{word.arabic}</p>
          <p className="font-bold text-ink">
            {word.meaning}{" "}
            <span className="text-xs font-normal text-slate-500">· {word.pronunciation}</span>
          </p>
        </div>
        <button
          onClick={() => speakArabic(word.arabic)}
          aria-label="Dengarkan pelafalan"
          title="Dengarkan pelafalan"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-sky text-ink transition hover:scale-105"
        >
          <Volume2 size={19} />
        </button>
      </div>

      {word.exampleArabic && (
        <div className="mt-3 rounded-xl bg-cream px-3 py-2 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-500">{word.exampleMeaning}</span>
            <button
              onClick={() => speakArabic(word.exampleArabic!)}
              className="arabic text-base font-bold text-orange-700 hover:underline"
            >
              {word.exampleArabic}
            </button>
          </div>
        </div>
      )}

      {onToggleLearned && (
        <button
          onClick={() => onToggleLearned(word.id)}
          className={`mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl py-1.5 text-xs font-bold transition ${
            learned
              ? "bg-emerald-500 text-white"
              : "bg-orange-50 text-slate-600 hover:bg-orange-100"
          }`}
        >
          <CheckCircle2 size={15} />
          {learned ? "Sudah Dihafal" : "Tandai Sudah Hafal"}
        </button>
      )}
    </div>
  );
}
