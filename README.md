# Aalam Arabi v2 — Belajar Bahasa Arab untuk Anak SD

Next.js 15 (App Router) · TypeScript · Tailwind CSS 4 · Supabase (opsional)

## Isi aplikasi
- **9 bab × 20 kosakata = 180 kata** (Peralatan Sekolah, Buah, Hewan, Warna, Anggota Tubuh, Keluarga, Rumah, Makanan & Minuman, Profesi). Setiap kata: harakat, transliterasi, arti, emoji, contoh kalimat Arab + terjemahan, dan audio (Web Speech API).
- **Belajar**: kartu per bab; bab dinyatakan selesai setelah semua kartu dilihat (+10 bintang).
- **Kosakata**: daftar lengkap per bab + pencarian (Arab/latin/arti).
- **5 permainan**: Kartu Memori, Tebak Gambar, Dengar & Pilih, Susun Huruf, Kilat 60 Detik — bisa per bab atau semua bab.
- **Evaluasi per bab**: 10 soal acak (Arab→arti, arti→Arab, gambar→Arab), KKM 70, review jawaban, nilai terbaik disimpan, bintang hanya diberikan untuk peningkatan nilai (+10 bonus lulus pertama). Dibuka setelah bab selesai dipelajari.
- **Dasbor siswa (Rapor)**: level, bintang, hari beruntun, nilai per bab, lencana, kata yang perlu diulang, aktivitas terakhir, gabung kelas.
- **Dasbor guru**: ringkasan kelas, rata-rata evaluasi per bab vs KKM, siswa "perlu perhatian", kata tersulit, tabel siswa (urut/cari), detail per siswa, ekspor CSV, kode kelas.

## Dua mode
| | Mode demo (tanpa Supabase) | Mode Supabase |
|---|---|---|
| Data | localStorage di browser | Database Supabase |
| Akun | Profil nama (guru memakai PIN) | Email + kata sandi |
| Dasbor guru melihat | Siswa di perangkat yang sama | Semua siswa di kelas, dari perangkat mana pun |
| Cocok untuk | Uji coba, 1 komputer/tablet bersama | Kelas sungguhan |

Tanpa variabel lingkungan Supabase, situs otomatis berjalan di mode demo. Di dasbor guru ada tombol **Muat data contoh** (12 siswa) untuk melihat tampilan. Progres dari versi lama (v1) di browser yang sama otomatis diimpor ke siswa pertama.

## Menjalankan lokal
```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # cek build produksi
```
Butuh Node.js 20+.

## Mengaktifkan Supabase (untuk kelas sungguhan)
1. Buat project di https://supabase.com.
2. **SQL Editor** → tempel seluruh `supabase/schema.sql` → Run. Aman dijalankan ulang.
3. **Ganti kode guru** (wajib, jangan pakai bawaan):
   ```sql
   update public.app_settings set value = 'KODE-RAHASIA-ANDA' where key = 'teacher_code';
   ```
4. **Authentication → Providers → Email**: untuk kelas anak, disarankan matikan "Confirm email" agar siswa bisa langsung masuk.
5. **Project Settings → API**: salin *Project URL* dan *anon public key*.
6. Lokal: salin `.env.example` → `.env.local` dan isi. Vercel: Settings → Environment Variables (nama sama) → **Redeploy**.
7. Guru: Daftar → pilih "Aku Guru" → isi kode guru → buat kelas → bagikan **kode kelas** (6 karakter).
8. Siswa: Daftar (boleh isi kode kelas) atau gabung lewat menu Rapor.

### Keamanan
- Row Level Security aktif di semua tabel. Siswa hanya membaca/menulis datanya sendiri; guru hanya membaca siswa di kelasnya.
- Peran tidak bisa dipilih bebas: akun guru hanya terbentuk bila kode guru benar (diperiksa di database).
- Siswa tidak bisa mengubah peran/kelas sendiri; pindah kelas lewat fungsi `join_class`.
- Gunakan hanya anon key di klien. Jangan pernah memasang service-role key di aplikasi.
- Data anak: informasikan kebijakan privasi ke orang tua/sekolah dan minimalkan data (cukup nama panggilan + email orang tua/sekolah).

## Deploy ke Vercel
1. Hapus isi repo lama (terutama folder `src` & `supabase`) agar tidak bercampur, lalu unggah **seluruh isi** folder proyek ini ke root repo (pastikan `package.json`, `tsconfig.json`, `postcss.config.mjs`, `next.config.ts` ikut).
2. Vercel otomatis mendeteksi Next.js. Tambahkan env Supabase bila memakai mode Supabase.
3. Deploy. Jika build gagal, buka Deployments → Build Logs dan baca baris `Error`.

## Struktur kode
```
src/lib/lessons.ts   data 9 bab × 20 kata (mudah ditambah; id kata = "<bab>-<urutan>", tambah di akhir agar data lama tetap valid)
src/lib/quiz.ts      generator soal evaluasi/permainan
src/lib/stats.ts     KKM, level, lencana, ringkasan, statistik kelas
src/lib/db.ts        lapisan data: localStorage (demo) / Supabase
src/components/      App, Auth, Home, Learn, Vocab, Games(+games/), Eval, Me (rapor), Teacher
supabase/schema.sql  tabel, trigger, fungsi, RLS
```
Menambah kosakata: edit `lessons.ts` (satu baris per kata). Mengubah KKM: `KKM` di `stats.ts`.

## Catatan
- Audio memakai suara bahasa Arab bawaan perangkat; bila perangkat tidak punya, kata Arab tetap tampil. Untuk kualitas konsisten, kelak bisa diganti rekaman penutur asli.
- Kosakata dan harakat sebaiknya ditinjau guru bahasa Arab sebelum dipakai di kelas.
- Belum ada: editor materi untuk guru, reset kata sandi lewat UI (gunakan fitur Supabase Auth), rekaman suara.
