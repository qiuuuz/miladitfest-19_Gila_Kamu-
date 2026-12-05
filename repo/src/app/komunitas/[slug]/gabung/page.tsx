"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ArrowLeft, CheckCircle2, ShieldCheck, UserPlus } from "lucide-react";
import { useBlocorexStore } from "@/lib/blocorex-store";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { useToast } from "@/components/ui/Toast";
import type { JoinRequest } from "@/domain/types";

const joinSchema = z.object({
  applicantName: z.string().min(2, "Nama lengkap minimal 2 karakter"),
  contact: z
    .string()
    .min(6, "Masukkan nomor WhatsApp atau email aktif untuk tindak lanjut pengurus"),
  reason: z
    .string()
    .min(12, "Tuliskan alasan singkat atau minat kontribusimu (minimal 12 karakter)"),
  consentAccepted: z.boolean().refine((val) => val === true, {
    message: "Kamu perlu menyetujui tujuan pengumpulan data minimum",
  }),
});

type JoinFormValues = z.infer<typeof joinSchema>;

export default function JoinCommunityPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug || "";
  const { toast } = useToast();

  const communities = useBlocorexStore((s) => s.communities);
  const currentUser = useBlocorexStore((s) => s.currentUser);
  const submitJoinRequest = useBlocorexStore((s) => s.submitJoinRequest);

  const [submittedRequest, setSubmittedRequest] = useState<JoinRequest | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const community = useMemo(
    () => communities.find((c) => c.slug === slug),
    [communities, slug]
  );

  const { register, handleSubmit } = useForm<JoinFormValues>({
    defaultValues: {
      applicantName: currentUser?.name || "",
      contact: currentUser?.phone || currentUser?.email || "",
      reason: "",
      consentAccepted: true,
    },
  });

  if (!community || community.status !== "approved") {
    return (
      <div className="min-h-screen pt-32 px-4 text-center">
        <p className="text-sm text-[var(--ink-500)]">
          Komunitas ini belum disetujui sehingga belum dapat menerima pengajuan anggota.
        </p>
        <Link href="/komunitas" className="text-sm font-bold text-[var(--brand-600)] mt-3 block">
          Kembali ke Direktori
        </Link>
      </div>
    );
  }

  const onSubmit = (rawValues: JoinFormValues) => {
    const parsed = joinSchema.safeParse(rawValues);
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message || "Mohon periksa kembali isian formulir");
      return;
    }
    setFormError(null);
    const created = submitJoinRequest({
      communityId: community.id,
      communitySlug: community.slug,
      communityName: community.name,
      applicantName: parsed.data.applicantName.trim(),
      contact: parsed.data.contact.trim(),
      reason: parsed.data.reason.trim(),
      consentAccepted: true,
    });
    setSubmittedRequest(created);
    toast("Permintaan bergabung berhasil dikirim!", "success");
  };

  return (
    <div className="min-h-screen pt-24 md:pt-28 pb-16 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto">
        <Link
          href={`/komunitas/${community.slug}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-500)] hover:text-[var(--brand-600)] mb-5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Profil {community.name}</span>
        </Link>

        {submittedRequest ? (
          <div className="card-surface rounded-[28px] p-7 sm:p-9 text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-[var(--emerald-50)] text-[var(--emerald-600)] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <Chip variant="amber" size="md">
              Status: Menunggu Tinjauan Pengurus
            </Chip>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[var(--brand-950)]">
              Permintaan Bergabung Terkirim!
            </h1>
            <p className="text-sm text-[var(--ink-700)] max-w-md mx-auto leading-relaxed">
              Data pengajuanmu atas nama{" "}
              <strong className="text-[var(--brand-950)]">
                {submittedRequest.applicantName}
              </strong>{" "}
              telah masuk ke dashboard pengurus{" "}
              <strong className="text-[var(--brand-950)]">{community.name}</strong>. Pengurus akan
              menghubungimu melalui <strong>{submittedRequest.contact}</strong>.
            </p>

            <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
              <Link
                href={`/komunitas/${community.slug}`}
                className="px-5 py-2.5 rounded-xl bg-[var(--brand-600)] text-white text-sm font-semibold hover:bg-[var(--brand-700)] transition-colors"
              >
                Kembali ke halaman komunitas
              </Link>
              <Link
                href="/komunitas"
                className="px-5 py-2.5 rounded-xl bg-white border border-[var(--line-300)] text-[var(--brand-950)] text-sm font-medium hover:bg-[var(--bg-muted)] transition-colors"
              >
                Cari komunitas lain
              </Link>
            </div>
          </div>
        ) : (
          <div className="card-surface rounded-3xl p-6 sm:p-8">
            <div className="pb-5 border-b border-[var(--line-200)]">
              <h1 className="font-display font-bold text-2xl sm:text-3xl text-[var(--brand-950)]">
                Bergabung ke {community.name}
              </h1>
              <p className="text-xs sm:text-sm text-[var(--ink-500)] mt-1.5">
                Kec. {community.district}, Pekanbaru · {community.scheduleSummary}
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5">
              {formError && (
                <div className="p-3.5 rounded-xl bg-[var(--rose-50)] border border-[var(--rose-100)] text-xs font-semibold text-[var(--rose-600)]">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-[var(--brand-950)] mb-1.5">
                  Nama Lengkap *
                </label>
                <Input
                  {...register("applicantName")}
                  placeholder="Contoh: Aditya Pratama"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--brand-950)] mb-1.5">
                  Kontak untuk Tindak Lanjut (WhatsApp atau Email) *
                </label>
                <Input
                  {...register("contact")}
                  placeholder="Contoh: 0812-xxxx-xxxx atau email@kampus.ac.id"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--brand-950)] mb-1.5">
                  Alasan Singkat / Minat Kontribusi *
                </label>
                <textarea
                  rows={4}
                  {...register("reason")}
                  required
                  placeholder="Ceritakan secara singkat ketertarikanmu mengikuti kegiatan komunitas ini..."
                  className="w-full p-3.5 rounded-[var(--radius-input)] bg-white border border-[var(--line-200)] text-sm text-[var(--ink-900)] placeholder:text-[var(--ink-400)] focus:border-[var(--brand-600)] focus:outline-none focus:ring-3 focus:ring-[var(--brand-600)]/15"
                />
              </div>

              <div className="rounded-2xl bg-[var(--bg-canvas)] border border-[var(--line-200)] p-4 space-y-2.5">
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[var(--brand-600)] shrink-0 mt-0.5" />
                  <p className="text-xs text-[var(--ink-700)] leading-relaxed">
                    Data ini hanya dikirim ke pengurus <strong>{community.name}</strong> agar mereka
                    bisa menghubungimu terkait keanggotaan, dan tidak dibagikan ke pihak lain.
                  </p>
                </div>

                <label className="flex items-center gap-2.5 pt-1 cursor-pointer">
                  <input
                    type="checkbox"
                    {...register("consentAccepted")}
                    className="w-4 h-4 rounded accent-[var(--brand-600)]"
                  />
                  <span className="text-xs font-medium text-[var(--brand-950)]">
                    Saya setuju data di atas diteruskan ke pengurus komunitas ini.
                  </span>
                </label>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <Link
                  href={`/komunitas/${community.slug}`}
                  className="px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-[var(--ink-700)] hover:bg-[var(--bg-muted)]"
                >
                  Batal
                </Link>
                <Button type="submit" variant="primary" size="lg">
                  <UserPlus className="w-4 h-4" />
                  <span>Kirim Permintaan Bergabung</span>
                </Button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
