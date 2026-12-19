import Link from "next/link";
import { lessons } from "@/lib/data";
import { LessonCard } from "@/components/lesson-card";

export default function Home() {
  const totalWords = lessons.reduce((acc, l) => acc + l.words.length, 0);

  return (
    <div className="space-y-10">
      <section className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-[#ffe5a8] via-[#ffedc8] to-[#d7efff] p-7 md:p-12">
        <div className="relative z-10 max-w-2xl">
          <span className="inline-flex rounded-full bg-white/85 px-4 py-2 text-sm font-bold text-orange-700">
            ✨ Belajar Bahasa Arab Interaktif Per Bab
          </span>
          <h1 className="mt-5 text-4xl font-extrabold leading-tight md:text-6xl">
            Halo, Petualang Cilik!{" "}
            <span className="block text-orange-600">Siap belajar Bahasa Arab?</span>
          </h1>
          <p className="mt-4 max-w-xl text-lg text-slate-600">
            Pelajari {totalWords} kosakata berharakat dalam 5 bab, mainkan 4 jenis permainan seru,
            kerjakan evaluasi tiap bab, dan pantau perkembangan di Dashboard Guru & Siswa!
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/belajar"
              className="rounded-full bg-ink px-7 py-3 font-bold text-white shadow-lg transition hover:scale-105"
            >
              🚀 Mulai Belajar Per Bab
            </Link>
            <Link
              href="/permainan"
              className="rounded-full bg-white px-7 py-3 font-bold text-ink shadow-sm transition hover:bg-orange-50"
            >
              🎮 Arena Permainan
            </Link>
            <Link
              href="/dashboard"
              className="rounded-full bg-mango px-7 py-3 font-bold text-ink shadow-sm transition hover:brightness-95"
            >
              📊 Dashboard Guru & Siswa
            </Link>
          </div>
        </div>
        <div className="pointer-events-none absolute -bottom-8 -right-3 text-[10rem] md:right-12 md:text-[14rem]">
          🦊
        </div>
        <div className="absolute right-24 top-8 text-4xl">⭐</div>
        <div className="absolute bottom-8 right-1/3 text-3xl">☁️</div>
      </section>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat icon="📚" label="Materi Terstruktur" value="5 Bab Lengkap" />
        <Stat icon="🔤" label="Kosakata Berharakat" value={`${totalWords} Kosakata`} />
        <Stat icon="🎮" label="Mini Game Seru" value="4 Mode Game" />
        <Stat icon="📝" label="Evaluasi & Laporan" value="Per Bab + Dashboard" />
      </section>

      <section>
        <div className="mb-5 flex items-end justify-between">
          <div>
            <p className="font-bold text-orange-600">PETA PETUALANGAN PER BAB</p>
            <h2 className="text-3xl font-extrabold">Pilih Bab Belajarmu!</h2>
          </div>
          <Link href="/belajar" className="font-bold text-orange-600 hover:underline">
            Lihat semua 5 bab →
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {lessons.slice(0, 3).map((l) => (
            <LessonCard key={l.slug} lesson={l} />
          ))}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-[2rem] bg-mint/70 p-6 md:p-8">
          <p className="font-bold text-emerald-800">ARENA PERMAINAN EDUKATIF</p>
          <h2 className="mt-1 text-2xl font-extrabold">4 Game Seru Sambil Menghafal! 🎮</h2>
          <p className="mt-2 text-slate-600">
            Pilih permainan berdasarkan bab: Tebak Gambar, Cocokkan Kartu (Memory), Tebak Suara Audio, atau Susun Huruf Arab.
          </p>
          <Link
            href="/permainan"
            className="mt-5 inline-block rounded-full bg-ink px-6 py-3 font-bold text-white"
          >
            Main Sekarang →
          </Link>
        </div>

        <div className="rounded-[2rem] bg-sky/70 p-6 md:p-8">
          <p className="font-bold text-sky-900">DASHBOARD GURU & SISWA</p>
          <h2 className="mt-1 text-2xl font-extrabold">Pantau Nilai Evaluasi & Hafalan 📊</h2>
          <p className="mt-2 text-slate-600">
            Siswa dapat melihat progres bintang per bab, sementara Guru dapat memantau rekap nilai seluruh siswa dan mengunduh laporan CSV.
          </p>
          <Link
            href="/dashboard"
            className="mt-5 inline-block rounded-full bg-ink px-6 py-3 font-bold text-white"
          >
            Buka Dashboard →
          </Link>
        </div>
      </section>
    </div>
  );
}

function Stat({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm">
      <span className="text-2xl">{icon}</span>
      <p className="mt-1 text-sm text-slate-500">{label}</p>
      <b className="text-lg">{value}</b>
    </div>
  );
}
