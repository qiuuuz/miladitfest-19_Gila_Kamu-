<p align="center">
  <img src="docs/assets/hero-banner.svg" width="100%" alt="BlocoreX — Temukan Komunitas. Mulai Berkontribusi." />
</p>

<p align="center">
  <strong>Platform Penemuan dan Partisipasi Komunitas Lokal Berbasis Web Spasial 3D untuk Kota Pekanbaru, Riau</strong><br />
  <sub>Mendukung <strong>SDG 11 — Sustainable Cities and Communities</strong> · Disusun oleh <strong>Tim &ldquo;Gila Kamu?&rdquo;</strong> — Universitas Muhammadiyah Riau</sub>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16.5-071A3C?style=flat-square&logo=next.js" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/React-19-0B63F6?style=flat-square&logo=react" alt="React 19" />
  <img src="https://img.shields.io/badge/Three.js-WebGL_3D-0284C7?style=flat-square&logo=threedotjs" alt="Three.js" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-38BDF8?style=flat-square&logo=tailwindcss" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Laravel-13_API-EF4444?style=flat-square&logo=laravel" alt="Laravel 13" />
  <img src="https://img.shields.io/badge/MySQL-Sanctum_RBAC-059669?style=flat-square&logo=mysql" alt="MySQL" />
</p>

<p align="center">
  <img src="docs/assets/wave-divider.svg" width="100%" alt="" />
</p>

## Tentang BlocoreX

Informasi komunitas lokal di Kota Pekanbaru sering kali tersebar di berbagai akun media sosial dan grup pesan instan tanpa direktori terpusat, jadwal yang mutakhir, maupun alur pendaftaran anggota yang rapi. **BlocoreX** hadir sebagai ruang temu digital bergaya *Light Civic Glassmorphism* yang menyatukan tiga pilar utama:

1. **Discover (Temukan)** — Menjelajahi komunitas lokal terverifikasi lintas **8 kategori minat** dan **11 kecamatan di Kota Pekanbaru** melalui direktori terstruktur maupun tur kota 3D interaktif.
2. **Understand (Kenali)** — Membaca visi, misi, jadwal pertemuan rutin, dokumentasi kegiatan, lokasi kecamatan, hingga kontak resmi sebelum memutuskan bergabung.
3. **Participate (Berkontribusi)** — Mengajukan diri sebagai anggota baru dengan formulir **berprinsip data minimum sesuai UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP)** serta mengonfirmasi kehadiran pada agenda terbuka.

---

## Pengalaman Tur Spasial 3D Berbasis Scroll

Halaman utama (`/`) memadukan `Three.js`, `@react-three/fiber`, `GSAP ScrollTrigger`, dan `Lenis` untuk menerbangkan kamera dari skala kepulauan nasional menuju ruang kota lokal secara mulus mengikuti guliran layar (*scroll*), dilengkapi fallback otomatis bagi perangkat dengan mode `prefers-reduced-motion`.

<p align="center">
  <img src="docs/assets/scroll-journey-3d.svg" width="100%" alt="Alur Tur 3D Berbasis Scroll BlocoreX" />
</p>

---

## Arsitektur Peran & Sinkronisasi Realtime

BlocoreX memisahkan hak akses secara tegas antara **Warga/Pengguna**, **Pengurus Komunitas**, dan **Pengelola Website (Moderator, Admin, Developer)** melalui satu pintu masuk terpadu (`/masuk`). Setiap penerbitan event atau keputusan moderasi langsung tersinkronisasi lintas tab dalam waktu **`< 50ms`** tanpa perlu memuat ulang halaman.

<p align="center">
  <img src="docs/assets/architecture-realtime.svg" width="100%" alt="Arsitektur Peran dan Sinkronisasi Realtime BlocoreX" />
</p>

### Alur Moderasi & Keamanan Operasional
- **Satu Pintu Masuk Otomatis (`/masuk`)**: Pengguna cukup memasukkan email dan kata sandi pada satu form login yang sama; sistem otomatis mengarahkan akun ke halaman yang sesuai berdasarkan peran yang terdaftar (`/komunitas`, `/dashboard`, atau `/admin`). Akun pengelola website terdaftar secara internal tanpa registrasi publik.
- **Penguncian Otomatis Komunitas Baru (`pending` / `suspended`)**: Pengurus yang komunitasnya belum di-ACC Moderator otomatis melihat tampilan ruang terkunci—fitur penerbitan kegiatan dan penerimaan anggota baru terbuka seketika saat Moderator menyetujui pengajuan di `/admin`.
- **Mode Perbaikan Terarah (`revision`)**: Jika Moderator meminta kelengkapan data, pengurus menerima catatan revisi spesifik dan dapat memperbarui serta mengirim ulang profil komunitasnya.

---

## Daftar Rute Aplikasi Web (`repo/`)

| Rute | Peran Akses | Fungsi Utama |
| :--- | :--- | :--- |
| `/` | Publik | Beranda interaktif dengan tur 3D Nusantara → Sumatra → Riau → Kota 3D Pekanbaru |
| `/komunitas` | Publik | Direktori pencarian komunitas terverifikasi (filter kata kunci, 8 kategori, 11 kecamatan, & urutan) |
| `/komunitas/[slug]` | Publik & Pratinjau | Profil lengkap komunitas, agenda kegiatan, galeri, peta kecamatan, & pelaporan kendala konten |
| `/komunitas/[slug]/gabung` | Publik / Anggota | Formulir pengajuan bergabung berprinsip data minimum & persetujuan eksplisit UU PDP |
| `/event` | Publik | Direktori kegiatan terbuka komunitas lokal (filter status, jenis acara, & kecamatan) |
| `/event/[id]` | Publik | Detail kegiatan, indikator kuota peserta, & konfirmasi kehadiran instan |
| `/faq` | Publik | Panduan mekanisme kurasi komunitas, partisipasi warga, & pelindungan data pribadi |
| `/masuk` | Semua Peran | Portal autentikasi tunggal (deteksi peran otomatis) & pendaftaran warga / pengurus komunitas |
| `/dashboard` | Pengurus Komunitas | Pengelolaan profil komunitas, CRUD kegiatan realtime, & persetujuan calon anggota |
| `/admin` | Moderator, Admin, Dev | Moderasi komunitas, penanganan laporan warga, master kategori, & pemantauan log sistem |

---

## Tech Stack

### Front-End Web (`repo/`)
- **Core**: Next.js 16 (App Router) · React 19 · TypeScript (`strict: true`)
- **UI & Design System**: Tailwind CSS v4 · Light Civic Glassmorphism Tokens · Lucide Icons · React Bits (`SplitText`, `CountUp`, `SpotlightCard`, `BlurText`, `AnimatedContent`, `ShinyText`, `Magnet`)
- **3D & Motion**: Three.js · `@react-three/fiber` · `@react-three/drei` · GSAP `ScrollTrigger` · Lenis Smooth Scroll · Motion
- **State, Realtime & Validation**: Zustand (`localStorage` + isolasi sesi `sessionStorage` + `BroadcastChannel`) · React Hook Form · Zod · Skema SQL & RLS (`repo/supabase/schema.sql`)

### Back-End REST API (`backend/`)
- **Core**: Laravel 13 · PHP 8.2+ · MySQL
- **Auth & Security**: Laravel Sanctum Token Authentication · Middleware Role-Based Access Control (`EnsureRole`) · CORS terkonfigurasi
- **Cakupan API**: **26 REST API endpoints** (`PublicController`, `DashboardController`, `AdminController`, `AuthController`), 6 migrasi tabel relasional, `BlocorexSeeder` ekosistem Pekanbaru, serta 7 *automated feature tests* PHPUnit.

---

## Struktur Repositori

```text
BlocoreX/
├── docs/
│   └── assets/                  # Ilustrasi SVG beranimasi untuk dokumentasi repositori
│       ├── hero-banner.svg
│       ├── scroll-journey-3d.svg
│       ├── architecture-realtime.svg
│       └── wave-divider.svg
├── repo/                        # Aplikasi Front-End Next.js 16 + Three.js 3D
│   ├── public/                  # Logo resmi, GeoJSON Indonesia (id.topo.json), & model 3D (city.glb)
│   ├── scripts/                 # Utilitas pembangun data geospasial (build-geo.ts)
│   ├── src/
│   │   ├── adapters/            # Feature flags & structured logger
│   │   ├── app/                 # 10 rute Next.js App Router
│   │   ├── components/          # UI primitives, Glass, Layout, React Bits, & Scene 3D
│   │   ├── domain/              # Kontrak tipe data & port repositori
│   │   ├── lib/                 # Store Zustand, i18n, seed data Pekanbaru, & helper geospasial
│   │   └── styles/              # Design tokens & global styles Tailwind v4
│   └── supabase/                # Skema SQL PostgreSQL & kebijakan RLS
├── backend/                     # Aplikasi Back-End REST API Laravel 13 + MySQL
│   ├── app/                     # Models, Controllers (Auth, Public, Dashboard, Admin), & Middleware RBAC
│   ├── database/                # 6 Migrations & BlocorexSeeder
│   ├── routes/api.php           # Definisi 26 endpoint REST API
│   └── tests/Feature/           # Pengujian otomatis endpoint API & otorisasi peran
├── package.json                 # Skrip wrapper workspace pnpm
└── pnpm-workspace.yaml
```

---

## Cara Menjalankan Proyek di Lokal

### 1. Menjalankan Aplikasi Web Front-End (`repo/`)

```bash
# Pasang seluruh dependensi
pnpm install

# Jalankan server pengembangan (http://localhost:3000)
pnpm --dir repo run dev
```

Pemeriksaan kualitas kode dan build produksi:

```bash
pnpm --dir repo run typecheck
pnpm --dir repo run lint
pnpm --dir repo run build
```

### 2. Menjalankan REST API Back-End (`backend/`)

Pastikan layanan **MySQL** aktif dan database `blocorex` (serta `blocorex_test` jika ingin menjalankan pengujian otomatis) sudah dibuat:

```bash
cd backend
composer install
php artisan migrate --seed
php artisan serve
```

Menjalankan pengujian otomatis (*feature tests*):

```bash
php artisan test
```

---

<p align="center">
  <img src="docs/assets/wave-divider.svg" width="100%" alt="" />
</p>

## Tim Pengembang

Disusun oleh **Tim &ldquo;Gila Kamu?&rdquo;** — **Universitas Muhammadiyah Riau**:

- **Nanta Dwi Kurniawan** — Ketua Tim
- **Fikri Alhaqqi** — Anggota
- **Aditya Pratama** — Anggota
- **M. Rayhan Andrean** — Anggota
