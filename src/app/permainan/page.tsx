"use client";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Volume2, RotateCcw, Sparkles } from "lucide-react";
import { lessons, speakArabic, type WordItem } from "@/lib/data";
import { recordGameScore } from "@/lib/storage";

type GameMode = "tebak-gambar" | "cocok-kartu" | "tebak-suara" | "susun-kata";

function GamesContent() {
  const searchParams = useSearchParams();
  const initialBab = searchParams.get("bab") || "all";

  const [selectedBab, setSelectedBab] = useState<string>(initialBab);
  const [mode, setMode] = useState<GameMode>("tebak-gambar");

  const pool: (WordItem & { theme: string })[] = useMemo(() => {
    if (selectedBab === "all") {
      return lessons.flatMap((l) => l.words.map((w) => ({ ...w, theme: l.title })));
    }
    const found = lessons.find((l) => l.slug === selectedBab);
    return found ? found.words.map((w) => ({ ...w, theme: found.title })) : [];
  }, [selectedBab]);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <p className="font-bold text-orange-600">🎮 ARENA PERMAINAN EDUKATIF</p>
        <h1 className="text-4xl font-extrabold">Belajar Sambil Bermain!</h1>
        <p className="mt-1 text-slate-500">
          Pilih bab materi dan jenis permainan yang kamu sukai untuk mengumpulkan bintang.
        </p>
      </div>

      {/* Filter Bab */}
      <div className="rounded-3xl bg-white p-4 shadow-sm">
        <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-slate-400">
          1. Pilih Materi Bab
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedBab("all")}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
              selectedBab === "all" ? "bg-ink text-white" : "bg-cream hover:bg-orange-100"
            }`}
          >
            🌟 Semua Bab (50 Kata)
          </button>
          {lessons.map((l) => (
            <button
              key={l.slug}
              onClick={() => setSelectedBab(l.slug)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                selectedBab === l.slug ? "bg-ink text-white" : "bg-cream hover:bg-orange-100"
              }`}
            >
              {l.emoji} Bab {l.chapter}
            </button>
          ))}
        </div>

        {/* Pilih Jenis Permainan */}
        <p className="mb-2 mt-4 text-xs font-extrabold uppercase tracking-wider text-slate-400">
          2. Pilih Jenis Permainan
        </p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            { id: "tebak-gambar", icon: "🖼️", label: "Tebak Gambar" },
            { id: "cocok-kartu", icon: "🃏", label: "Cocok Kartu" },
            { id: "tebak-suara", icon: "🔊", label: "Tebak Suara" },
            { id: "susun-kata", icon: "🧩", label: "Susun Huruf" }
          ].map((g) => (
            <button
              key={g.id}
              onClick={() => setMode(g.id as GameMode)}
              className={`flex flex-col items-center rounded-2xl border-2 p-3 text-center transition ${
                mode === g.id
                  ? "border-orange-400 bg-orange-50 font-extrabold text-ink"
                  : "border-slate-100 bg-cream/60 font-bold text-slate-600 hover:border-orange-200"
              }`}
            >
              <span className="text-2xl">{g.icon}</span>
              <span className="mt-1 text-xs">{g.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Render Game Aktif */}
      {mode === "tebak-gambar" && <TebakGambarGame key={`tg-${selectedBab}`} pool={pool} bab={selectedBab} />}
      {mode === "cocok-kartu" && <CocokKartuGame key={`ck-${selectedBab}`} pool={pool} bab={selectedBab} />}
      {mode === "tebak-suara" && <TebakSuaraGame key={`ts-${selectedBab}`} pool={pool} bab={selectedBab} />}
      {mode === "susun-kata" && <SusunHurufGame key={`sh-${selectedBab}`} pool={pool} bab={selectedBab} />}
    </div>
  );
}

/* GAME 1: TEBAK GAMBAR */
function TebakGambarGame({ pool, bab }: { pool: (WordItem & { theme: string })[]; bab: string }) {
  const [seed, setSeed] = useState(0);
  const questions = useMemo(() => [...pool].sort(() => Math.random() - 0.5).slice(0, 8), [pool, seed]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const q = questions[index];
  const options = useMemo(() => {
    if (!q) return [];
    const others = pool.filter((x) => x.id !== q.id).sort(() => Math.random() - 0.5).slice(0, 3);
    return [q, ...others].sort(() => Math.random() - 0.5);
  }, [q, pool]);

  function handleAnswer(arabic: string) {
    if (selected || done) return;
    setSelected(arabic);
    if (arabic === q.arabic) setScore((s) => s + 1);
  }

  async function handleNext() {
    if (index === questions.length - 1) {
      setDone(true);
      const stars = score >= 7 ? 3 : score >= 4 ? 2 : 1;
      await recordGameScore({ gameType: "Tebak Gambar", lessonSlug: bab, score: score * 10, stars });
      return;
    }
    setIndex((i) => i + 1);
    setSelected(null);
  }

  if (done) {
    return (
      <GameCompleteCard
        title="Selesai Tebak Gambar!"
        scoreText={`Benar ${score} dari ${questions.length} soal`}
        onRestart={() => {
          setSeed((s) => s + 1);
          setIndex(0);
          setSelected(null);
          setScore(0);
          setDone(false);
        }}
      />
    );
  }

  return (
    <div className="rounded-[2rem] bg-white p-6 shadow-soft md:p-8">
      <div className="mb-4 flex justify-between text-sm font-bold">
        <span>Soal {index + 1} / {questions.length}</span>
        <span>⭐ {score * 10} poin</span>
      </div>
      <div className="my-6 text-center">
        <div className="text-7xl">{q.emoji}</div>
        <h2 className="mt-3 text-2xl font-extrabold">Apa Bahasa Arabnya?</h2>
        <p className="text-slate-500">({q.meaning})</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {options.map((o) => {
          const isCorrect = o.arabic === q.arabic;
          const isChosen = selected === o.arabic;
          return (
            <button
              key={o.id}
              onClick={() => handleAnswer(o.arabic)}
              className={`rounded-2xl border-2 p-4 text-center transition ${
                selected
                  ? isCorrect
                    ? "border-emerald-400 bg-emerald-50"
                    : isChosen
                    ? "border-red-300 bg-red-50"
                    : "border-orange-100 bg-cream opacity-60"
                  : "border-orange-100 bg-cream hover:border-orange-300"
              }`}
            >
              <span className="arabic block text-2xl font-bold">{o.arabic}</span>
              <span className="text-xs text-slate-500">{o.pronunciation}</span>
            </button>
          );
        })}
      </div>
      {selected && (
        <div className="mt-5 space-y-3">
          <div className={`rounded-2xl p-3 text-center text-sm font-bold ${selected === q.arabic ? "bg-emerald-50 text-emerald-700" : "bg-orange-50 text-orange-700"}`}>
            {selected === q.arabic ? "🎉 Benar sekali!" : `💪 Jawaban benar: ${q.arabic} (${q.pronunciation})`}
            <button onClick={() => speakArabic(q.arabic)} className="ml-2 underline">
              Dengarkan
            </button>
          </div>
          <button onClick={handleNext} className="w-full rounded-full bg-ink py-3 font-bold text-white">
            {index === questions.length - 1 ? "Lihat Hasil" : "Soal Berikutnya →"}
          </button>
        </div>
      )}
    </div>
  );
}

/* GAME 2: COCOK KARTU (MEMORY MATCH) */
function CocokKartuGame({ pool, bab }: { pool: (WordItem & { theme: string })[]; bab: string }) {
  const [seed, setSeed] = useState(0);
  const cards = useMemo(() => {
    const picked = [...pool].sort(() => Math.random() - 0.5).slice(0, 6);
    const pairs = picked.flatMap((w) => [
      { uid: `${w.id}-ar`, pairId: w.id, type: "ar", label: w.arabic, sub: w.pronunciation },
      { uid: `${w.id}-id`, pairId: w.id, type: "id", label: w.emoji, sub: w.meaning }
    ]);
    return pairs.sort(() => Math.random() - 0.5);
  }, [pool, seed]);

  const [flipped, setFlipped] = useState<string[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);

  useEffect(() => {
    if (flipped.length === 2) {
      const [a, b] = flipped;
      const cardA = cards.find((c) => c.uid === a);
      const cardB = cards.find((c) => c.uid === b);
      setMoves((m) => m + 1);
      if (cardA && cardB && cardA.pairId === cardB.pairId) {
        const nextMatched = [...matched, cardA.pairId];
        setMatched(nextMatched);
        setFlipped([]);
        if (nextMatched.length === 6) {
          recordGameScore({ gameType: "Cocok Kartu", lessonSlug: bab, score: Math.max(30, 100 - moves * 3), stars: 3 });
        }
      } else {
        const t = setTimeout(() => setFlipped([]), 800);
        return () => clearTimeout(t);
      }
    }
  }, [flipped, cards, matched, bab, moves]);

  function handleFlip(uid: string, pairId: string, type: string, label: string) {
    if (flipped.length === 2 || flipped.includes(uid) || matched.includes(pairId)) return;
    if (type === "ar") speakArabic(label);
    setFlipped((f) => [...f, uid]);
  }

  if (matched.length === 6) {
    return (
      <GameCompleteCard
        title="Semua Kartu Cocok!"
        scoreText={`Selesai dalam ${moves} langkah percobaan`}
        onRestart={() => {
          setSeed((s) => s + 1);
          setFlipped([]);
          setMatched([]);
          setMoves(0);
        }}
      />
    );
  }

  return (
    <div className="rounded-[2rem] bg-white p-6 shadow-soft md:p-8">
      <div className="mb-4 flex items-center justify-between text-sm font-bold">
        <span>Pasangan ditemukan: {matched.length} / 6</span>
        <span>Langkah: {moves}</span>
      </div>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {cards.map((c) => {
          const isOpen = flipped.includes(c.uid) || matched.includes(c.pairId);
          return (
            <button
              key={c.uid}
              onClick={() => handleFlip(c.uid, c.pairId, c.type, c.label)}
              className={`flex h-24 flex-col items-center justify-center rounded-2xl border-2 p-2 transition ${
                matched.includes(c.pairId)
                  ? "border-emerald-400 bg-emerald-50"
                  : isOpen
                  ? "border-orange-400 bg-cream"
                  : "border-orange-200 bg-mango/60 hover:bg-mango"
              }`}
            >
              {isOpen ? (
                <>
                  <span className={c.type === "ar" ? "arabic text-xl font-bold" : "text-3xl"}>
                    {c.label}
                  </span>
                  <span className="mt-1 text-[11px] font-bold text-slate-600">{c.sub}</span>
                </>
              ) : (
                <span className="text-2xl">❓</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* GAME 3: TEBAK SUARA (LISTENING) */
function TebakSuaraGame({ pool, bab }: { pool: (WordItem & { theme: string })[]; bab: string }) {
  const [seed, setSeed] = useState(0);
  const questions = useMemo(() => [...pool].sort(() => Math.random() - 0.5).slice(0, 6), [pool, seed]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const q = questions[index];
  const options = useMemo(() => {
    if (!q) return [];
    const others = pool.filter((x) => x.id !== q.id).sort(() => Math.random() - 0.5).slice(0, 3);
    return [q, ...others].sort(() => Math.random() - 0.5);
  }, [q, pool]);

  if (done) {
    return (
      <GameCompleteCard
        title="Pendengaran Tajam!"
        scoreText={`Kamu menebak ${score} dari ${questions.length} suara dengan benar`}
        onRestart={() => {
          setSeed((s) => s + 1);
          setIndex(0);
          setSelected(null);
          setScore(0);
          setDone(false);
        }}
      />
    );
  }

  return (
    <div className="rounded-[2rem] bg-white p-6 text-center shadow-soft md:p-8">
      <div className="mb-4 flex justify-between text-sm font-bold">
        <span>Suara {index + 1} / {questions.length}</span>
        <span>⭐ {score * 15} poin</span>
      </div>
      <h2 className="text-xl font-extrabold">Dengarkan Suara Arab, lalu Pilih Artinya!</h2>
      <button
        onClick={() => speakArabic(q.arabic)}
        className="mx-auto my-6 flex items-center gap-3 rounded-full bg-sky px-8 py-4 text-lg font-extrabold text-ink shadow-md transition hover:scale-105"
      >
        <Volume2 size={26} /> Putar Suara
      </button>

      <div className="grid grid-cols-2 gap-3">
        {options.map((o) => (
          <button
            key={o.id}
            onClick={() => {
              if (selected) return;
              setSelected(o.id);
              if (o.id === q.id) setScore((s) => s + 1);
            }}
            className={`rounded-2xl border-2 p-4 transition ${
              selected
                ? o.id === q.id
                  ? "border-emerald-400 bg-emerald-50"
                  : selected === o.id
                  ? "border-red-300 bg-red-50"
                  : "border-orange-100 bg-cream opacity-60"
                : "border-orange-100 bg-cream hover:border-orange-300"
            }`}
          >
            <span className="block text-3xl">{o.emoji}</span>
            <span className="mt-1 block font-bold">{o.meaning}</span>
          </button>
        ))}
      </div>

      {selected && (
        <div className="mt-5 space-y-3">
          <p className="text-sm font-bold text-slate-700">
            Kata yang diucapkan: <span className="arabic text-xl">{q.arabic}</span> ({q.pronunciation})
          </p>
          <button
            onClick={async () => {
              if (index === questions.length - 1) {
                setDone(true);
                await recordGameScore({ gameType: "Tebak Suara", lessonSlug: bab, score: score * 15, stars: score >= 5 ? 3 : 2 });
              } else {
                setIndex((i) => i + 1);
                setSelected(null);
              }
            }}
            className="w-full rounded-full bg-ink py-3 font-bold text-white"
          >
            {index === questions.length - 1 ? "Selesai" : "Lanjut →"}
          </button>
        </div>
      )}
    </div>
  );
}

/* GAME 4: SUSUN HURUF HIJAIYAH */
function SusunHurufGame({ pool, bab }: { pool: (WordItem & { theme: string })[]; bab: string }) {
  const [seed, setSeed] = useState(0);
  const questions = useMemo(() => [...pool].sort(() => Math.random() - 0.5).slice(0, 5), [pool, seed]);
  const [index, setIndex] = useState(0);
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const q = questions[index];
  const units = useMemo(() => {
    if (!q) return [];
    const matches = q.arabic.match(/[\u0621-\u064A][\u064B-\u0652\u0670]*/g) || [];
    return matches;
  }, [q]);

  const shuffled = useMemo(() => {
    return units
      .map((char, idx) => ({ char, idx }))
      .sort(() => Math.random() - 0.5);
  }, [units]);

  const builtWord = pickedIndices.map((idx) => units[idx]).join("");
  const isComplete = pickedIndices.length === units.length;
  const isCorrect = builtWord === units.join("");

  if (done) {
    return (
      <GameCompleteCard
        title="Hebat! Susun Huruf Selesai"
        scoreText={`Berhasil menyusun ${score} dari ${questions.length} kata Arab`}
        onRestart={() => {
          setSeed((s) => s + 1);
          setIndex(0);
          setPickedIndices([]);
          setScore(0);
          setDone(false);
        }}
      />
    );
  }

  return (
    <div className="rounded-[2rem] bg-white p-6 text-center shadow-soft md:p-8">
      <div className="mb-4 flex justify-between text-sm font-bold">
        <span>Kata {index + 1} / {questions.length}</span>
        <span>⭐ {score * 20} poin</span>
      </div>
      <div className="text-6xl">{q.emoji}</div>
      <h2 className="mt-2 text-2xl font-extrabold">Susun Huruf untuk: {q.meaning}</h2>
      <p className="text-xs text-slate-500">Pelafalan: {q.pronunciation}</p>

      {/* Kotak jawaban */}
      <div className="arabic my-6 flex min-h-[4.5rem] items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-orange-300 bg-cream p-4 text-3xl font-bold">
        {pickedIndices.length === 0 ? (
          <span className="font-sans text-sm font-normal text-slate-400">
            Klik huruf-huruf di bawah secara berurutan
          </span>
        ) : (
          pickedIndices.map((idx, i) => (
            <span key={i} className="rounded-xl bg-white px-3 py-1 shadow-sm">
              {units[idx]}
            </span>
          ))
        )}
      </div>

      {/* Pilihan huruf acak */}
      <div className="arabic flex flex-wrap justify-center gap-3">
        {shuffled.map((item) => {
          const used = pickedIndices.includes(item.idx);
          return (
            <button
              key={item.idx}
              disabled={used}
              onClick={() => {
                const next = [...pickedIndices, item.idx];
                setPickedIndices(next);
                if (next.length === units.length) {
                  const assembled = next.map((i) => units[i]).join("");
                  if (assembled === units.join("")) {
                    setScore((s) => s + 1);
                    speakArabic(q.arabic);
                  }
                }
              }}
              className={`h-14 w-14 rounded-2xl border-2 text-2xl font-bold transition ${
                used
                  ? "border-slate-100 bg-slate-100 text-slate-300"
                  : "border-orange-200 bg-mango/50 hover:scale-105 hover:bg-mango"
              }`}
            >
              {item.char}
            </button>
          );
        })}
      </div>

      {!isComplete && pickedIndices.length > 0 && (
        <button
          onClick={() => setPickedIndices([])}
          className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-orange-600"
        >
          <RotateCcw size={14} /> Ulangi susunan kata ini
        </button>
      )}

      {isComplete && (
        <div className="mt-5 space-y-3">
          <div className={`rounded-2xl p-3 text-sm font-bold ${isCorrect ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-600"}`}>
            {isCorrect ? `🎉 Tepat! ${q.arabic}` : `Belum tepat. Susunan benar: ${q.arabic}`}
          </div>
          <button
            onClick={async () => {
              if (index === questions.length - 1) {
                setDone(true);
                await recordGameScore({ gameType: "Susun Huruf", lessonSlug: bab, score: score * 20, stars: score >= 4 ? 3 : 2 });
              } else {
                setIndex((i) => i + 1);
                setPickedIndices([]);
              }
            }}
            className="w-full rounded-full bg-ink py-3 font-bold text-white"
          >
            {index === questions.length - 1 ? "Lihat Skor Akhir" : "Kata Berikutnya →"}
          </button>
        </div>
      )}
    </div>
  );
}

function GameCompleteCard({
  title,
  scoreText,
  onRestart
}: {
  title: string;
  scoreText: string;
  onRestart: () => void;
}) {
  return (
    <div className="rounded-[2rem] bg-white p-8 text-center shadow-soft">
      <div className="text-7xl">🏆</div>
      <h2 className="mt-3 text-3xl font-extrabold">{title}</h2>
      <p className="mt-2 text-lg font-bold text-orange-600">{scoreText}</p>
      <p className="mt-1 text-sm text-slate-500">
        Skor otomatis tersimpan ke Dashboard Siswa & Guru!
      </p>
      <button
        onClick={onRestart}
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-ink px-7 py-3 font-bold text-white"
      >
        <Sparkles size={18} /> Main Lagi
      </button>
    </div>
  );
}

export default function GamesPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center font-bold">Memuat arena permainan...</div>}>
      <GamesContent />
    </Suspense>
  );
}
