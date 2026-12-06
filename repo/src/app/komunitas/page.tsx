"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Building2,
  ChevronDown,
  Map as MapIcon,
  MapPin,
  Search,
  Users,
  X,
} from "lucide-react";
import { useBlocorexStore } from "@/lib/blocorex-store";
import { PEKANBARU_DISTRICTS } from "@/lib/seed-data";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { Button } from "@/components/ui/Button";
import { cn, formatCompactNumber } from "@/lib/utils";

const PekanbaruCommunityMap = dynamic(
  () => import("@/components/map/PekanbaruCommunityMap"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center bg-[#EBF3FF] text-sm font-medium text-[var(--ink-500)]">
        Memuat peta interaktif Kota Pekanbaru...
      </div>
    ),
  }
);

function KomunitasDirectoryContent() {
  const searchParams = useSearchParams();
  const initialCat = searchParams.get("kategori") || "all";
  const initialQuery = searchParams.get("q") || "";

  const categories = useBlocorexStore((s) => s.categories);
  const communities = useBlocorexStore((s) => s.communities);
  const events = useBlocorexStore((s) => s.events);

  const [selectedCategory, setSelectedCategory] = useState<string>(initialCat);
  const [selectedDistrict, setSelectedDistrict] = useState<string>("all");
  const [query, setQuery] = useState<string>(initialQuery);
  const [sortBy, setSortBy] = useState<"popular" | "newest" | "name">("popular");
  const [showMap, setShowMap] = useState<boolean>(false);

  useEffect(() => {
    setSelectedCategory(initialCat);
  }, [initialCat]);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  const approvedCommunities = useMemo(
    () => communities.filter((c) => c.status === "approved"),
    [communities]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return approvedCommunities
      .filter((c) => {
        if (selectedCategory !== "all" && c.categorySlug !== selectedCategory) return false;
        if (selectedDistrict !== "all" && c.district !== selectedDistrict) return false;
        if (q) {
          const hay =
            `${c.name} ${c.tagline} ${c.description} ${c.district} ${c.categoryName} ${c.tags.join(" ")}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "popular") return b.memberCount - a.memberCount;
        if (sortBy === "name") return a.name.localeCompare(b.name, "id");
        return b.createdAt.localeCompare(a.createdAt);
      });
  }, [approvedCommunities, selectedCategory, selectedDistrict, query, sortBy]);

  const hasActiveFilters =
    selectedCategory !== "all" || selectedDistrict !== "all" || query.trim() !== "";

  const resetFilters = () => {
    setSelectedCategory("all");
    setSelectedDistrict("all");
    setQuery("");
  };

  return (
    <div className="min-h-screen pb-16">
      <section className="relative pt-24 md:pt-28 pb-8 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto space-y-5">
          {/* Slot Hero yang Bertransformasi Mulus antara Banner Candi <-> Peta Komunitas Pekanbaru */}
          <motion.div
            initial={false}
            animate={{ height: showMap ? 460 : 256 }}
            transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
            className="relative rounded-[28px] overflow-hidden shadow-xl border border-[var(--line-200)] bg-[#071A3C]"
          >
            <AnimatePresence mode="wait" initial={false}>
              {showMap ? (
                <motion.div
                  key="pekanbaru-interactive-map"
                  initial={{ opacity: 0, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                  className="w-full h-full"
                >
                  <PekanbaruCommunityMap
                    communities={filtered}
                    categories={categories}
                    events={events}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="pekanbaru-hero-banner"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.03 }}
                  transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                  className="relative w-full h-full flex flex-col justify-end p-6 sm:p-10"
                >
                  <img
                    src="https://images.unsplash.com/photo-1596402184320-417e7178b2cd?auto=format&fit=crop&w=1600&q=80"
                    alt="Monumen & Lanskap Kota Pekanbaru"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#071A3C]/88 via-[#0B2559]/65 to-[#0B63F6]/35" />

                  <div className="relative z-10 max-w-2xl">
                    <h1 className="font-display font-extrabold text-2xl sm:text-4xl text-white tracking-tight leading-tight">
                      Komunitas aktif di Pekanbaru
                    </h1>
                    <p className="text-white/90 text-sm sm:text-base mt-2 max-w-xl">
                      Pilih bidang minat atau kecamatan untuk melihat komunitas yang membuka
                      pendaftaran anggota baru.
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Bar Pencarian + Dropdown Kategori + Dropdown Kecamatan + Tombol Lihat Peta */}
          <div className="bg-white/95 backdrop-blur-md border border-[var(--line-200)] rounded-2xl p-3 sm:p-3.5 shadow-xs flex flex-col lg:flex-row items-stretch lg:items-center gap-2.5">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[var(--ink-400)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari nama komunitas, minat, atau lokasi di Pekanbaru..."
                className="w-full h-11 pl-10 pr-4 rounded-xl bg-white border border-[var(--line-200)] text-sm text-[var(--ink-900)] placeholder:text-[var(--ink-400)] focus:border-[var(--brand-600)] focus:outline-none transition-colors"
              />
            </div>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap lg:flex-nowrap items-center gap-2.5 min-w-0">
              {/* Dropdown Kategori */}
              <div className="relative min-w-0 sm:min-w-[148px]">
                <select
                  aria-label="Filter Kategori Komunitas"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full h-11 pl-3 pr-8 sm:pl-4 sm:pr-9 rounded-xl bg-white border border-[var(--line-200)] hover:border-[var(--brand-400)] text-xs sm:text-sm font-semibold text-[var(--brand-950)] appearance-none focus:border-[var(--brand-600)] focus:outline-none cursor-pointer transition-colors truncate"
                >
                  <option value="all">Kategori</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.slug}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-[var(--ink-500)] absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              {/* Dropdown Kecamatan */}
              <div className="relative min-w-0 sm:min-w-[156px]">
                <select
                  aria-label="Filter Kecamatan di Pekanbaru"
                  value={selectedDistrict}
                  onChange={(e) => setSelectedDistrict(e.target.value)}
                  className="w-full h-11 pl-3 pr-8 sm:pl-4 sm:pr-9 rounded-xl bg-white border border-[var(--line-200)] hover:border-[var(--brand-400)] text-xs sm:text-sm font-semibold text-[var(--brand-950)] appearance-none focus:border-[var(--brand-600)] focus:outline-none cursor-pointer transition-colors truncate"
                >
                  <option value="all">Kecamatan</option>
                  {PEKANBARU_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      Kec. {d}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-[var(--ink-500)] absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              {/* Tombol Lihat Peta / Tutup Peta */}
              <button
                type="button"
                onClick={() => setShowMap((prev) => !prev)}
                aria-pressed={showMap}
                className={cn(
                  "col-span-2 sm:col-span-1 h-11 px-4 rounded-xl border text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap",
                  showMap
                    ? "bg-[var(--brand-600)] text-white border-[var(--brand-600)] shadow-xs"
                    : "bg-white text-[var(--brand-950)] border-[var(--line-200)] hover:border-[var(--brand-500)] hover:text-[var(--brand-600)]"
                )}
              >
                <MapIcon className="w-4 h-4 shrink-0" />
                <span>{showMap ? "Tutup Peta" : "Lihat Peta"}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Grid Komunitas Full-Width (Tanpa Sidebar Kiri) */}
      <section className="px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5 px-1">
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-xs sm:text-sm font-medium text-[var(--ink-500)]">
                Menampilkan{" "}
                <strong className="text-[var(--brand-950)]">{filtered.length}</strong> dari{" "}
                {approvedCommunities.length} komunitas terverifikasi di Pekanbaru
              </p>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--brand-50)] text-xs font-semibold text-[var(--brand-600)] hover:bg-[var(--brand-100)] transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Reset filter</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <div className="relative">
                <select
                  aria-label="Urutkan Komunitas"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as "popular" | "newest" | "name")}
                  className="h-9 pl-3 pr-8 rounded-xl bg-white border border-[var(--line-200)] text-xs font-semibold text-[var(--ink-700)] appearance-none focus:border-[var(--brand-600)] focus:outline-none cursor-pointer"
                >
                  <option value="popular">Urutkan: Terpopuler</option>
                  <option value="newest">Urutkan: Terbaru</option>
                  <option value="name">Urutkan: Nama A–Z</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-[var(--ink-400)] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              <Link
                href="/dashboard"
                className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-[var(--brand-50)] hover:bg-[var(--brand-100)] text-xs font-bold text-[var(--brand-700)] transition-colors"
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>Daftarkan Komunitas</span>
              </Link>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="card-surface rounded-3xl p-10 text-center">
              <h3 className="font-display font-bold text-lg text-[var(--brand-950)]">
                Komunitas belum ditemukan
              </h3>
              <p className="text-sm text-[var(--ink-500)] mt-1 max-w-md mx-auto">
                Coba ubah kata kunci pencarian, pilih kecamatan lain, atau tampilkan seluruh
                kategori komunitas di Kota Pekanbaru.
              </p>
              <Button variant="soft" size="pill" onClick={resetFilters} className="mt-5">
                Tampilkan Semua Komunitas
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((comm) => {
                const catObj = categories.find((c) => c.slug === comm.categorySlug);
                return (
                  <Link
                    key={comm.id}
                    href={`/komunitas/${comm.slug}`}
                    className="card-surface rounded-2xl overflow-hidden flex flex-col hover:-translate-y-1 hover:border-[var(--brand-300)] transition-all group"
                  >
                    <div className="relative h-40 overflow-hidden">
                      <img
                        src={comm.coverUrl}
                        alt={comm.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      {comm.isActive && (
                        <span className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 text-[11px] font-bold text-[var(--emerald-600)] shadow-xs">
                          <span className="w-2 h-2 rounded-full bg-[var(--emerald-500)]" />
                          Aktif
                        </span>
                      )}
                    </div>

                    <div className="px-4 pb-4 pt-0 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="relative -mt-6 mb-2.5 flex items-end justify-between">
                          <div
                            className="w-12 h-12 rounded-full border-4 border-white shadow-md flex items-center justify-center"
                            style={{
                              backgroundColor: catObj?.tintHex || "#EFF6FF",
                              color: catObj?.accentHex || "#0B63F6",
                            }}
                          >
                            <CategoryIcon
                              name={catObj?.iconName || "Users"}
                              className="w-5 h-5"
                            />
                          </div>
                          <span className="text-[11px] font-bold text-[var(--brand-600)] bg-[var(--brand-50)] px-2.5 py-0.5 rounded-full">
                            {comm.categoryName}
                          </span>
                        </div>

                        <h3 className="font-display font-bold text-base text-[var(--brand-950)] group-hover:text-[var(--brand-600)] transition-colors line-clamp-1">
                          {comm.name}
                        </h3>
                        <p className="text-xs text-[var(--ink-500)] mt-1.5 line-clamp-2 leading-relaxed">
                          {comm.tagline}
                        </p>
                        <p className="text-[11px] font-medium text-[var(--ink-700)] mt-2 truncate">
                          {comm.scheduleSummary}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-[var(--line-200)] flex items-center justify-between gap-2 text-[11px] font-semibold text-[var(--ink-700)]">
                        <span className="inline-flex items-center gap-1 truncate">
                          <MapPin className="w-3.5 h-3.5 text-[var(--brand-600)] shrink-0" />
                          <span className="truncate">{comm.district}</span>
                        </span>

                        <span className="inline-flex items-center gap-1 shrink-0">
                          <Users className="w-3.5 h-3.5 text-[var(--brand-600)]" />
                          <span>{formatCompactNumber(comm.memberCount)} Anggota</span>
                        </span>

                        <span className="w-7 h-7 rounded-full border border-[var(--line-200)] group-hover:bg-[var(--brand-600)] group-hover:text-white group-hover:border-[var(--brand-600)] flex items-center justify-center text-[var(--brand-600)] transition-colors shrink-0">
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default function KomunitasPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen pt-32 px-6 text-center text-sm text-[var(--ink-500)]">
          Memuat direktori komunitas Pekanbaru...
        </div>
      }
    >
      <KomunitasDirectoryContent />
    </Suspense>
  );
}
