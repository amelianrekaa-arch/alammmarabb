"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

const links = [
  { href: "/", label: "Beranda", icon: "🏠" },
  { href: "/belajar", label: "Materi Bab", icon: "📚" },
  { href: "/permainan", label: "Permainan", icon: "🎮" },
  { href: "/kuis", label: "Evaluasi", icon: "📝" },
  { href: "/dashboard", label: "Dashboard", icon: "📊" }
];

export function Navbar() {
  const path = usePathname();
  const [userName, setUserName] = useState<string | null>(null);
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data }) => {
      if (data.user) {
        setUserName(data.user.user_metadata?.display_name || data.user.email?.split("@")[0] || "Petualang");
        setRole(data.user.user_metadata?.role || "student");
        const { data: prof } = await supabase
          .from("profiles")
          .select("display_name, role")
          .eq("id", data.user.id)
          .single();
        if (prof) {
          setUserName(prof.display_name);
          setRole(prof.role);
        }
      }
    });
  }, [path]);

  async function handleLogout() {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = "/login";
  }

  return (
    <header className="sticky top-0 z-30 border-b border-orange-100 bg-[#fffaf2]/95 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 md:px-8">
        <Link href="/" className="flex items-center gap-2">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-mango text-2xl shadow-sm">
            🌟
          </span>
          <span className="leading-tight">
            <b className="block text-lg font-extrabold">Alami Al-Arabi</b>
            <small className="arabic text-sm text-slate-500">عَالَمِي الْعَرَبِيُّ</small>
          </span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {links.map((l) => {
            const active = path === l.href || (l.href !== "/" && path.startsWith(l.href));
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-full px-4 py-2 text-sm font-bold transition ${
                  active ? "bg-ink text-white shadow-sm" : "hover:bg-orange-100"
                }`}
              >
                {l.icon} {l.label}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          {userName ? (
            <>
              <Link
                href="/dashboard"
                className="hidden items-center gap-1.5 rounded-full bg-orange-100 px-3 py-1.5 text-xs font-bold text-ink sm:flex"
              >
                <span>{role === "teacher" ? "👩‍🏫" : "🎒"}</span>
                <span>{userName}</span>
              </Link>
              <button
                onClick={handleLogout}
                className="rounded-full border border-orange-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-600 hover:bg-red-50 hover:text-red-600"
              >
                Keluar
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="rounded-full bg-coral px-4 py-2 text-sm font-bold text-white shadow-sm hover:brightness-95"
            >
              Masuk
            </Link>
          )}
        </div>
      </nav>

      {/* Navigasi Mobile */}
      <div className="flex justify-around border-t border-orange-100 bg-white px-1 py-2 md:hidden">
        {links.map((l) => {
          const active = path === l.href || (l.href !== "/" && path.startsWith(l.href));
          return (
            <Link
              key={l.href}
              href={l.href}
              className={`flex flex-col items-center text-xs font-bold ${
                active ? "text-orange-600" : "text-slate-500"
              }`}
            >
              <span className="text-lg">{l.icon}</span>
              {l.label}
            </Link>
          );
        })}
      </div>
    </header>
  );
}
