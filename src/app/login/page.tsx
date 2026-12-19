"use client";
import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      window.location.href = "/dashboard";
    } catch (err) {
      setMessage(
        err instanceof Error ? err.message : "Tidak dapat masuk. Periksa konfigurasi Supabase."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-[2rem] bg-white p-7 shadow-soft">
      <div className="text-center text-5xl">🦊</div>
      <h1 className="mt-2 text-center text-3xl font-extrabold">Selamat Datang!</h1>
      <p className="mb-6 text-center text-slate-500">
        Masuk sebagai Siswa atau Guru untuk membuka Dashboard.
      </p>

      <form onSubmit={submit} className="space-y-4">
        <label className="block text-sm font-bold">
          Email
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-xl border border-orange-100 p-3 outline-orange-300"
            placeholder="nama@email.com"
          />
        </label>
        <label className="block text-sm font-bold">
          Kata Sandi
          <input
            required
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-xl border border-orange-100 p-3 outline-orange-300"
            placeholder="Masukkan kata sandi"
          />
        </label>
        <button
          disabled={busy}
          className="w-full rounded-full bg-ink p-3 font-bold text-white disabled:opacity-50"
        >
          {busy ? "Memproses..." : "Masuk ke Dashboard"}
        </button>
      </form>

      {message && (
        <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-600">{message}</p>
      )}

      <p className="mt-5 text-center text-sm text-slate-500">
        Belum punya akun?{" "}
        <Link href="/daftar" className="font-bold text-orange-600">
          Daftar Siswa / Guru
        </Link>
      </p>
    </div>
  );
}
