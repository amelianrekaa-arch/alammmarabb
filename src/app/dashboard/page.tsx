"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Download } from "lucide-react";
import { lessons } from "@/lib/data";
import { getLocalProgress, type LocalProgress } from "@/lib/storage";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

type StudentSummary = {
  id: string;
  name: string;
  className: string;
  learnedCount: number;
  avgScore: number;
  completedChapters: number;
  chapterScores: Record<string, number | null>;
};

const DEMO_STUDENTS: StudentSummary[] = [
  {
    id: "demo-1",
    name: "Ahmad Fauzan",
    className: "Kelas 3A",
    learnedCount: 42,
    avgScore: 92,
    completedChapters: 4,
    chapterScores: { school: 100, animals: 80, fruits: 100, family: 80, numbers: 100 }
  },
  {
    id: "demo-2",
    name: "Siti Aisyah",
    className: "Kelas 3A",
    learnedCount: 48,
    avgScore: 96,
    completedChapters: 5,
    chapterScores: { school: 100, animals: 100, fruits: 80, family: 100, numbers: 100 }
  },
  {
    id: "demo-3",
    name: "Muhammad Rizky",
    className: "Kelas 3A",
    learnedCount: 28,
    avgScore: 76,
    completedChapters: 3,
    chapterScores: { school: 80, animals: 80, fruits: 60, family: 80, numbers: null }
  },
  {
    id: "demo-4",
    name: "Fatimah Az-Zahra",
    className: "Kelas 3B",
    learnedCount: 35,
    avgScore: 84,
    completedChapters: 4,
    chapterScores: { school: 80, animals: 100, fruits: 80, family: 80, numbers: null }
  }
];

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<"student" | "teacher">("student");
  const [userName, setUserName] = useState<string>("Petualang Cilik");
  const [userClass, setUserClass] = useState<string>("Kelas 3A");
  const [localData, setLocalData] = useState<LocalProgress>({
    learnedWords: [],
    quizResults: [],
    gameResults: []
  });
  const [studentsList, setStudentsList] = useState<StudentSummary[]>(DEMO_STUDENTS);
  const [isCloudConnected, setIsCloudConnected] = useState(false);

  useEffect(() => {
    setLocalData(getLocalProgress());

    if (!isSupabaseConfigured()) return;

    async function loadCloudData() {
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        setIsCloudConnected(true);
        const { data: prof } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .single();

        if (prof) {
          setUserName(prof.display_name);
          setUserClass(prof.class_name || "Kelas 3A");
          if (prof.role === "teacher") {
            setActiveTab("teacher");
          }
        }

        const { data: allProfiles } = await supabase
          .from("profiles")
          .select("*")
          .eq("role", "student");

        const { data: allAttempts } = await supabase.from("quiz_attempts").select("*");
        const { data: allProgress } = await supabase.from("progress").select("*");

        if (allProfiles && allProfiles.length > 0) {
          const mapped: StudentSummary[] = allProfiles.map((p) => {
            const pAttempts = (allAttempts || []).filter((a) => a.user_id === p.id);
            const pProg = (allProgress || []).filter((pr) => pr.user_id === p.id);
            const learnedCount = pProg.reduce(
              (acc, item) => acc + (item.learned_words?.length || 0),
              0
            );
            const chapterScores: Record<string, number | null> = {};
            lessons.forEach((l) => {
              const chAtt = pAttempts.filter((a) => a.quiz_slug === l.slug);
              chapterScores[l.slug] =
                chAtt.length > 0 ? Math.max(...chAtt.map((x) => x.score)) : null;
            });
            const validScores = Object.values(chapterScores).filter(
              (v): v is number => v !== null
            );
            const avgScore =
              validScores.length > 0
                ? Math.round(validScores.reduce((a, b) => a + b, 0) / validScores.length)
                : 0;

            return {
              id: p.id,
              name: p.display_name,
              className: p.class_name || "Kelas 3A",
              learnedCount,
              avgScore,
              completedChapters: pProg.filter((x) => x.completed).length,
              chapterScores
            };
          });
          setStudentsList(mapped);
        }
      } catch {
        // Gunakan data lokal / demo jika belum login
      }
    }

    loadCloudData();
  }, []);

  const totalWordsAll = lessons.reduce((acc, l) => acc + l.words.length, 0);
  const totalGamePoints = localData.gameResults.reduce((acc, g) => acc + g.score, 0);

  const myChapterBest = lessons.map((l) => {
    const attempts = localData.quizResults.filter((q) => q.slug === l.slug);
    const best = attempts.length > 0 ? Math.max(...attempts.map((a) => a.score)) : null;
    const learnedInChapter = l.words.filter((w) => localData.learnedWords.includes(w.id)).length;
    return { lesson: l, bestScore: best, learnedCount: learnedInChapter };
  });

  const validMyScores = myChapterBest
    .map((x) => x.bestScore)
    .filter((v): v is number => v !== null);
  const myAverage =
    validMyScores.length > 0
      ? Math.round(validMyScores.reduce((a, b) => a + b, 0) / validMyScores.length)
      : 0;

  function exportCSV() {
    const headers = [
      "Nama Siswa",
      "Kelas",
      "Kosakata Dihafal",
      "Bab 1",
      "Bab 2",
      "Bab 3",
      "Bab 4",
      "Bab 5",
      "Rata-rata Nilai"
    ];
    const rows = studentsList.map((s) => [
      s.name,
      s.className,
      `${s.learnedCount}/${totalWordsAll}`,
      s.chapterScores.school ?? "-",
      s.chapterScores.animals ?? "-",
      s.chapterScores.fruits ?? "-",
      s.chapterScores.family ?? "-",
      s.chapterScores.numbers ?? "-",
      s.avgScore
    ]);
    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "rekap-nilai-alami-al-arabi.csv";
    link.click();
  }

  return (
    <div className="space-y-6">
      {/* Header & Switcher Peran */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[2rem] bg-white p-6 shadow-soft">
        <div>
          <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-extrabold text-orange-700">
            {isCloudConnected ? "☁️ Terhubung ke Cloud Supabase" : "💾 Mode Perangkat Lokal / Demo"}
          </span>
          <h1 className="mt-2 text-3xl font-extrabold">Dashboard Pembelajaran</h1>
          <p className="text-sm text-slate-500">
            Halo, <b>{userName}</b> ({userClass}) — Pantau perkembangan hafalan kosakata & nilai evaluasi per bab.
          </p>
        </div>

        <div className="flex rounded-full bg-cream p-1.5">
          <button
            onClick={() => setActiveTab("student")}
            className={`rounded-full px-5 py-2 text-sm font-bold transition ${
              activeTab === "student" ? "bg-ink text-white shadow-sm" : "text-slate-600"
            }`}
          >
            🎒 Dashboard Siswa
          </button>
          <button
            onClick={() => setActiveTab("teacher")}
            className={`rounded-full px-5 py-2 text-sm font-bold transition ${
              activeTab === "teacher" ? "bg-ink text-white shadow-sm" : "text-slate-600"
            }`}
          >
            👩‍🏫 Dashboard Guru
          </button>
        </div>
      </div>

      {/* TAMPILAN DASHBOARD SISWA */}
      {activeTab === "student" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <MetricCard
              icon="🔤"
              label="Kosakata Dihafal"
              value={`${localData.learnedWords.length} / ${totalWordsAll}`}
              sub="Kata berharakat"
            />
            <MetricCard
              icon="📝"
              label="Rata-rata Evaluasi"
              value={`${myAverage} / 100`}
              sub={`${validMyScores.length} bab dievaluasi`}
            />
            <MetricCard
              icon="🎮"
              label="Poin Permainan"
              value={`${totalGamePoints} pts`}
              sub={`${localData.gameResults.length}x bermain`}
            />
            <MetricCard
              icon="🏅"
              label="Lencana Aktif"
              value={`${localData.learnedWords.length >= 10 ? 3 : 1} Lencana`}
              sub="Terus tingkatkan!"
            />
          </div>

          {/* Raport Progres Per Bab */}
          <div className="rounded-[2rem] bg-white p-6 shadow-soft">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-2xl font-extrabold">Raport Belajar & Evaluasi Per Bab</h2>
              <Link href="/belajar" className="text-sm font-bold text-orange-600 hover:underline">
                Lanjut belajar →
              </Link>
            </div>

            <div className="space-y-3">
              {myChapterBest.map(({ lesson, bestScore, learnedCount }) => {
                const pct = Math.round((learnedCount / lesson.words.length) * 100);
                return (
                  <div
                    key={lesson.slug}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-orange-100 bg-cream/60 p-4"
                  >
                    <div className="flex items-center gap-3">
                      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-2xl shadow-sm">
                        {lesson.emoji}
                      </span>
                      <div>
                        <h3 className="font-extrabold">{lesson.title}</h3>
                        <p className="text-xs text-slate-500">
                          Hafalan: {learnedCount}/{lesson.words.length} kosakata ({pct}%)
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <span className="block text-xs text-slate-500">Nilai Evaluasi</span>
                        <b className="text-lg text-ink">
                          {bestScore !== null ? `${bestScore}/100` : "Belum dikerjakan"}
                        </b>
                      </div>
                      <Link
                        href={`/kuis?bab=${lesson.slug}`}
                        className="rounded-full bg-mango px-4 py-2 text-xs font-bold text-ink hover:brightness-95"
                      >
                        {bestScore !== null ? "Ulangi Tes" : "Mulai Evaluasi"}
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Riwayat Permainan & Evaluasi Terakhir */}
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-[2rem] bg-white p-6 shadow-soft">
              <h3 className="mb-3 text-xl font-extrabold">Riwayat Evaluasi Terakhir</h3>
              {localData.quizResults.length === 0 ? (
                <p className="text-sm text-slate-500">Belum ada riwayat evaluasi. Yuk kerjakan evaluasi bab!</p>
              ) : (
                <div className="space-y-2">
                  {localData.quizResults.slice(0, 5).map((r, i) => (
                    <div key={i} className="flex items-center justify-between rounded-xl bg-cream p-3 text-sm">
                      <div>
                        <b className="block">{r.title}</b>
                        <span className="text-xs text-slate-500">
                          Benar {r.correct}/{r.total} soal
                        </span>
                      </div>
                      <span className="rounded-full bg-emerald-100 px-3 py-1 font-extrabold text-emerald-800">
                        {r.score}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-[2rem] bg-white p-6 shadow-soft">
              <h3 className="mb-3 text-xl font-extrabold">Riwayat Permainan Terakhir</h3>
              {localData.gameResults.length === 0 ? (
                <p className="text-sm text-slate-500">Belum ada riwayat permainan. Ayo main di Arena Permainan!</p>
              ) : (
                <div className="space-y-2">
                  {localData.gameResults.slice(0, 5).map((g, i) => (
                    <div key={i} className="flex items-center justify-between rounded-xl bg-cream p-3 text-sm">
                      <div>
                        <b className="block">{g.gameType}</b>
                        <span className="text-xs text-slate-500">Materi: {g.lessonSlug}</span>
                      </div>
                      <span className="rounded-full bg-mango px-3 py-1 font-extrabold text-ink">
                        +{g.score} pts
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAMPILAN DASHBOARD GURU */}
      {activeTab === "teacher" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <MetricCard
              icon="👩‍🎓"
              label="Total Siswa Terpantau"
              value={`${studentsList.length} Siswa`}
              sub="Aktif belajar"
            />
            <MetricCard
              icon="📊"
              label="Rata-rata Nilai Kelas"
              value={`${Math.round(
                studentsList.reduce((a, b) => a + b.avgScore, 0) / (studentsList.length || 1)
              )} / 100`}
              sub="Seluruh evaluasi bab"
            />
            <MetricCard
              icon="📚"
              label="Total Bank Kosakata"
              value={`${totalWordsAll} Kata`}
              sub="Tersebar di 5 bab"
            />
            <MetricCard
              icon="✅"
              label="Kelulusan KKM (≥75)"
              value={`${studentsList.filter((s) => s.avgScore >= 75).length} / ${studentsList.length}`}
              sub="Siswa tuntas"
            />
          </div>

          <div className="rounded-[2rem] bg-white p-6 shadow-soft">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-extrabold">Rekap Nilai Evaluasi & Hafalan Siswa</h2>
                <p className="text-xs text-slate-500">
                  {isCloudConnected
                    ? "Menampilkan data real-time siswa yang terdaftar di Supabase."
                    : "Menampilkan data simulasi kelas. Daftar sebagai akun Guru & hubungkan Supabase untuk data siswa real-time."}
                </p>
              </div>
              <button
                onClick={exportCSV}
                className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-xs font-bold text-white hover:opacity-90"
              >
                <Download size={16} /> Unduh Rekap CSV
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b-2 border-orange-100 text-xs uppercase text-slate-500">
                    <th className="py-3 pr-4">Nama Siswa</th>
                    <th className="px-3 py-3">Kelas</th>
                    <th className="px-3 py-3">Hafalan</th>
                    {lessons.map((l) => (
                      <th key={l.slug} className="px-2 py-3 text-center">
                        Bab {l.chapter}
                      </th>
                    ))}
                    <th className="pl-3 py-3 text-right">Rata-rata</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-orange-50">
                  {studentsList.map((s) => (
                    <tr key={s.id} className="hover:bg-cream/60">
                      <td className="py-3 pr-4 font-extrabold">{s.name}</td>
                      <td className="px-3 py-3 text-slate-500">{s.className}</td>
                      <td className="px-3 py-3 font-bold text-emerald-700">
                        {s.learnedCount}/{totalWordsAll}
                      </td>
                      {lessons.map((l) => {
                        const val = s.chapterScores[l.slug];
                        return (
                          <td key={l.slug} className="px-2 py-3 text-center">
                            {val !== null && val !== undefined ? (
                              <span
                                className={`inline-block rounded-lg px-2 py-0.5 text-xs font-extrabold ${
                                  val >= 80
                                    ? "bg-emerald-100 text-emerald-800"
                                    : val >= 60
                                    ? "bg-amber-100 text-amber-800"
                                    : "bg-red-100 text-red-700"
                                }`}
                              >
                                {val}
                              </span>
                            ) : (
                              <span className="text-xs text-slate-300">-</span>
                            )}
                          </td>
                        );
                      })}
                      <td className="pl-3 py-3 text-right font-extrabold text-ink">{s.avgScore}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MetricCard({
  icon,
  label,
  value,
  sub
}: {
  icon: string;
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <div className="rounded-3xl bg-white p-5 shadow-sm">
      <div className="text-3xl">{icon}</div>
      <p className="mt-2 text-xs font-bold text-slate-500">{label}</p>
      <p className="mt-0.5 text-2xl font-extrabold text-ink">{value}</p>
      <p className="text-xs text-slate-400">{sub}</p>
    </div>
  );
}
