"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Building2,
  MapPin,
  Search,
  SlidersHorizontal,
  Users,
  X,
} from "lucide-react";
import { useBlocorexStore } from "@/lib/blocorex-store";
import { PEKANBARU_DISTRICTS } from "@/lib/seed-data";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { cn, formatCompactNumber } from "@/lib/utils";

function KomunitasDirectoryContent() {
  const searchParams = useSearchParams();
  const initialCat = searchParams.get("kategori") || "all";
  const initialQuery = searchParams.get("q") || "";

  const categories = useBlocorexStore((s) => s.categories);
  const communities = useBlocorexStore((s) => s.communities);

  const [selectedCategory, setSelectedCategory] = useState<string>(initialCat);
  const [selectedDistrict, setSelectedDistrict] = useState<string>("all");
  const [query, setQuery] = useState<string>(initialQuery);
  const [sortBy, setSortBy] = useState<"popular" | "newest" | "name">("popular");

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

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    approvedCommunities.forEach((c) => {
      counts[c.categorySlug] = (counts[c.categorySlug] || 0) + 1;
    });
    return counts;
  }, [approvedCommunities]);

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

  const resetFilters = () => {
    setSelectedCategory("all");
    setSelectedDistrict("all");
    setQuery("");
  };

  return (
    <div className="min-h-screen pb-16">
      <section className="relative pt-24 md:pt-28 pb-12 px-4 sm:px-6 overflow-hidden">
        <div className="max-w-6xl mx-auto">
          <div className="relative rounded-[28px] overflow-hidden min-h-[220px] sm:min-h-[260px] flex flex-col justify-end p-6 sm:p-10 shadow-xl">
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
                Pilih bidang minat atau kecamatan untuk melihat komunitas yang membuka pendaftaran
                anggota baru.
              </p>
            </div>
          </div>

          <div className="mt-5 glass-strong rounded-2xl p-3.5 sm:p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            <div className="md:col-span-6">
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari nama komunitas, topik minat, atau kecamatan..."
                icon={<Search className="w-4 h-4" />}
              />
            </div>

            <div className="md:col-span-3">
              <select
                aria-label="Filter Kecamatan di Pekanbaru"
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                className="w-full h-11 px-3.5 rounded-[var(--radius-input)] bg-white/95 border border-[var(--line-200)] text-sm text-[var(--ink-900)] font-medium focus:border-[var(--brand-600)] focus:outline-none"
              >
                <option value="all">Semua Kecamatan (Pekanbaru)</option>
                {PEKANBARU_DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    Kec. {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3 flex items-center gap-2">
              <select
                aria-label="Urutkan Komunitas"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as "popular" | "newest" | "name")}
                className="w-full h-11 px-3.5 rounded-[var(--radius-input)] bg-white/95 border border-[var(--line-200)] text-sm text-[var(--ink-900)] font-medium focus:border-[var(--brand-600)] focus:outline-none"
              >
                <option value="popular">Urutkan: Terpopuler</option>
                <option value="newest">Urutkan: Terbaru</option>
                <option value="name">Urutkan: Nama A–Z</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <aside className="lg:col-span-3 card-surface rounded-2xl p-4 lg:sticky lg:top-24">
            <div className="flex items-center justify-between mb-3 px-1">
              <h2 className="font-display font-bold text-base text-[var(--brand-950)]">
                Kategori
              </h2>
              {(selectedCategory !== "all" || selectedDistrict !== "all" || query) && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-xs font-semibold text-[var(--brand-600)] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  Reset
                </button>
              )}
            </div>

            <div className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0">
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                className={cn(
                  "flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all shrink-0 cursor-pointer",
                  selectedCategory === "all"
                    ? "bg-[var(--brand-50)] text-[var(--brand-700)] border border-[var(--brand-200)]"
                    : "text-[var(--ink-700)] hover:bg-[var(--bg-muted)]"
                )}
              >
                <span className="inline-flex items-center gap-2.5">
                  <SlidersHorizontal className="w-4 h-4 text-[var(--brand-600)]" />
                  <span>Semua Kategori</span>
                </span>
                <span className="text-xs font-bold text-[var(--ink-500)]">
                  {approvedCommunities.length}
                </span>
              </button>

              {categories.map((cat) => {
                const active = selectedCategory === cat.slug;
                const count = categoryCounts[cat.slug] || 0;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.slug)}
                    className={cn(
                      "flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all shrink-0 cursor-pointer",
                      active
                        ? "bg-[var(--brand-50)] text-[var(--brand-700)] font-semibold border border-[var(--brand-200)]"
                        : "text-[var(--ink-700)] hover:bg-[var(--bg-muted)]"
                    )}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <span style={{ color: cat.accentHex }}>
                        <CategoryIcon name={cat.iconName} className="w-4 h-4" />
                      </span>
                      <span>{cat.name}</span>
                    </span>
                    <span className="text-xs font-semibold text-[var(--ink-400)]">{count}</span>
                  </button>
                );
              })}
            </div>

            <div className="hidden lg:block mt-4 pt-4 border-t border-[var(--line-200)]">
              <Link
                href="/dashboard"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--brand-50)] hover:bg-[var(--brand-100)] text-xs font-bold text-[var(--brand-700)] transition-colors"
              >
                <Building2 className="w-4 h-4" />
                <span>Daftarkan Komunitas Baru</span>
              </Link>
            </div>
          </aside>

          <div className="lg:col-span-9">
            <div className="flex items-center justify-between mb-4 px-1">
              <p className="text-xs sm:text-sm font-medium text-[var(--ink-500)]">
                Menampilkan{" "}
                <strong className="text-[var(--brand-950)]">{filtered.length}</strong> dari{" "}
                {approvedCommunities.length} komunitas terverifikasi di Pekanbaru
              </p>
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
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {filtered.map((comm) => {
                  const catObj = categories.find((c) => c.slug === comm.categorySlug);
                  return (
                    <Link
                      key={comm.id}
                      href={`/komunitas/${comm.slug}`}
                      className="card-surface rounded-2xl overflow-hidden flex flex-col hover:-translate-y-1 hover:border-[var(--brand-300)] transition-all group"
                    >
                      <div className="relative h-36 overflow-hidden">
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
