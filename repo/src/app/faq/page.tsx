"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronDown, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

const FAQ_ITEMS = [
  {
    q: "Apa itu BlocoreX dan mengapa dimulai dari Kota Pekanbaru?",
    a: "BlocoreX adalah platform web penemuan dan partisipasi komunitas lokal (SDG 11 — Sustainable Cities and Communities). Pengembangan dimulai secara terfokus di Kota Pekanbaru agar kebutuhan masyarakat dan pengurus komunitas lokal dapat diuji serta divalidasi langsung sebelum diperluas ke wilayah lain.",
  },
  {
    q: "Apakah BlocoreX menggantikan GIS Kesbangpol atau SIOMANTAP Pemerintah Kota Pekanbaru?",
    a: "Tidak. GIS Kesbangpol dan SIOMANTAP memiliki fungsi resmi pendataan, pendaftaran, dan pelaporan organisasi kemasyarakatan pemerintah daerah. BlocoreX melengkapi ekosistem yang ada dari sisi pengalaman masyarakat dalam menemukan komunitas sesuai minat, mempelajari aktivitas, dan memulai partisipasi.",
  },
  {
    q: "Apakah status 'Disetujui' di BlocoreX berarti pengakuan legalitas pemerintah?",
    a: "Bukan. Status komunitas yang disetujui oleh administrator BlocoreX hanya menunjukkan bahwa kelengkapan profil, jadwal kegiatan, dan kontak pengurus telah melalui pemeriksaan internal platform demi kenyamanan pengguna.",
  },
  {
    q: "Bagaimana cara saya bergabung dengan komunitas lokal?",
    a: "Buka halaman Direktori Komunitas, pilih komunitas yang sesuai minat dan kecamatanmu, pelajari profil serta kegiatannya, lalu tekan tombol 'Gabung Komunitas'. Isi nama, kontak tindak lanjut, dan alasan singkat. Pengurus akan menerima pengajuanmu langsung di Dashboard Pengurus.",
  },
  {
    q: "Bagaimana perlindungan data pribadi pengguna di BlocoreX?",
    a: "Mengacu pada prinsip pelindungan data pribadi (UU Nomor 27 Tahun 2022 tentang PDP), BlocoreX menerapkan pengumpulan data minimum, kejelasan tujuan pengumpulan, serta pembatasan akses berbasis peran. Data pengajuan bergabung hanya digunakan oleh pengurus komunitas tujuan untuk tindak lanjut keanggotaan dan tidak pernah diperjualbelikan.",
  },
  {
    q: "Bagaimana pengurus mendaftarkan komunitasnya ke BlocoreX?",
    a: "Pengurus dapat masuk melalui menu Pengurus (/dashboard), mengisi pengajuan profil komunitas beserta visi-misi, lokasi aktivitas, dan kontak resmi. Setelah ditinjau dan disetujui Administrator, profil komunitas akan tampil di direktori publik dan pengurus dapat memublikasikan agenda kegiatan.",
  },
];

export default function FaqPage() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="min-h-screen pt-24 md:pt-28 pb-16 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-[var(--brand-950)]">
            Pertanyaan umum
          </h1>
          <p className="text-sm sm:text-base text-[var(--ink-700)] mt-2">
            Jawaban singkat seputar cara mencari, bergabung, dan mendaftarkan komunitas di BlocoreX.
          </p>
        </div>

        <div className="space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={idx} className="card-surface rounded-2xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="w-full px-5 sm:px-6 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                >
                  <span className="font-display font-bold text-sm sm:text-base text-[var(--brand-950)]">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={cn(
                      "w-5 h-5 text-[var(--brand-600)] shrink-0 transition-transform",
                      isOpen && "rotate-180"
                    )}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 sm:px-6 pb-5 pt-0 text-xs sm:text-sm text-[var(--ink-700)] leading-relaxed border-t border-[var(--line-200)]/60">
                    <div className="pt-3">{item.a}</div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-8 p-6 rounded-3xl bg-[var(--brand-50)] border border-[var(--brand-200)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-6 h-6 text-[var(--brand-600)] shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display font-bold text-sm sm:text-base text-[var(--brand-950)]">
                Ingin Mendaftarkan Komunitas Lokalmu?
              </h2>
              <p className="text-xs sm:text-sm text-[var(--ink-700)] mt-0.5">
                Layanan dasar BlocoreX gratis bagi komunitas lokal di Kota Pekanbaru.
              </p>
            </div>
          </div>
          <Link
            href="/dashboard"
            className="px-5 py-2.5 rounded-full bg-[var(--brand-600)] text-white text-xs sm:text-sm font-semibold hover:bg-[var(--brand-700)] shrink-0"
          >
            Buka Dashboard Pengurus
          </Link>
        </div>
      </div>
    </div>
  );
}
