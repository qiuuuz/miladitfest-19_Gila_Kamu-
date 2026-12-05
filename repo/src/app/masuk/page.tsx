"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, LogOut } from "lucide-react";
import { useBlocorexStore } from "@/lib/blocorex-store";
import { useStoreHydrated } from "@/lib/use-hydrated";
import { SEED_USERS } from "@/lib/seed-data";
import {
  getRoleLabel,
  isCommunityAdminRole,
  isPlatformStaffRole,
  type UserRole,
} from "@/domain/types";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { BlocorexLogo } from "@/components/layout/BlocorexLogo";
import { cn } from "@/lib/utils";

const STAFF_EMAILS = new Set(
  SEED_USERS.filter((u) => isPlatformStaffRole(u.role)).map((u) => u.email.toLowerCase())
);

export default function MasukPage() {
  const router = useRouter();
  const hydrated = useStoreHydrated();
  const { toast } = useToast();

  const currentUser = useBlocorexStore((s) => s.currentUser);
  const loginWithEmail = useBlocorexStore((s) => s.loginWithEmail);
  const loginPlatformStaff = useBlocorexStore((s) => s.loginPlatformStaff);
  const logout = useBlocorexStore((s) => s.logout);

  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("member");
  const [error, setError] = useState<string | null>(null);

  const activeUser = hydrated ? currentUser : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) return;

    const isRegisteredStaffEmail = STAFF_EMAILS.has(normalizedEmail);

    if (mode === "register" && isRegisteredStaffEmail) {
      setError("Email ini sudah terdaftar di sistem. Silakan masuk melalui tab Masuk.");
      return;
    }

    if (isRegisteredStaffEmail) {
      const staff = loginPlatformStaff(normalizedEmail, password);
      if (!staff) {
        setError("Kata sandi tidak sesuai untuk akun pengelola website.");
        return;
      }
      toast(`Masuk sebagai ${getRoleLabel(staff.role)}`, "success");
      router.push("/admin");
      return;
    }

    const loggedIn = loginWithEmail(
      normalizedEmail,
      mode === "register" ? name : undefined,
      mode === "register" ? role : "member"
    );
    toast(`Masuk sebagai ${getRoleLabel(loggedIn.role)}`, "success");

    if (isCommunityAdminRole(loggedIn.role)) {
      router.push("/dashboard");
    } else {
      router.push("/komunitas");
    }
  };

  return (
    <div className="min-h-screen pt-24 md:pt-28 pb-16 px-4 sm:px-6 flex items-start justify-center">
      <div className="w-full max-w-md bg-white border border-[var(--line-200)] rounded-3xl p-6 sm:p-8 shadow-xs">
        <BlocorexLogo className="mb-5" />

        <h1 className="font-display font-bold text-2xl text-[var(--brand-950)]">
          {mode === "login" ? "Masuk ke akunmu" : "Buat akun baru"}
        </h1>
        <p className="text-sm text-[var(--ink-500)] mt-1">
          {mode === "login"
            ? "Masuk menggunakan email yang terdaftar untuk mengakses akunmu."
            : "Pilih apakah kamu ingin mencari komunitas atau mendaftarkan komunitas baru."}
        </p>

        {activeUser && (
          <div className="mt-4 p-3.5 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--line-200)] flex items-center justify-between gap-3">
            <div className="text-xs min-w-0">
              <div className="font-semibold text-[var(--brand-950)] truncate">
                {activeUser.name} ·{" "}
                <span className="text-[var(--brand-600)]">{getRoleLabel(activeUser.role)}</span>
              </div>
              <div className="text-[var(--ink-500)] truncate">{activeUser.email}</div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {isPlatformStaffRole(activeUser.role) && (
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => router.push("/admin")}
                >
                  Panel
                </Button>
              )}
              {isCommunityAdminRole(activeUser.role) && (
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => router.push("/dashboard")}
                >
                  Dashboard
                </Button>
              )}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  logout();
                  toast("Berhasil keluar", "info");
                }}
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Keluar</span>
              </Button>
            </div>
          </div>
        )}

        <div className="mt-5 grid grid-cols-2 gap-1 p-1 rounded-xl bg-[var(--bg-muted)]">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError(null);
            }}
            className={cn(
              "py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer",
              mode === "login"
                ? "bg-white text-[var(--brand-950)] shadow-2xs"
                : "text-[var(--ink-500)]"
            )}
          >
            Masuk
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError(null);
            }}
            className={cn(
              "py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer",
              mode === "register"
                ? "bg-white text-[var(--brand-950)] shadow-2xs"
                : "text-[var(--ink-500)]"
            )}
          >
            Daftar baru
          </button>
        </div>

        {error && (
          <p className="mt-4 text-xs font-medium text-[var(--rose-600)] bg-[var(--rose-50)] border border-[var(--rose-100)] rounded-xl p-3">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {mode === "register" && (
            <>
              <div>
                <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1.5">
                  Tujuan utama
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole("member")}
                    className={cn(
                      "p-3 rounded-xl border text-left text-xs transition-colors cursor-pointer",
                      role === "member"
                        ? "border-[var(--brand-600)] bg-[var(--brand-50)] text-[var(--brand-950)] font-semibold"
                        : "border-[var(--line-200)] text-[var(--ink-700)]"
                    )}
                  >
                    Cari komunitas
                    <span className="block text-[11px] font-normal text-[var(--ink-500)] mt-0.5">
                      Ikut kegiatan &amp; gabung
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole("community_admin")}
                    className={cn(
                      "p-3 rounded-xl border text-left text-xs transition-colors cursor-pointer",
                      isCommunityAdminRole(role)
                        ? "border-[var(--brand-600)] bg-[var(--brand-50)] text-[var(--brand-950)] font-semibold"
                        : "border-[var(--line-200)] text-[var(--ink-700)]"
                    )}
                  >
                    Pengurus komunitas
                    <span className="block text-[11px] font-normal text-[var(--ink-500)] mt-0.5">
                      Kelola profil, event &amp; anggota
                    </span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1.5">
                  Nama lengkap
                </label>
                <Input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nama lengkapmu"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1.5">
              Email
            </label>
            <Input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              autoComplete="username"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1.5">
              Kata sandi
            </label>
            <Input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
            />
          </div>

          <Button type="submit" variant="primary" className="w-full h-11">
            <span>{mode === "login" ? "Masuk" : "Daftar"}</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </form>

        <div className="mt-6 pt-5 border-t border-[var(--line-200)] flex items-center justify-between text-xs text-[var(--ink-500)]">
          <span>Hanya ingin melihat-lihat dulu?</span>
          <Link href="/komunitas" className="font-semibold text-[var(--ink-700)] hover:underline">
            Jelajahi tanpa akun
          </Link>
        </div>
      </div>
    </div>
  );
}
