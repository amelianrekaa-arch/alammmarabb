import { allWords, getWord, lessons } from "./lessons";
import type { Attempt, StudentData } from "./types";

export const KKM = 70; // Kriteria Ketuntasan Minimal evaluasi
export const pct = (a: Attempt) => (a.total ? Math.round((a.score / a.total) * 100) : 0);
export const DAY = 864e5;

export function chapterStat(sd: StudentData, chapterId: string) {
  const ch = lessons.find((l) => l.id === chapterId)!;
  const viewed = ch.words.filter((w) => sd.progress.viewed.includes(w.id)).length;
  const evals = sd.attempts.filter((a) => a.kind === "evaluation" && a.chapterId === chapterId);
  const best = evals.length ? Math.max(...evals.map(pct)) : null;
  return { viewed, total: ch.words.length, completed: sd.progress.completed.includes(chapterId), best, tries: evals.length, passed: best !== null && best >= KKM };
}

export function lastActive(sd: StudentData): number | null {
  const ts = sd.attempts.map((a) => Date.parse(a.at));
  if (sd.progress.updatedAt) ts.push(Date.parse(sd.progress.updatedAt));
  const v = ts.filter((x) => !Number.isNaN(x));
  return v.length ? Math.max(...v) : null;
}

export function summarize(sd: StudentData) {
  const per = lessons.map((l) => ({ id: l.id, ...chapterStat(sd, l.id) }));
  const scored = per.filter((p) => p.best !== null);
  const evalAvg = scored.length ? Math.round(scored.reduce((s, p) => s + (p.best as number), 0) / scored.length) : null;
  const la = lastActive(sd);
  const inactiveDays = la === null ? null : Math.floor((Date.now() - la) / DAY);
  const needsAttention = la === null || (inactiveDays ?? 0) >= 7 || (evalAvg !== null && evalAvg < KKM);
  return {
    per, evalAvg, la, inactiveDays, needsAttention,
    stars: sd.progress.stars,
    completed: per.filter((p) => p.completed).length,
    viewedWords: per.reduce((s, p) => s + p.viewed, 0),
    passed: per.filter((p) => p.passed).length,
    games: sd.attempts.filter((a) => a.kind === "game").length,
    reason: la === null ? "Belum pernah belajar" : (inactiveDays ?? 0) >= 7 ? `Tidak aktif ${inactiveDays} hari` : evalAvg !== null && evalAvg < KKM ? `Rata-rata evaluasi ${evalAvg}` : ""
  };
}

const dayKey = (t: number) => { const d = new Date(t); return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`; };
export function streak(attempts: Attempt[]): number {
  const days = new Set(attempts.map((a) => dayKey(Date.parse(a.at))));
  let n = 0, t = Date.now();
  if (!days.has(dayKey(t))) t -= DAY; // hari ini belum main → hitung dari kemarin
  while (days.has(dayKey(t))) { n++; t -= DAY; }
  return n;
}

const LEVELS = [
  { at: 0, name: "Penjelajah Pemula" }, { at: 40, name: "Petualang Cilik" }, { at: 120, name: "Pemburu Kata" },
  { at: 250, name: "Pendekar Arab" }, { at: 450, name: "Ahli Bahasa" }, { at: 700, name: "Master Arabi" }
];
export function level(stars: number) {
  let i = 0;
  LEVELS.forEach((l, k) => { if (stars >= l.at) i = k; });
  const next = LEVELS[i + 1];
  return { n: i + 1, name: LEVELS[i].name, from: LEVELS[i].at, next: next ? next.at : null };
}

export function badges(sd: StudentData) {
  const evals = sd.attempts.filter((a) => a.kind === "evaluation");
  const games = sd.attempts.filter((a) => a.kind === "game");
  const done = sd.progress.completed.length;
  return [
    { id: "first", emoji: "🌱", title: "Langkah Pertama", desc: "Membuka kartu kosakata", earned: sd.progress.viewed.length > 0 },
    { id: "chapter", emoji: "📖", title: "Rajin Membaca", desc: "Menyelesaikan 1 dunia", earned: done >= 1 },
    { id: "pass", emoji: "🎓", title: "Lulus Evaluasi", desc: `Nilai evaluasi ≥ ${KKM}`, earned: evals.some((a) => pct(a) >= KKM) },
    { id: "perfect", emoji: "💯", title: "Nilai Sempurna", desc: "Nilai evaluasi 100", earned: evals.some((a) => pct(a) === 100) },
    { id: "gamer", emoji: "🎮", title: "Jagoan Game", desc: "Main 5 permainan", earned: games.length >= 5 },
    { id: "memory", emoji: "🧠", title: "Ahli Memori", desc: "Kartu memori nilai penuh", earned: games.some((a) => a.game === "memory" && a.score === a.total && a.total > 0) },
    { id: "streak", emoji: "🔥", title: "Rajin 3 Hari", desc: "Belajar 3 hari berturut-turut", earned: streak(sd.attempts) >= 3 },
    { id: "stars", emoji: "⭐", title: "Seratus Bintang", desc: "Kumpulkan 100 bintang", earned: sd.progress.stars >= 100 },
    { id: "world", emoji: "🌍", title: "Penjelajah Dunia", desc: `Selesaikan semua ${lessons.length} dunia`, earned: done >= lessons.length }
  ];
}

export function hardWords(list: StudentData[], limit = 8) {
  const count = new Map<string, number>();
  list.forEach((s) => s.attempts.forEach((a) => a.wrong.forEach((id) => count.set(id, (count.get(id) ?? 0) + 1))));
  return [...count.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit)
    .map(([id, n]) => ({ word: getWord(id)!, n })).filter((x) => x.word);
}

export function chapterClassStats(list: StudentData[]) {
  return lessons.map((l) => {
    const stats = list.map((s) => chapterStat(s, l.id));
    const taken = stats.filter((s) => s.best !== null);
    return {
      chapter: l,
      takers: taken.length,
      avg: taken.length ? Math.round(taken.reduce((s, x) => s + (x.best as number), 0) / taken.length) : null,
      passRate: taken.length ? Math.round((taken.filter((x) => x.passed).length / taken.length) * 100) : null,
      completed: stats.filter((s) => s.completed).length
    };
  });
}

export const totalWords = allWords.length;
export const fmtDate = (t: number | null) =>
  t === null ? "—" : new Date(t).toLocaleDateString("id-ID", { day: "numeric", month: "short" });
export const fmtDateTime = (iso: string) =>
  new Date(iso).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
