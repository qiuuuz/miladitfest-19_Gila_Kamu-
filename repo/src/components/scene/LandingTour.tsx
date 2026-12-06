"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  Clock,
  MapPin,
  Search,
  Users,
} from "lucide-react";
import SplitText from "@/components/reactbits/SplitText";
import CountUp from "@/components/reactbits/CountUp";
import SpotlightCard from "@/components/reactbits/SpotlightCard";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { InstallAppButton } from "@/components/pwa/InstallAppButton";
import { useScrollStore } from "@/lib/scroll-store";
import { useBlocorexStore } from "@/lib/blocorex-store";
import { TOUR_HUD_STOPS } from "./tour-keyframes";
import { cn, formatCompactNumber, formatDayMonthParts } from "@/lib/utils";

const TourCanvas = dynamic(
  () => import("./TourCanvas").then((m) => m.TourCanvas),
  { ssr: false }
);

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export const LandingTour: React.FC = () => {
  const router = useRouter();
  const trackRef = useRef<HTMLDivElement>(null);
  const progressFillRef = useRef<HTMLDivElement>(null);
  const activeStop = useScrollStore((s) => s.activeStop);
  const setProgress = useScrollStore((s) => s.setProgress);

  const categories = useBlocorexStore((s) => s.categories);
  const communities = useBlocorexStore((s) => s.communities);
  const events = useBlocorexStore((s) => s.events);

  const [heroSearch, setHeroSearch] = useState("");

  const approvedCommunities = communities.filter((c) => c.status === "approved");
  const approvedIds = new Set(approvedCommunities.map((c) => c.id));
  const featuredEvents = [...events]
    .filter((e) => e.status !== "ended" && approvedIds.has(e.communityId))
    .sort((a, b) => {
      const aIsNew = a.createdAt > "2026-05-01T00:00:00Z" ? 1 : 0;
      const bIsNew = b.createdAt > "2026-05-01T00:00:00Z" ? 1 : 0;
      if (aIsNew !== bIsNew) return bIsNew - aIsNew;
      if (aIsNew && bIsNew) return b.createdAt.localeCompare(a.createdAt);
      return a.date.localeCompare(b.date);
    })
    .slice(0, 3);

  useEffect(() => {
    setProgress(0);
  }, [setProgress]);

  useEffect(() => {
    const applyHeight = (p: number) => {
      if (progressFillRef.current) {
        const clamped = Math.max(0, Math.min(1, p));
        progressFillRef.current.style.height = `${(clamped * 100).toFixed(2)}%`;
      }
    };
    applyHeight(useScrollStore.getState().progress);
    const unsub = useScrollStore.subscribe((state) => {
      applyHeight(state.progress);
    });
    return unsub;
  }, []);

  useGSAP(
    () => {
      if (!trackRef.current) return;
      const trigger = ScrollTrigger.create({
        trigger: trackRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.35,
        onUpdate: (self) => setProgress(self.progress),
        onRefresh: (self) => setProgress(self.progress),
      });
      return () => {
        trigger.kill();
      };
    },
    { scope: trackRef }
  );

  const scrollToStop = (stopProgress: number) => {
    if (!trackRef.current || typeof window === "undefined") return;
    const totalScrollable = trackRef.current.scrollHeight - window.innerHeight;
    const targetY = Math.max(0, stopProgress * totalScrollable);
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = heroSearch.trim();
    router.push(q ? `/komunitas?q=${encodeURIComponent(q)}` : "/komunitas");
  };

  const currentHud = TOUR_HUD_STOPS[activeStop] ?? TOUR_HUD_STOPS[0];

  return (
    <div ref={trackRef} id="blocorex-tour-track" className="relative w-full">
      <TourCanvas />

      <aside
        aria-label="Indikator progres halaman"
        className="fixed right-5 top-1/2 -translate-y-1/2 z-20 hidden md:flex items-center pointer-events-auto"
      >
        <div
          role="slider"
          tabIndex={0}
          aria-label="Loncat ke posisi halaman"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round((currentHud?.p ?? 0) * 100)}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const ratio = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
            scrollToStop(ratio);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              scrollToStop(Math.min(1, (currentHud?.p ?? 0) + 0.12));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              scrollToStop(Math.max(0, (currentHud?.p ?? 0) - 0.12));
            }
          }}
          className="px-2.5 py-1 cursor-pointer group"
        >
          <div className="w-[3px] h-60 rounded-full bg-[#071A3C]/22 overflow-hidden">
            <div
              ref={progressFillRef}
              className="w-full h-0 bg-[#2D3643] rounded-full"
            />
          </div>
        </div>
      </aside>

      <div
        aria-live="polite"
        className="fixed bottom-18 md:bottom-6 left-4 md:left-6 z-20 pointer-events-none"
      >
        <div className="bg-white/90 backdrop-blur-md border border-[var(--line-200)] rounded-full px-3.5 py-1.5 flex items-center gap-2 shadow-xs">
          <MapPin className="w-3.5 h-3.5 text-[var(--brand-600)]" />
          <span className="text-xs font-medium text-[var(--brand-950)]">{currentHud.title}</span>
        </div>
      </div>

      <div className="relative z-10 pointer-events-none">
        {/* 0. HERO */}
        <section className="min-h-screen flex flex-col justify-center pt-24 pb-12 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto w-full">
            <div className="max-w-xl pointer-events-auto bg-white/92 backdrop-blur-md border border-[var(--line-200)] rounded-3xl p-6 sm:p-8 shadow-sm">
              <p className="text-xs font-semibold text-[var(--brand-600)] mb-2">
                Komunitas lokal Pekanbaru
              </p>

              <SplitText
                text="Temukan Komunitasmu. Bangun Dampak Bersama."
                tag="h1"
                splitType="words"
                effect="rise"
                duration={0.55}
                delay={28}
                textAlign="left"
                className="font-display font-extrabold text-3xl sm:text-4xl md:text-[42px] leading-[1.14] tracking-tight text-[var(--brand-950)]"
              />

              <p className="mt-3.5 text-sm sm:text-base text-[var(--ink-700)] leading-relaxed">
                Cari komunitas aktif di Kota Pekanbaru berdasarkan minat dan kecamatan, lihat jadwal
                kegiatannya, lalu daftar bergabung dari satu tempat.
              </p>

              <form onSubmit={handleHeroSearch} className="mt-5 flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[var(--ink-400)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={heroSearch}
                    onChange={(e) => setHeroSearch(e.target.value)}
                    placeholder="Cari minat: teknologi, lari, buku, lingkungan..."
                    className="w-full h-11 pl-10 pr-4 rounded-xl bg-[var(--bg-canvas)] border border-[var(--line-200)] text-sm text-[var(--ink-900)] placeholder:text-[var(--ink-400)] focus:bg-white focus:border-[var(--brand-600)] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="h-11 px-5 rounded-xl bg-[var(--brand-600)] hover:bg-[var(--brand-700)] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors shrink-0 cursor-pointer"
                >
                  <span>Cari</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <div className="mt-4 flex flex-wrap items-center gap-1.5 text-xs">
                <span className="text-[var(--ink-500)] mr-1">Populer:</span>
                {categories.slice(0, 4).map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/komunitas?kategori=${cat.slug}`}
                    className="px-2.5 py-1 rounded-lg bg-[var(--bg-muted)] hover:bg-[var(--brand-50)] text-[var(--ink-700)] hover:text-[var(--brand-700)] font-medium transition-colors"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            </div>

            <div className="mt-6 flex items-center gap-2 text-xs text-[var(--ink-500)] pointer-events-auto w-fit">
              <button
                type="button"
                onClick={() => scrollToStop(0.12)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/85 border border-[var(--line-200)] text-[var(--ink-700)] hover:text-[var(--brand-600)] transition-colors cursor-pointer"
              >
                <ChevronDown className="w-3.5 h-3.5" />
                <span>Gulir untuk jelajahi peta menuju Pekanbaru</span>
              </button>
            </div>
          </div>
        </section>

        {/* 1. SUMATRA */}
        <section className="min-h-[85vh] flex items-center px-4 sm:px-6 py-16">
          <div className="max-w-6xl mx-auto w-full flex justify-end">
            <div className="max-w-md w-full pointer-events-auto bg-white/92 backdrop-blur-md border border-[var(--line-200)] rounded-3xl p-6 sm:p-7 shadow-sm">
              <h2 className="font-display font-bold text-2xl text-[var(--brand-950)] leading-snug">
                Info komunitas sering tercecer di banyak tempat
              </h2>
              <p className="mt-2.5 text-sm text-[var(--ink-700)] leading-relaxed">
                Mau ikut kegiatan baru di Pekanbaru kadang bingung mulai dari mana. Poster lewat
                begitu saja di media sosial, kontak pengurus beda-beda, dan belum tentu jelas apakah
                komunitasnya masih aktif.
              </p>
              <ul className="mt-4 space-y-2 text-sm text-[var(--ink-700)] border-t border-[var(--line-200)] pt-4">
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--brand-600)] mt-2 shrink-0" />
                  <span>Sulit membandingkan jadwal dan lokasi kumpul tiap komunitas.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--brand-600)] mt-2 shrink-0" />
                  <span>Cara daftar anggota baru belum seragam.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--brand-600)] mt-2 shrink-0" />
                  <span>Pengurus kewalahan mencatat peminat dari berbagai chat.</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* 2. RIAU */}
        <section className="min-h-[85vh] flex items-center px-4 sm:px-6 py-16">
          <div className="max-w-6xl mx-auto w-full flex justify-start">
            <div className="max-w-md w-full pointer-events-auto bg-white/92 backdrop-blur-md border border-[var(--line-200)] rounded-3xl p-6 sm:p-7 shadow-sm">
              <h2 className="font-display font-bold text-2xl text-[var(--brand-950)] leading-snug">
                Dimulai dari Kota Pekanbaru
              </h2>
              <p className="mt-2.5 text-sm text-[var(--ink-700)] leading-relaxed">
                Hampir seperempat warga Pekanbaru adalah anak muda usia 15–29 tahun yang butuh ruang
                belajar, berkarya, dan berjejaring di luar kampus atau tempat kerja.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-[var(--bg-canvas)] border border-[var(--line-200)] p-4">
                  <div className="font-display font-extrabold text-2xl text-[var(--brand-950)]">
                    <CountUp to={1046046} separator="." duration={1.5} />
                  </div>
                  <div className="text-xs text-[var(--ink-500)] mt-1">
                    Penduduk Pekanbaru (BPS 2026)
                  </div>
                  <div className="text-[10px] text-[var(--ink-400)] mt-0.5">
                    Data kependudukan 30 Jun 2026: 1.205.594
                  </div>
                </div>

                <div className="rounded-2xl bg-[var(--bg-canvas)] border border-[var(--line-200)] p-4">
                  <div className="font-display font-extrabold text-2xl text-[var(--brand-600)]">
                    <CountUp to={273710} separator="." duration={1.5} />
                  </div>
                  <div className="text-xs text-[var(--ink-500)] mt-1">
                    Usia muda 15–29 tahun
                  </div>
                  <div className="text-[10px] text-[var(--ink-400)] mt-0.5">
                    Proyeksi BPS Jun 2024 (Databoks)
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. CLOUD DIVE */}
        <section className="min-h-[65vh] flex items-end justify-center pb-12 px-4" aria-hidden="true" />

        {/* 4. CITY STOP 1 */}
        <section className="min-h-[90vh] flex items-center px-4 sm:px-6 py-16">
          <div className="max-w-6xl mx-auto w-full flex justify-start">
            <div className="max-w-md w-full pointer-events-auto bg-white/92 backdrop-blur-md border border-[var(--line-200)] rounded-3xl p-6 sm:p-7 shadow-sm">
              <div className="text-xs font-semibold text-[var(--brand-600)] mb-1.5">
                Langkah 1 dari 3
              </div>
              <h2 className="font-display font-bold text-2xl text-[var(--brand-950)] leading-snug">
                Pilih sesuai minat dan lokasi terdekatmu
              </h2>
              <p className="mt-2.5 text-sm text-[var(--ink-700)] leading-relaxed">
                Saring komunitas berdasarkan 8 bidang kegiatan dan 11 kecamatan di Pekanbaru. Kamu
                juga bisa langsung klik nama komunitas yang melayang di atas gedung kota.
              </p>

              <div className="mt-4 space-y-2">
                {approvedCommunities.slice(0, 2).map((c) => (
                  <Link
                    key={c.id}
                    href={`/komunitas/${c.slug}`}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[var(--bg-canvas)] hover:bg-[var(--brand-50)] border border-[var(--line-200)] transition-colors group"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-[var(--brand-950)] truncate group-hover:text-[var(--brand-600)]">
                        {c.name}
                      </div>
                      <div className="text-xs text-[var(--ink-500)]">
                        {c.categoryName} · {c.district}
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[var(--ink-400)] group-hover:text-[var(--brand-600)] shrink-0" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 5. CITY STOP 2 */}
        <section className="min-h-[90vh] flex items-center px-4 sm:px-6 py-16">
          <div className="max-w-6xl mx-auto w-full flex justify-end">
            <div className="max-w-md w-full pointer-events-auto bg-white/92 backdrop-blur-md border border-[var(--line-200)] rounded-3xl p-6 sm:p-7 shadow-sm">
              <div className="text-xs font-semibold text-[var(--brand-600)] mb-1.5">
                Langkah 2 dari 3
              </div>
              <h2 className="font-display font-bold text-2xl text-[var(--brand-950)] leading-snug">
                Lihat jadwal rutin dan kegiatannya dulu
              </h2>
              <p className="mt-2.5 text-sm text-[var(--ink-700)] leading-relaxed">
                Setiap halaman komunitas memuat jadwal kumpul mingguan, titik lokasi, foto kegiatan,
                dan kontak resmi pengurus supaya kamu tahu suasananya sebelum ikut.
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
                <div className="p-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--line-200)]">
                  <Calendar className="w-4 h-4 text-[var(--brand-600)] mb-1.5" />
                  <div className="font-semibold text-[var(--brand-950)]">Jadwal jelas</div>
                  <div className="text-[var(--ink-500)] mt-0.5">Hari, jam, dan tempat kumpul</div>
                </div>
                <div className="p-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--line-200)]">
                  <Users className="w-4 h-4 text-[var(--brand-600)] mb-1.5" />
                  <div className="font-semibold text-[var(--brand-950)]">Kontak terverifikasi</div>
                  <div className="text-[var(--ink-500)] mt-0.5">Langsung ke pengurus aktif</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. CITY STOP 3 */}
        <section className="min-h-[90vh] flex items-center px-4 sm:px-6 py-16">
          <div className="max-w-6xl mx-auto w-full flex justify-start">
            <div className="max-w-md w-full pointer-events-auto bg-white/92 backdrop-blur-md border border-[var(--line-200)] rounded-3xl p-6 sm:p-7 shadow-sm">
              <div className="text-xs font-semibold text-[var(--brand-600)] mb-1.5">
                Langkah 3 dari 3
              </div>
              <h2 className="font-display font-bold text-2xl text-[var(--brand-950)] leading-snug">
                Daftar ikut event langsung dari satu tempat
              </h2>
              <p className="mt-2.5 text-sm text-[var(--ink-700)] leading-relaxed">
                Temukan acara terbuka atau open recruitment komunitas, isi nama dan kontak singkat,
                lalu pendaftaranmu langsung tercatat di dashboard pengurus.
              </p>
              <div className="mt-4">
                <Link
                  href="/event"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand-600)] hover:text-[var(--brand-700)]"
                >
                  <span>Lihat daftar event terbuka</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 7. KATEGORI KOMUNITAS */}
        <section className="min-h-screen flex items-center px-4 sm:px-6 py-16">
          <div className="max-w-6xl mx-auto w-full pointer-events-auto bg-white/94 backdrop-blur-md border border-[var(--line-200)] rounded-3xl p-6 sm:p-8 lg:p-10 shadow-sm">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-3 flex flex-col justify-between">
                <div>
                  <div className="w-8 h-1 rounded-full bg-[var(--brand-600)] mb-3" />
                  <p className="text-xs font-semibold text-[var(--ink-500)]">Kategori komunitas</p>
                  <h2 className="font-display font-bold text-2xl sm:text-3xl text-[var(--brand-950)] mt-1 leading-tight">
                    Jelajahi sesuai minatmu
                  </h2>
                  <p className="text-sm text-[var(--ink-700)] mt-3 leading-relaxed">
                    Pilih bidang yang paling dekat dengan ketertarikan atau keahlian yang ingin kamu
                    kembangkan.
                  </p>
                </div>

                <div className="mt-6">
                  <Link
                    href="/komunitas"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--line-300)] text-xs font-semibold text-[var(--brand-950)] hover:border-[var(--brand-600)] hover:text-[var(--brand-600)] transition-colors"
                  >
                    <span>Semua kategori</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {categories.slice(0, 6).map((cat) => (
                  <Link key={cat.id} href={`/komunitas?kategori=${cat.slug}`} className="block">
                    <SpotlightCard
                      theme="light"
                      spotlightColor={cat.accentHex}
                      spotlightSize={180}
                      intensity={0.12}
                      className="!p-4 !rounded-2xl h-full border border-[var(--line-200)] hover:border-[var(--brand-400)] transition-colors group"
                    >
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
                        style={{
                          backgroundColor: cat.tintHex,
                          color: cat.accentHex,
                        }}
                      >
                        <CategoryIcon name={cat.iconName} className="w-5 h-5" />
                      </div>
                      <h3 className="font-display font-bold text-sm text-[var(--brand-950)]">
                        {cat.name}
                      </h3>
                      <p className="text-xs text-[var(--ink-500)] mt-1 leading-relaxed">
                        {cat.description}
                      </p>
                    </SpotlightCard>
                  </Link>
                ))}
              </div>

              <div className="lg:col-span-3">
                <Link
                  href="/komunitas"
                  className="relative h-full min-h-[220px] rounded-2xl overflow-hidden flex flex-col justify-end p-5 group"
                >
                  <img
                    src="https://images.unsplash.com/photo-1596402184320-417e7178b2cd?auto=format&fit=crop&w=800&q=80"
                    alt="Komunitas lokal Pekanbaru"
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#071A3C]/85 via-[#071A3C]/30 to-transparent" />
                  <div className="relative z-10 text-white">
                    <h3 className="font-display font-bold text-lg leading-snug">
                      Lihat semua komunitas aktif di Pekanbaru
                    </h3>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/90 mt-2">
                      Buka direktori <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 8. EVENT MENDATANG */}
        <section className="min-h-screen flex items-center px-4 sm:px-6 py-16">
          <div className="max-w-6xl mx-auto w-full pointer-events-auto bg-white/94 backdrop-blur-md border border-[var(--line-200)] rounded-3xl p-6 sm:p-8 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <div>
                <h2 className="font-display font-bold text-2xl sm:text-3xl text-[var(--brand-950)]">
                  Kegiatan terdekat di Pekanbaru
                </h2>
                <p className="text-sm text-[var(--ink-500)] mt-1">
                  Ikut hadir di acara terbuka untuk kenal langsung dengan anggotanya.
                </p>
              </div>
              <Link
                href="/event"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--brand-600)] text-white text-xs font-semibold hover:bg-[var(--brand-700)] transition-colors self-start sm:self-auto"
              >
                <span>Semua event</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {featuredEvents.map((ev) => {
                const { day, month } = formatDayMonthParts(ev.date);
                return (
                  <Link
                    key={ev.id}
                    href={`/event/${ev.id}`}
                    className="bg-white border border-[var(--line-200)] rounded-2xl overflow-hidden flex flex-col hover:border-[var(--brand-400)] transition-colors group"
                  >
                    <div className="relative h-40 overflow-hidden bg-[var(--bg-muted)]">
                      <img
                        src={ev.coverUrl}
                        alt={ev.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      {ev.createdAt > "2026-05-01T00:00:00Z" && (
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[var(--brand-600)] text-white">
                          Baru
                        </span>
                      )}
                      <span
                        className={cn(
                          "absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white",
                          ev.status === "available"
                            ? "text-[var(--emerald-600)]"
                            : "text-[var(--brand-600)]"
                        )}
                      >
                        {ev.status === "available" ? "Buka pendaftaran" : "Segera hadir"}
                      </span>
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div className="flex items-start gap-3">
                        <div className="px-2.5 py-1.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--line-200)] text-center shrink-0 min-w-[46px]">
                          <div className="font-display font-bold text-base text-[var(--brand-950)] leading-none">
                            {day}
                          </div>
                          <div className="text-[11px] text-[var(--ink-500)] mt-0.5">{month}</div>
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-display font-bold text-sm text-[var(--brand-950)] line-clamp-2 group-hover:text-[var(--brand-600)]">
                            {ev.title}
                          </h3>
                          <div className="flex items-center gap-1 text-xs text-[var(--ink-500)] mt-1 truncate">
                            <MapPin className="w-3.5 h-3.5 text-[var(--ink-400)] shrink-0" />
                            <span className="truncate">{ev.venue}</span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-[var(--line-200)] flex items-center justify-between text-xs text-[var(--ink-500)]">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {ev.timeRange}
                        </span>
                        <span>{formatCompactNumber(ev.capacity)} kursi</span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* 9. FINAL CTA */}
        <section className="min-h-[85vh] flex items-center justify-center px-4 sm:px-6 py-20">
          <div className="max-w-2xl w-full pointer-events-auto bg-white/94 backdrop-blur-md border border-[var(--line-200)] rounded-3xl p-8 sm:p-10 text-center shadow-sm">
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[var(--brand-950)] leading-snug">
              Mulai dari satu komunitas yang paling dekat dengan minatmu
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-[var(--ink-700)] max-w-lg mx-auto leading-relaxed">
              Jelajahi {approvedCommunities.length} komunitas aktif di Pekanbaru, atau daftarkan
              komunitas yang sedang kamu kelola agar lebih mudah ditemukan warga baru.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/komunitas"
                className="inline-flex items-center gap-2 h-11 px-6 rounded-xl bg-[var(--brand-600)] hover:bg-[var(--brand-700)] text-white text-sm font-semibold transition-colors"
              >
                <span>Lihat daftar komunitas</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-white hover:bg-[var(--bg-muted)] border border-[var(--line-300)] text-[var(--brand-950)] text-sm font-medium transition-colors"
              >
                <span>Kelola komunitas</span>
              </Link>
            </div>

            <InstallAppButton variant="banner" />
          </div>
        </section>
      </div>
    </div>
  );
};
