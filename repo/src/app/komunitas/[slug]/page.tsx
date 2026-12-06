"use client";

import React, { useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowRight,
  Calendar,
  ChevronRight,
  Clock,
  ExternalLink,
  Eye,
  Flag,
  Globe,
  Home,
  Image as ImageIcon,
  Info,
  Mail,
  MapPin,
  Phone,
  Share2,
  Target,
  Users,
  Video,
} from "lucide-react";
import { useBlocorexStore } from "@/lib/blocorex-store";
import { isPlatformStaffRole } from "@/domain/types";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { Chip } from "@/components/ui/Chip";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { cn, formatCompactNumber, formatDateId, formatDayMonthParts } from "@/lib/utils";

const LocationMapPicker = dynamic(
  () => import("@/components/map/LocationMapPicker").then((m) => m.LocationMapPicker),
  {
    ssr: false,
    loading: () => (
      <div className="h-44 w-full rounded-2xl bg-[var(--bg-muted)] border border-[var(--line-200)] animate-pulse" />
    ),
  }
);

export default function CommunityProfilePage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const slug = params?.slug || "";
  const { toast } = useToast();

  const currentUser = useBlocorexStore((s) => s.currentUser);
  const communities = useBlocorexStore((s) => s.communities);
  const categories = useBlocorexStore((s) => s.categories);
  const events = useBlocorexStore((s) => s.events);
  const submitReport = useBlocorexStore((s) => s.submitReport);

  const tabsSectionRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<"about" | "events" | "gallery">("about");
  const [reportOpen, setReportOpen] = useState(false);
  const [reporterName, setReporterName] = useState("");
  const [reporterContact, setReporterContact] = useState("");
  const [reportReason, setReportReason] = useState("Informasi kontak atau jadwal perlu diperbarui");
  const [reportDetails, setReportDetails] = useState("");

  const community = useMemo(
    () => communities.find((c) => c.slug === slug),
    [communities, slug]
  );

  const communityEvents = useMemo(
    () => events.filter((e) => e.communityId === community?.id || e.communitySlug === slug),
    [events, community?.id, slug]
  );

  // Event terkini yang sedang aktif (prioritas: status "available" lalu "upcoming"; jika tidak ada -> null)
  const currentActiveEvent = useMemo(() => {
    const ongoing = communityEvents
      .filter((e) => e.status === "available" || e.status === "upcoming")
      .sort((a, b) => {
        if (a.status !== b.status) return a.status === "available" ? -1 : 1;
        return a.date.localeCompare(b.date);
      });
    return ongoing[0] || null;
  }, [communityEvents]);

  const canPreviewUnapproved = Boolean(
    community &&
      currentUser &&
      (isPlatformStaffRole(currentUser.role) ||
        currentUser.id === community.organizerId ||
        currentUser.email.toLowerCase() === community.contactEmail.toLowerCase())
  );

  if (!community || (community.status !== "approved" && !canPreviewUnapproved)) {
    return (
      <div className="min-h-screen pt-32 px-4 sm:px-6">
        <div className="max-w-xl mx-auto card-surface rounded-3xl p-8 text-center">
          <h1 className="font-display font-bold text-2xl text-[var(--brand-950)]">
            Komunitas Belum Tersedia
          </h1>
          <p className="text-sm text-[var(--ink-500)] mt-2">
            Profil komunitas ini sedang menunggu persetujuan moderator atau belum terdaftar.
          </p>
          <Link
            href="/komunitas"
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[var(--brand-600)] text-white text-sm font-semibold"
          >
            Kembali ke Direktori Komunitas
          </Link>
        </div>
      </div>
    );
  }

  const catObj = categories.find((c) => c.slug === community.categorySlug);

  const handleShare = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    try {
      if (navigator.clipboard && url) {
        await navigator.clipboard.writeText(url);
        toast("Tautan profil komunitas berhasil disalin!", "success");
      }
    } catch {
      toast("Siap dibagikan ke rekanmu!", "info");
    }
  };

  const handleOpenReport = () => {
    if (!currentUser) {
      toast("Silakan masuk terlebih dahulu untuk melaporkan kendala informasi", "error");
      router.push("/masuk");
      return;
    }
    setReporterName((prev) => prev || currentUser.name);
    setReporterContact((prev) => prev || currentUser.phone || currentUser.email);
    setReportOpen(true);
  };

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      toast("Silakan masuk terlebih dahulu untuk mengirim laporan", "error");
      router.push("/masuk");
      return;
    }
    if (!reporterName.trim() || !reporterContact.trim()) {
      toast("Mohon isi nama dan kontak pelapor", "error");
      return;
    }
    const created = submitReport({
      targetType: "community",
      targetId: community.id,
      targetName: community.name,
      reporterName: reporterName.trim(),
      reporterContact: reporterContact.trim(),
      reason: reportReason,
      details: reportDetails.trim(),
    });
    if (!created) {
      toast("Silakan masuk terlebih dahulu untuk mengirim laporan", "error");
      return;
    }
    setReportOpen(false);
    setReporterName("");
    setReporterContact("");
    setReportDetails("");
    toast("Laporan berhasil dikirim ke Administrator BlocoreX", "success");
  };

  return (
    <div className="min-h-screen pt-24 md:pt-28 pb-16 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-xs font-medium text-[var(--ink-500)] mb-5 overflow-x-auto whitespace-nowrap"
        >
          <Link
            href="/"
            className="inline-flex items-center gap-1 hover:text-[var(--brand-600)] transition-colors"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Beranda</span>
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-[var(--ink-400)] shrink-0" />
          <Link href="/komunitas" className="hover:text-[var(--brand-600)] transition-colors">
            Jelajahi Komunitas
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-[var(--ink-400)] shrink-0" />
          <span className="text-[var(--brand-950)] font-semibold truncate">{community.name}</span>
        </nav>

        <section className="card-surface rounded-[28px] p-5 sm:p-7">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-4 relative rounded-2xl overflow-hidden aspect-[16/11]">
              <img
                src={community.coverUrl}
                alt={community.name}
                className="w-full h-full object-cover"
              />
              {community.isActive && (
                <span className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 text-xs font-bold text-[var(--emerald-600)] shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-[var(--emerald-500)]" />
                  Aktif
                </span>
              )}
            </div>

            <div className="lg:col-span-5 space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--brand-50)] text-[var(--brand-700)] text-xs font-bold">
                <CategoryIcon name={catObj?.iconName || "Users"} className="w-3.5 h-3.5" />
                <span>Kategori: {community.categoryName}</span>
              </div>

              <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[var(--brand-950)] leading-tight">
                {community.name}
              </h1>
              <p className="text-sm text-[var(--ink-700)] leading-relaxed">{community.tagline}</p>

              <div className="pt-2 flex flex-wrap items-center gap-5 text-xs sm:text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-xl bg-[var(--brand-50)] text-[var(--brand-600)] flex items-center justify-center">
                    <Users className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-display font-extrabold text-sm text-[var(--brand-950)]">
                      {formatCompactNumber(community.memberCount)}
                    </div>
                    <div className="text-[11px] text-[var(--ink-500)]">Anggota</div>
                  </div>
                </div>

                <div className="flex items-center gap-2 border-l border-[var(--line-200)] pl-5">
                  <div className="w-9 h-9 rounded-xl bg-[var(--brand-50)] text-[var(--brand-600)] flex items-center justify-center">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[11px] text-[var(--ink-500)]">Berdiri Sejak</div>
                    <div className="font-display font-extrabold text-sm text-[var(--brand-950)]">
                      {community.foundedYear}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 border-l border-[var(--line-200)] pl-5">
                  <div className="w-9 h-9 rounded-xl bg-[var(--brand-50)] text-[var(--brand-600)] flex items-center justify-center">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-xs text-[var(--brand-950)]">
                      {community.district}
                    </div>
                    <div className="text-[11px] text-[var(--ink-500)]">Pekanbaru, Riau</div>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap gap-2">
                {community.tags.map((tag) => (
                  <Chip key={tag} variant="brand" size="sm">
                    {tag}
                  </Chip>
                ))}
              </div>
            </div>

            <div className="lg:col-span-3 flex flex-col gap-2.5">
              {community.status === "approved" ? (
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("events");
                    tabsSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                  className="w-full h-12 rounded-full bg-[var(--brand-600)] hover:bg-[var(--brand-700)] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Event</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <div className="w-full p-3 rounded-2xl bg-[var(--amber-50)] border border-[var(--amber-100)] text-center text-xs font-semibold text-[var(--amber-600)]">
                  Mode Pratinjau · Belum Di-ACC
                </div>
              )}

              <Button variant="outline" size="lg" onClick={handleShare} className="w-full">
                <Share2 className="w-4 h-4" />
                <span>Bagikan</span>
              </Button>

              <button
                type="button"
                onClick={handleOpenReport}
                className="mt-1 inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[var(--ink-400)] hover:text-[var(--rose-600)] transition-colors cursor-pointer"
              >
                <Flag className="w-3.5 h-3.5" />
                <span>Laporkan kendala informasi</span>
              </button>
            </div>
          </div>
        </section>

        <div
          ref={tabsSectionRef}
          className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start scroll-mt-24"
        >
          <div className="lg:col-span-8 space-y-5">
            <div className="card-surface rounded-2xl p-1.5 flex items-center gap-1 overflow-x-auto">
              {[
                { id: "about", label: "Tentang", icon: Info },
                { id: "events", label: `Event (${communityEvents.length})`, icon: Calendar },
                {
                  id: "gallery",
                  label: `Galeri (${community.galleryUrls.length || 1})`,
                  icon: ImageIcon,
                },
              ].map((t) => {
                const Icon = t.icon;
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id as typeof activeTab)}
                    className={cn(
                      "flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer",
                      active
                        ? "bg-[var(--brand-600)] text-white shadow-xs"
                        : "text-[var(--ink-700)] hover:bg-[var(--bg-muted)]"
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {activeTab === "about" && (
              <>
                <div className="card-surface rounded-3xl p-6 sm:p-7">
                  <h2 className="font-display font-bold text-lg sm:text-xl text-[var(--brand-950)]">
                    Profil Komunitas
                  </h2>
                  <p className="mt-3 text-sm sm:text-base text-[var(--ink-700)] leading-relaxed">
                    {community.description}
                  </p>
                  <div className="mt-4 p-3.5 rounded-2xl bg-[var(--brand-50)]/75 border border-[var(--brand-100)] flex items-center gap-3 text-xs sm:text-sm text-[var(--brand-900)]">
                    <Clock className="w-4 h-4 text-[var(--brand-600)] shrink-0" />
                    <span>
                      <strong>Jadwal Rutin:</strong> {community.scheduleSummary}
                    </span>
                  </div>
                </div>

                <div className="card-surface rounded-3xl p-6 sm:p-7">
                  <h2 className="font-display font-bold text-lg sm:text-xl text-[var(--brand-950)] mb-5">
                    Visi &amp; Misi
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                    <div className="md:col-span-5 flex items-start gap-3.5 md:border-r md:border-[var(--line-200)] md:pr-5">
                      <div className="w-11 h-11 rounded-full bg-[var(--cyan-50)] text-[var(--cyan-600)] flex items-center justify-center shrink-0">
                        <Eye className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-display font-bold text-sm text-[var(--brand-950)]">
                          Visi
                        </h3>
                        <p className="text-xs sm:text-sm text-[var(--ink-700)] mt-1 leading-relaxed">
                          {community.vision}
                        </p>
                      </div>
                    </div>

                    <div className="md:col-span-7 flex items-start gap-3.5">
                      <div className="w-11 h-11 rounded-full bg-[var(--emerald-50)] text-[var(--emerald-600)] flex items-center justify-center shrink-0">
                        <Target className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-display font-bold text-sm text-[var(--brand-950)]">
                          Misi
                        </h3>
                        <ul className="mt-1.5 space-y-2 text-xs sm:text-sm text-[var(--ink-700)]">
                          {community.missions.map((m, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-[var(--cyan-500)] mt-2 shrink-0" />
                              <span>{m}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {activeTab === "events" && (
              <div className="space-y-4">
                {communityEvents.length === 0 ? (
                  <div className="card-surface rounded-3xl p-8 text-center">
                    <p className="text-sm text-[var(--ink-500)]">
                      Belum ada agenda khusus yang dipublikasikan bulan ini. Jadwal rutin:{" "}
                      <strong className="text-[var(--brand-950)]">
                        {community.scheduleSummary}
                      </strong>
                    </p>
                  </div>
                ) : (
                  communityEvents.map((ev) => {
                    const { day, month } = formatDayMonthParts(ev.date);
                    return (
                      <Link
                        key={ev.id}
                        href={`/event/${ev.id}`}
                        className="card-surface rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:border-[var(--brand-400)] transition-all"
                      >
                        <div className="flex items-start gap-4">
                          <div className="px-3.5 py-2 rounded-2xl bg-[var(--brand-50)] border border-[var(--brand-100)] text-center shrink-0">
                            <div className="font-display font-extrabold text-lg text-[var(--brand-700)] leading-none">
                              {day}
                            </div>
                            <div className="text-xs font-semibold text-[var(--ink-500)] mt-0.5">
                              {month}
                            </div>
                          </div>
                          <div>
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                              <Chip
                                variant={
                                  ev.status === "available"
                                    ? "emerald"
                                    : ev.status === "upcoming"
                                      ? "brand"
                                      : "neutral"
                                }
                                size="sm"
                              >
                                {ev.status === "available"
                                  ? "Tersedia"
                                  : ev.status === "upcoming"
                                    ? "Segera Hadir"
                                    : "Berakhir"}
                              </Chip>
                              <span className="text-xs font-semibold text-[var(--ink-500)]">
                                {ev.eventType} · {ev.timeRange}
                              </span>
                            </div>
                            <h3 className="font-display font-bold text-base text-[var(--brand-950)]">
                              {ev.title}
                            </h3>
                            <p className="text-xs text-[var(--ink-500)] mt-1">{ev.venue}</p>
                          </div>
                        </div>
                        <ArrowRight className="w-5 h-5 text-[var(--brand-600)] shrink-0 self-end sm:self-center" />
                      </Link>
                    );
                  })
                )}
              </div>
            )}

            {activeTab === "gallery" && (
              <div className="card-surface rounded-3xl p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[community.coverUrl, ...community.galleryUrls].map((imgUrl, idx) => (
                  <div key={idx} className="rounded-2xl overflow-hidden aspect-[16/10]">
                    <img
                      src={imgUrl}
                      alt={`Dokumentasi ${community.name} ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
            <div className="card-surface rounded-3xl p-6">
              <h3 className="font-display font-bold text-base text-[var(--brand-950)] mb-4">
                Informasi Komunitas
              </h3>
              <dl className="space-y-3.5 text-xs sm:text-sm">
                <div className="flex items-center justify-between gap-3 pb-3 border-b border-[var(--line-200)]">
                  <dt className="inline-flex items-center gap-2 text-[var(--ink-500)]">
                    <Calendar className="w-4 h-4 text-[var(--brand-600)]" />
                    Tanggal Berdiri
                  </dt>
                  <dd className="font-semibold text-[var(--brand-950)] text-right">
                    {formatDateId(community.foundedDate)}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-3 pb-3 border-b border-[var(--line-200)]">
                  <dt className="inline-flex items-center gap-2 text-[var(--ink-500)]">
                    <MapPin className="w-4 h-4 text-[var(--brand-600)]" />
                    Lokasi
                  </dt>
                  <dd className="font-semibold text-[var(--brand-950)] text-right">
                    {community.district}, Pekanbaru
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-3 pb-3 border-b border-[var(--line-200)]">
                  <dt className="inline-flex items-center gap-2 text-[var(--ink-500)]">
                    <CategoryIcon
                      name={catObj?.iconName || "Users"}
                      className="w-4 h-4 text-[var(--brand-600)]"
                    />
                    Kategori
                  </dt>
                  <dd className="font-semibold text-[var(--brand-950)] text-right">
                    {community.categoryName}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-3 pb-3 border-b border-[var(--line-200)]">
                  <dt className="inline-flex items-center gap-2 text-[var(--ink-500)]">
                    <Phone className="w-4 h-4 text-[var(--brand-600)]" />
                    Kontak
                  </dt>
                  <dd className="font-semibold text-[var(--brand-950)] text-right">
                    {community.contactPhone}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <dt className="inline-flex items-center gap-2 text-[var(--ink-500)]">
                    <Mail className="w-4 h-4 text-[var(--brand-600)]" />
                    Email
                  </dt>
                  <dd className="font-semibold text-[var(--brand-950)] text-right truncate">
                    {community.contactEmail}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="card-surface rounded-3xl p-6">
              <h3 className="font-display font-bold text-base text-[var(--brand-950)] mb-3">
                Media Sosial Publik
              </h3>
              <div className="flex items-center gap-3">
                {community.socials.instagram && (
                  <a
                    href={community.socials.instagram}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Instagram Komunitas"
                    className="w-10 h-10 rounded-full bg-[var(--brand-50)] hover:bg-[var(--brand-600)] text-[var(--brand-600)] hover:text-white flex items-center justify-center transition-colors"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                    </svg>
                  </a>
                )}
                {community.socials.youtube && (
                  <a
                    href={community.socials.youtube}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="YouTube Komunitas"
                    className="w-10 h-10 rounded-full bg-[var(--brand-50)] hover:bg-[var(--brand-600)] text-[var(--brand-600)] hover:text-white flex items-center justify-center transition-colors"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
                      <path d="m10 15 5-3-5-3z" />
                    </svg>
                  </a>
                )}
                {community.socials.website && (
                  <a
                    href={community.socials.website}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Situs Web Komunitas"
                    className="w-10 h-10 rounded-full bg-[var(--brand-50)] hover:bg-[var(--brand-600)] text-[var(--brand-600)] hover:text-white flex items-center justify-center transition-colors"
                  >
                    <Globe className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>

            {currentActiveEvent && (
              <div className="card-surface rounded-3xl p-6 space-y-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display font-bold text-base text-[var(--brand-950)]">
                      Lokasi Event Terkini
                    </h3>
                    <Link
                      href={`/event/${currentActiveEvent.id}`}
                      className="text-xs font-semibold text-[var(--brand-600)] hover:underline line-clamp-1 mt-0.5 block"
                    >
                      {currentActiveEvent.title}
                    </Link>
                  </div>
                  <Chip
                    variant={currentActiveEvent.status === "available" ? "emerald" : "cyan"}
                    size="sm"
                  >
                    {currentActiveEvent.status === "available" ? "Berlangsung" : "Segera Hadir"}
                  </Chip>
                </div>

                {(currentActiveEvent.mode === "Daring" || currentActiveEvent.mode === "Hibrida") && (
                  <div className="p-3 rounded-2xl bg-[var(--brand-50)]/70 border border-[var(--brand-200)] flex items-start gap-2.5 text-xs">
                    <Video className="w-4 h-4 text-[var(--brand-600)] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold text-[var(--brand-950)]">
                        {currentActiveEvent.onlinePlatform || "Zoom / Google Meet"}
                      </div>
                      <div className="text-[var(--ink-500)] mt-0.5">
                        Pelaksanaan {currentActiveEvent.mode} · {formatDateId(currentActiveEvent.date)}
                      </div>
                    </div>
                  </div>
                )}

                {(currentActiveEvent.mode === "Luring" || currentActiveEvent.mode === "Hibrida") && (
                  <>
                    <LocationMapPicker
                      lat={
                        typeof currentActiveEvent.lat === "number"
                          ? currentActiveEvent.lat
                          : community.lat
                      }
                      lng={
                        typeof currentActiveEvent.lng === "number"
                          ? currentActiveEvent.lng
                          : community.lng
                      }
                      interactive={false}
                      label={currentActiveEvent.venue}
                      heightClass="h-44"
                    />
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs text-[var(--ink-500)] leading-relaxed">
                        {currentActiveEvent.venue} · Kec. {currentActiveEvent.district}
                      </p>
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${
                          typeof currentActiveEvent.lat === "number"
                            ? currentActiveEvent.lat
                            : community.lat
                        },${
                          typeof currentActiveEvent.lng === "number"
                            ? currentActiveEvent.lng
                            : community.lng
                        }`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--brand-600)] hover:underline shrink-0"
                      >
                        <span>Maps</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </>
                )}

                <Link
                  href={`/event/${currentActiveEvent.id}`}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[var(--brand-600)] hover:underline pt-1"
                >
                  <span>Lihat detail &amp; daftar event</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </aside>
        </div>
      </div>

      <Modal
        isOpen={reportOpen}
        onClose={() => setReportOpen(false)}
        title="Laporkan Kendala Informasi Komunitas"
      >
        <form onSubmit={handleReportSubmit} className="space-y-4">
          <p className="text-xs text-[var(--ink-500)] leading-relaxed">
            Bantu menjaga akurasi direktori BlocoreX. Laporan akan ditinjau oleh Administrator
            platform.
          </p>
          <div>
            <label className="block text-xs font-bold text-[var(--brand-950)] mb-1">
              Nama Pelapor
            </label>
            <Input
              required
              value={reporterName}
              onChange={(e) => setReporterName(e.target.value)}
              placeholder="Nama lengkapmu"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[var(--brand-950)] mb-1">
              Kontak (Email / WhatsApp)
            </label>
            <Input
              required
              value={reporterContact}
              onChange={(e) => setReporterContact(e.target.value)}
              placeholder="Contoh: 0812xxxx atau nama@email.com"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[var(--brand-950)] mb-1">
              Kategori Kendala
            </label>
            <select
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="w-full h-11 px-3.5 rounded-[var(--radius-input)] bg-white border border-[var(--line-200)] text-sm text-[var(--ink-900)]"
            >
              <option value="Informasi kontak atau jadwal perlu diperbarui">
                Informasi kontak atau jadwal perlu diperbarui
              </option>
              <option value="Komunitas sudah tidak aktif">Komunitas sudah tidak aktif</option>
              <option value="Konten tidak sesuai ketentuan platform">
                Konten tidak sesuai ketentuan platform
              </option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-[var(--brand-950)] mb-1">
              Keterangan Tambahan
            </label>
            <textarea
              rows={3}
              value={reportDetails}
              onChange={(e) => setReportDetails(e.target.value)}
              placeholder="Jelaskan bagian informasi yang perlu diperbaiki..."
              className="w-full p-3 rounded-[var(--radius-input)] bg-white border border-[var(--line-200)] text-sm text-[var(--ink-900)] focus:border-[var(--brand-600)] focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setReportOpen(false)}>
              Batal
            </Button>
            <Button type="submit" variant="primary">
              Kirim Laporan
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
