import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/navbar";

export const metadata: Metadata = {
  title: "Alami Al-Arabi | Petualangan Bahasa Arab",
  description: "Belajar Bahasa Arab per bab dengan kosakata berharakat, permainan interaktif, evaluasi bab, dan dashboard guru & siswa."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body>
        <Navbar />
        <main className="mx-auto min-h-[80vh] max-w-6xl px-4 py-6 md:px-8">{children}</main>
        <footer className="border-t border-orange-100 bg-white/70 px-4 py-6 text-center text-sm text-slate-500">
          Dibuat dengan 💛 untuk petualang cilik Bahasa Arab · عَالَمِي الْعَرَبِيُّ
        </footer>
      </body>
    </html>
  );
}
