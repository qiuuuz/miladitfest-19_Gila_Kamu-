"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Building2,
  Calendar,
  Check,
  Clock,
  Edit3,
  ExternalLink,
  Lock,
  LogOut,
  Plus,
  Radio,
  Save,
  Trash2,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { useBlocorexStore } from "@/lib/blocorex-store";
import { useStoreHydrated } from "@/lib/use-hydrated";
import { PEKANBARU_DISTRICTS } from "@/lib/seed-data";
import {
  isCommunityAdminRole,
  type CommunityEvent,
  type EventStatus,
  type EventType,
} from "@/domain/types";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Chip } from "@/components/ui/Chip";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { cn, formatDateId } from "@/lib/utils";

export default function CommunityAdminDashboardPage() {
  const router = useRouter();
  const hydrated = useStoreHydrated();
  const { toast } = useToast();

  const currentUser = useBlocorexStore((s) => s.currentUser);
  const logout = useBlocorexStore((s) => s.logout);
  const communities = useBlocorexStore((s) => s.communities);
  const categories = useBlocorexStore((s) => s.categories);
  const events = useBlocorexStore((s) => s.events);
  const eventRegistrations = useBlocorexStore((s) => s.eventRegistrations);
  const saveCommunity = useBlocorexStore((s) => s.saveCommunity);
  const saveEvent = useBlocorexStore((s) => s.saveEvent);
  const deleteEvent = useBlocorexStore((s) => s.deleteEvent);
  const updateEventRegistrationStatus = useBlocorexStore(
    (s) => s.updateEventRegistrationStatus
  );

  // Strictly scope communities to the logged-in Admin Komunitas
  const myCommunities = useMemo(() => {
    if (!currentUser || !isCommunityAdminRole(currentUser.role)) return [];
    const emailLower = currentUser.email.toLowerCase();
    return communities.filter(
      (c) =>
        c.organizerId === currentUser.id ||
        c.contactEmail.toLowerCase() === emailLower
    );
  }, [communities, currentUser]);

  const [selectedCommunityId, setSelectedCommunityId] = useState<string>("");
  const [activeTab, setActiveTab] = useState<"events" | "registrants" | "profile">("events");
  const [noteById, setNoteById] = useState<Record<string, string>>({});

  // Event modal state
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [editingEventId, setEditingEventId] = useState<string | undefined>(undefined);
  const [evTitle, setEvTitle] = useState("");
  const [evType, setEvType] = useState<EventType>("Workshop");
  const [evDate, setEvDate] = useState("2026-06-20");
  const [evTime, setEvTime] = useState("09.00 - 12.00 WIB");
  const [evVenue, setEvVenue] = useState("");
  const [evDistrict, setEvDistrict] = useState<string>(PEKANBARU_DISTRICTS[0]);
  const [evCapacity, setEvCapacity] = useState(100);
  const [evStatus, setEvStatus] = useState<EventStatus>("available");
  const [evDesc, setEvDesc] = useState("");
  const [evRegInfo, setEvRegInfo] = useState("");

  // New Community Modal state
  const [newCommOpen, setNewCommOpen] = useState(false);
  const [ncName, setNcName] = useState("");
  const [ncTagline, setNcTagline] = useState("");
  const [ncCategory, setNcCategory] = useState("pendidikan");
  const [ncDistrict, setNcDistrict] = useState<string>(PEKANBARU_DISTRICTS[0]);
  const [ncDesc, setNcDesc] = useState("");
  const [ncPhone, setNcPhone] = useState("");
  const [ncEmail, setNcEmail] = useState("");
  const [ncSchedule, setNcSchedule] = useState("");

  const activeCommunity = useMemo(
    () =>
      myCommunities.find((c) => c.id === selectedCommunityId) || myCommunities[0] || null,
    [myCommunities, selectedCommunityId]
  );

  const [profName, setProfName] = useState("");
  const [profTagline, setProfTagline] = useState("");
  const [profDesc, setProfDesc] = useState("");
  const [profVision, setProfVision] = useState("");
  const [profCat, setProfCat] = useState("pendidikan");
  const [profDistrict, setProfDistrict] = useState<string>(PEKANBARU_DISTRICTS[0]);
  const [profAddress, setProfAddress] = useState("");
  const [profSchedule, setProfSchedule] = useState("");
  const [profPhone, setProfPhone] = useState("");
  const [profEmail, setProfEmail] = useState("");

  useEffect(() => {
    if (activeCommunity) {
      setProfName(activeCommunity.name);
      setProfTagline(activeCommunity.tagline);
      setProfDesc(activeCommunity.description);
      setProfVision(activeCommunity.vision);
      setProfCat(activeCommunity.categorySlug);
      setProfDistrict(activeCommunity.district);
      setProfAddress(activeCommunity.address);
      setProfSchedule(activeCommunity.scheduleSummary);
      setProfPhone(activeCommunity.contactPhone);
      setProfEmail(activeCommunity.contactEmail);
    }
  }, [activeCommunity]);

  const communityRegistrations = useMemo(
    () => eventRegistrations.filter((er) => er.communityId === activeCommunity?.id),
    [eventRegistrations, activeCommunity?.id]
  );

  const communityEvents = useMemo(
    () => events.filter((ev) => ev.communityId === activeCommunity?.id),
    [events, activeCommunity?.id]
  );

  const isAuthorizedOrganizer = Boolean(
    currentUser && isCommunityAdminRole(currentUser.role)
  );

  useEffect(() => {
    if (hydrated && !isAuthorizedOrganizer) {
      router.replace("/masuk");
    }
  }, [hydrated, isAuthorizedOrganizer, router]);

  if (!hydrated || !currentUser || !isCommunityAdminRole(currentUser.role)) {
    return <div className="min-h-screen pt-28 px-6" />;
  }

  const openCreateEvent = () => {
    setEditingEventId(undefined);
    setEvTitle("");
    setEvType("Workshop");
    setEvDate("2026-06-25");
    setEvTime("09.00 - 12.00 WIB");
    setEvVenue("");
    setEvDistrict(activeCommunity?.district || PEKANBARU_DISTRICTS[0]);
    setEvCapacity(100);
    setEvStatus("available");
    setEvDesc("");
    setEvRegInfo("Terbuka gratis bagi masyarakat dan anggota baru.");
    setEventModalOpen(true);
  };

  const openEditEvent = (ev: CommunityEvent) => {
    setEditingEventId(ev.id);
    setEvTitle(ev.title);
    setEvType(ev.eventType);
    setEvDate(ev.date);
    setEvTime(ev.timeRange);
    setEvVenue(ev.venue);
    setEvDistrict(ev.district);
    setEvCapacity(ev.capacity);
    setEvStatus(ev.status);
    setEvDesc(ev.description);
    setEvRegInfo(ev.registrationInfo);
    setEventModalOpen(true);
  };

  const handleSaveEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCommunity) return;
    saveEvent({
      id: editingEventId,
      communityId: activeCommunity.id,
      title: evTitle.trim(),
      eventType: evType,
      date: evDate,
      timeRange: evTime.trim(),
      venue: evVenue.trim(),
      district: evDistrict,
      capacity: Number(evCapacity) || 100,
      status: evStatus,
      description: evDesc.trim(),
      registrationInfo: evRegInfo.trim(),
    });
    setEventModalOpen(false);
    toast(
      editingEventId
        ? "Kegiatan diperbarui & langsung tersinkron ke halaman depan!"
        : "Kegiatan baru tayang otomatis di Beranda & halaman Event!",
      "success"
    );
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCommunity) return;
    saveCommunity({
      id: activeCommunity.id,
      name: profName.trim(),
      tagline: profTagline.trim(),
      description: profDesc.trim(),
      vision: profVision.trim(),
      categorySlug: profCat,
      district: profDistrict,
      address: profAddress.trim(),
      scheduleSummary: profSchedule.trim(),
      contactPhone: profPhone.trim(),
      contactEmail: profEmail.trim(),
    });
    toast(
      activeCommunity.status === "revision"
        ? "Profil diperbarui dan dikirim ulang ke antrean moderator"
        : "Profil komunitas berhasil disimpan",
      "success"
    );
  };

  const handleCreateCommunity = (e: React.FormEvent) => {
    e.preventDefault();
    const created = saveCommunity({
      name: ncName.trim(),
      tagline: ncTagline.trim(),
      categorySlug: ncCategory,
      district: ncDistrict,
      description: ncDesc.trim(),
      contactPhone: ncPhone.trim(),
      contactEmail: ncEmail.trim() || currentUser.email,
      scheduleSummary: ncSchedule.trim() || "Sabtu sore · Pertemuan rutin",
    });
    setNewCommOpen(false);
    setNcName("");
    setNcTagline("");
    setNcDesc("");
    setSelectedCommunityId(created.id);
    toast("Komunitas baru diajukan ke Moderator platform", "success");
  };

  const pendingRegCount = communityRegistrations.filter((r) => r.status === "pending").length;

  return (
    <div className="min-h-screen pt-24 md:pt-28 pb-16 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header Admin Komunitas (hanya menampilkan komunitas miliknya sendiri) */}
        <header className="card-surface rounded-3xl p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 text-xs text-[var(--ink-500)] mb-1">
              <span className="font-semibold text-[var(--brand-600)]">Admin Komunitas</span>
              <span>·</span>
              <span>{currentUser.name}</span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--emerald-50)] text-[var(--emerald-600)] font-medium">
                <Radio className="w-3 h-3" />
                Auto-update aktif
              </span>
            </div>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-[var(--brand-950)]">
              {activeCommunity ? activeCommunity.name : "Daftarkan komunitasmu"}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--ink-500)] mt-1">
              Setiap event atau perubahan yang kamu simpan otomatis tampil secara realtime di
              Beranda dan halaman Event.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {myCommunities.length > 1 && activeCommunity && (
              <select
                aria-label="Pilih komunitas milikmu"
                value={activeCommunity.id}
                onChange={(e) => setSelectedCommunityId(e.target.value)}
                className="h-10 px-3.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--line-300)] text-xs sm:text-sm font-semibold text-[var(--brand-950)]"
              >
                {myCommunities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            )}

            <Button variant="primary" size="sm" onClick={() => setNewCommOpen(true)}>
              <Plus className="w-4 h-4" />
              <span>Komunitas baru</span>
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                logout();
                toast("Keluar dari ruang Admin Komunitas", "info");
                router.push("/masuk");
              }}
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Ganti akun</span>
            </Button>
          </div>
        </header>

        {!activeCommunity ? (
          <div className="card-surface rounded-3xl p-10 text-center space-y-4">
            <Building2 className="w-10 h-10 text-[var(--brand-600)] mx-auto" />
            <h2 className="font-display font-bold text-xl text-[var(--brand-950)]">
              Kamu belum memiliki profil komunitas terdaftar
            </h2>
            <p className="text-sm text-[var(--ink-500)] max-w-md mx-auto">
              Ajukan profil komunitas pertamamu untuk ditinjau Moderator platform sebelum tayang di
              direktori publik.
            </p>
            <Button variant="primary" onClick={() => setNewCommOpen(true)}>
              <Plus className="w-4 h-4" />
              <span>Ajukan profil komunitas</span>
            </Button>
          </div>
        ) : activeCommunity.status === "pending" || activeCommunity.status === "suspended" ? (
          /* KUNCI PENUH: Komunitas belum di-ACC atau sedang ditangguhkan -> tidak bisa melakukan aksi apa pun */
          <div className="card-surface rounded-3xl p-7 sm:p-10 max-w-2xl mx-auto text-center space-y-5">
            <div
              className={cn(
                "w-14 h-14 rounded-2xl flex items-center justify-center mx-auto",
                activeCommunity.status === "pending"
                  ? "bg-[var(--amber-50)] text-[var(--amber-600)]"
                  : "bg-[var(--rose-50)] text-[var(--rose-600)]"
              )}
            >
              <Lock className="w-7 h-7" />
            </div>

            <div className="space-y-2">
              <Chip
                variant={activeCommunity.status === "pending" ? "amber" : "rose"}
                size="sm"
              >
                {activeCommunity.status === "pending"
                  ? "Menunggu Persetujuan Moderator / Admin"
                  : "Akses Komunitas Ditangguhkan"}
              </Chip>
              <h2 className="font-display font-bold text-xl sm:text-2xl text-[var(--brand-950)]">
                {activeCommunity.status === "pending"
                  ? `${activeCommunity.name} belum di-ACC`
                  : `${activeCommunity.name} sedang ditangguhkan`}
              </h2>
              <p className="text-sm text-[var(--ink-700)] leading-relaxed max-w-lg mx-auto">
                {activeCommunity.status === "pending"
                  ? "Selama pengajuan komunitas belum disetujui oleh Moderator atau Admin platform, seluruh fitur operasional dikunci. Halaman ini akan terbuka otomatis begitu pengajuanmu di-ACC."
                  : "Komunitas ini sedang ditangguhkan sementara oleh tim moderator sehingga seluruh fitur pengelolaan dinonaktifkan."}
              </p>
              {activeCommunity.reviewNote && (
                <p className="text-xs font-medium text-[var(--rose-600)] bg-[var(--rose-50)] border border-[var(--rose-100)] rounded-xl p-3 max-w-md mx-auto">
                  Catatan Moderator: &ldquo;{activeCommunity.reviewNote}&rdquo;
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 text-left">
              {[
                "Terbitkan & kelola event",
                "Kelola pendaftar event",
                "Tampil di direktori publik",
              ].map((lockedFeature) => (
                <div
                  key={lockedFeature}
                  className="p-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--line-200)] flex items-center gap-2 text-xs text-[var(--ink-400)] select-none"
                >
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  <span>{lockedFeature}</span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[var(--line-200)] text-xs text-[var(--ink-500)] flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
              <span>Kategori: {activeCommunity.categoryName}</span>
              <span>·</span>
              <span>Kec. {activeCommunity.district}</span>
              <span>·</span>
              <span>Kontak: {activeCommunity.contactPhone}</span>
            </div>
          </div>
        ) : activeCommunity.status === "revision" ? (
          /* PERLU REVISI: Event & Anggota tetap terkunci penuh, hanya boleh kirim perbaikan profil */
          <div className="space-y-5">
            <div className="rounded-2xl p-5 bg-[var(--amber-50)] border border-[var(--amber-100)] flex items-start gap-3.5">
              <AlertTriangle className="w-5 h-5 text-[var(--amber-600)] shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm text-[var(--ink-900)] space-y-1">
                <div className="font-bold">
                  Komunitas belum di-ACC (Fitur Event &amp; Anggota masih dikunci)
                </div>
                <p className="text-[var(--ink-700)]">
                  Moderator meminta perbaikan data profil berikut sebelum menyetujui komunitasmu:
                </p>
                {activeCommunity.reviewNote && (
                  <p className="font-semibold text-[var(--amber-600)] pt-1">
                    &ldquo;{activeCommunity.reviewNote}&rdquo;
                  </p>
                )}
              </div>
            </div>

            <form
              onSubmit={handleSaveProfile}
              className="card-surface rounded-3xl p-6 sm:p-8 space-y-5"
            >
              <h2 className="font-display font-bold text-lg text-[var(--brand-950)]">
                Perbaiki &amp; kirim ulang pengajuan profil
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                    Nama komunitas *
                  </label>
                  <Input
                    required
                    value={profName}
                    onChange={(e) => setProfName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                    Kecamatan *
                  </label>
                  <select
                    value={profDistrict}
                    onChange={(e) => setProfDistrict(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-[var(--radius-input)] bg-white border border-[var(--line-200)] text-sm"
                  >
                    {PEKANBARU_DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                  Deskripsi lengkap *
                </label>
                <textarea
                  rows={3}
                  required
                  value={profDesc}
                  onChange={(e) => setProfDesc(e.target.value)}
                  className="w-full p-3.5 rounded-[var(--radius-input)] bg-white border border-[var(--line-200)] text-sm"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                    WhatsApp aktif *
                  </label>
                  <Input
                    required
                    value={profPhone}
                    onChange={(e) => setProfPhone(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                    Alamat titik kumpul *
                  </label>
                  <Input
                    required
                    value={profAddress}
                    onChange={(e) => setProfAddress(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                    Jadwal rutin *
                  </label>
                  <Input
                    required
                    value={profSchedule}
                    onChange={(e) => setProfSchedule(e.target.value)}
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <Button type="submit" variant="primary">
                  <Save className="w-4 h-4" />
                  <span>Kirim ulang untuk di-ACC</span>
                </Button>
              </div>
            </form>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="card-surface rounded-2xl p-4">
                <div className="text-xs font-medium text-[var(--ink-500)]">Status tayang</div>
                <div className="mt-1.5 flex items-center justify-between">
                  <span className="font-display font-bold text-lg text-[var(--brand-950)]">
                    {activeCommunity.status === "approved"
                      ? "Publik"
                      : activeCommunity.status === "pending"
                        ? "Ditinjau"
                        : activeCommunity.status === "revision"
                          ? "Perlu revisi"
                          : "Ditangguhkan"}
                  </span>
                  {activeCommunity.status === "approved" && (
                    <Link
                      href={`/komunitas/${activeCommunity.slug}`}
                      className="text-xs font-semibold text-[var(--brand-600)] inline-flex items-center gap-1 hover:underline"
                    >
                      <span>Lihat</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>
              </div>

              <div className="card-surface rounded-2xl p-4">
                <div className="text-xs font-medium text-[var(--ink-500)]">Event aktif</div>
                <div className="font-display font-bold text-2xl text-[var(--brand-600)] mt-1">
                  {communityEvents.length}
                </div>
              </div>

              <div className="card-surface rounded-2xl p-4">
                <div className="text-xs font-medium text-[var(--ink-500)]">
                  Pendaftar menunggu
                </div>
                <div className="font-display font-bold text-2xl text-[var(--amber-600)] mt-1">
                  {pendingRegCount}
                </div>
              </div>

              <div className="card-surface rounded-2xl p-4">
                <div className="text-xs font-medium text-[var(--ink-500)]">Total pendaftar event</div>
                <div className="font-display font-bold text-2xl text-[var(--emerald-600)] mt-1">
                  {communityRegistrations.length}
                </div>
              </div>
            </div>

            <div className="card-surface rounded-2xl p-1.5 flex items-center gap-1 overflow-x-auto w-fit">
              <button
                type="button"
                onClick={() => setActiveTab("events")}
                className={cn(
                  "px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer",
                  activeTab === "events"
                    ? "bg-[var(--brand-600)] text-white"
                    : "text-[var(--ink-700)] hover:bg-[var(--bg-muted)]"
                )}
              >
                <Calendar className="w-4 h-4" />
                <span>Event ({communityEvents.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("registrants")}
                className={cn(
                  "px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer",
                  activeTab === "registrants"
                    ? "bg-[var(--brand-600)] text-white"
                    : "text-[var(--ink-700)] hover:bg-[var(--bg-muted)]"
                )}
              >
                <UserCheck className="w-4 h-4" />
                <span>Pendaftar Event ({communityRegistrations.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("profile")}
                className={cn(
                  "px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer",
                  activeTab === "profile"
                    ? "bg-[var(--brand-600)] text-white"
                    : "text-[var(--ink-700)] hover:bg-[var(--bg-muted)]"
                )}
              >
                <Building2 className="w-4 h-4" />
                <span>Profil komunitas</span>
              </button>
            </div>

            {/* TAB KEGIATAN */}
            {activeTab === "events" && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display font-bold text-lg text-[var(--brand-950)]">
                      Agenda kegiatan {activeCommunity.name}
                    </h2>
                    <p className="text-xs text-[var(--ink-500)]">
                      Tambah kegiatan baru agar langsung muncul di Beranda dan daftar Event.
                    </p>
                  </div>
                  <Button variant="primary" size="sm" onClick={openCreateEvent}>
                    <Plus className="w-4 h-4" />
                    <span>Terbitkan kegiatan baru</span>
                  </Button>
                </div>

                {communityEvents.length === 0 ? (
                  <div className="card-surface rounded-3xl p-8 text-center">
                    <p className="text-sm text-[var(--ink-500)]">
                      Belum ada kegiatan terdaftar untuk komunitas ini.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {communityEvents.map((ev) => (
                      <div
                        key={ev.id}
                        className="card-surface rounded-2xl p-5 flex flex-col justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <Chip variant="brand" size="sm">
                              {ev.eventType}
                            </Chip>
                            <Chip
                              variant={
                                ev.status === "available"
                                  ? "emerald"
                                  : ev.status === "upcoming"
                                    ? "cyan"
                                    : "neutral"
                              }
                              size="sm"
                            >
                              {ev.status === "available"
                                ? "Tersedia"
                                : ev.status === "upcoming"
                                  ? "Segera hadir"
                                  : "Berakhir"}
                            </Chip>
                          </div>
                          <h3 className="font-display font-bold text-base text-[var(--brand-950)]">
                            {ev.title}
                          </h3>
                          <p className="text-xs text-[var(--ink-500)] mt-1">
                            {formatDateId(ev.date)} · {ev.timeRange} · {ev.venue}
                          </p>
                          <p className="text-xs text-[var(--ink-700)] mt-2 line-clamp-2">
                            {ev.description}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-[var(--line-200)] flex items-center justify-between">
                          <span className="text-xs font-medium text-[var(--ink-500)]">
                            Peserta: {ev.registeredCount}/{ev.capacity}
                          </span>
                          <div className="flex items-center gap-2">
                            <Button size="sm" variant="outline" onClick={() => openEditEvent(ev)}>
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>Ubah</span>
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => {
                                deleteEvent(ev.id);
                                toast("Kegiatan dihapus", "info");
                              }}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB PENDAFTAR EVENT */}
            {activeTab === "registrants" && (
              <div className="space-y-4">
                {communityRegistrations.length === 0 ? (
                  <div className="card-surface rounded-3xl p-10 text-center">
                    <Users className="w-9 h-9 text-[var(--brand-400)] mx-auto mb-2" />
                    <h3 className="font-display font-bold text-base text-[var(--brand-950)]">
                      Belum ada pendaftar event
                    </h3>
                    <p className="text-xs sm:text-sm text-[var(--ink-500)] mt-1">
                      Setiap warga yang mendaftar pada halaman detail event komunitasmu akan masuk
                      ke sini secara otomatis.
                    </p>
                  </div>
                ) : (
                  communityRegistrations.map((er) => (
                    <div key={er.id} className="card-surface rounded-2xl p-5 space-y-3.5">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display font-bold text-base text-[var(--brand-950)]">
                              {er.participantName}
                            </h3>
                            <Chip
                              variant={
                                er.status === "confirmed"
                                  ? "emerald"
                                  : er.status === "cancelled"
                                    ? "rose"
                                    : "amber"
                              }
                              size="sm"
                            >
                              {er.status === "confirmed"
                                ? "Terkonfirmasi"
                                : er.status === "cancelled"
                                  ? "Dibatalkan"
                                  : "Menunggu"}
                            </Chip>
                          </div>
                          <div className="text-xs font-semibold text-[var(--brand-600)] mt-1">
                            Event: {er.eventTitle}
                          </div>
                          <div className="text-xs font-medium text-[var(--ink-700)] mt-0.5">
                            Kontak: {er.contact}
                          </div>
                          <div className="text-[11px] text-[var(--ink-400)] mt-0.5">
                            Mendaftar {formatDateId(er.createdAt)}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <Button
                            size="sm"
                            variant="primary"
                            onClick={() => {
                              updateEventRegistrationStatus(
                                er.id,
                                "confirmed",
                                noteById[er.id] ||
                                  "Kehadiran terkonfirmasi! Kami tunggu kehadiranmu di lokasi acara."
                              );
                              toast(`Pendaftaran ${er.participantName} dikonfirmasi`, "success");
                            }}
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Konfirmasi</span>
                          </Button>

                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              updateEventRegistrationStatus(er.id, "pending", noteById[er.id]);
                              toast("Status dikembalikan ke Menunggu", "info");
                            }}
                          >
                            <Clock className="w-3.5 h-3.5" />
                            <span>Tunda</span>
                          </Button>

                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => {
                              updateEventRegistrationStatus(
                                er.id,
                                "cancelled",
                                noteById[er.id] || "Mohon maaf, kuota sesi ini sudah penuh."
                              );
                              toast(`Pendaftaran ${er.participantName} dibatalkan`, "info");
                            }}
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Batalkan</span>
                          </Button>
                        </div>
                      </div>

                      {er.notes && (
                        <p className="text-xs sm:text-sm text-[var(--ink-700)] bg-[var(--bg-canvas)] p-3.5 rounded-xl border border-[var(--line-200)]">
                          &ldquo;{er.notes}&rdquo;
                        </p>
                      )}

                      <Input
                        value={noteById[er.id] ?? er.organizerNote ?? ""}
                        onChange={(e) =>
                          setNoteById((prev) => ({ ...prev, [er.id]: e.target.value }))
                        }
                        placeholder="Catatan konfirmasi opsional untuk peserta..."
                        className="h-9 text-xs"
                      />
                    </div>
                  ))
                )}
              </div>
            )}

            {/* TAB PROFIL KOMUNITAS */}
            {activeTab === "profile" && (
              <form
                onSubmit={handleSaveProfile}
                className="card-surface rounded-3xl p-6 sm:p-8 space-y-5"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                      Nama komunitas *
                    </label>
                    <Input
                      required
                      value={profName}
                      onChange={(e) => setProfName(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                      Kategori *
                    </label>
                    <select
                      value={profCat}
                      onChange={(e) => setProfCat(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-[var(--radius-input)] bg-white border border-[var(--line-200)] text-sm"
                    >
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.slug}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                    Ringkasan singkat *
                  </label>
                  <Input
                    required
                    value={profTagline}
                    onChange={(e) => setProfTagline(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                    Deskripsi lengkap *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={profDesc}
                    onChange={(e) => setProfDesc(e.target.value)}
                    className="w-full p-3.5 rounded-[var(--radius-input)] bg-white border border-[var(--line-200)] text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                    Visi komunitas
                  </label>
                  <Input value={profVision} onChange={(e) => setProfVision(e.target.value)} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                      Kecamatan *
                    </label>
                    <select
                      value={profDistrict}
                      onChange={(e) => setProfDistrict(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-[var(--radius-input)] bg-white border border-[var(--line-200)] text-sm"
                    >
                      {PEKANBARU_DISTRICTS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                      WhatsApp pengurus *
                    </label>
                    <Input
                      required
                      value={profPhone}
                      onChange={(e) => setProfPhone(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                      Email komunitas *
                    </label>
                    <Input
                      type="email"
                      required
                      value={profEmail}
                      onChange={(e) => setProfEmail(e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                      Alamat titik kumpul
                    </label>
                    <Input
                      value={profAddress}
                      onChange={(e) => setProfAddress(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                      Jadwal rutin
                    </label>
                    <Input
                      value={profSchedule}
                      onChange={(e) => setProfSchedule(e.target.value)}
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <Button type="submit" variant="primary">
                    <Save className="w-4 h-4" />
                    <span>Simpan perubahan</span>
                  </Button>
                </div>
              </form>
            )}
          </>
        )}
      </div>

      {/* Modal Tambah / Ubah Event */}
      <Modal
        isOpen={eventModalOpen}
        onClose={() => setEventModalOpen(false)}
        title={editingEventId ? "Ubah kegiatan" : "Terbitkan kegiatan baru"}
      >
        <form onSubmit={handleSaveEvent} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
              Judul kegiatan *
            </label>
            <Input
              required
              value={evTitle}
              onChange={(e) => setEvTitle(e.target.value)}
              placeholder="Contoh: Kelas Terbuka Desain Web Pekanbaru"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                Jenis kegiatan
              </label>
              <select
                value={evType}
                onChange={(e) => setEvType(e.target.value as EventType)}
                className="w-full h-11 px-3 rounded-[var(--radius-input)] bg-white border border-[var(--line-200)] text-xs sm:text-sm"
              >
                <option value="Seminar">Seminar</option>
                <option value="Workshop">Workshop</option>
                <option value="Aksi Sosial">Aksi Sosial</option>
                <option value="Kompetisi">Kompetisi</option>
                <option value="Acara Budaya">Acara Budaya</option>
                <option value="Lainnya">Lainnya</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                Status pendaftaran
              </label>
              <select
                value={evStatus}
                onChange={(e) => setEvStatus(e.target.value as EventStatus)}
                className="w-full h-11 px-3 rounded-[var(--radius-input)] bg-white border border-[var(--line-200)] text-xs sm:text-sm"
              >
                <option value="available">Tersedia</option>
                <option value="upcoming">Segera hadir</option>
                <option value="ended">Berakhir</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                Tanggal *
              </label>
              <Input
                type="date"
                required
                value={evDate}
                onChange={(e) => setEvDate(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                Jam (WIB) *
              </label>
              <Input
                required
                value={evTime}
                onChange={(e) => setEvTime(e.target.value)}
                placeholder="09.00 - 12.00 WIB"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                Tempat pelaksanaan *
              </label>
              <Input
                required
                value={evVenue}
                onChange={(e) => setEvVenue(e.target.value)}
                placeholder="Pustaka Wilayah Soeman HS"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                Kecamatan
              </label>
              <select
                value={evDistrict}
                onChange={(e) => setEvDistrict(e.target.value)}
                className="w-full h-11 px-3 rounded-[var(--radius-input)] bg-white border border-[var(--line-200)] text-xs sm:text-sm"
              >
                {PEKANBARU_DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
              Kuota peserta
            </label>
            <Input
              type="number"
              min={5}
              value={evCapacity}
              onChange={(e) => setEvCapacity(Number(e.target.value))}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
              Deskripsi kegiatan *
            </label>
            <textarea
              rows={3}
              required
              value={evDesc}
              onChange={(e) => setEvDesc(e.target.value)}
              className="w-full p-3 rounded-[var(--radius-input)] bg-white border border-[var(--line-200)] text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setEventModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" variant="primary">
              Simpan &amp; tayangkan
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal Ajukan Komunitas Baru */}
      <Modal
        isOpen={newCommOpen}
        onClose={() => setNewCommOpen(false)}
        title="Ajukan komunitas baru"
      >
        <form onSubmit={handleCreateCommunity} className="space-y-3.5">
          <p className="text-xs text-[var(--ink-500)]">
            Pengajuan akan diperiksa terlebih dahulu oleh Moderator platform sebelum tampil di
            direktori publik.
          </p>
          <div>
            <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
              Nama komunitas *
            </label>
            <Input
              required
              value={ncName}
              onChange={(e) => setNcName(e.target.value)}
              placeholder="Contoh: Klub Fotografi Pekanbaru"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                Kategori
              </label>
              <select
                value={ncCategory}
                onChange={(e) => setNcCategory(e.target.value)}
                className="w-full h-11 px-3 rounded-[var(--radius-input)] bg-white border border-[var(--line-200)] text-xs sm:text-sm"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                Kecamatan
              </label>
              <select
                value={ncDistrict}
                onChange={(e) => setNcDistrict(e.target.value)}
                className="w-full h-11 px-3 rounded-[var(--radius-input)] bg-white border border-[var(--line-200)] text-xs sm:text-sm"
              >
                {PEKANBARU_DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
              Ringkasan singkat *
            </label>
            <Input
              required
              value={ncTagline}
              onChange={(e) => setNcTagline(e.target.value)}
              placeholder="Satu kalimat gambaran aktivitas komunitas"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
              Deskripsi kegiatan *
            </label>
            <textarea
              rows={3}
              required
              value={ncDesc}
              onChange={(e) => setNcDesc(e.target.value)}
              className="w-full p-3 rounded-[var(--radius-input)] bg-white border border-[var(--line-200)] text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                WhatsApp *
              </label>
              <Input
                required
                value={ncPhone}
                onChange={(e) => setNcPhone(e.target.value)}
                placeholder="0812-xxxx-xxxx"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                Email komunitas *
              </label>
              <Input
                type="email"
                required
                value={ncEmail || currentUser.email}
                onChange={(e) => setNcEmail(e.target.value)}
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
              Jadwal rutin
            </label>
            <Input
              value={ncSchedule}
              onChange={(e) => setNcSchedule(e.target.value)}
              placeholder="Minggu pagi · Hunting & diskusi karya"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setNewCommOpen(false)}>
              Batal
            </Button>
            <Button type="submit" variant="primary">
              Kirim pengajuan
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
