"use client";

import React, { useMemo, useState } from "react";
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

  const events = useBlocorexStore((s) => s.events);
  const saveEvent = useBlocorexStore((s) => s.saveEvent);

  const [participantName, setParticipantName] = useState("");
  const [participantContact, setParticipantContact] = useState("");
  const [registered, setRegistered] = useState(false);

  const event = useMemo(
    () => events.find((e) => e.id === idOrSlug || e.slug === idOrSlug),
    [events, idOrSlug]
  );

  if (!event) {
    return (
      <div className="min-h-screen pt-32 px-4 text-center">
        <h1 className="font-display font-bold text-xl text-[var(--brand-950)]">
          Kegiatan tidak ditemukan
        </h1>
        <Link href="/event" className="text-sm font-bold text-[var(--brand-600)] mt-3 inline-block">
          Kembali ke Daftar Event
        </Link>
      </div>
    );
  }

  const fillPct = Math.min(100, Math.round((event.registeredCount / event.capacity) * 100));

  const handleRegisterEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!participantName.trim() || !participantContact.trim()) {
      toast("Mohon lengkapi nama dan kontak konfirmasi", "error");
      return;
    }
    saveEvent({
      ...event,
      registeredCount: Math.min(event.capacity, event.registeredCount + 1),
    });
    setRegistered(true);
    toast("Pendaftaran kehadiran kegiatan berhasil dicatat!", "success");
  };

  return (
    <div className="min-h-screen pt-24 md:pt-28 pb-16 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto">
        <Link
          href="/event"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-500)] hover:text-[var(--brand-600)] mb-5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Agenda Kegiatan</span>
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
                  Deskripsi Kegiatan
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
                  Partisipan Terdaftar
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
                Kegiatan ini telah selesai dilaksanakan. Pantau profil komunitas untuk agenda
                berikutnya!
              </div>
            ) : registered ? (
              <div className="p-4 rounded-2xl bg-[var(--emerald-50)] border border-[var(--emerald-100)] text-center space-y-2">
                <CheckCircle2 className="w-7 h-7 text-[var(--emerald-600)] mx-auto" />
                <div className="font-display font-bold text-sm text-[var(--brand-950)]">
                  Kehadiranmu Tercatat!
                </div>
                <p className="text-xs text-[var(--ink-700)]">
                  Pengurus {event.communityName} akan mengirimkan pengingat kegiatan ke kontakmu.
                </p>
              </div>
            ) : (
              <form onSubmit={handleRegisterEvent} className="space-y-3.5">
                <h3 className="font-display font-bold text-base text-[var(--brand-950)]">
                  Konfirmasi Kehadiran Kegiatan
                </h3>
                <div>
                  <label className="block text-xs font-bold text-[var(--brand-950)] mb-1">
                    Nama Lengkap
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
                    Kontak Konfirmasi (WA / Email)
                  </label>
                  <Input
                    required
                    value={participantContact}
                    onChange={(e) => setParticipantContact(e.target.value)}
                    placeholder="0812-xxxx-xxxx"
                  />
                </div>
                <Button type="submit" variant="primary" size="lg" className="w-full">
                  <span>Daftar Ikut Kegiatan</span>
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
