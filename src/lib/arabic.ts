/** Hapus harakat, tanwin, syaddah, dan tatwil supaya tersisa huruf dasarnya. */
export const strip = (s: string) => s.replace(/[\u064B-\u065F\u0670\u0640]/g, "");
export const hasArabic = (s: string) => /[\u0600-\u06FF]/.test(s);

export function shuffle<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}
export const pick = <T,>(a: T[], n: number): T[] => shuffle(a).slice(0, n);
export const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : "id-" + Math.random().toString(36).slice(2) + Date.now().toString(36);

export function speak(text: string, rate = 0.75) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "ar-SA";
  u.rate = rate;
  const v = speechSynthesis.getVoices().find((x) => x.lang.toLowerCase().startsWith("ar"));
  if (v) u.voice = v;
  speechSynthesis.speak(u);
}
export const hasArabicVoice = () =>
  typeof window !== "undefined" && "speechSynthesis" in window &&
  speechSynthesis.getVoices().some((v) => v.lang.toLowerCase().startsWith("ar"));
