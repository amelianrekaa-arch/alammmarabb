# Aalam Arabi — Fullstack Starter

Website belajar Bahasa Arab untuk anak kelas 3 SD. Dibuat dengan Next.js App Router, TypeScript, Tailwind CSS, dan Supabase (opsional).

## Fitur versi awal
- Dashboard petualangan dan peta tema.
- Materi mufradat bergambar dengan harakat, transliterasi, arti, contoh kalimat.
- Pelafalan melalui Web Speech API browser.
- Mini-game kartu kosakata.
- Kuis interaktif dengan umpan balik dan bintang.
- Progres lokal otomatis; API backend `/api/progress`.
- Integrasi Supabase untuk penyimpanan progres ketika konfigurasi tersedia.

## Menjalankan secara lokal
1. Install Node.js 20 atau lebih baru.
2. Ekstrak folder project.
3. Jalankan:
   ```bash
   npm install
   npm run dev
   ```
4. Buka http://localhost:3000

Tanpa Supabase, website tetap berjalan dalam mode demo dan menyimpan progres di browser.

## Mengaktifkan Supabase
1. Buat project di https://supabase.com.
2. Salin `.env.example` menjadi `.env.local`.
3. Isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Jalankan isi `supabase/schema.sql` di Supabase SQL Editor.

Catatan: integrasi database pada starter ini merupakan fondasi backend. Untuk penyimpanan per siswa, autentikasi Supabase harus diaktifkan dan `student_id` harus berasal dari sesi pengguna yang terautentikasi. Jangan menerima `student_id` bebas dari input publik. RLS di schema membatasi akses berdasarkan `auth.uid()`.

## Deploy ke Vercel
1. Push seluruh isi folder ini ke repository GitHub.
2. Import repository di Vercel.
3. Framework akan terdeteksi sebagai Next.js.
4. Tambahkan environment variables Supabase di Project Settings > Environment Variables (jika memakai Supabase).
5. Deploy.

## Pengembangan berikutnya
- Autentikasi siswa/guru dan profil avatar.
- Dashboard guru untuk mengelola materi dan melihat progres kelas.
- Game drag-and-drop susun huruf dan kalimat.
- Audio rekaman penutur asli untuk pelafalan yang lebih konsisten.
- Tambahkan kategori keluarga, anggota tubuh, profesi, dan aktivitas sehari-hari.
- Pengujian aksesibilitas dan uji coba dengan guru/anak sebelum digunakan di kelas.
