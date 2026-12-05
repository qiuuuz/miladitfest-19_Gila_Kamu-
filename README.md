<p align="center">
  <img src="docs/assets/hero-banner.svg" width="100%" alt="BlocoreX — Temukan Komunitas. Mulai Berkontribusi." />
</p>

<p align="center">
  <strong>Platform Penemuan Komunitas &amp; Pendaftaran Event Lokal Berbasis Web Spasial 3D untuk Kota Pekanbaru, Riau</strong><br />
  <sub>Mendukung <strong>SDG 11 — Sustainable Cities and Communities</strong> · Disusun oleh <strong>Tim &ldquo;Gila Kamu?&rdquo;</strong> — Universitas Muhammadiyah Riau</sub>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16.5-071A3C?style=flat-square&logo=next.js" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/React-19-0B63F6?style=flat-square&logo=react" alt="React 19" />
  <img src="https://img.shields.io/badge/Three.js-WebGL_3D-0284C7?style=flat-square&logo=threedotjs" alt="Three.js WebGL 3D" />
  <img src="https://img.shields.io/badge/Leaflet-Peta_Pekanbaru-199900?style=flat-square&logo=leaflet" alt="Leaflet Map" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-38BDF8?style=flat-square&logo=tailwindcss" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Laravel-13_API-EF4444?style=flat-square&logo=laravel" alt="Laravel 13 API" />
  <img src="https://img.shields.io/badge/MySQL-Sanctum_RBAC-059669?style=flat-square&logo=mysql" alt="MySQL Sanctum RBAC" />
</p>

<p align="center">
  <a href="#tentang-blocorex">Tentang</a> ·
  <a href="#tur-spasial-3d-berbasis-scroll">Tur 3D</a> ·
  <a href="#peta-interaktif--alur-event-open-gate">Peta &amp; Event</a> ·
  <a href="#arsitektur-peran--sinkronisasi-realtime">Arsitektur</a> ·
  <a href="#daftar-rute--api">Rute &amp; API</a> ·
  <a href="#cara-menjalankan-proyek">Instalasi</a>
</p>

<p align="center">
  <img src="docs/assets/wave-divider.svg" width="100%" alt="" />
</p>

## Tentang BlocoreX

Informasi komunitas lokal di Kota Pekanbaru sering tersebar di berbagai media sosial dan grup pesan instan tanpa direktori terpusat, peta lokasi kegiatan yang jelas, maupun alur pendaftaran acara yang seragam. **BlocoreX** menghadirkan portal komunitas terkurasi bergaya *Light Civic Glassmorphism* yang menjembatani warga Pekanbaru dengan komunitas aktif melalui tiga alur utama:

1. **Discover (Temukan)** — Menjelajahi komunitas lokal terverifikasi lintas **8 bidang minat** dan **11 kecamatan di Kota Pekanbaru** lewat tur spasial 3D maupun peta jalan interaktif.
2. **Understand (Kenali)** — Memeriksa profil lengkap komunitas (visi, misi, jadwal pertemuan rutin, galeri dokumentasi, kontak resmi, media sosial, serta lokasi kecamatan) sebelum datang ke kegiatan.
3. **Participate (Ikut Event &amp; Open Gate)** — Mendaftar langsung ke event terbuka atau sesi *open gate* komunitas melalui formulir berprinsip data minimum sesuai **UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP)** tanpa proses administrasi berbelit.

### Cakupan Ekosistem Awal Kota Pekanbaru
- **8 Bidang Minat Komunitas**: `Pendidikan`, `Lingkungan`, `Sosial`, `Teknologi`, `Seni & Budaya`, `Kesehatan`, `Kewirausahaan`, dan `Relawan`.
- **11 Kecamatan Terjangkau**: `Pekanbaru Kota`, `Tuah Madani`, `Marpoyan Damai`, `Bukit Raya`, `Sukajadi`, `Sail`, `Senapelan`, `Payung Sekaki`, `Rumbai`, `Tenayan Raya`, dan `Lima Puluh`.

---

## Tur Spasial 3D Berbasis Scroll

Halaman utama (`/`) memadukan **Three.js**, **`@react-three/fiber`**, **GSAP `ScrollTrigger`**, dan **Lenis Smooth Scroll** untuk menggerakkan kamera melintasi kurva `CatmullRomCurve3` dari skala kepulauan Indonesia hingga model kota 3D Kota Pekanbaru lengkap dengan indikator garis progres vertikal minimalis (`3px`) di sisi kanan dan fallback otomatis untuk aksesibilitas (`prefers-reduced-motion`).

<p align="center">
  <img src="docs/assets/scroll-journey-3d.svg" width="100%" alt="Alur Tur Kamera 3D Berbasis Scroll BlocoreX" />
</p>

---

## Peta Interaktif &amp; Alur Event (Open Gate)

Direktori `/komunitas` menggabungkan bar filter ringkas (*Cari · Kategori · Kecamatan · Lihat Peta*) dengan animasi transformasi banner menjadi **Peta Interaktif Kota Pekanbaru** berbasis **Leaflet &amp; OpenStreetMap**, sementara halaman profil komunitas (`/komunitas/[slug]`) menghubungkan pengunjung langsung ke pendaftaran acara di `/event/[id]`.

<p align="center">
  <img src="docs/assets/map-and-event-flow.svg" width="100%" alt="Peta Interaktif Pekanbaru dan Alur Pendaftaran Event" />
</p>

| Komponen Utama | Detail Implementasi |
| :--- | :--- |
| **Peta Jalan Pekanbaru** | Menempatkan pin *teardrop* dengan ikon dan palet warna resmi tiap kategori (`<CategoryIcon />`), lencana jumlah komunitas terfilter (`Pekanbaru (X Komunitas)`), dan kartu pratinjau mengambang lengkap dengan tombol `Masuk Profil`. |
| **Alur Pendaftaran Event** | Pengunjung cukup membuka profil komunitas lalu menekan tombol **`Event`** (atau langsung dari `/event`), mengisi nama, kontak WA/email, catatan opsional, dan persetujuan data minimum UU PDP. |
| **Konfirmasi di Dashboard** | Data pendaftar dan pembaruan kuota peserta langsung masuk secara realtime ke tab **`Pendaftar Event`** milik pengurus komunitas di `/dashboard`. |

---

## Arsitektur Peran &amp; Sinkronisasi Realtime

Seluruh pengguna mengakses platform melalui **satu portal masuk tunggal (`/masuk`)** tanpa tombol pintasan tersembunyi atau pemisahan form yang membingungkan. Sistem otomatis mengenali peran akun yang masuk (`member`, `community_admin`, `moderator`, `admin`, `developer`) dan menjaga sesi tetap terisolasi per tab browser (`sessionStorage`) sementara perubahan data tersinkronisasi lintas tab dalam **`< 50ms`** via `BroadcastChannel`.

<p align="center">
  <img src="docs/assets/architecture-realtime.svg" width="100%" alt="Arsitektur Peran Terpadu dan Sinkronisasi Realtime BlocoreX" />
</p>

### Pemisahan Akses &amp; Keamanan Moderasi
- **Portal Masuk Tunggal (`/masuk`)**: Tab *Daftar baru* terbuka khusus untuk **Warga / Pencari Komunitas** dan **Pengurus Komunitas** (bebas menggunakan domain email apa saja). Akun **Pengelola Website** (`moderator`, `admin`, `developer`) dikelola secara internal dan langsung diarahkan ke `/admin` saat masuk.
- **Kunci Operasional Pra-Verifikasi (`/dashboard`)**: Pengurus dengan status komunitas `pending` atau `suspended` otomatis melihat tampilan terkunci—CRUD Event dan daftar peserta hanya aktif setelah disetujui Moderator. Status `revision` menampilkan catatan perbaikan dari Moderator agar pengurus dapat merevisi profil dan mengirim ulang.
- **Kendali Ekosistem (`/admin`)**: Moderator fokus pada peninjauan komunitas (`Setujui`, `Minta revisi`, `Tangguhkan`) serta penanganan laporan warga; Admin Platform &amp; Developer memiliki akses tambahan pada master kategori, log sinkronisasi realtime, dan reset data simulasi.

---

## Daftar Rute &amp; API

### Rute Aplikasi Web Front-End (`repo/`)

| Rute | Akses | Fungsi Utama |
| :--- | :--- | :--- |
| `/` | Publik | Landing page interaktif dengan tur 3D Nusantara → Sumatra → Riau → Kota 3D Pekanbaru &amp; progress bar vertikal |
| `/komunitas` | Publik | Direktori komunitas terverifikasi, bar filter terpadu, &amp; peta interaktif Pekanbaru beranimasi (`Lihat Peta`) |
| `/komunitas/[slug]` | Publik / Pratinjau | Biodata lengkap, visi &amp; misi, jadwal rutin, tab `Tentang` / `Event` / `Galeri`, peta kecamatan, &amp; lapor kendala |
| `/event` | Publik | Direktori event terbuka komunitas lokal dengan filter status (`Tersedia`, `Segera hadir`, `Berakhir`), jenis acara, &amp; kecamatan |
| `/event/[id]` | Publik | Detail jadwal &amp; lokasi event, progres kuota peserta, serta form **Daftar Event** berprinsip UU PDP |
| `/faq` | Publik | Penjelasan kurasi komunitas, pendaftaran event, dan pelindungan data pribadi |
| `/masuk` | Semua Peran | Autentikasi satu pintu (deteksi peran otomatis) dan registrasi warga / pengurus komunitas |
| `/dashboard` | Pengurus Komunitas | Manajemen komunitas milik akun aktif: 4 KPI, CRUD Event realtime, konfirmasi **`Pendaftar Event`**, &amp; edit profil |
| `/admin` | Moderator, Admin, Dev | 6 KPI uji coba Pekanbaru, moderasi status komunitas, tindak lanjut laporan warga, kategori, &amp; log sistem |

<details>
<summary><strong>Ringkasan 26 Endpoint REST API Back-End (<code>backend/routes/api.php</code>)</strong></summary>

<br />

| Kelompok | Endpoint | Keterangan |
| :--- | :--- | :--- |
| **Autentikasi** | `POST /api/auth/register` · `POST /api/auth/login` · `POST /api/auth/logout` · `GET /api/auth/me` | Token Sanctum, validasi registrasi publik tanpa eskalasi peran internal |
| **Publik** | `GET /api/categories` · `GET /api/communities` · `GET /api/communities/{slug}` · `POST /api/communities/{slug}/join-requests` · `GET /api/events` · `GET /api/events/{idOrSlug}` · `POST /api/events/{idOrSlug}/register` · `POST /api/reports` | Direktori komunitas `approved`, detail profil, pendaftaran event terbuka, &amp; pelaporan informasi |
| **Dashboard Pengurus** | `GET/POST/PUT /api/dashboard/communities` · `GET/POST/PUT/DELETE /api/dashboard/events` · `GET/PATCH /api/dashboard/join-requests` | Middleware `auth:sanctum` &amp; `role:community_admin,organizer`, scoping kepemilikan komunitas |
| **Panel Internal** | `GET /api/admin/stats` · `GET /api/admin/communities` · `PATCH /api/admin/communities/{id}/moderate` · `GET/PATCH /api/admin/reports` · `POST/PUT/DELETE /api/admin/categories` | Middleware `role:admin,moderator,developer` (CRUD kategori khusus `admin,developer`) |

</details>

---

## Tech Stack

- **Front-End (`repo/`)**: Next.js 16 (App Router, `--webpack`) · React 19 · TypeScript (`strict: true`) · Tailwind CSS v4 · Three.js (`@react-three/fiber`, `@react-three/drei`) · Leaflet `1.9.4` · GSAP `ScrollTrigger` · Lenis · Motion · React Bits (`SplitText`, `CountUp`, `SpotlightCard`, `BlurText`, `AnimatedContent`, `ShinyText`, `Magnet`) · Zustand · React Hook Form · Zod · Skema SQL &amp; RLS (`repo/supabase/schema.sql`).
- **Back-End (`backend/`)**: Laravel 13 · PHP 8.2+ · MySQL · Laravel Sanctum · Middleware RBAC (`EnsureRole`) · 6 migrasi relasional · `BlocorexSeeder` · 7 *feature tests* PHPUnit (`BlocorexApiTest`).

---

## Struktur Repositori

```text
BlocoreX/
├── docs/
│   └── assets/                        # Ilustrasi SVG beranimasi dokumentasi (strict XML)
│       ├── hero-banner.svg
│       ├── scroll-journey-3d.svg
│       ├── map-and-event-flow.svg
│       ├── architecture-realtime.svg
│       └── wave-divider.svg
├── repo/                              # Aplikasi Front-End Next.js 16 + 3D + Leaflet
│   ├── public/                        # Logo resmi BlocoreX, GeoJSON (id.topo.json), & model city.glb
│   ├── scripts/                       # Script pembangun peta topo/geo Indonesia (build-geo.ts)
│   ├── src/
│   │   ├── adapters/                  # Feature flags & structured logger
│   │   ├── app/                       # Halaman App Router (/, /komunitas, /event, /faq, /masuk, /dashboard, /admin)
│   │   ├── components/                # UI primitives, Glass, Layout, Map (Leaflet), React Bits, & Scene 3D
│   │   ├── domain/                    # Kontrak tipe domain & port repositori
│   │   ├── lib/                       # Zustand store, seed data Pekanbaru, i18n, & helper geospasial
│   │   └── styles/                    # Design tokens & Tailwind v4 globals
│   └── supabase/                      # Skema PostgreSQL & kebijakan Row Level Security (RLS)
├── backend/                           # REST API Back-End Laravel 13 + MySQL
│   ├── app/                           # Models, Controllers (Auth, Public, Dashboard, Admin), & Middleware RBAC
│   ├── database/                      # 6 Migrations & BlocorexSeeder
│   ├── routes/api.php                 # Definisi 26 endpoint REST API
│   └── tests/Feature/                 # Pengujian otomatis otorisasi peran, moderasi, & pendaftaran
├── package.json                       # Script wrapper workspace pnpm
└── pnpm-workspace.yaml
```

---

## Cara Menjalankan Proyek

### 1. Aplikasi Web Front-End (`repo/`)

```bash
# Pasang seluruh dependensi workspace
pnpm install

# Jalankan server pengembangan (http://localhost:3000)
pnpm --dir repo run dev
```

Verifikasi kode &amp; build produksi:

```bash
pnpm --dir repo run typecheck
pnpm --dir repo run lint
pnpm --dir repo run build
```

### 2. REST API Back-End (`backend/`)

Pastikan layanan **MySQL** aktif dan database `blocorex` (serta `blocorex_test` untuk pengujian) sudah dibuat:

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
