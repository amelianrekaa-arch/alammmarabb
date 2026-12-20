import { getLesson, type Word } from "./lessons";
import { pick, shuffle } from "./arabic";

export type QType = "ar2id" | "id2ar" | "pic2ar" | "listen2id";
export type Question = {
  id: string; type: QType; wordId: string; prompt: string;
  showArabic?: string; emoji?: string; speak?: string;
  options: string[]; optionsArabic: boolean; answer: string;
};

export function makeQuestion(word: Word, pool: Word[], type: QType): Question {
  const arabicOptions = type === "id2ar" || type === "pic2ar";
  const key = (w: Word) => (arabicOptions ? w.arabic : w.meaning);
  const distractors: string[] = [];
  for (const w of shuffle(pool)) {
    if (w.id === word.id || w.emoji === word.emoji || w.meaning === word.meaning) continue;
    const k = key(w);
    if (k !== key(word) && !distractors.includes(k)) distractors.push(k);
    if (distractors.length === 3) break;
  }
  const base = { id: `${word.id}:${type}`, type, wordId: word.id, answer: key(word), optionsArabic: arabicOptions, options: shuffle([key(word), ...distractors]) };
  switch (type) {
    case "ar2id": return { ...base, prompt: "Apa arti kata ini?", showArabic: word.arabic };
    case "id2ar": return { ...base, prompt: `Mana bahasa Arab dari “${word.meaning}”?` };
    case "pic2ar": return { ...base, prompt: "Gambar ini dalam bahasa Arab adalah …", emoji: word.emoji };
    default: return { ...base, prompt: "Dengarkan, lalu pilih artinya!", speak: word.arabic };
  }
}

/** 10 soal evaluasi bab: 4 Arab→arti, 3 arti→Arab, 3 gambar→Arab (tanpa audio agar adil di semua perangkat). */
export function buildEvaluation(chapterId: string, count = 10): Question[] {
  const lesson = getLesson(chapterId)!;
  const words = lesson.words;
  const picWords = words.filter((w) => w.pic);
  const types: QType[] = ["pic2ar", "pic2ar", "pic2ar", "ar2id", "ar2id", "ar2id", "ar2id", "id2ar", "id2ar", "id2ar"];
  const used = new Set<string>();
  // Soal bergambar dipilih lebih dulu agar kata bergambar jelas tidak habis dipakai tipe lain.
  const built = types.slice(0, count).map((t) => {
    const source = t === "pic2ar" ? picWords : words;
    const free = source.filter((w) => !used.has(w.id));
    const w = pick(free.length ? free : source, 1)[0];
    used.add(w.id);
    return makeQuestion(w, words, t);
  });
  return shuffle(built);
}
