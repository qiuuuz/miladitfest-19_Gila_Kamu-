"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Clock,
  MapPin,
  Search,
  Users,
  X,
} from "lucide-react";
import { useBlocorexStore } from "@/lib/blocorex-store";
import { PEKANBARU_DISTRICTS } from "@/lib/seed-data";
import type { EventStatus, EventType } from "@/domain/types";
import { Button } from "@/components/ui/Button";
import { formatCompactNumber, formatDayMonthParts, formatRupiah } from "@/lib/utils";

const EVENT_TYPES: EventType[] = [
  "Seminar",
  "Workshop",
  "Aksi Sosial",
  "Kompetisi",
  "Acara Budaya",
  "Lainnya",
];

export default function EventDirectoryPage() {
  const events = useBlocorexStore((s) => s.events);
  const communities = useBlocorexStore((s) => s.communities);

  const [query, setQuery] = useState("");
  const [selectedType, setSelectedType] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [selectedPrice, setSelectedPrice] = useState<"all" | "free" | "paid">("all");
  const [selectedDistrict, setSelectedDistrict] = useState<string>("all");
  const [sortOrder, setSortOrder] = useState<"recent" | "newest" | "capacity">("recent");

  const approvedIds = useMemo(
    () => new Set(communities.filter((c) => c.status === "approved").map((c) => c.id)),
    [communities]
  );

  const visibleEvents = useMemo(
    () => events.filter((ev) => approvedIds.has(ev.communityId)),
    [events, approvedIds]
  );

  const typeCounts = useMemo(() => {
    const map: Record<string, number> = {};
    visibleEvents.forEach((ev) => {
      map[ev.eventType] = (map[ev.eventType] || 0) + 1;
    });
    return map;
  }, [visibleEvents]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return visibleEvents
      .filter((ev) => {
        if (selectedType !== "all" && ev.eventType !== selectedType) return false;
        if (selectedStatus !== "all" && ev.status !== selectedStatus) return false;
        const isPaid = Boolean(ev.price && ev.price > 0);
        if (selectedPrice === "free" && isPaid) return false;
        if (selectedPrice === "paid" && !isPaid) return false;
        if (selectedDistrict !== "all" && ev.district !== selectedDistrict) return false;
        if (q) {
          const hay =
            `${ev.title} ${ev.description} ${ev.venue} ${ev.communityName} ${ev.district} ${ev.eventType}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortOrder === "capacity") return b.capacity - a.capacity;
        if (sortOrder === "newest") return a.date.localeCompare(b.date);
        const aIsNew = a.createdAt > "2026-05-01T00:00:00Z" ? 1 : 0;
        const bIsNew = b.createdAt > "2026-05-01T00:00:00Z" ? 1 : 0;
        if (aIsNew !== bIsNew) return bIsNew - aIsNew;
        if (aIsNew && bIsNew) return b.createdAt.localeCompare(a.createdAt);
        return a.date.localeCompare(b.date);
      });
  }, [visibleEvents, query, selectedType, selectedStatus, selectedPrice, selectedDistrict, sortOrder]);

  const hasActiveFilters =
    query.trim().length > 0 ||
    selectedType !== "all" ||
    selectedStatus !== "all" ||
    selectedPrice !== "all" ||
    selectedDistrict !== "all";

  const resetAll = () => {
    setQuery("");
    setSelectedType("all");
    setSelectedStatus("all");
    setSelectedPrice("all");
    setSelectedDistrict("all");
  };

  const renderStatusBadge = (status: EventStatus) => {
    if (status === "available") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#ECFDF5]/95 text-[var(--emerald-600)] text-[11px] font-bold shadow-xs">
          <CheckCircle2 className="w-3 h-3" />
          Tersedia
        </span>
      );
    }
    if (status === "upcoming") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EFF6FF]/95 text-[var(--brand-600)] text-[11px] font-bold shadow-xs">
          <Clock className="w-3 h-3" />
          Segera Hadir
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/90 text-[var(--ink-500)] text-[11px] font-bold shadow-xs">
        Berakhir
      </span>
    );
  };

  return (
    <div className="min-h-screen pt-24 md:pt-28 pb-16 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <header className="max-w-2xl mb-6">
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-[var(--brand-950)] leading-tight tracking-tight">
            Kegiatan komunitas di Pekanbaru
          </h1>
          <p className="text-sm sm:text-base text-[var(--ink-700)] mt-2 leading-relaxed">
            Ikuti kelas terbuka, diskusi, olahraga bareng, hingga aksi lingkungan terdekat.
          </p>
        </header>

        {/* Bar Pencarian + Dropdown Kategori + Dropdown Status + Dropdown Kecamatan */}
        <div className="bg-white/95 backdrop-blur-md border border-[var(--line-200)] rounded-2xl p-3 sm:p-3.5 shadow-xs flex flex-col lg:flex-row items-stretch lg:items-center gap-2.5 mb-7">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[var(--ink-400)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama event, komunitas, atau lokasi di Pekanbaru..."
              className="w-full h-11 pl-10 pr-4 rounded-xl bg-white border border-[var(--line-200)] text-sm text-[var(--ink-900)] placeholder:text-[var(--ink-400)] focus:border-[var(--brand-600)] focus:outline-none transition-colors"
            />
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap lg:flex-nowrap items-center gap-2.5 min-w-0">
            {/* Dropdown Kategori Event */}
            <div className="relative min-w-0 sm:min-w-[152px]">
              <select
                aria-label="Filter Kategori Event"
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full h-11 pl-3 pr-8 sm:pl-4 sm:pr-9 rounded-xl bg-white border border-[var(--line-200)] hover:border-[var(--brand-400)] text-xs sm:text-sm font-semibold text-[var(--brand-950)] appearance-none focus:border-[var(--brand-600)] focus:outline-none cursor-pointer transition-colors truncate"
              >
                <option value="all">Kategori</option>
                {EVENT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type} ({typeCounts[type] || 0})
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-[var(--ink-500)] absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* Dropdown Status */}
            <div className="relative min-w-0 sm:min-w-[144px]">
              <select
                aria-label="Filter Status Pendaftaran"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full h-11 pl-3 pr-8 sm:pl-4 sm:pr-9 rounded-xl bg-white border border-[var(--line-200)] hover:border-[var(--brand-400)] text-xs sm:text-sm font-semibold text-[var(--brand-950)] appearance-none focus:border-[var(--brand-600)] focus:outline-none cursor-pointer transition-colors truncate"
              >
                <option value="all">Status</option>
                <option value="available">Tersedia</option>
                <option value="upcoming">Segera Hadir</option>
                <option value="ended">Berakhir</option>
              </select>
              <ChevronDown className="w-4 h-4 text-[var(--ink-500)] absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* Dropdown Harga / Tiket */}
            <div className="relative min-w-0 sm:min-w-[128px]">
              <select
                aria-label="Filter Tiket Event"
                value={selectedPrice}
                onChange={(e) => setSelectedPrice(e.target.value as "all" | "free" | "paid")}
                className="w-full h-11 pl-3 pr-8 sm:pl-4 sm:pr-9 rounded-xl bg-white border border-[var(--line-200)] hover:border-[var(--brand-400)] text-xs sm:text-sm font-semibold text-[var(--brand-950)] appearance-none focus:border-[var(--brand-600)] focus:outline-none cursor-pointer transition-colors truncate"
              >
                <option value="all">Tiket</option>
                <option value="free">Gratis</option>
                <option value="paid">Berbayar</option>
              </select>
              <ChevronDown className="w-4 h-4 text-[var(--ink-500)] absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* Dropdown Kecamatan */}
            <div className="relative min-w-0 sm:min-w-[152px]">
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
          </div>
        </div>

        {/* Grid Event Full-Width (Tanpa Sidebar Kiri) */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5 px-1">
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-xs sm:text-sm font-medium text-[var(--ink-500)]">
                Menampilkan <strong className="text-[var(--brand-950)]">{filtered.length}</strong>{" "}
                dari {visibleEvents.length} event komunitas
              </p>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAll}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--brand-50)] text-xs font-semibold text-[var(--brand-600)] hover:bg-[var(--brand-100)] transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Reset filter</span>
                </button>
              )}
            </div>

            <div className="relative">
              <select
                aria-label="Urutkan Event"
                value={sortOrder}
                onChange={(e) =>
                  setSortOrder(e.target.value as "recent" | "newest" | "capacity")
                }
                className="h-9 pl-3 pr-8 rounded-xl bg-white border border-[var(--line-200)] text-xs font-semibold text-[var(--ink-700)] appearance-none focus:border-[var(--brand-600)] focus:outline-none cursor-pointer"
              >
                <option value="recent">Urutkan: Baru dipublikasikan</option>
                <option value="newest">Urutkan: Tanggal terdekat</option>
                <option value="capacity">Urutkan: Kuota terbesar</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[var(--ink-400)] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="card-surface rounded-3xl p-10 text-center">
              <h3 className="font-display font-bold text-lg text-[var(--brand-950)]">
                Tidak ada event yang cocok
              </h3>
              <p className="text-sm text-[var(--ink-500)] mt-1">
                Coba pilih kategori event lain atau tampilkan seluruh kecamatan di Pekanbaru.
              </p>
              <Button variant="soft" size="pill" onClick={resetAll} className="mt-5">
                <X className="w-4 h-4" />
                <span>Reset Pencarian</span>
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((ev) => {
                const { day, month } = formatDayMonthParts(ev.date);
                return (
                  <Link
                    key={ev.id}
                    href={`/event/${ev.id}`}
                    className="card-surface rounded-2xl overflow-hidden flex flex-col hover:-translate-y-1 hover:border-[var(--brand-300)] transition-all group"
                  >
                    <div className="relative h-40 overflow-hidden bg-gradient-to-br from-[#DCEBFF] to-[#EFF6FF]">
                      <img
                        src={ev.coverUrl}
                        alt={ev.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      {ev.createdAt > "2026-05-01T00:00:00Z" && (
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[var(--brand-600)] text-white text-[11px] font-semibold">
                          Baru
                        </span>
                      )}
                      <div className="absolute top-3 right-3">{renderStatusBadge(ev.status)}</div>
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start gap-3">
                          <div className="px-2.5 py-1.5 rounded-xl bg-[var(--brand-50)] border border-[var(--brand-100)] text-center shrink-0 min-w-[48px]">
                            <div className="font-display font-extrabold text-base text-[var(--brand-700)] leading-none">
                              {day}
                            </div>
                            <div className="text-[11px] font-semibold text-[var(--ink-500)] mt-0.5">
                              {month}
                            </div>
                          </div>

                          <div className="min-w-0">
                            <h3 className="font-display font-bold text-sm text-[var(--brand-950)] group-hover:text-[var(--brand-600)] line-clamp-2 leading-snug">
                              {ev.title}
                            </h3>
                            <div className="flex items-center gap-1 text-[11px] text-[var(--ink-500)] mt-1.5 truncate">
                              <MapPin className="w-3.5 h-3.5 text-[var(--brand-600)] shrink-0" />
                              <span className="truncate">{ev.venue}</span>
                            </div>
                          </div>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold text-[var(--brand-700)] bg-[var(--bg-muted)] px-2.5 py-1 rounded-lg">
                            {ev.communityName}
                          </span>
                          <span
                            className={
                              ev.price && ev.price > 0
                                ? "text-[11px] font-bold text-[var(--brand-700)] bg-[var(--brand-50)] border border-[var(--brand-200)] px-2.5 py-1 rounded-lg"
                                : "text-[11px] font-bold text-[var(--emerald-600)] bg-[var(--emerald-50)] border border-[var(--emerald-100)] px-2.5 py-1 rounded-lg"
                            }
                          >
                            {formatRupiah(ev.price)}
                          </span>
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-[var(--line-200)] flex items-center justify-between text-[11px] font-medium text-[var(--ink-500)]">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-[var(--brand-600)]" />
                          {ev.timeRange}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Users className="w-3.5 h-3.5 text-[var(--brand-600)]" />
                          {formatCompactNumber(ev.capacity)} Peserta
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-[var(--brand-600)] group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
