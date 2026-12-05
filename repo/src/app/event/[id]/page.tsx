"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Globe2,
  Info,
  MapPin,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useBlocorexStore } from "@/lib/blocorex-store";
import { Chip } from "@/components/ui/Chip";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { formatDateId } from "@/lib/utils";

export default function EventDetailPage() {
  const params = useParams<{ id: string }>();
  const idOrSlug = params?.id || "";
  const { toast } = useToast();

  const currentUser = useBlocorexStore((s) => s.currentUser);
  const events = useBlocorexStore((s) => s.events);
  const submitEventRegistration = useBlocorexStore((s) => s.submitEventRegistration);

  const [participantName, setParticipantName] = useState("");
  const [participantContact, setParticipantContact] = useState("");
  const [participantNotes, setParticipantNotes] = useState("");
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [registeredName, setRegisteredName] = useState<string | null>(null);

  useEffect(() => {
    if (currentUser) {
      setParticipantName((prev) => prev || currentUser.name);
      setParticipantContact((prev) => prev || currentUser.phone || currentUser.email);
    }
  }, [currentUser]);

  const event = useMemo(
    () => events.find((e) => e.id === idOrSlug || e.slug === idOrSlug),
    [events, idOrSlug]
  );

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

  const isQuotaFull = event.registeredCount >= event.capacity;
  const fillPct = Math.min(100, Math.round((event.registeredCount / event.capacity) * 100));

  const handleRegisterEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!participantName.trim() || !participantContact.trim()) {
      toast("Mohon lengkapi nama dan kontak peserta", "error");
      return;
    }
    if (!consentAccepted) {
      toast("Mohon centang persetujuan penggunaan data kontak", "error");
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

    setRegisteredName(created.participantName);
    toast("Pendaftaran event berhasil dikirim ke pengurus komunitas!", "success");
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
            </div>
          </div>

          <aside className="lg:col-span-4 card-surface rounded-3xl p-6 space-y-5 lg:sticky lg:top-24">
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
            ) : isQuotaFull && !registeredName ? (
              <div className="p-4 rounded-2xl bg-[var(--amber-50)] border border-[var(--amber-100)] text-xs text-[var(--amber-600)] text-center font-semibold">
                Kuota pendaftaran event ini sudah penuh ({event.capacity} peserta).
              </div>
            ) : registeredName ? (
              <div className="p-5 rounded-2xl bg-[var(--emerald-50)] border border-[var(--emerald-100)] text-center space-y-2.5">
                <CheckCircle2 className="w-8 h-8 text-[var(--emerald-600)] mx-auto" />
                <div className="font-display font-bold text-sm text-[var(--brand-950)]">
                  Pendaftaran {registeredName} Diterima!
                </div>
                <p className="text-xs text-[var(--ink-700)] leading-relaxed">
                  Data pendaftaranmu sudah masuk ke dashboard pengurus{" "}
                  <strong>{event.communityName}</strong> untuk konfirmasi kehadiran.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setRegisteredName(null);
                    setParticipantNotes("");
                    setConsentAccepted(false);
                  }}
                  className="text-xs font-semibold text-[var(--brand-600)] hover:underline cursor-pointer pt-1"
                >
                  Daftarkan peserta lain
                </button>
              </div>
            ) : (
              <form onSubmit={handleRegisterEvent} className="space-y-3.5">
                <div>
                  <h3 className="font-display font-bold text-base text-[var(--brand-950)]">
                    Daftar Event
                  </h3>
                  <p className="text-xs text-[var(--ink-500)] mt-0.5">
                    Terbuka bagi masyarakat dan calon anggota baru komunitas.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--brand-950)] mb-1">
                    Nama Lengkap *
                  </label>
                  <Input
                    required
                    value={participantName}
                    onChange={(e) => setParticipantName(e.target.value)}
                    placeholder="Nama lengkap peserta"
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
                  <span>Daftar Sekarang</span>
                  <ArrowRight className="w-4 h-4" />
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
    </div>
  );
}
