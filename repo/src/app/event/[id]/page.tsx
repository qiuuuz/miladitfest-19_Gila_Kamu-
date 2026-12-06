"use client";

import React, { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  ExternalLink,
  Globe2,
  Info,
  Loader2,
  Lock,
  LogIn,
  MapPin,
  QrCode,
  ShieldCheck,
  Ticket,
  Users,
  Video,
} from "lucide-react";
import { useBlocorexStore } from "@/lib/blocorex-store";
import { useStoreHydrated } from "@/lib/use-hydrated";
import { isPlatformStaffRole, type EventRegistration, type PaymentMethod } from "@/domain/types";
import { Chip } from "@/components/ui/Chip";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { AnimatedTicketModal } from "@/components/event/AnimatedTicket";
import { useToast } from "@/components/ui/Toast";
import { cn, formatDateId, formatRupiah, isEventScheduleConflict } from "@/lib/utils";

const LocationMapPicker = dynamic(
  () => import("@/components/map/LocationMapPicker").then((m) => m.LocationMapPicker),
  {
    ssr: false,
    loading: () => (
      <div className="h-52 w-full rounded-2xl bg-[var(--bg-muted)] border border-[var(--line-200)] animate-pulse" />
    ),
  }
);

const PAYMENT_OPTIONS: Array<{
  id: Exclude<PaymentMethod, "free">;
  label: string;
  subtitle: string;
  vaPrefix?: string;
}> = [
  { id: "qris", label: "QRIS", subtitle: "GoPay, OVO, DANA, ShopeePay, m-Banking" },
  { id: "va_bca", label: "BCA Virtual Account", subtitle: "Verifikasi otomatis 24 jam", vaPrefix: "80770" },
  { id: "va_bri", label: "BRI Virtual Account", subtitle: "BRIVA otomatis via BRImo / ATM", vaPrefix: "88810" },
  { id: "va_bsi", label: "BSI Virtual Account", subtitle: "BYOND by BSI / ATM Bersama", vaPrefix: "90010" },
];

function getPaymentMethodLabel(method?: PaymentMethod): string {
  if (method === "qris") return "QRIS";
  if (method === "va_bca") return "BCA Virtual Account";
  if (method === "va_bri") return "BRI Virtual Account";
  if (method === "va_bsi") return "BSI Virtual Account";
  return "Gratis";
}

export default function EventDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const hydrated = useStoreHydrated();
  const idOrSlug = params?.id || "";
  const { toast } = useToast();

  const currentUser = useBlocorexStore((s) => s.currentUser);
  const communities = useBlocorexStore((s) => s.communities);
  const events = useBlocorexStore((s) => s.events);
  const eventRegistrations = useBlocorexStore((s) => s.eventRegistrations);
  const submitEventRegistration = useBlocorexStore((s) => s.submitEventRegistration);

  const [participantName, setParticipantName] = useState("");
  const [participantContact, setParticipantContact] = useState("");
  const [participantNotes, setParticipantNotes] = useState("");
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [completedReg, setCompletedReg] = useState<EventRegistration | null>(null);
  const [ticketModalOpen, setTicketModalOpen] = useState(false);
  const [conflictModalOpen, setConflictModalOpen] = useState(false);

  // Simulasi Checkout Pembayaran Otomatis (QRIS / Virtual Account)
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<Exclude<PaymentMethod, "free">>("qris");
  const [invoiceCode, setInvoiceCode] = useState("");
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [copiedVa, setCopiedVa] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setParticipantName(currentUser.name);
      setParticipantContact((prev) => prev || currentUser.phone || currentUser.email);
    }
  }, [currentUser]);

  const event = useMemo(
    () => events.find((e) => e.id === idOrSlug || e.slug === idOrSlug),
    [events, idOrSlug]
  );

  // Cek apakah akun yang sedang masuk sudah terdaftar pada event ini (1 akun = 1 pendaftaran)
  const existingUserReg = useMemo(() => {
    if (!currentUser || !event) return null;
    return (
      eventRegistrations.find(
        (r) =>
          r.eventId === event.id &&
          r.status !== "cancelled" &&
          (r.userId === currentUser.id ||
            r.contact.toLowerCase().includes(currentUser.email.toLowerCase()))
      ) || null
    );
  }, [currentUser, event, eventRegistrations]);

  const activeRegistration = completedReg || existingUserReg;

  // Cek apakah ada event lain yang sudah diikuti user dengan tanggal & jam bertabrakan
  const conflictingEvents = useMemo(() => {
    if (!currentUser || !event) return [];
    const emailLower = currentUser.email.toLowerCase();
    const myOtherEventIds = new Set(
      eventRegistrations
        .filter(
          (r) =>
            r.eventId !== event.id &&
            r.status !== "cancelled" &&
            (r.userId === currentUser.id ||
              r.contact.toLowerCase().includes(emailLower) ||
              r.participantName.toLowerCase() === currentUser.name.toLowerCase())
        )
        .map((r) => r.eventId)
    );
    return events.filter(
      (other) =>
        myOtherEventIds.has(other.id) &&
        isEventScheduleConflict(
          { date: event.date, timeRange: event.timeRange },
          { date: other.date, timeRange: other.timeRange }
        )
    );
  }, [currentUser, event, eventRegistrations, events]);

  if (!event) {
    return (
      <div className="min-h-screen pt-32 px-4 text-center">
        <h1 className="font-display font-bold text-xl text-[var(--brand-950)]">
          Event tidak ditemukan
        </h1>
        <Link href="/event" className="text-sm font-bold text-[var(--brand-600)] mt-3 inline-block">
          Kembali ke Daftar Event
        </Link>
      </div>
    );
  }

  const hostCommunity = communities.find((c) => c.id === event.communityId);
  const canPreviewHiddenEvent = Boolean(
    currentUser &&
      (isPlatformStaffRole(currentUser.role) ||
        (hostCommunity &&
          (currentUser.id === hostCommunity.organizerId ||
            currentUser.email.toLowerCase() === hostCommunity.contactEmail.toLowerCase())))
  );

  if (hostCommunity && hostCommunity.status !== "approved" && !canPreviewHiddenEvent) {
    return (
      <div className="min-h-screen pt-32 px-4 sm:px-6">
        <div className="max-w-xl mx-auto card-surface rounded-3xl p-8 text-center">
          <h1 className="font-display font-bold text-2xl text-[var(--brand-950)]">
            Event Tidak Tersedia
          </h1>
          <p className="text-sm text-[var(--ink-500)] mt-2">
            Komunitas penyelenggara event ini sedang ditangguhkan atau menunggu persetujuan moderator.
          </p>
          <Link
            href="/event"
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[var(--brand-600)] text-white text-sm font-semibold"
          >
            Kembali ke Daftar Event
          </Link>
        </div>
      </div>
    );
  }

  const isQuotaFull = event.registeredCount >= event.capacity;
  const fillPct = Math.min(100, Math.round((event.registeredCount / event.capacity) * 100));
  const ticketPrice = event.price && event.price > 0 ? event.price : 0;
  const isPaidEvent = ticketPrice > 0;
  const eventLat =
    typeof event.lat === "number"
      ? event.lat
      : typeof hostCommunity?.lat === "number"
        ? hostCommunity.lat
        : 0.5071;
  const eventLng =
    typeof event.lng === "number"
      ? event.lng
      : typeof hostCommunity?.lng === "number"
        ? hostCommunity.lng
        : 101.4478;
  const showOfflineMap = event.mode === "Luring" || event.mode === "Hibrida";
  const showOnlinePlatform = event.mode === "Daring" || event.mode === "Hibrida";

  const activePaymentOption =
    PAYMENT_OPTIONS.find((opt) => opt.id === selectedPayment) || PAYMENT_OPTIONS[0];
  const virtualAccountNumber = activePaymentOption.vaPrefix
    ? `${activePaymentOption.vaPrefix} ${(invoiceCode.replace(/\D/g, "") || "26058812").slice(-8)}`
    : "";

  const proceedRegistration = () => {
    if (isPaidEvent) {
      const code = `BLX-${Date.now().toString().slice(-6)}`;
      setInvoiceCode(code);
      setCopiedVa(false);
      setCheckoutOpen(true);
      return;
    }

    const created = submitEventRegistration({
      eventId: event.id,
      participantName,
      contact: participantContact,
      notes: participantNotes,
      consentAccepted,
    });

    if (!created) {
      toast("Pendaftaran event saat ini tidak tersedia", "error");
      return;
    }

    setCompletedReg(created);
    toast("Kursi event berhasil diamankan (terkonfirmasi otomatis)!", "success");
  };

  const handleRegisterEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      toast("Silakan masuk terlebih dahulu untuk mendaftar event", "error");
      router.push("/masuk");
      return;
    }
    if (activeRegistration) {
      toast("Akunmu sudah terdaftar pada event ini (1 peserta = 1 pendaftaran)", "info");
      return;
    }
    if (!participantName.trim() || !participantContact.trim()) {
      toast("Mohon lengkapi nama dan kontak peserta", "error");
      return;
    }
    if (!consentAccepted) {
      toast("Mohon centang persetujuan penggunaan data kontak", "error");
      return;
    }

    if (conflictingEvents.length > 0) {
      setConflictModalOpen(true);
      return;
    }

    proceedRegistration();
  };

  const handleSimulatePayment = () => {
    if (isProcessingPayment) return;
    setIsProcessingPayment(true);
    window.setTimeout(() => {
      const created = submitEventRegistration({
        eventId: event.id,
        participantName,
        contact: participantContact,
        notes: participantNotes,
        consentAccepted,
        paymentMethod: selectedPayment,
        invoiceCode,
      });
      setIsProcessingPayment(false);
      setCheckoutOpen(false);
      if (!created) {
        toast("Pendaftaran event saat ini tidak tersedia", "error");
        return;
      }
      setCompletedReg(created);
      setTicketModalOpen(true);
      toast("Pembayaran berhasil diverifikasi otomatis! Tiketmu sudah aktif.", "success");
    }, 950);
  };

  const handleCopyVa = () => {
    if (!virtualAccountNumber) return;
    navigator.clipboard?.writeText(virtualAccountNumber.replace(/\s+/g, "")).catch(() => {});
    setCopiedVa(true);
    toast("Nomor Virtual Account disalin", "info");
    window.setTimeout(() => setCopiedVa(false), 2000);
  };

  return (
    <div className="min-h-screen pt-24 md:pt-28 pb-16 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto">
        <Link
          href="/event"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-500)] hover:text-[var(--brand-600)] mb-5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Daftar Event</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 card-surface rounded-[28px] overflow-hidden">
            <div className="relative h-60 sm:h-72">
              <img
                src={event.coverUrl}
                alt={event.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                <Chip variant="brand" size="sm" className="bg-white/95">
                  {event.eventType}
                </Chip>
                <Chip
                  variant={
                    event.status === "available"
                      ? "emerald"
                      : event.status === "upcoming"
                        ? "cyan"
                        : "neutral"
                  }
                  size="sm"
                  className="bg-white/95"
                >
                  {event.status === "available"
                    ? "Pendaftaran Terbuka"
                    : event.status === "upcoming"
                      ? "Segera Hadir"
                      : "Telah Berakhir"}
                </Chip>
                <Chip variant={isPaidEvent ? "amber" : "emerald"} size="sm" className="bg-white/95">
                  {formatRupiah(ticketPrice)}
                </Chip>
              </div>
            </div>

            <div className="p-6 sm:p-8 space-y-5">
              <div>
                <Link
                  href={`/komunitas/${event.communitySlug}`}
                  className="text-xs font-bold text-[var(--brand-600)] hover:underline"
                >
                  Diselenggarakan oleh {event.communityName} →
                </Link>
                <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[var(--brand-950)] mt-1 leading-tight">
                  {event.title}
                </h1>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--line-200)] text-xs sm:text-sm">
                <div className="flex items-center gap-2.5">
                  <Calendar className="w-4 h-4 text-[var(--brand-600)] shrink-0" />
                  <span>{formatDateId(event.date)}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-[var(--brand-600)] shrink-0" />
                  <span>{event.timeRange}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <MapPin className="w-4 h-4 text-[var(--brand-600)] shrink-0" />
                  <span>
                    {event.venue} (Kec. {event.district})
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Globe2 className="w-4 h-4 text-[var(--brand-600)] shrink-0" />
                  <span>Pelaksanaan {event.mode}</span>
                </div>
              </div>

              <div>
                <h2 className="font-display font-bold text-base text-[var(--brand-950)] mb-2">
                  Deskripsi Event
                </h2>
                <p className="text-sm text-[var(--ink-700)] leading-relaxed">{event.description}</p>
              </div>

              <div className="p-4 rounded-2xl bg-[var(--brand-50)]/80 border border-[var(--brand-200)] flex items-start gap-3">
                <Info className="w-5 h-5 text-[var(--brand-600)] shrink-0 mt-0.5" />
                <div className="text-xs sm:text-sm text-[var(--ink-700)]">
                  <strong className="text-[var(--brand-950)] block mb-0.5">
                    Informasi Pendaftaran &amp; Kehadiran
                  </strong>
                  {event.registrationInfo}
                </div>
              </div>

              {/* Informasi Platform Daring (untuk event Daring atau Hibrida) */}
              {showOnlinePlatform && (
                <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[var(--line-200)] space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-display font-bold text-sm sm:text-base text-[var(--brand-950)] inline-flex items-center gap-2">
                      <Video className="w-4 h-4 text-[var(--brand-600)]" />
                      <span>Platform Pelaksanaan Daring</span>
                    </h2>
                    <Chip variant="cyan" size="sm">
                      {event.onlinePlatform || "Zoom / Google Meet"}
                    </Chip>
                  </div>
                  <p className="text-xs sm:text-sm text-[var(--ink-700)] leading-relaxed">
                    Sesi daring diselenggarakan melalui{" "}
                    <strong className="text-[var(--brand-950)]">
                      {event.onlinePlatform || "Zoom / Google Meet"}
                    </strong>
                    .{" "}
                    {event.onlineUrl
                      ? "Peserta terdaftar dapat mengakses ruang rapat melalui tautan di bawah ini."
                      : "Tautan ruang rapat akan dikirimkan oleh pengurus komunitas ke kontak peserta yang terdaftar."}
                  </p>
                  {event.onlineUrl && (
                    <a
                      href={event.onlineUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--brand-600)] hover:underline"
                    >
                      <span>Buka tautan {event.onlinePlatform || "ruang daring"}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              )}

              {/* Peta Lokasi Acara (untuk event Luring atau Hibrida) */}
              {showOfflineMap && (
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-display font-bold text-sm sm:text-base text-[var(--brand-950)] inline-flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-[var(--brand-600)]" />
                      <span>Lokasi Acara &amp; Peta</span>
                    </h2>
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${eventLat},${eventLng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-600)] hover:underline"
                    >
                      <span>Buka di Google Maps</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                  <p className="text-xs text-[var(--ink-500)]">
                    {event.venue} · Kec. {event.district}, Kota Pekanbaru
                  </p>
                  <LocationMapPicker
                    lat={eventLat}
                    lng={eventLng}
                    interactive={false}
                    label={event.venue}
                    heightClass="h-52 sm:h-60"
                  />
                </div>
              )}
            </div>
          </div>

          <aside className="lg:col-span-4 card-surface rounded-3xl p-6 space-y-5 lg:sticky lg:top-24">
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-[var(--line-200)]">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-500)]">
                <Ticket className="w-4 h-4 text-[var(--brand-600)]" />
                Biaya Tiket
              </span>
              <span
                className={cn(
                  "font-display font-extrabold text-lg",
                  isPaidEvent ? "text-[var(--brand-700)]" : "text-[var(--emerald-600)]"
                )}
              >
                {formatRupiah(ticketPrice)}
              </span>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-[var(--ink-700)] mb-1.5">
                <span className="inline-flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-[var(--brand-600)]" />
                  Peserta Terdaftar
                </span>
                <span>
                  {event.registeredCount} / {event.capacity}
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-[var(--bg-muted)] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[var(--brand-600)] transition-all"
                  style={{ width: `${fillPct}%` }}
                />
              </div>
            </div>

            {event.status === "ended" ? (
              <div className="p-4 rounded-2xl bg-[var(--bg-muted)] text-xs text-[var(--ink-500)] text-center font-medium">
                Event ini telah selesai dilaksanakan. Pantau profil komunitas untuk jadwal event
                berikutnya!
              </div>
            ) : !hydrated ? (
              <div className="p-6 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--line-200)] animate-pulse h-40" />
            ) : !currentUser ? (
              <div className="p-5 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--line-200)] text-center space-y-3">
                <div className="w-10 h-10 rounded-2xl bg-[var(--brand-50)] border border-[var(--brand-200)] text-[var(--brand-600)] flex items-center justify-center mx-auto">
                  <Lock className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-display font-bold text-sm text-[var(--brand-950)]">
                    Masuk untuk mengikuti event
                  </h3>
                  <p className="text-xs text-[var(--ink-500)] leading-relaxed">
                    Pendaftaran event memerlukan akun BlocoreX agar kursi dan tiketmu tercatat
                    dengan aman.
                  </p>
                </div>
                <Link
                  href="/masuk"
                  className="w-full h-11 px-4 rounded-xl bg-[var(--brand-600)] hover:bg-[var(--brand-700)] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Masuk / Daftar</span>
                </Link>
              </div>
            ) : isQuotaFull && !activeRegistration ? (
              <div className="p-4 rounded-2xl bg-[var(--amber-50)] border border-[var(--amber-100)] text-xs text-[var(--amber-600)] text-center font-semibold">
                Kuota pendaftaran event ini sudah penuh ({event.capacity} peserta).
              </div>
            ) : activeRegistration ? (
              <div className="p-5 rounded-2xl bg-[var(--emerald-50)] border border-[var(--emerald-100)] text-center space-y-3">
                <CheckCircle2 className="w-8 h-8 text-[var(--emerald-600)] mx-auto" />
                <div className="font-display font-bold text-sm text-[var(--brand-950)]">
                  {activeRegistration.paymentStatus === "paid"
                    ? `Pembayaran Lunas · ${activeRegistration.participantName}`
                    : `Kursi ${activeRegistration.participantName} Terkonfirmasi!`}
                </div>
                {activeRegistration.paymentStatus === "paid" ? (
                  <div className="text-left p-3 rounded-xl bg-white/90 border border-[var(--emerald-100)] space-y-1.5 text-[11px] text-[var(--ink-700)]">
                    <div className="flex items-center justify-between">
                      <span className="text-[var(--ink-500)]">Kode Invoice</span>
                      <span className="font-mono font-bold text-[var(--brand-950)]">
                        {activeRegistration.invoiceCode}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[var(--ink-500)]">Metode Bayar</span>
                      <span className="font-semibold text-[var(--brand-950)]">
                        {getPaymentMethodLabel(activeRegistration.paymentMethod)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[var(--ink-500)]">Total Dibayar</span>
                      <span className="font-bold text-[var(--emerald-600)]">
                        {formatRupiah(activeRegistration.paidAmount)} (Lunas)
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-[var(--ink-700)] leading-relaxed">
                    Pendaftaranmu otomatis diterima (siapa cepat dia dapat) dan langsung tercatat di
                    daftar peserta <strong>{event.communityName}</strong>.
                  </p>
                )}
                <div className="space-y-1.5 pt-1">
                  {activeRegistration.paymentStatus === "paid" && (
                    <button
                      type="button"
                      onClick={() => setTicketModalOpen(true)}
                      className="text-xs font-bold text-[var(--emerald-600)] hover:underline cursor-pointer"
                    >
                      Lihat E-Tiket
                    </button>
                  )}
                  <p className="text-[11px] text-[var(--ink-500)]">
                    Akunmu sudah terdaftar (1 akun hanya berlaku untuk diri sendiri).
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleRegisterEvent} className="space-y-3.5">
                <div>
                  <h3 className="font-display font-bold text-base text-[var(--brand-950)]">
                    Daftar Event
                  </h3>
                  <p className="text-xs text-[var(--ink-500)] mt-0.5">
                    {isPaidEvent
                      ? "Pembayaran tiket diproses otomatis via QRIS atau Virtual Account (1 akun = 1 peserta)."
                      : "Gratis & langsung terkonfirmasi otomatis (siapa cepat dia dapat, 1 akun = 1 peserta)."}
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--brand-950)] mb-1">
                    Nama Lengkap (Sesuai Akun) *
                  </label>
                  <Input
                    required
                    readOnly
                    value={participantName}
                    className="bg-[var(--bg-muted)] text-[var(--ink-700)] cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--brand-950)] mb-1">
                    Kontak Konfirmasi (WA / Email) *
                  </label>
                  <Input
                    required
                    value={participantContact}
                    onChange={(e) => setParticipantContact(e.target.value)}
                    placeholder="0812-xxxx-xxxx / email"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--brand-950)] mb-1">
                    Asal Kampus / Instansi / Catatan (Opsional)
                  </label>
                  <Input
                    value={participantNotes}
                    onChange={(e) => setParticipantNotes(e.target.value)}
                    placeholder="Contoh: Mahasiswa UMRI / Umum"
                  />
                </div>

                <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--line-200)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consentAccepted}
                    onChange={(e) => setConsentAccepted(e.target.checked)}
                    className="mt-0.5 rounded border-[var(--line-300)] text-[var(--brand-600)] focus:ring-[var(--brand-500)]"
                  />
                  <span className="text-[11px] text-[var(--ink-700)] leading-relaxed">
                    <ShieldCheck className="w-3.5 h-3.5 text-[var(--brand-600)] inline mr-1 -mt-0.5" />
                    Saya setuju nama &amp; kontak ini diteruskan ke pengurus penyelenggara khusus
                    untuk keperluan event (prinsip data minimum UU PDP).
                  </span>
                </label>

                <Button type="submit" variant="primary" size="lg" className="w-full">
                  {isPaidEvent ? (
                    <>
                      <CreditCard className="w-4 h-4" />
                      <span>Bayar &amp; Daftar · {formatRupiah(ticketPrice)}</span>
                    </>
                  ) : (
                    <>
                      <span>Daftar Sekarang</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </Button>
              </form>
            )}

            <div className="pt-3 border-t border-[var(--line-200)]">
              <Link
                href={`/komunitas/${event.communitySlug}`}
                className="text-xs font-bold text-[var(--brand-600)] hover:underline inline-flex items-center gap-1"
              >
                <span>Lihat Profil {event.communityName}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </aside>
        </div>
      </div>

      {/* Modal Simulasi Checkout Otomatis (QRIS / Virtual Account) */}
      <Modal
        isOpen={checkoutOpen}
        onClose={() => {
          if (!isProcessingPayment) setCheckoutOpen(false);
        }}
        title="Checkout Tiket Event"
      >
        <div className="space-y-4">
          <div className="p-3.5 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--line-200)] space-y-1.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[var(--ink-500)]">Invoice</span>
              <span className="font-mono font-bold text-[var(--brand-950)]">{invoiceCode}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[var(--ink-500)]">Event</span>
              <span className="font-semibold text-[var(--brand-950)] text-right truncate max-w-[240px]">
                {event.title}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[var(--ink-500)]">Peserta</span>
              <span className="font-semibold text-[var(--brand-950)]">{participantName}</span>
            </div>
            <div className="pt-2 mt-1 border-t border-[var(--line-200)] flex items-center justify-between">
              <span className="font-bold text-[var(--brand-950)]">Total Pembayaran</span>
              <span className="font-display font-extrabold text-base text-[var(--brand-600)]">
                {formatRupiah(ticketPrice)}
              </span>
            </div>
          </div>

          <div>
            <p className="text-xs font-bold text-[var(--brand-950)] mb-2">
              Pilih Metode Pembayaran Otomatis
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {PAYMENT_OPTIONS.map((opt) => {
                const active = selectedPayment === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setSelectedPayment(opt.id);
                      setCopiedVa(false);
                    }}
                    className={cn(
                      "p-3 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-2.5",
                      active
                        ? "bg-[var(--brand-50)] border-[var(--brand-500)] ring-1 ring-[var(--brand-500)]"
                        : "bg-white border-[var(--line-200)] hover:border-[var(--brand-300)]"
                    )}
                  >
                    {opt.id === "qris" ? (
                      <QrCode className="w-4 h-4 text-[var(--brand-600)] shrink-0 mt-0.5" />
                    ) : (
                      <Building2 className="w-4 h-4 text-[var(--brand-600)] shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[var(--brand-950)]">{opt.label}</div>
                      <div className="text-[11px] text-[var(--ink-500)] leading-snug mt-0.5">
                        {opt.subtitle}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {selectedPayment === "qris" ? (
            <div className="p-4 rounded-2xl bg-white border border-[var(--line-200)] flex flex-col items-center text-center space-y-2.5">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--brand-50)] text-[11px] font-bold text-[var(--brand-700)]">
                <QrCode className="w-3.5 h-3.5" />
                <span>QRIS Dinamis · {event.communityName}</span>
              </div>
              <div className="p-3 rounded-2xl bg-white border-2 border-[var(--brand-950)]/10 shadow-xs">
                <svg
                  viewBox="0 0 120 120"
                  className="w-36 h-36 text-[var(--brand-950)]"
                  aria-label="Kode QRIS Simulasi"
                >
                  <rect width="120" height="120" fill="#FFFFFF" />
                  <rect x="8" y="8" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="6" />
                  <rect x="16" y="16" width="12" height="12" fill="currentColor" />
                  <rect x="84" y="8" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="6" />
                  <rect x="92" y="16" width="12" height="12" fill="currentColor" />
                  <rect x="8" y="84" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="6" />
                  <rect x="16" y="92" width="12" height="12" fill="currentColor" />
                  <rect x="44" y="10" width="8" height="8" fill="currentColor" />
                  <rect x="60" y="10" width="14" height="8" fill="currentColor" />
                  <rect x="44" y="26" width="14" height="8" fill="currentColor" />
                  <rect x="66" y="26" width="8" height="14" fill="currentColor" />
                  <rect x="10" y="44" width="14" height="8" fill="currentColor" />
                  <rect x="32" y="44" width="18" height="8" fill="currentColor" />
                  <rect x="58" y="48" width="12" height="12" fill="#0B63F6" />
                  <rect x="78" y="44" width="16" height="8" fill="currentColor" />
                  <rect x="102" y="44" width="8" height="16" fill="currentColor" />
                  <rect x="10" y="60" width="8" height="14" fill="currentColor" />
                  <rect x="26" y="60" width="16" height="10" fill="currentColor" />
                  <rect x="48" y="66" width="16" height="8" fill="currentColor" />
                  <rect x="74" y="62" width="10" height="16" fill="currentColor" />
                  <rect x="92" y="68" width="18" height="8" fill="currentColor" />
                  <rect x="44" y="84" width="10" height="14" fill="currentColor" />
                  <rect x="62" y="84" width="16" height="8" fill="currentColor" />
                  <rect x="86" y="84" width="10" height="10" fill="currentColor" />
                  <rect x="102" y="84" width="8" height="26" fill="currentColor" />
                  <rect x="44" y="104" width="22" height="6" fill="currentColor" />
                  <rect x="74" y="100" width="20" height="10" fill="currentColor" />
                </svg>
              </div>
              <p className="text-[11px] text-[var(--ink-500)] max-w-xs">
                Pindai QRIS dengan aplikasi e-wallet atau mobile banking apa pun, lalu klik tombol
                konfirmasi simulasi di bawah.
              </p>
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-white border border-[var(--line-200)] space-y-2.5">
              <div className="text-xs font-semibold text-[var(--ink-500)]">
                Nomor {activePaymentOption.label}
              </div>
              <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--line-200)]">
                <span className="font-mono font-extrabold text-base sm:text-lg tracking-wider text-[var(--brand-950)]">
                  {virtualAccountNumber}
                </span>
                <button
                  type="button"
                  onClick={handleCopyVa}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-[var(--line-200)] text-xs font-semibold text-[var(--brand-700)] hover:border-[var(--brand-400)] cursor-pointer"
                >
                  {copiedVa ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedVa ? "Disalin" : "Salin"}</span>
                </button>
              </div>
              <p className="text-[11px] text-[var(--ink-500)]">
                Transfer tepat sebesar <strong>{formatRupiah(ticketPrice)}</strong> ke Virtual
                Account atas nama <strong>BlocoreX · {event.communityName}</strong>. Status tiket
                otomatis aktif begitu pembayaran terdeteksi.
              </p>
            </div>
          )}

          <div className="flex flex-col sm:flex-row justify-end gap-2 pt-1">
            <Button
              type="button"
              variant="ghost"
              disabled={isProcessingPayment}
              onClick={() => setCheckoutOpen(false)}
            >
              Batal
            </Button>
            <Button
              type="button"
              variant="primary"
              disabled={isProcessingPayment}
              onClick={handleSimulatePayment}
            >
              {isProcessingPayment ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Memverifikasi pembayaran...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Simulasikan Bayar Lunas</span>
                </>
              )}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Modal Konfirmasi Bentrok Jadwal Event */}
      <Modal
        isOpen={conflictModalOpen}
        onClose={() => setConflictModalOpen(false)}
        title="Jadwal Event Bertabrakan"
      >
        <div className="space-y-4">
          <div className="p-3.5 rounded-2xl bg-[var(--amber-50)] border border-[var(--amber-100)] flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[var(--amber-600)] shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-[var(--ink-700)] leading-relaxed">
              <strong className="text-[var(--brand-950)] block mb-0.5">
                Perhatian: Waktu pelaksanaan bertabrakan
              </strong>
              Kamu sudah terdaftar pada event lain di tanggal dan jam yang sama. Apakah kamu tetap
              ingin melanjutkan pendaftaran untuk event ini?
            </div>
          </div>

          <div className="space-y-2 text-xs">
            <div className="p-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--line-200)]">
              <div className="text-[10px] font-bold text-[var(--ink-400)] uppercase">
                Event yang akan didaftar
              </div>
              <div className="font-bold text-[var(--brand-950)] mt-0.5">{event.title}</div>
              <div className="text-[var(--ink-500)] mt-0.5">
                {formatDateId(event.date)} · {event.timeRange}
              </div>
            </div>

            {conflictingEvents.map((ce) => (
              <div
                key={ce.id}
                className="p-3 rounded-xl bg-white border border-[var(--amber-200)]"
              >
                <div className="text-[10px] font-bold text-[var(--amber-600)] uppercase">
                  Bentrok dengan event yang sudah kamu ikuti
                </div>
                <div className="font-bold text-[var(--brand-950)] mt-0.5">{ce.title}</div>
                <div className="text-[var(--ink-500)] mt-0.5">
                  {formatDateId(ce.date)} · {ce.timeRange} ({ce.communityName})
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              onClick={() => setConflictModalOpen(false)}
            >
              Batal Daftar
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={() => {
                setConflictModalOpen(false);
                proceedRegistration();
              }}
            >
              <span>Tetap Lanjutkan Daftar</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </Modal>

      {/* Animasi E-Tiket & Konfeti setelah Pembayaran Berhasil (auto-close 5 detik) */}
      <AnimatedTicketModal
        isOpen={ticketModalOpen && Boolean(activeRegistration)}
        onClose={() => setTicketModalOpen(false)}
        ticketId={activeRegistration?.invoiceCode || `BLX-${event.id.toUpperCase()}`}
        eventTitle={event.title}
        communityName={event.communityName}
        amount={activeRegistration?.paidAmount ?? ticketPrice}
        eventDateLabel={`${formatDateId(event.date)} · ${event.timeRange}`}
        participantName={activeRegistration?.participantName || participantName}
        paymentMethod={activeRegistration?.paymentMethod}
        paymentMethodLabel={getPaymentMethodLabel(activeRegistration?.paymentMethod)}
        autoCloseSeconds={5}
      />
    </div>
  );
}
