# Alami Al-Arabi v2.0 🌟

Website pembelajaran Bahasa Arab interaktif per bab (Next.js 15, TypeScript, Tailwind CSS, dan Supabase).

## Fitur Lengkap
- **50 Kosakata Berharakat Per Bab**: Bab 1 Sekolah, Bab 2 Hewan, Bab 3 Buah & Makanan, Bab 4 Keluarga, Bab 5 Angka 1–10 (masing-masing 10 kata + contoh kalimat + percakapan singkat + tombol pelafalan audio & tanda hafal).
- **4 Mode Permainan Edukatif**: Tebak Gambar, Cocok Kartu (Memory), Tebak Suara, dan Susun Huruf Hijaiyah (bisa dipilih per bab).
- **Evaluasi Per Bab**: Latihan evaluasi khusus tiap bab + Ujian Gabungan semua bab dengan pembahasan & skor otomatis.
- **Dashboard Siswa & Dashboard Guru**: Raport nilai per bab untuk siswa serta rekap nilai kelas & unduh laporan CSV untuk guru.

## Panduan Upload ke GitHub & Deploy ke Vercel

### 1. Siapkan Database Supabase (Opsional untuk Login Multi-User)
1. Buka project Anda di [Supabase](https://supabase.com).
2. Masuk ke **SQL Editor**, salin seluruh isi file `supabase/schema.sql`, lalu klik **Run**.
3. Masuk ke **Authentication → URL Configuration** dan pastikan Site URL / Redirect URL sudah mencantumkan `https://alammmarabb.vercel.app`.

### 2. Upload Kode ke GitHub
1. Ekstrak file ZIP ini sehingga muncul folder `alami-al-arabi`.
2. Buka terminal/CMD di dalam folder `alami-al-arabi` tersebut, lalu jalankan:
   ```bash
   git init
   git add .
   git commit -m "Update Alami Al-Arabi v2: kosakata per bab, 4 game, evaluasi, dashboard guru & siswa"
   git branch -M main
   git remote add origin https://github.com/USERNAME/NAMA-REPO.git
   git push -u origin main --force
   ```
   *(Atau bisa langsung drag-and-drop seluruh isi folder `alami-al-arabi` melalui fitur **Add file → Upload files** di repository GitHub Anda).*

### 3. Deploy di Vercel (`alammmarabb.vercel.app`)
1. Buka dashboard [Vercel](https://vercel.com) dan pilih project `alammmarabb` (atau **Add New → Project** jika membuat baru).
2. Pastikan **Framework Preset** terpilih **Next.js** dan **Root Directory** mengarah ke folder yang berisi `package.json`.
3. Di menu **Settings → Environment Variables**, pastikan kedua variabel berikut terisi:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Vercel akan otomatis melakukan *build* dan *deploy* setiap kali Anda *push* ke GitHub.
