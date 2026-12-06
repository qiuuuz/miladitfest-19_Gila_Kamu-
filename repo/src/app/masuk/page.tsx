"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, LogOut } from "lucide-react";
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
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { BlocorexLogo } from "@/components/layout/BlocorexLogo";
import { cn } from "@/lib/utils";

const STAFF_EMAILS = new Set(
  SEED_USERS.filter((u) => isPlatformStaffRole(u.role)).map((u) => u.email.toLowerCase())
);

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";

interface GoogleTokenResponse {
  access_token?: string;
  error?: string;
}

interface GoogleOAuthWindow extends Window {
  google?: {
    accounts?: {
      oauth2?: {
        initTokenClient: (config: {
          client_id: string;
          scope: string;
          callback: (resp: GoogleTokenResponse) => void;
        }) => { requestAccessToken: () => void };
      };
    };
  };
}

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 0 0 0 10.76l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

function loadGoogleGsiScript(): Promise<void> {
  if (typeof window === "undefined") return Promise.reject(new Error("SSR"));
  const w = window as GoogleOAuthWindow;
  if (w.google?.accounts?.oauth2) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://accounts.google.com/gsi/client"]'
    );
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject(new Error("Gagal memuat Google Sign-In")));
      return;
    }
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Gagal memuat Google Sign-In"));
    document.head.appendChild(script);
  });
}

export default function MasukPage() {
  const router = useRouter();
  const hydrated = useStoreHydrated();
  const { toast } = useToast();

  const currentUser = useBlocorexStore((s) => s.currentUser);
  const registeredUsers = useBlocorexStore((s) => s.registeredUsers);
  const loginWithEmail = useBlocorexStore((s) => s.loginWithEmail);
  const loginWithGoogle = useBlocorexStore((s) => s.loginWithGoogle);
  const loginPlatformStaff = useBlocorexStore((s) => s.loginPlatformStaff);
  const logout = useBlocorexStore((s) => s.logout);

  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("member");
  const [error, setError] = useState<string | null>(null);

  // State Google Sign-In / Register
  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleModalOpen, setGoogleModalOpen] = useState(false);
  const [googleEmail, setGoogleEmail] = useState("");
  const [googleName, setGoogleName] = useState("");
  const [googleModalError, setGoogleModalError] = useState<string | null>(null);

  const activeUser = hydrated ? currentUser : null;
  const savedGoogleAccounts = hydrated
    ? registeredUsers.filter((u) => u.authProvider === "google")
    : [];

  const finishGoogleAuth = (profile: { email: string; name?: string; avatarUrl?: string }) => {
    const normalized = profile.email.trim().toLowerCase();
    if (!normalized || !normalized.includes("@")) {
      setGoogleModalError("Masukkan alamat email Google yang valid.");
      return;
    }
    if (STAFF_EMAILS.has(normalized)) {
      setGoogleModalError(
        "Akun pengelola website harus masuk menggunakan email dan kata sandi."
      );
      return;
    }

    const loggedIn = loginWithGoogle({
      email: normalized,
      name: profile.name?.trim() || undefined,
      avatarUrl: profile.avatarUrl,
      requestedRole: mode === "register" ? role : "member",
    });

    setGoogleModalOpen(false);
    setGoogleLoading(false);
    toast(
      mode === "register"
        ? `Akun Google terdaftar sebagai ${getRoleLabel(loggedIn.role)}`
        : `Masuk dengan Google sebagai ${getRoleLabel(loggedIn.role)}`,
      "success"
    );

    if (isCommunityAdminRole(loggedIn.role)) {
      router.push("/dashboard");
    } else {
      router.push("/komunitas");
    }
  };

  const handleGoogleTrigger = async () => {
    setError(null);
    setGoogleModalError(null);

    if (GOOGLE_CLIENT_ID) {
      setGoogleLoading(true);
      try {
        await loadGoogleGsiScript();
        const w = window as GoogleOAuthWindow;
        const oauth2 = w.google?.accounts?.oauth2;
        if (!oauth2) throw new Error("Google OAuth tidak tersedia");
        const tokenClient = oauth2.initTokenClient({
          client_id: GOOGLE_CLIENT_ID,
          scope: "openid email profile",
          callback: async (resp) => {
            if (!resp.access_token || resp.error) {
              setGoogleLoading(false);
              setError("Autentikasi Google dibatalkan atau gagal.");
              return;
            }
            try {
              const infoRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
                headers: { Authorization: `Bearer ${resp.access_token}` },
              });
              const info = (await infoRes.json()) as {
                email?: string;
                name?: string;
                picture?: string;
              };
              if (!info.email) throw new Error("Email Google tidak ditemukan");
              finishGoogleAuth({
                email: info.email,
                name: info.name,
                avatarUrl: info.picture,
              });
            } catch {
              setGoogleLoading(false);
              setError("Gagal mengambil profil akun Google.");
            }
          },
        });
        tokenClient.requestAccessToken();
        return;
      } catch {
        setGoogleLoading(false);
        setError("Gagal menghubungkan ke Google Sign-In. Coba lagi.");
        return;
      }
    }

    // Mode interaktif saat NEXT_PUBLIC_GOOGLE_CLIENT_ID belum dikonfigurasi
    setGoogleEmail(email || "");
    setGoogleName(name || "");
    setGoogleModalOpen(true);
  };

  const handleGoogleModalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setGoogleModalError(null);
    const normalized = googleEmail.trim().toLowerCase();
    if (!normalized || !normalized.includes("@")) {
      setGoogleModalError("Masukkan email Google yang valid (contoh: nama@gmail.com).");
      return;
    }
    if (STAFF_EMAILS.has(normalized)) {
      setGoogleModalError(
        "Akun pengelola website harus masuk menggunakan email dan kata sandi."
      );
      return;
    }
    setGoogleLoading(true);
    window.setTimeout(() => {
      finishGoogleAuth({
        email: normalized,
        name: googleName.trim() || undefined,
      });
    }, 500);
  };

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

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-[var(--line-200)]" />
          <span className="text-[11px] font-medium text-[var(--ink-400)] uppercase tracking-wider">
            atau
          </span>
          <div className="h-px flex-1 bg-[var(--line-200)]" />
        </div>

        <button
          type="button"
          disabled={googleLoading}
          onClick={handleGoogleTrigger}
          className="w-full h-11 px-4 rounded-xl bg-white border border-[var(--line-200)] hover:border-[var(--brand-400)] hover:bg-[var(--bg-canvas)] text-sm font-semibold text-[var(--brand-950)] inline-flex items-center justify-center gap-2.5 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed shadow-2xs"
        >
          {googleLoading ? (
            <Loader2 className="w-4 h-4 animate-spin text-[var(--brand-600)]" />
          ) : (
            <GoogleIcon className="w-4 h-4 shrink-0" />
          )}
          <span>
            {mode === "login" ? "Masuk dengan Google" : "Daftar dengan Google"}
          </span>
        </button>

        <div className="mt-6 pt-5 border-t border-[var(--line-200)] flex items-center justify-between text-xs text-[var(--ink-500)]">
          <span>Hanya ingin melihat-lihat dulu?</span>
          <Link href="/komunitas" className="font-semibold text-[var(--ink-700)] hover:underline">
            Jelajahi tanpa akun
          </Link>
        </div>
      </div>

      {/* Modal Pilih / Hubungkan Akun Google */}
      <Modal
        isOpen={googleModalOpen}
        onClose={() => {
          if (!googleLoading) setGoogleModalOpen(false);
        }}
        title={mode === "login" ? "Masuk dengan Google" : "Daftar dengan Google"}
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--line-200)]">
            <div className="w-9 h-9 rounded-full bg-white border border-[var(--line-200)] flex items-center justify-center shrink-0">
              <GoogleIcon className="w-5 h-5" />
            </div>
            <div className="text-xs">
              <div className="font-bold text-[var(--brand-950)]">
                Lanjutkan ke BlocoreX
              </div>
              <div className="text-[var(--ink-500)]">
                {mode === "register"
                  ? `Mendaftar sebagai ${isCommunityAdminRole(role) ? "Pengurus Komunitas" : "Anggota / Pencari Komunitas"}`
                  : "Pilih akun Google yang tersimpan atau masukkan email Google kamu."}
              </div>
            </div>
          </div>

          {savedGoogleAccounts.length > 0 && (
            <div className="space-y-2">
              <div className="text-[11px] font-semibold text-[var(--ink-500)] uppercase tracking-wider">
                Akun Google tersimpan
              </div>
              <div className="space-y-1.5">
                {savedGoogleAccounts.map((acc) => (
                  <button
                    key={acc.id}
                    type="button"
                    disabled={googleLoading}
                    onClick={() =>
                      finishGoogleAuth({
                        email: acc.email,
                        name: acc.name,
                        avatarUrl: acc.avatarUrl,
                      })
                    }
                    className="w-full p-3 rounded-xl bg-white border border-[var(--line-200)] hover:border-[var(--brand-400)] hover:bg-[var(--brand-50)]/40 transition-all flex items-center justify-between gap-3 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-full bg-[var(--brand-600)] text-white text-xs font-bold flex items-center justify-center shrink-0 uppercase">
                        {acc.name.slice(0, 1)}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[var(--brand-950)] truncate">
                          {acc.name}
                        </div>
                        <div className="text-[11px] text-[var(--ink-500)] truncate">
                          {acc.email}
                        </div>
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold text-[var(--brand-600)] shrink-0">
                      {getRoleLabel(acc.role)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {googleModalError && (
            <p className="text-xs font-medium text-[var(--rose-600)] bg-[var(--rose-50)] border border-[var(--rose-100)] rounded-xl p-3">
              {googleModalError}
            </p>
          )}

          <form onSubmit={handleGoogleModalSubmit} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                Email Google *
              </label>
              <Input
                type="email"
                required
                value={googleEmail}
                onChange={(e) => setGoogleEmail(e.target.value)}
                placeholder="nama@gmail.com"
              />
            </div>

            {mode === "register" && (
              <div>
                <label className="block text-xs font-semibold text-[var(--brand-950)] mb-1">
                  Nama tampilan Google *
                </label>
                <Input
                  required
                  value={googleName}
                  onChange={(e) => setGoogleName(e.target.value)}
                  placeholder="Nama lengkap sesuai akun Google"
                />
              </div>
            )}

            <div className="flex justify-end gap-2 pt-1">
              <Button
                type="button"
                variant="ghost"
                disabled={googleLoading}
                onClick={() => setGoogleModalOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit" variant="primary" disabled={googleLoading}>
                {googleLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Memverifikasi...</span>
                  </>
                ) : (
                  <>
                    <GoogleIcon className="w-4 h-4 bg-white rounded-full p-0.5" />
                    <span>Lanjutkan dengan Google</span>
                  </>
                )}
              </Button>
            </div>
          </form>
        </div>
      </Modal>
    </div>
  );
}
