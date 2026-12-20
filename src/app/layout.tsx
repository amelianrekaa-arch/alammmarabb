import type { Metadata, Viewport } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Aalam Arabi — Petualangan Bahasa Arab", description: "Belajar kosakata Bahasa Arab seru untuk anak SD: kartu bergambar, permainan, evaluasi per bab, dan dasbor guru." };
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#557ce2" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id"><body>{children}</body></html>;
}
