"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BlocorexLogo } from "./BlocorexLogo";
import { InstallAppButton } from "@/components/pwa/InstallAppButton";

export const Footer: React.FC = () => {
  const pathname = usePathname();

  if (pathname.startsWith("/admin")) return null;

  return (
    <footer className="relative z-20 border-t border-[var(--line-200)] bg-white mt-auto pb-20 md:pb-0">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-8">
          <div className="max-w-sm space-y-3">
            <BlocorexLogo />
            <p className="text-sm text-[var(--ink-700)] leading-relaxed">
              Tempat menemukan komunitas lokal di Pekanbaru dan mulai ikut berkegiatan.
            </p>
          </div>

          <div className="flex gap-12 text-sm">
            <ul className="space-y-2 text-[var(--ink-700)]">
              <li>
                <Link href="/komunitas" className="hover:text-[var(--brand-600)]">
                  Komunitas
                </Link>
              </li>
              <li>
                <Link href="/event" className="hover:text-[var(--brand-600)]">
                  Event
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-[var(--brand-600)]">
                  FAQ
                </Link>
              </li>
            </ul>
            <ul className="space-y-2 text-[var(--ink-700)]">
              <li>
                <Link href="/masuk" className="hover:text-[var(--brand-600)]">
                  Masuk
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[var(--brand-600)]">
                  Untuk pengurus
                </Link>
              </li>
              <li>
                <InstallAppButton variant="compact" />
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-[var(--line-200)] flex flex-col sm:flex-row justify-between gap-2 text-xs text-[var(--ink-500)]">
          <span>© 2026 BlocoreX, Pekanbaru</span>
          <span>Tim Gila Kamu?, Universitas Muhammadiyah Riau</span>
        </div>
      </div>
    </footer>
  );
};
