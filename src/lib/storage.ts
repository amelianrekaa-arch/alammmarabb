"use client";

import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export type LocalProgress = {
  learnedWords: string[];
  quizResults: {
    slug: string;
    title: string;
    score: number;
    correct: number;
    total: number;
    date: string;
  }[];
  gameResults: {
    gameType: string;
    lessonSlug: string;
    score: number;
    stars: number;
    date: string;
  }[];
};

const STORAGE_KEY = "alami-al-arabi-progress-v2";

export function getLocalProgress(): LocalProgress {
  if (typeof window === "undefined") {
    return { learnedWords: [], quizResults: [], gameResults: [] };
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { learnedWords: [], quizResults: [], gameResults: [] };
    return JSON.parse(raw);
  } catch {
    return { learnedWords: [], quizResults: [], gameResults: [] };
  }
}

export function saveLocalProgress(data: LocalProgress) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export async function toggleLearnedWord(wordId: string, lessonSlug: string) {
  const current = getLocalProgress();
  const exists = current.learnedWords.includes(wordId);
  const updatedWords = exists
    ? current.learnedWords.filter((id) => id !== wordId)
    : [...current.learnedWords, wordId];

  const next: LocalProgress = { ...current, learnedWords: updatedWords };
  saveLocalProgress(next);

  if (isSupabaseConfigured()) {
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const chapterWords = updatedWords.filter((w) => w.startsWith(lessonSlug.slice(0, 3)));
        const stars = chapterWords.length >= 10 ? 3 : chapterWords.length >= 5 ? 2 : chapterWords.length >= 1 ? 1 : 0;
        await supabase.from("progress").upsert({
          user_id: user.id,
          lesson_slug: lessonSlug,
          completed: chapterWords.length >= 8,
          stars,
          learned_words: chapterWords,
          updated_at: new Date().toISOString()
        }, { onConflict: "user_id,lesson_slug" });
      }
    } catch {
      // Fallback ke localStorage saja jika offline
    }
  }
  return next;
}

export async function recordQuizAttempt(params: {
  slug: string;
  title: string;
  score: number;
  correct: number;
  total: number;
}) {
  const current = getLocalProgress();
  const entry = { ...params, date: new Date().toISOString() };
  const next: LocalProgress = {
    ...current,
    quizResults: [entry, ...current.quizResults].slice(0, 50)
  };
  saveLocalProgress(next);

  if (isSupabaseConfigured()) {
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from("quiz_attempts").insert({
          user_id: user.id,
          quiz_slug: params.slug,
          quiz_title: params.title,
          score: params.score,
          correct_count: params.correct,
          total_questions: params.total
        });
      }
    } catch {
      // Abaikan jika gagal koneksi cloud
    }
  }
  return next;
}

export async function recordGameScore(params: {
  gameType: string;
  lessonSlug: string;
  score: number;
  stars: number;
}) {
  const current = getLocalProgress();
  const entry = { ...params, date: new Date().toISOString() };
  const next: LocalProgress = {
    ...current,
    gameResults: [entry, ...current.gameResults].slice(0, 50)
  };
  saveLocalProgress(next);

  if (isSupabaseConfigured()) {
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from("game_scores").insert({
          user_id: user.id,
          game_type: params.gameType,
          lesson_slug: params.lessonSlug,
          score: params.score,
          stars_earned: params.stars
        });
      }
    } catch {
      // Abaikan jika offline
    }
  }
  return next;
}
