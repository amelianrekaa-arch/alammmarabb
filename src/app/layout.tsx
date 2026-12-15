import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Aalam Arabi — Petualangan Bahasa Arab", description: "Belajar Bahasa Arab seru untuk anak SD." };
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) {
 return <html lang="id"><body>{children}</body></html>;
}
