"use client";
import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [role, setRole] = useState<"student" | "teacher">("student");
  const [className, setClassName] = useState("Kelas 3A");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    setIsError(false);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            display_name: name,
            role,
            class_name: className
          }
        }
      });
      if (error) throw error;
      setMessage(
        "Pendaftaran berhasil! Silakan masuk atau periksa email Anda jika verifikasi aktif."
      );
    } catch (err) {
      setIsError(true);
      setMessage(
        err instanceof Error ? err.message : "Pendaftaran gagal. Periksa konfigurasi Supabase."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-[2rem] bg-white p-7 shadow-soft">
      <div className="text-center text-5xl">🌈</div>
      <h1 className="mt-2 text-center text-3xl font-extrabold">Buat Akun Baru</h1>
      <p className="mb-6 text-center text-sm text-slate-500">
        Pilih peran sebagai Siswa atau Guru untuk mengakses Dashboard.
      </p>

      <form onSubmit={submit} className="space-y-4">
        <div>
          <span className="block text-sm font-bold">Daftar Sebagai</span>
          <div className="mt-1.5 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setRole("student")}
              className={`rounded-xl border-2 p-2.5 text-sm font-bold ${
                role === "student"
                  ? "border-orange-400 bg-orange-50 text-ink"
                  : "border-slate-100 text-slate-500"
              }`}
            >
              🎒 Siswa
            </button>
            <button
              type="button"
              onClick={() => setRole("teacher")}
              className={`rounded-xl border-2 p-2.5 text-sm font-bold ${
                role === "teacher"
                  ? "border-orange-400 bg-orange-50 text-ink"
                  : "border-slate-100 text-slate-500"
              }`}
            >
              👩‍🏫 Guru
            </button>
          </div>
        </div>

        <label className="block text-sm font-bold">
          Nama Lengkap / Panggilan
          <input
            required
            maxLength={50}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full rounded-xl border border-orange-100 p-3"
            placeholder={role === "teacher" ? "Ustadzah Aisyah" : "Ahmad Fauzan"}
          />
        </label>

        <label className="block text-sm font-bold">
          Kelas
          <input
            required
            value={className}
            onChange={(e) => setClassName(e.target.value)}
            className="mt-1 w-full rounded-xl border border-orange-100 p-3"
            placeholder="Contoh: Kelas 3A"
          />
        </label>

        <label className="block text-sm font-bold">
          Email
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-xl border border-orange-100 p-3"
            placeholder="nama@sekolah.sch.id"
          />
        </label>

        <label className="block text-sm font-bold">
          Kata Sandi
          <input
            required
            minLength={8}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-xl border border-orange-100 p-3"
            placeholder="Minimal 8 karakter"
          />
        </label>

        <button
          disabled={busy}
          className="w-full rounded-full bg-ink p-3 font-bold text-white disabled:opacity-50"
        >
          {busy ? "Memproses..." : "Daftar Sekarang"}
        </button>
      </form>

      {message && (
        <p
          className={`mt-4 rounded-xl p-3 text-sm ${
            isError ? "bg-red-50 text-red-600" : "bg-emerald-50 text-emerald-700"
          }`}
        >
          {message}
        </p>
      )}

      <p className="mt-5 text-center text-sm text-slate-500">
        Sudah punya akun?{" "}
        <Link href="/login" className="font-bold text-orange-600">
          Masuk
        </Link>
      </p>
    </div>
  );
}
