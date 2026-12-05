"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, RotateCcw } from "lucide-react";
import { useBlocorexStore } from "@/lib/blocorex-store";
import { useStoreHydrated } from "@/lib/use-hydrated";
import { getRoleLabel, isPlatformStaffRole } from "@/domain/types";
import { useToast } from "@/components/ui/Toast";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const hydrated = useStoreHydrated();
  const { toast } = useToast();
  const currentUser = useBlocorexStore((s) => s.currentUser);
  const logout = useBlocorexStore((s) => s.logout);
  const resetDemoData = useBlocorexStore((s) => s.resetDemoData);

  const isStaff = Boolean(currentUser && isPlatformStaffRole(currentUser.role));

  useEffect(() => {
    if (hydrated && !isStaff) {
      router.replace("/masuk");
    }
  }, [hydrated, isStaff, router]);

  if (!hydrated || !currentUser || !isPlatformStaffRole(currentUser.role)) {
    return <div className="min-h-screen bg-[var(--bg-canvas)]" />;
  }

  const canResetData = currentUser.role === "admin" || currentUser.role === "developer";

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)]">
      <header className="sticky top-0 z-30 bg-[var(--brand-950)] text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="/images/blocorex-logo.png"
              alt="BlocoreX"
              className="w-6 h-6 object-contain shrink-0"
            />
            <span className="font-display font-bold">
              Blocore<span className="text-[var(--brand-400)]">X</span>
            </span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-white/15 font-medium truncate">
              {getRoleLabel(currentUser.role)}
            </span>
          </div>

          <div className="flex items-center gap-1 text-xs sm:text-sm">
            <Link
              href="/"
              className="px-3 py-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10"
            >
              Lihat situs
            </Link>
            {canResetData && (
              <button
                type="button"
                onClick={() => {
                  resetDemoData();
                  toast("Data contoh dikembalikan", "success");
                }}
                className="px-3 py-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Reset data</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                logout();
                toast("Keluar dari Panel Admin", "info");
                router.push("/masuk");
              }}
              className="px-3 py-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </header>
      {children}
    </div>
  );
}
