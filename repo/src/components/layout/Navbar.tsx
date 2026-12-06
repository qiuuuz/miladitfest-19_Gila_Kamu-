"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Calendar, ChevronDown, Compass, HelpCircle, Home, LogOut, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { BlocorexLogo } from "./BlocorexLogo";
import { useBlocorexStore } from "@/lib/blocorex-store";
import { useStoreHydrated } from "@/lib/use-hydrated";
import { getRoleLabel, isCommunityAdminRole, isPlatformStaffRole } from "@/domain/types";

const NAV_ITEMS = [
  { href: "/", label: "HOME", match: (p: string) => p === "/" },
  { href: "/komunitas", label: "COMMUNITY", match: (p: string) => p.startsWith("/komunitas") },
  { href: "/event", label: "EVENT", match: (p: string) => p.startsWith("/event") },
  { href: "/faq", label: "FAQ", match: (p: string) => p.startsWith("/faq") },
];

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const hydrated = useStoreHydrated();
  const currentUser = useBlocorexStore((s) => s.currentUser);
  const logout = useBlocorexStore((s) => s.logout);
  const [menuOpen, setMenuOpen] = useState(false);

  if (pathname.startsWith("/admin")) return null;

  const user = hydrated ? currentUser : null;
  const isOrganizer = isCommunityAdminRole(user?.role);
  const isStaff = isPlatformStaffRole(user?.role);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    router.push("/");
  };

  return (
    <>
      <header className="fixed top-4 left-0 right-0 z-30 hidden md:flex justify-center px-6 pointer-events-none">
        <nav
          aria-label="Navigasi utama"
          className="pointer-events-auto flex items-center justify-between gap-6 px-6 py-3 rounded-2xl max-w-6xl w-full bg-white/90 backdrop-blur-md border border-[var(--line-200)] shadow-sm"
        >
          <Link href="/" aria-label="BlocoreX beranda">
            <BlocorexLogo />
          </Link>

          <div className="flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const active = item.match(pathname);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "px-4 py-2 text-sm tracking-wide transition-colors",
                    active
                      ? "text-[var(--brand-600)] font-semibold"
                      : "text-[var(--brand-950)] hover:text-[var(--brand-600)]"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}

            <div className="relative ml-3">
              {user ? (
                <>
                  <button
                    type="button"
                    onClick={() => setMenuOpen((v) => !v)}
                    className="inline-flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-full border border-[var(--line-200)] hover:border-[var(--brand-400)] text-sm font-medium text-[var(--brand-950)] transition-colors cursor-pointer"
                  >
                    {user.avatarUrl ? (
                      <img
                        src={user.avatarUrl}
                        alt={user.name}
                        className="w-6 h-6 rounded-full object-cover border border-[var(--line-200)]"
                      />
                    ) : (
                      <span className="w-6 h-6 rounded-full bg-[var(--brand-600)] text-white text-[11px] font-bold flex items-center justify-center uppercase">
                        {user.name.slice(0, 1)}
                      </span>
                    )}
                    <span className="max-w-[120px] truncate">{user.name.split(" ")[0]}</span>
                    <ChevronDown className="w-4 h-4 text-[var(--ink-500)]" />
                  </button>

                  {menuOpen && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                      <div className="absolute right-0 top-12 z-20 w-56 rounded-xl bg-white border border-[var(--line-200)] shadow-lg py-1.5">
                        <div className="px-4 py-2 border-b border-[var(--line-200)]">
                          <div className="text-sm font-semibold text-[var(--brand-950)] truncate">
                            {user.name}
                          </div>
                          <div className="text-xs text-[var(--ink-500)] truncate">{user.email}</div>
                          <div className="text-[11px] font-semibold text-[var(--brand-600)] mt-0.5">
                            {getRoleLabel(user.role)}
                          </div>
                        </div>
                        <Link
                          href="/profil"
                          onClick={() => setMenuOpen(false)}
                          className="block px-4 py-2 text-sm text-[var(--ink-900)] hover:bg-[var(--bg-muted)]"
                        >
                          Profil &amp; Aktivitas
                        </Link>
                        {isOrganizer && (
                          <Link
                            href="/dashboard"
                            onClick={() => setMenuOpen(false)}
                            className="block px-4 py-2 text-sm text-[var(--ink-900)] hover:bg-[var(--bg-muted)]"
                          >
                            Kelola komunitas
                          </Link>
                        )}
                        {isStaff && (
                          <Link
                            href="/admin"
                            onClick={() => setMenuOpen(false)}
                            className="block px-4 py-2 text-sm text-[var(--ink-900)] hover:bg-[var(--bg-muted)]"
                          >
                            Panel Admin
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-full text-left px-4 py-2 text-sm text-[var(--ink-900)] hover:bg-[var(--bg-muted)] inline-flex items-center gap-2 cursor-pointer"
                        >
                          <LogOut className="w-4 h-4 text-[var(--ink-500)]" />
                          <span>Keluar</span>
                        </button>
                      </div>
                    </>
                  )}
                </>
              ) : (
                <Link
                  href="/masuk"
                  className="px-5 py-2 rounded-full text-sm font-semibold bg-[var(--brand-600)] text-white hover:bg-[var(--brand-700)] transition-colors"
                >
                  Masuk
                </Link>
              )}
            </div>
          </div>
        </nav>
      </header>

      <header className="fixed top-0 left-0 right-0 z-30 flex md:hidden items-center justify-between px-4 py-3 bg-white/95 backdrop-blur-md border-b border-[var(--line-200)]">
        <Link href="/" aria-label="BlocoreX beranda">
          <BlocorexLogo />
        </Link>
        <Link
          href={user ? "/profil" : "/masuk"}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-[var(--brand-600)] text-white"
        >
          {user?.avatarUrl && (
            <img
              src={user.avatarUrl}
              alt={user.name}
              className="w-4 h-4 rounded-full object-cover"
            />
          )}
          <span>{user ? user.name.split(" ")[0] : "Masuk"}</span>
        </Link>
      </header>

      <nav
        aria-label="Navigasi seluler"
        className="fixed bottom-0 left-0 right-0 z-30 flex md:hidden items-center justify-around py-1.5 bg-white/95 backdrop-blur-md border-t border-[var(--line-200)]"
      >
        {[
          { href: "/", label: "Beranda", icon: Home, active: pathname === "/" },
          {
            href: "/komunitas",
            label: "Komunitas",
            icon: Compass,
            active: pathname.startsWith("/komunitas"),
          },
          { href: "/event", label: "Event", icon: Calendar, active: pathname.startsWith("/event") },
          { href: "/faq", label: "FAQ", icon: HelpCircle, active: pathname.startsWith("/faq") },
          {
            href: user ? "/profil" : "/masuk",
            label: user ? "Profil" : "Akun",
            icon: User,
            active:
              pathname.startsWith("/profil") ||
              pathname.startsWith("/masuk") ||
              pathname.startsWith("/dashboard"),
          },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <Link
              key={tab.label}
              href={tab.href}
              className={cn(
                "flex flex-col items-center gap-0.5 p-1.5 min-w-[56px] text-[10px] font-medium transition-colors",
                tab.active ? "text-[var(--brand-600)]" : "text-[var(--ink-500)]"
              )}
            >
              <Icon className="w-5 h-5" />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
};
