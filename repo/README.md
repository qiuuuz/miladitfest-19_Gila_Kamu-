# BlocoreX Web (`repo/`) — Temukan Komunitas. Mulai Berkontribusi.

Aplikasi web front-end **BlocoreX**: platform penemuan komunitas lokal dan pendaftaran event terbuka untuk **Kota Pekanbaru, Riau** (**SDG 11 — Sustainable Cities and Communities**).

Disusun oleh **Tim "Gila Kamu?"** — Universitas Muhammadiyah Riau:
- Nanta Dwi Kurniawan (Ketua)
- Fikri Alhaqqi
- Aditya Pratama
- M. Rayhan Andrean

---

## Fitur Utama

1. **Landing Page Tur 3D Scroll-Driven (`/`)**
   - Penerbangan kamera berbasis `GSAP ScrollTrigger` + `Lenis` dari **Kepulauan Indonesia → Pulau Sumatra → Provinsi Riau → Titik Pekanbaru**, menembus awan menuju tur **360° mengelilingi model 3D Kota Pekanbaru** (`Three.js` / `React Three Fiber`), dilengkapi indikator progres vertikal minimalis dan fallback `prefers-reduced-motion`.
   - Tipografi & komponen animasi dari **React Bits** (`SplitText`, `CountUp`, `SpotlightCard`, `BlurText`, `AnimatedContent`, `ShinyText`, `Magnet`).
2. **Direktori Komunitas &amp; Peta Interaktif Pekanbaru (`/komunitas`)**
   - Bar pencarian terpadu (*Cari · Kategori · Kecamatan · Lihat Peta*) dengan animasi transisi mulus dari banner foto ke **Peta Jalan OpenStreetMap Kota Pekanbaru (Leaflet)** ber-pin kategori (`<CategoryIcon />`) dan kartu pratinjau mengambang.
3. **Profil Komunitas Terstruktur (`/komunitas/[slug]`)**
   - Biodata komunitas, visi &amp; misi, jadwal rutin, tab `Tentang`, `Event`, dan `Galeri`, kontak pengurus, lokasi kecamatan, tombol **`Event →`**, serta fitur pelaporan kendala informasi.
4. **Direktori Event &amp; Pendaftaran Open Gate UU PDP (`/event`, `/event/[id]`)**
   - Daftar agenda kegiatan dari komunitas terverifikasi lengkap dengan filter status (`Tersedia`, `Segera hadir`, `Berakhir`), jenis kegiatan, kecamatan, indikator kuota peserta, serta formulir **Daftar Event** berprinsip data minimum UU No. 27 Tahun 2022.
5. **Ruang Admin Komunitas (`/dashboard`)**
   - Pemisahan kepemilikan komunitas, penguncian status `pending`/`suspended`, mode perbaikan profil `revision`, CRUD Event realtime, dan pengelolaan peserta pada tab **`Pendaftar Event`** (*Konfirmasi / Tunda / Batalkan*).
6. **Portal Masuk Tunggal (`/masuk`) &amp; Panel Pengelola Website (`/admin`)**
   - Satu form masuk otomatis untuk semua peran, ditambah panel `/admin` khusus **Moderator**, **Admin Platform**, dan **Developer Web**.

---

## Tech Stack

- **Framework**: Next.js 16 (App Router, `--webpack`) · React 19 · TypeScript (`strict: true`)
- **Styling &amp; Design System**: Tailwind CSS v4 · Light Civic Glassmorphism Tokens · React Bits
- **3D &amp; Peta**: Three.js · `@react-three/fiber` · `@react-three/drei` · Leaflet `1.9.4` · GSAP `ScrollTrigger` · Lenis · Motion
- **State &amp; Validasi**: Zustand (`localStorage` + `sessionStorage` + `BroadcastChannel`) · React Hook Form · Zod · Skema SQL &amp; RLS (`supabase/schema.sql`)

---

## Perintah Pengembangan &amp; Produksi

```bash
pnpm install
pnpm run dev        # Server pengembangan (http://localhost:3000)
pnpm run typecheck  # Pemeriksaan TypeScript (tsc --noEmit)
pnpm run lint       # Pemeriksaan ESLint
pnpm run build      # Build produksi Next.js (next build --webpack)
pnpm run start      # Menjalankan build produksi
```
