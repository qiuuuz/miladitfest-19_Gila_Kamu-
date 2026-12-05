# BlocoreX Web (`repo/`) — Temukan Komunitas. Mulai Berkontribusi.

Aplikasi web front-end **BlocoreX**: platform penemuan dan partisipasi komunitas lokal berbasis web untuk memperluas akses keterlibatan masyarakat di **Kota Pekanbaru, Riau** (**SDG 11 — Sustainable Cities and Communities**).

Disusun oleh **Tim "Gila Kamu?"** — Universitas Muhammadiyah Riau:
- Nanta Dwi Kurniawan (Ketua)
- Fikri Alhaqqi
- Aditya Pratama
- M. Rayhan Andrean

---

## Fitur Utama

1. **Landing Page Tur 3D Scroll-Driven (`/`)**
   - Penerbangan kamera berbasis `GSAP ScrollTrigger` + `Lenis` dari **Kepulauan Indonesia → Pulau Sumatra → Provinsi Riau → Titik Pekanbaru**, menembus lapisan awan menuju tur **360° mengelilingi model 3D Kota Pekanbaru** (`Three.js` / `React Three Fiber`).
   - Pin komunitas interaktif di atas bangunan kota 3D dengan fallback ramah aksesibilitas (`prefers-reduced-motion`).
   - Tipografi & komponen animasi interaktif dari **React Bits** (`SplitText`, `CountUp`, `SpotlightCard`, `BlurText`, `AnimatedContent`, `ShinyText`, `Magnet`).
2. **Direktori & Pencarian Komunitas (`/komunitas`)**
   - Pencarian kata kunci, filter 8 kategori minat, pengurutan, dan filter 11 kecamatan di Kota Pekanbaru.
3. **Profil Komunitas Terstruktur (`/komunitas/[slug]`)**
   - Biodata komunitas, visi & misi, jadwal rutin, agenda kegiatan, galeri, informasi kontak, media sosial publik, peta lokasi kecamatan, dan pelaporan kendala informasi.
4. **Pengajuan Bergabung Berprinsip Data Minimum UU PDP (`/komunitas/[slug]/gabung`)**
   - Validasi `react-hook-form` + `zod` dengan transparansi tujuan pengumpulan data sesuai UU No. 27 Tahun 2022.
5. **Direktori & Konfirmasi Kegiatan (`/event`, `/event/[id]`)**
   - Daftar agenda kegiatan dari komunitas terverifikasi lengkap dengan filter status (`Tersedia`, `Segera hadir`, `Berakhir`), jenis kegiatan, kecamatan, serta konfirmasi kehadiran.
6. **Ruang Admin Komunitas (`/dashboard`)**
   - Gerbang login terpisah untuk pengurus komunitas, penguncian otomatis untuk komunitas berstatus `pending`/`suspended`, alur perbaikan profil (`revision`), CRUD kegiatan realtime, dan pengelolaan pengajuan calon anggota (`Terima`, `Tunda`, `Tolak`).
7. **Panel Internal Platform (`/admin`)**
   - Ruang khusus Admin Platform, Moderator, dan Developer Web untuk memoderasi komunitas (`Setujui`, `Minta revisi`, `Tangguhkan`), mengelola master kategori, menindaklanjuti laporan konten, serta memantau sinkronisasi lintas tab (`BroadcastChannel` + `sessionStorage`).

---

## Tech Stack

- **Framework**: Next.js 16 (App Router) + React 19 + TypeScript (`strict: true`)
- **Styling & Design System**: Tailwind CSS v4 + Light Civic Glassmorphism Design Tokens
- **3D & Animasi Scroll**: Three.js + `@react-three/fiber` + `@react-three/drei` + `GSAP ScrollTrigger` + `Lenis` + `motion`
- **State & Validasi Form**: Zustand (`localStorage` + `sessionStorage` + `BroadcastChannel`) + React Hook Form + Zod
- **Skema SQL & RLS**: Tersedia pada [`supabase/schema.sql`](supabase/schema.sql) dan [`supabase/seed.sql`](supabase/seed.sql)

---

## Perintah Pengembangan & Produksi

```bash
pnpm install
pnpm run dev        # Jalankan server pengembangan (http://localhost:3000)
pnpm run typecheck  # Pemeriksaan tipe TypeScript (tsc --noEmit)
pnpm run lint       # Pemeriksaan kode ESLint
pnpm run build      # Build produksi Next.js (next build --webpack)
pnpm run start      # Jalankan hasil build produksi
```
