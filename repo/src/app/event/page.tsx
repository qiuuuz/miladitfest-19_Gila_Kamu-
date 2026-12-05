"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  GraduationCap,
  HeartHandshake,
  MapPin,
  Search,
  SlidersHorizontal,
  Sparkles,
  Theater,
  Trophy,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { useBlocorexStore } from "@/lib/blocorex-store";
import { PEKANBARU_DISTRICTS } from "@/lib/seed-data";
import type { EventStatus, EventType } from "@/domain/types";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { cn, formatCompactNumber, formatDayMonthParts } from "@/lib/utils";

const EVENT_TYPES: Array<{
  type: EventType;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { type: "Seminar", icon: GraduationCap },
  { type: "Workshop", icon: Wrench },
  { type: "Aksi Sosial", icon: HeartHandshake },
  { type: "Kompetisi", icon: Trophy },
  { type: "Acara Budaya", icon: Theater },
  { type: "Lainnya", icon: Sparkles },
];

export default function EventDirectoryPage() {
  const events = useBlocorexStore((s) => s.events);
  const communities = useBlocorexStore((s) => s.communities);

  const [query, setQuery] = useState("");
  const [selectedType, setSelectedType] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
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
  }, [visibleEvents, query, selectedType, selectedStatus, selectedDistrict, sortOrder]);

  const resetAll = () => {
    setQuery("");
    setSelectedType("all");
    setSelectedStatus("all");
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

        <div className="glass-strong rounded-2xl p-3.5 sm:p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center mb-7">
          <div className="md:col-span-5">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari event berdasarkan nama, komunitas, lokasi..."
              icon={<Search className="w-4 h-4" />}
            />
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Filter Status Tanggal"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full h-11 px-3.5 rounded-full bg-white/95 border border-[var(--line-200)] text-xs sm:text-sm font-medium text-[var(--ink-900)] focus:border-[var(--brand-600)] focus:outline-none"
            >
              <option value="all">Semua Status Pendaftaran</option>
              <option value="available">Tersedia (Buka Pendaftaran)</option>
              <option value="upcoming">Segera Hadir</option>
              <option value="ended">Berakhir</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Filter Kecamatan"
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="w-full h-11 px-3.5 rounded-full bg-white/95 border border-[var(--line-200)] text-xs sm:text-sm font-medium text-[var(--ink-900)] focus:border-[var(--brand-600)] focus:outline-none"
            >
              <option value="all">Semua Lokasi</option>
              {PEKANBARU_DISTRICTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <Button
              type="button"
              variant="primary"
              size="pill"
              onClick={resetAll}
              className="w-full"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Reset Filter</span>
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <aside className="lg:col-span-3 card-surface rounded-2xl p-4 space-y-5 lg:sticky lg:top-24">
            <div>
              <div className="flex items-center gap-2 mb-3 px-1">
                <Calendar className="w-4 h-4 text-[var(--brand-600)]" />
                <h2 className="font-display font-bold text-sm text-[var(--brand-950)]">
                  Kategori Event
                </h2>
              </div>

              <div className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0">
                <button
                  type="button"
                  onClick={() => setSelectedType("all")}
                  className={cn(
                    "flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all shrink-0 cursor-pointer",
                    selectedType === "all"
                      ? "bg-[var(--brand-50)] text-[var(--brand-700)] border border-[var(--brand-200)]"
                      : "text-[var(--ink-700)] hover:bg-[var(--bg-muted)]"
                  )}
                >
                  <span>Semua Kegiatan</span>
                  <span className="text-xs font-bold text-[var(--brand-600)]">
                    {visibleEvents.length}
                  </span>
                </button>

                {EVENT_TYPES.map((item) => {
                  const Icon = item.icon;
                  const active = selectedType === item.type;
                  return (
                    <button
                      key={item.type}
                      type="button"
                      onClick={() => setSelectedType(item.type)}
                      className={cn(
                        "flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all shrink-0 cursor-pointer",
                        active
                          ? "bg-[var(--brand-50)] text-[var(--brand-700)] font-semibold border border-[var(--brand-200)]"
                          : "text-[var(--ink-700)] hover:bg-[var(--bg-muted)]"
                      )}
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <Icon className="w-4 h-4 text-[var(--brand-600)]" />
                        <span>{item.type}</span>
                      </span>
                      <span className="text-xs font-semibold text-[var(--ink-400)]">
                        {typeCounts[item.type] || 0}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="hidden lg:block pt-4 border-t border-[var(--line-200)]">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--brand-950)] mb-2">
                <MapPin className="w-4 h-4 text-[var(--brand-600)]" />
                <span>Lokasi Kecamatan</span>
              </div>
              <select
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--line-200)] text-xs font-medium text-[var(--ink-900)]"
              >
                <option value="all">Pilih Wilayah (Semua)</option>
                {PEKANBARU_DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </aside>

          <div className="lg:col-span-9">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4 px-1">
              <p className="text-xs sm:text-sm font-medium text-[var(--ink-500)]">
                Menampilkan <strong className="text-[var(--brand-950)]">{filtered.length}</strong>{" "}
                dari {visibleEvents.length} agenda kegiatan komunitas
              </p>

              <select
                aria-label="Urutkan Event"
                value={sortOrder}
                onChange={(e) =>
                  setSortOrder(e.target.value as "recent" | "newest" | "capacity")
                }
                className="h-9 px-3 rounded-full bg-white border border-[var(--line-200)] text-xs font-semibold text-[var(--ink-700)]"
              >
                <option value="recent">Urutkan: Baru dipublikasikan</option>
                <option value="newest">Urutkan: Tanggal terdekat</option>
                <option value="capacity">Urutkan: Kuota terbesar</option>
              </select>
            </div>

            {filtered.length === 0 ? (
              <div className="card-surface rounded-3xl p-10 text-center">
                <h3 className="font-display font-bold text-lg text-[var(--brand-950)]">
                  Tidak ada kegiatan yang cocok
                </h3>
                <p className="text-sm text-[var(--ink-500)] mt-1">
                  Coba pilih kategori kegiatan lain atau tampilkan seluruh wilayah di Pekanbaru.
                </p>
                <Button variant="soft" size="pill" onClick={resetAll} className="mt-5">
                  <X className="w-4 h-4" />
                  <span>Reset Pencarian</span>
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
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

                          <div className="mt-3 text-[11px] font-semibold text-[var(--brand-700)] bg-[var(--bg-muted)] px-2.5 py-1 rounded-lg inline-block">
                            {ev.communityName}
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
    </div>
  );
}
