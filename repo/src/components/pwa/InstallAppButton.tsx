"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Download, Share, Smartphone } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/utils";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

let swRegistered = false;

export const InstallAppButton: React.FC<{
  variant?: "banner" | "compact";
  className?: string;
}> = ({ variant = "banner", className }) => {
  const { toast } = useToast();
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Registrasi Service Worker sekali agar browser Android mengenali BlocoreX sebagai WebAPK
    if ("serviceWorker" in navigator && !swRegistered) {
      swRegistered = true;
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);
    setIsInstalled(standalone);

    const ua = window.navigator.userAgent || "";
    setIsIos(/iPad|iPhone|iPod/i.test(ua));

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      toast("BlocoreX berhasil dipasang sebagai aplikasi!", "success");
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, [toast]);

  const handleInstallClick = async () => {
    if (isInstalled) {
      toast("Aplikasi BlocoreX sudah terpasang di perangkat ini", "info");
      return;
    }

    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setDeferredPrompt(null);
      }
      return;
    }

    setGuideOpen(true);
  };

  return (
    <>
      {variant === "banner" ? (
        <div
          className={cn(
            "mt-6 pt-5 border-t border-[var(--line-200)] flex flex-col sm:flex-row items-center justify-between gap-3 text-left",
            className
          )}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[var(--brand-50)] border border-[var(--brand-200)] text-[var(--brand-600)] flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <div className="font-display font-bold text-sm text-[var(--brand-950)]">
                Pasang BlocoreX di HP (WebAPK)
              </div>
              <div className="text-xs text-[var(--ink-500)]">
                Buka layar penuh seperti aplikasi mobile langsung dari layar utama tanpa unduh APK.
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleInstallClick}
            className={cn(
              "inline-flex items-center gap-2 h-10 px-4 rounded-xl text-xs sm:text-sm font-semibold transition-colors shrink-0 cursor-pointer",
              isInstalled
                ? "bg-[var(--emerald-50)] text-[var(--emerald-600)] border border-[var(--emerald-100)]"
                : "bg-[var(--brand-50)] hover:bg-[var(--brand-100)] text-[var(--brand-700)] border border-[var(--brand-200)]"
            )}
          >
            {isInstalled ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Sudah Terpasang</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>Pasang Aplikasi</span>
              </>
            )}
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={handleInstallClick}
          className={cn(
            "inline-flex items-center gap-1.5 text-sm font-medium text-[var(--brand-600)] hover:text-[var(--brand-700)] transition-colors cursor-pointer",
            className
          )}
        >
          {isInstalled ? (
            <>
              <CheckCircle2 className="w-4 h-4 text-[var(--emerald-600)]" />
              <span className="text-[var(--emerald-600)]">Aplikasi terpasang</span>
            </>
          ) : (
            <>
              <Smartphone className="w-4 h-4" />
              <span>Pasang di HP (WebAPK)</span>
            </>
          )}
        </button>
      )}

      <Modal
        isOpen={guideOpen}
        onClose={() => setGuideOpen(false)}
        title="Pasang BlocoreX sebagai Aplikasi Mobile"
      >
        <div className="space-y-4 text-xs sm:text-sm text-[var(--ink-700)]">
          <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--line-200)]">
            <img
              src="/icons/icon-192.png"
              alt="BlocoreX"
              className="w-11 h-11 rounded-xl border border-[var(--line-200)] bg-white shrink-0"
            />
            <div>
              <div className="font-display font-bold text-sm text-[var(--brand-950)]">
                BlocoreX WebAPK
              </div>
              <div className="text-xs text-[var(--ink-500)]">
                Tampil penuh tanpa address bar browser dan selalu otomatis terbaru.
              </div>
            </div>
          </div>

          {isIos ? (
            <ol className="space-y-2.5 list-decimal pl-5">
              <li>
                Ketuk ikon <strong className="text-[var(--brand-950)]">Bagikan (Share)</strong>{" "}
                <Share className="w-3.5 h-3.5 inline text-[var(--brand-600)] -mt-0.5" /> di bagian
                bawah Safari.
              </li>
              <li>
                Gulir lalu pilih{" "}
                <strong className="text-[var(--brand-950)]">
                  Tambah ke Layar Utama (Add to Home Screen)
                </strong>
                .
              </li>
              <li>
                Ketuk <strong className="text-[var(--brand-950)]">Tambah (Add)</strong> — ikon
                BlocoreX langsung muncul di layar utama iPhone/iPad kamu.
              </li>
            </ol>
          ) : (
            <div className="space-y-3">
              <div className="p-3.5 rounded-2xl bg-white border border-[var(--line-200)] space-y-1.5">
                <div className="font-bold text-xs text-[var(--brand-950)]">
                  Android (Chrome / Edge / Brave)
                </div>
                <ol className="space-y-1 list-decimal pl-4 text-xs text-[var(--ink-700)]">
                  <li>
                    Ketuk menu <strong>titik tiga (⋮)</strong> di pojok kanan atas browser.
                  </li>
                  <li>
                    Pilih <strong>Install app / Tambahkan ke layar utama</strong> lalu konfirmasi{" "}
                    <strong>Install</strong>.
                  </li>
                </ol>
              </div>

              <div className="p-3.5 rounded-2xl bg-white border border-[var(--line-200)] space-y-1.5">
                <div className="font-bold text-xs text-[var(--brand-950)]">
                  iPhone / iPad (Safari)
                </div>
                <ol className="space-y-1 list-decimal pl-4 text-xs text-[var(--ink-700)]">
                  <li>
                    Ketuk ikon <strong>Bagikan (Share)</strong> di bar bawah Safari.
                  </li>
                  <li>
                    Pilih <strong>Tambah ke Layar Utama (Add to Home Screen)</strong>.
                  </li>
                </ol>
              </div>
            </div>
          )}

          <div className="flex justify-end pt-1">
            <Button type="button" variant="primary" size="sm" onClick={() => setGuideOpen(false)}>
              Mengerti
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
};
