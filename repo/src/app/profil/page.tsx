"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BarChart3,
  Building2,
  Calendar,
  Camera,
  CheckCircle2,
  Clock,
  LogOut,
  Mail,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  Ticket,
  Users,
} from "lucide-react";
import { useBlocorexStore } from "@/lib/blocorex-store";
import { useStoreHydrated } from "@/lib/use-hydrated";
import { PEKANBARU_DISTRICTS } from "@/lib/seed-data";
import {
  getRoleLabel,
  isCommunityAdminRole,
  isPlatformStaffRole,
  type EventRegistration,
  type PaymentMethod,
} from "@/domain/types";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Chip } from "@/components/ui/Chip";
import { Modal } from "@/components/ui/Modal";
import { AnimatedTicketModal } from "@/components/event/AnimatedTicket";
import { useToast } from "@/components/ui/Toast";
import {
  cn,
  compressImageFileToDataUrl,
  formatDateId,
  formatRupiah,
} from "@/lib/utils";

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

function getPaymentMethodLabel(method?: PaymentMethod): string {
  if (method === "qris") return "QRIS";
  if (method === "va_bca") return "BCA Virtual Account";
  if (method === "va_bri") return "BRI Virtual Account";
  if (method === "va_bsi") return "BSI Virtual Account";
  return "Gratis";
}

export default function UserProfilePage() {
  const router = useRouter();
  const hydrated = useStoreHydrated();
  const { toast } = useToast();

  const currentUser = useBlocorexStore((s) => s.currentUser);
  const events = useBlocorexStore((s) => s.events);
  const eventRegistrations = useBlocorexStore((s) => s.eventRegistrations);
  const updateCurrentUserProfile = useBlocorexStore((s) => s.updateCurrentUserProfile);
  const upgradeToCommunityAdmin = useBlocorexStore((s) => s.upgradeToCommunityAdmin);
  const logout = useBlocorexStore((s) => s.logout);

  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editDistrict, setEditDistrict] = useState<string>(PEKANBARU_DISTRICTS[0]);
  const [ticketReg, setTicketReg] = useState<EventRegistration | null>(null);
  const [registerCommPromptOpen, setRegisterCommPromptOpen] = useState(false);

  useEffect(() => {
    if (hydrated && !currentUser) {
      router.replace("/masuk");
    }
  }, [hydrated, currentUser, router]);

  useEffect(() => {
    if (currentUser) {
      setEditName(currentUser.name);
      setEditPhone(currentUser.phone || "");
      setEditDistrict(currentUser.district || PEKANBARU_DISTRICTS[0]);
    }
  }, [currentUser]);

  const myRegistrations = useMemo(() => {
    if (!currentUser) return [];
    const emailLower = currentUser.email.toLowerCase();
    return eventRegistrations
      .filter(
        (r) =>
          r.userId === currentUser.id ||
          r.contact.toLowerCase().includes(emailLower) ||
          r.participantName.toLowerCase() === currentUser.name.toLowerCase()
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [currentUser, eventRegistrations]);

  const enrichedRegistrations = useMemo(() => {
    const eventMap = new Map(events.map((ev) => [ev.id, ev]));
    return myRegistrations.map((reg) => ({
      reg,
      event: eventMap.get(reg.eventId),
    }));
  }, [myRegistrations, events]);

  const activeRegistrations = useMemo(
    () => enrichedRegistrations.filter((item) => item.reg.status !== "cancelled"),
    [enrichedRegistrations]
  );

  // Grafik keaktifan mengikuti event (6 bulan: Mar–Agu 2026 atau dinamis dari tanggal event)
  const activityChart = useMemo(() => {
    const buckets: Array<{ key: string; label: string; count: number }> = [
      { key: "2026-03", label: "Mar", count: 0 },
      { key: "2026-04", label: "Apr", count: 0 },
      { key: "2026-05", label: "Mei", count: 0 },
      { key: "2026-06", label: "Jun", count: 0 },
      { key: "2026-07", label: "Jul", count: 0 },
      { key: "2026-08", label: "Agu", count: 0 },
    ];
    const bucketMap = new Map(buckets.map((b) => [b.key, b]));

    activeRegistrations.forEach(({ reg, event }) => {
      const dateStr = event?.date || reg.createdAt.slice(0, 10);
      const ym = dateStr.slice(0, 7);
      const existing = bucketMap.get(ym);
      if (existing) {
        existing.count += 1;
      } else {
        const monthIdx = Math.max(0, Math.min(11, Number(dateStr.slice(5, 7)) - 1));
        const label = MONTH_LABELS[monthIdx] || ym;
        const added = { key: ym, label, count: 1 };
        buckets.push(added);
        bucketMap.set(ym, added);
      }
    });

    const sorted = buckets.sort((a, b) => a.key.localeCompare(b.key)).slice(-6);
    const maxCount = Math.max(1, ...sorted.map((b) => b.count));
    return { items: sorted, maxCount };
  }, [activeRegistrations]);

  if (!hydrated || !currentUser) {
    return <div className="min-h-screen pt-28 px-6" />;
  }

  const paidCount = activeRegistrations.filter((x) => x.reg.paymentStatus === "paid").length;
  const freeCount = activeRegistrations.length - paidCount;
  const uniqueCommunities = new Set(activeRegistrations.map((x) => x.reg.communityId)).size;

  const activityTier =
    activeRegistrations.length >= 4
      ? "Warga Super Aktif"
      : activeRegistrations.length >= 2
        ? "Peserta Aktif"
        : activeRegistrations.length === 1
          ? "Mulai Berkontribusi"
          : "Baru Bergabung";

  const handleUploadAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const dataUrl = await compressImageFileToDataUrl(file, 360, 0.82);
      updateCurrentUserProfile({ avatarUrl: dataUrl });
      toast("Foto profil berhasil diperbarui!", "success");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Gagal memperbarui foto profil", "error");
    }
  };

  const handleSaveAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim()) {
      toast("Nama lengkap tidak boleh kosong", "error");
      return;
    }
    updateCurrentUserProfile({
      name: editName.trim(),
      phone: editPhone.trim(),
      district: editDistrict,
    });
    toast("Data akun berhasil disimpan!", "success");
  };

  const ticketEvent = ticketReg ? events.find((e) => e.id === ticketReg.eventId) : undefined;

  return (
    <div className="min-h-screen pt-24 md:pt-28 pb-20 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header Profil Akun */}
        <section className="card-surface rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5 min-w-0">
            <div className="relative w-20 h-20 sm:w-24 sm:h-24 shrink-0">
              {currentUser.avatarUrl ? (
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.name}
                  className="w-full h-full rounded-3xl object-cover border-2 border-[var(--brand-200)] shadow-xs"
                />
              ) : (
                <div className="w-full h-full rounded-3xl bg-gradient-to-br from-[var(--brand-600)] to-[#2563EB] text-white font-display font-extrabold text-3xl flex items-center justify-center shadow-xs uppercase">
                  {currentUser.name.slice(0, 1)}
                </div>
              )}
              <label
                title="Ganti foto profil"
                className="absolute -bottom-1.5 -right-1.5 w-8 h-8 rounded-full bg-white border border-[var(--line-200)] hover:border-[var(--brand-500)] text-[var(--brand-600)] shadow-sm flex items-center justify-center cursor-pointer transition-colors"
              >
                <Camera className="w-4 h-4" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleUploadAvatar}
                  className="sr-only"
                />
              </label>
            </div>

            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Chip variant="brand" size="sm">
                  {getRoleLabel(currentUser.role)}
                </Chip>
                <Chip variant="emerald" size="sm">
                  {activityTier}
                </Chip>
                {currentUser.authProvider === "google" && (
                  <Chip variant="neutral" size="sm">
                    Akun Google
                  </Chip>
                )}
              </div>
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[var(--brand-950)] truncate">
                {currentUser.name}
              </h1>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-[var(--ink-500)]">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-[var(--brand-600)]" />
                  {currentUser.email}
                </span>
                {currentUser.district && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[var(--brand-600)]" />
                    Kec. {currentUser.district}, Pekanbaru
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {currentUser.role === "member" && (
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => setRegisterCommPromptOpen(true)}
              >
                <Building2 className="w-4 h-4" />
                <span>Daftarkan Komunitas</span>
              </Button>
            )}
            {isCommunityAdminRole(currentUser.role) && (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-[var(--brand-600)] hover:bg-[var(--brand-700)] text-white text-xs sm:text-sm font-semibold transition-colors"
              >
                <span>Dashboard Komunitas</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
            {isPlatformStaffRole(currentUser.role) && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-[var(--brand-600)] hover:bg-[var(--brand-700)] text-white text-xs sm:text-sm font-semibold transition-colors"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Panel Admin</span>
              </Link>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                logout();
                toast("Berhasil keluar dari akun", "info");
                router.push("/");
              }}
            >
              <LogOut className="w-4 h-4" />
              <span>Keluar</span>
            </Button>
          </div>
        </section>

        {/* Ringkasan KPI Keaktifan */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {[
            {
              label: "Total Event Diikuti",
              val: activeRegistrations.length,
              sub: "event aktif & selesai",
              accent: "text-[var(--brand-700)]",
            },
            {
              label: "Tiket Berbayar Lunas",
              val: paidCount,
              sub: "terverifikasi otomatis",
              accent: "text-[var(--emerald-600)]",
            },
            {
              label: "Event Gratis (Auto-ACC)",
              val: freeCount,
              sub: "siapa cepat dia dapat",
              accent: "text-[var(--brand-600)]",
            },
            {
              label: "Komunitas Terlibat",
              val: uniqueCommunities,
              sub: "di Kota Pekanbaru",
              accent: "text-[var(--cyan-600)]",
            },
          ].map((stat) => (
            <div key={stat.label} className="card-surface rounded-2xl p-4 sm:p-5">
              <div className="text-xs font-semibold text-[var(--ink-500)]">{stat.label}</div>
              <div className={cn("font-display font-extrabold text-2xl mt-1", stat.accent)}>
                {stat.val}
              </div>
              <div className="text-[11px] text-[var(--ink-400)] mt-0.5">{stat.sub}</div>
            </div>
          ))}
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Kolom Kiri: Grafik Keaktifan + Edit Data Akun */}
          <div className="lg:col-span-5 space-y-6">
            {/* Grafik Keaktifan Mengikuti Event */}
            <section className="card-surface rounded-3xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-display font-bold text-base text-[var(--brand-950)] inline-flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-[var(--brand-600)]" />
                    <span>Grafik Keaktifan Event</span>
                  </h2>
                  <p className="text-xs text-[var(--ink-500)] mt-0.5">
                    Jumlah event komunitas yang kamu ikuti per bulan.
                  </p>
                </div>
                <span className="text-[11px] font-bold text-[var(--brand-700)] bg-[var(--brand-50)] border border-[var(--brand-200)] px-2.5 py-1 rounded-full">
                  {activeRegistrations.length} Event
                </span>
              </div>

              <div className="pt-3 pb-1 px-2 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--line-200)]">
                <div className="h-44 flex items-end justify-between gap-2.5 px-2 pt-6 pb-2">
                  {activityChart.items.map((bar) => {
                    const heightPct =
                      bar.count === 0
                        ? 8
                        : Math.max(22, Math.round((bar.count / activityChart.maxCount) * 100));
                    return (
                      <div
                        key={bar.key}
                        className="flex-1 flex flex-col items-center justify-end h-full gap-1.5"
                      >
                        <span
                          className={cn(
                            "text-[11px] font-bold",
                            bar.count > 0 ? "text-[var(--brand-700)]" : "text-[var(--ink-400)]"
                          )}
                        >
                          {bar.count}
                        </span>
                        <div className="w-full max-w-[36px] flex-1 flex items-end">
                          <div
                            style={{ height: `${heightPct}%` }}
                            className={cn(
                              "w-full rounded-t-xl transition-all duration-500",
                              bar.count > 0
                                ? "bg-gradient-to-t from-[var(--brand-600)] to-[#38BDF8] shadow-xs"
                                : "bg-[var(--line-200)]/70"
                            )}
                          />
                        </div>
                        <span className="text-[11px] font-semibold text-[var(--ink-500)]">
                          {bar.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Form Data Akun */}
            <form onSubmit={handleSaveAccount} className="card-surface rounded-3xl p-6 space-y-4">
              <h2 className="font-display font-bold text-base text-[var(--brand-950)]">
                Data Akun &amp; Kontak
              </h2>

              <div>
                <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                  Nama lengkap *
                </label>
                <Input
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="Nama lengkapmu"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                  Email akun
                </label>
                <Input
                  readOnly
                  value={currentUser.email}
                  className="bg-[var(--bg-muted)] text-[var(--ink-500)] cursor-not-allowed"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                    Nomor WhatsApp
                  </label>
                  <Input
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    placeholder="0812-xxxx-xxxx"
                    icon={<Phone className="w-4 h-4" />}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                    Kecamatan
                  </label>
                  <select
                    value={editDistrict}
                    onChange={(e) => setEditDistrict(e.target.value)}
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

              <div className="flex justify-end pt-1">
                <Button type="submit" variant="primary" size="sm">
                  <Save className="w-4 h-4" />
                  <span>Simpan profil</span>
                </Button>
              </div>
            </form>
          </div>

          {/* Kolom Kanan: Daftar Event yang Diikuti */}
          <section className="lg:col-span-7 card-surface rounded-3xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display font-bold text-lg text-[var(--brand-950)]">
                  Event yang Kamu Ikuti ({enrichedRegistrations.length})
                </h2>
                <p className="text-xs text-[var(--ink-500)] mt-0.5">
                  Pantau jadwal kegiatan, status konfirmasi, dan E-Tiket milikmu di satu tempat.
                </p>
              </div>
              <Link
                href="/event"
                className="text-xs font-bold text-[var(--brand-600)] hover:underline inline-flex items-center gap-1"
              >
                <span>Cari event lain</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {enrichedRegistrations.length === 0 ? (
              <div className="p-10 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--line-200)] text-center space-y-3">
                <Calendar className="w-9 h-9 text-[var(--brand-400)] mx-auto" />
                <div className="font-display font-bold text-base text-[var(--brand-950)]">
                  Belum ada event yang diikuti
                </div>
                <p className="text-xs sm:text-sm text-[var(--ink-500)] max-w-sm mx-auto">
                  Yuk jelajahi seminar, workshop, dan aksi sosial komunitas di Kota Pekanbaru dan
                  amankan kursimu!
                </p>
                <Link
                  href="/event"
                  className="inline-flex items-center gap-2 h-10 px-5 rounded-xl bg-[var(--brand-600)] hover:bg-[var(--brand-700)] text-white text-xs sm:text-sm font-semibold transition-colors"
                >
                  <span>Jelajahi Event</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ) : (
              <div className="space-y-3.5">
                {enrichedRegistrations.map(({ reg, event }) => (
                  <div
                    key={reg.id}
                    className="p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--line-200)] flex flex-col sm:flex-row gap-4"
                  >
                    {event?.coverUrl && (
                      <Link
                        href={`/event/${reg.eventId}`}
                        className="sm:w-28 h-28 sm:h-24 rounded-xl overflow-hidden bg-[var(--bg-muted)] shrink-0 block"
                      >
                        <img
                          src={event.coverUrl}
                          alt={reg.eventTitle}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                        />
                      </Link>
                    )}

                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Chip
                          variant={
                            reg.status === "confirmed"
                              ? "emerald"
                              : reg.status === "cancelled"
                                ? "rose"
                                : "amber"
                          }
                          size="sm"
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          {reg.status === "confirmed"
                            ? "Terkonfirmasi"
                            : reg.status === "cancelled"
                              ? "Dibatalkan"
                              : "Menunggu"}
                        </Chip>
                        {reg.paymentStatus === "paid" ? (
                          <Chip variant="brand" size="sm">
                            Lunas · {formatRupiah(reg.paidAmount)}
                          </Chip>
                        ) : (
                          <Chip variant="neutral" size="sm">
                            Gratis
                          </Chip>
                        )}
                      </div>

                      <div>
                        <Link
                          href={`/event/${reg.eventId}`}
                          className="font-display font-bold text-sm sm:text-base text-[var(--brand-950)] hover:text-[var(--brand-600)] line-clamp-1"
                        >
                          {reg.eventTitle}
                        </Link>
                        <div className="text-xs font-semibold text-[var(--brand-600)] inline-flex items-center gap-1 mt-0.5">
                          <Users className="w-3.5 h-3.5" />
                          <span>{reg.communityName}</span>
                        </div>
                      </div>

                      {event && (
                        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[11px] text-[var(--ink-500)]">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-[var(--brand-600)]" />
                            {formatDateId(event.date)}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-[var(--brand-600)]" />
                            {event.timeRange}
                          </span>
                          <span className="inline-flex items-center gap-1 truncate">
                            <MapPin className="w-3.5 h-3.5 text-[var(--brand-600)] shrink-0" />
                            <span className="truncate">
                              {event.mode === "Daring"
                                ? event.onlinePlatform || "Daring"
                                : event.venue}
                            </span>
                          </span>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--line-200)]">
                        <span className="text-[11px] font-mono text-[var(--ink-400)]">
                          {reg.invoiceCode ? `Tiket: ${reg.invoiceCode}` : `ID: ${reg.id}`}
                        </span>
                        <div className="flex items-center gap-3">
                          {reg.paymentStatus === "paid" && reg.status !== "cancelled" && (
                            <button
                              type="button"
                              onClick={() => setTicketReg(reg)}
                              className="inline-flex items-center gap-1 text-xs font-bold text-[var(--emerald-600)] hover:underline cursor-pointer"
                            >
                              <Ticket className="w-3.5 h-3.5" />
                              <span>Lihat E-Tiket</span>
                            </button>
                          )}
                          <Link
                            href={`/event/${reg.eventId}`}
                            className="inline-flex items-center gap-1 text-xs font-bold text-[var(--brand-600)] hover:underline"
                          >
                            <span>Detail Event</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Modal Konfirmasi Daftar Komunitas untuk Akun Pencari Komunitas */}
      <Modal
        isOpen={registerCommPromptOpen}
        onClose={() => setRegisterCommPromptOpen(false)}
        title="Daftarkan Komunitas"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-[var(--brand-50)]/70 border border-[var(--brand-200)]">
            <Building2 className="w-5 h-5 text-[var(--brand-600)] shrink-0 mt-0.5" />
            <div className="text-sm text-[var(--ink-700)] leading-relaxed">
              <strong className="text-[var(--brand-950)] block mb-0.5">
                Apakah Anda ingin mendaftarkan komunitas Anda?
              </strong>
              Dengan memilih <strong>Ya</strong>, akunmu akan diaktifkan sebagai Pengurus Komunitas
              dan diarahkan ke halaman pengajuan komunitas.
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              onClick={() => setRegisterCommPromptOpen(false)}
            >
              Tidak
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={() => {
                upgradeToCommunityAdmin();
                setRegisterCommPromptOpen(false);
                toast("Akunmu aktif sebagai Pengurus Komunitas!", "success");
                router.push("/dashboard");
              }}
            >
              Ya
            </Button>
          </div>
        </div>
      </Modal>

      {/* Modal E-Tiket dari halaman profil */}
      <AnimatedTicketModal
        isOpen={Boolean(ticketReg)}
        onClose={() => setTicketReg(null)}
        ticketId={ticketReg?.invoiceCode || ticketReg?.id || "BLX-TICKET"}
        eventTitle={ticketReg?.eventTitle || "Event Komunitas"}
        communityName={ticketReg?.communityName || "Komunitas Pekanbaru"}
        amount={ticketReg?.paidAmount ?? 0}
        eventDateLabel={
          ticketEvent
            ? `${formatDateId(ticketEvent.date)} · ${ticketEvent.timeRange}`
            : formatDateId(ticketReg?.createdAt || "")
        }
        participantName={ticketReg?.participantName || currentUser.name}
        paymentMethod={ticketReg?.paymentMethod}
        paymentMethodLabel={getPaymentMethodLabel(ticketReg?.paymentMethod)}
        autoCloseSeconds={5}
      />
    </div>
  );
}
