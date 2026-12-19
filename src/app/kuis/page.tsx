"use client";
import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Volume2, CheckCircle, XCircle } from "lucide-react";
import { lessons, speakArabic, type QuizQuestion } from "@/lib/data";
import { recordQuizAttempt } from "@/lib/storage";

function QuizContent() {
  const searchParams = useSearchParams();
  const initialBab = searchParams.get("bab") || "school";

  const [selectedSlug, setSelectedSlug] = useState<string>(initialBab);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const activeLesson = useMemo(
    () => lessons.find((l) => l.slug === selectedSlug),
    [selectedSlug]
  );

  const questions: QuizQuestion[] = useMemo(() => {
    if (selectedSlug === "ujian-akhir") {
      return lessons.flatMap((l) => l.evaluations.slice(0, 2));
    }
    return activeLesson ? activeLesson.evaluations : [];
  }, [selectedSlug, activeLesson]);

  const title =
    selectedSlug === "ujian-akhir"
      ? "Ujian Gabungan Semua Bab (10 Soal)"
      : `Evaluasi ${activeLesson?.title || "Bab"}`;

  const correctCount = questions.filter((q) => answers[q.id] === q.answer).length;
  const finalScore = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;

  function changeBab(slug: string) {
    setSelectedSlug(slug);
    setAnswers({});
    setSubmitted(false);
  }

  async function handleSubmit() {
    setSubmitted(true);
    await recordQuizAttempt({
      slug: selectedSlug,
      title,
      score: finalScore,
      correct: correctCount,
      total: questions.length
    });
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <p className="font-bold text-orange-600">📝 EVALUASI PER BAB</p>
        <h1 className="text-4xl font-extrabold">Uji Pemahaman Materi</h1>
        <p className="mt-1 text-slate-500">
          Pilih bab yang ingin dievaluasi. Nilai evaluasi akan otomatis masuk ke raport siswa dan dashboard guru.
        </p>
      </div>

      {/* Selector Bab Evaluasi */}
      <div className="flex flex-wrap gap-2 rounded-3xl bg-white p-4 shadow-sm">
        {lessons.map((l) => (
          <button
            key={l.slug}
            onClick={() => changeBab(l.slug)}
            className={`rounded-full px-4 py-2 text-xs font-bold transition ${
              selectedSlug === l.slug
                ? "bg-ink text-white shadow-sm"
                : "bg-cream text-ink hover:bg-orange-100"
            }`}
          >
            {l.emoji} Evaluasi Bab {l.chapter}
          </button>
        ))}
        <button
          onClick={() => changeBab("ujian-akhir")}
          className={`rounded-full px-4 py-2 text-xs font-bold transition ${
            selectedSlug === "ujian-akhir"
              ? "bg-coral text-white shadow-sm"
              : "bg-orange-50 text-orange-700 hover:bg-orange-100"
          }`}
        >
          🏆 Ujian Semua Bab
        </button>
      </div>

      {/* Header Evaluasi Aktif */}
      <div className="rounded-3xl bg-gradient-to-r from-mango/70 to-cream p-5">
        <h2 className="text-2xl font-extrabold">{title}</h2>
        <p className="text-sm text-slate-600">
          Jumlah soal: {questions.length} pertanyaan · Jawab semua soal lalu klik &ldquo;Kumpulkan Evaluasi&rdquo;.
        </p>
      </div>

      {/* Daftar Soal */}
      <div className="space-y-4">
        {questions.map((q, idx) => {
          const userAns = answers[q.id];
          const isCorrect = userAns === q.answer;
          return (
            <section key={q.id} className="rounded-3xl bg-white p-6 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-lg font-extrabold">
                  {idx + 1}. {q.question}
                </h3>
                {q.arabicPrompt && (
                  <button
                    onClick={() => speakArabic(q.arabicPrompt!)}
                    className="flex shrink-0 items-center gap-1 rounded-full bg-sky px-3 py-1 text-xs font-bold text-ink"
                  >
                    <Volume2 size={14} /> Suara
                  </button>
                )}
              </div>

              {q.arabicPrompt && (
                <p className="arabic my-3 rounded-2xl bg-cream py-3 text-center text-3xl font-bold text-ink">
                  {q.arabicPrompt}
                </p>
              )}

              {q.emojiPrompt && (
                <div className="my-3 text-center text-6xl">{q.emojiPrompt}</div>
              )}

              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {q.choices.map((choice) => {
                  const chosen = userAns === choice;
                  const rightChoice = choice === q.answer;
                  let style = "border-slate-100 bg-cream/50 hover:border-orange-300";
                  if (!submitted && chosen) {
                    style = "border-orange-400 bg-orange-100";
                  } else if (submitted) {
                    if (rightChoice) style = "border-emerald-400 bg-emerald-50 text-emerald-900";
                    else if (chosen) style = "border-red-300 bg-red-50 text-red-800";
                    else style = "border-slate-100 opacity-60";
                  }

                  return (
                    <button
                      key={choice}
                      disabled={submitted}
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: choice }))}
                      className={`rounded-2xl border-2 p-3.5 text-center font-bold transition ${style}`}
                    >
                      <span className={/[\u0600-\u06FF]/.test(choice) ? "arabic text-2xl" : "text-base"}>
                        {choice}
                      </span>
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div
                  className={`mt-4 flex items-start gap-2 rounded-2xl p-3 text-sm font-bold ${
                    isCorrect ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
                  }`}
                >
                  {isCorrect ? <CheckCircle className="mt-0.5 shrink-0" size={18} /> : <XCircle className="mt-0.5 shrink-0" size={18} />}
                  <div>
                    <p>{isCorrect ? "Jawaban Benar!" : `Kurang tepat. Jawaban yang benar: ${q.answer}`}</p>
                    <p className="mt-0.5 font-normal text-slate-600">{q.explanation}</p>
                  </div>
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* Tombol Submit atau Kartu Hasil */}
      {!submitted ? (
        <button
          disabled={Object.keys(answers).length !== questions.length}
          onClick={handleSubmit}
          className="w-full rounded-full bg-ink py-4 text-lg font-extrabold text-white shadow-md transition hover:opacity-95 disabled:opacity-40"
        >
          Kumpulkan Evaluasi ({Object.keys(answers).length}/{questions.length} terjawab)
        </button>
      ) : (
        <div className="rounded-[2rem] bg-mint p-7 text-center shadow-soft">
          <div className="text-6xl">{finalScore >= 80 ? "🏆" : finalScore >= 60 ? "🌟" : "💪"}</div>
          <h2 className="mt-2 text-3xl font-extrabold">Nilai Evaluasimu: {finalScore} / 100</h2>
          <p className="mt-1 font-bold text-emerald-900">
            Benar {correctCount} dari {questions.length} soal · Predikat:{" "}
            {finalScore >= 85 ? "Mumtaz (Sangat Baik)" : finalScore >= 70 ? "Jayyid (Baik)" : "Perlu Latihan Lagi"}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              onClick={() => {
                setAnswers({});
                setSubmitted(false);
              }}
              className="rounded-full bg-ink px-6 py-2.5 font-bold text-white"
            >
              Ulangi Evaluasi Ini
            </button>
            <Link
              href="/dashboard"
              className="rounded-full bg-white px-6 py-2.5 font-bold text-ink shadow-sm"
            >
              Lihat Raport di Dashboard →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default function QuizPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center font-bold">Memuat lembar evaluasi...</div>}>
      <QuizContent />
    </Suspense>
  );
}
