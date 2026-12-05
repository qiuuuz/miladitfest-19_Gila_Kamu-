"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ToastItem {
  id: string;
  type: "success" | "error" | "info";
  message: string;
}

interface ToastContextType {
  toast: (message: string, type?: "success" | "error" | "info") => void;
}

const ToastContext = createContext<ToastContextType | null>(null);

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return context;
}

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    (message: string, type: "success" | "error" | "info" = "info") => {
      const id = Math.random().toString(36).substring(2, 9);
      setToasts((prev) => [...prev, { id, type, message }]);
      setTimeout(() => {
        removeToast(id);
      }, 4200);
    },
    [removeToast]
  );

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-20 md:bottom-6 right-6 z-50 flex flex-col gap-2.5 max-w-sm pointer-events-none"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={cn(
              "glass-strong pointer-events-auto flex items-center gap-3 px-4 py-3.5 rounded-2xl shadow-xl transition-all border",
              t.type === "success" && "border-[var(--emerald-500)]/40",
              t.type === "error" && "border-[var(--rose-500)]/40",
              t.type === "info" && "border-[var(--brand-400)]/40"
            )}
          >
            {t.type === "success" && (
              <CheckCircle2 className="w-5 h-5 text-[var(--emerald-600)] shrink-0" />
            )}
            {t.type === "error" && (
              <AlertCircle className="w-5 h-5 text-[var(--rose-600)] shrink-0" />
            )}
            {t.type === "info" && <Info className="w-5 h-5 text-[var(--brand-600)] shrink-0" />}
            <span className="text-sm text-[var(--ink-900)] font-medium flex-1">{t.message}</span>
            <button
              onClick={() => removeToast(t.id)}
              className="p-1 rounded-full text-[var(--ink-400)] hover:text-[var(--ink-900)] cursor-pointer"
              aria-label="Tutup notifikasi"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};
