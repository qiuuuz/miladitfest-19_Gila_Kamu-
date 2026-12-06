"use client";

import * as React from "react";
import { motion, AnimatePresence } from "motion/react";
import { Building2, CheckCircle2, QrCode, X } from "lucide-react";
import type { PaymentMethod } from "@/domain/types";
import { cn, formatRupiah } from "@/lib/utils";

const DashedLine = () => (
  <div
    className="w-full border-t border-dashed border-[var(--line-300)]/80"
    aria-hidden="true"
  />
);

const Barcode = ({ value }: { value: string }) => {
  const hashCode = (s: string) =>
    s.split("").reduce((a, b) => {
      const next = (a << 5) - a + b.charCodeAt(0);
      return next & next;
    }, 0);

  const seed = hashCode(value);
  const random = (s: number) => {
    const x = Math.sin(s) * 10000;
    return x - Math.floor(x);
  };

  const bars = Array.from({ length: 58 }).map((_, index) => {
    const rand = random(seed + index);
    return { width: rand > 0.68 ? 2.4 : 1.35 };
  });

  const spacing = 1.4;
  const totalWidth = bars.reduce((acc, bar) => acc + bar.width + spacing, 0) - spacing;
  const svgWidth = 236;
  const svgHeight = 52;
  let currentX = (svgWidth - totalWidth) / 2;

  return (
    <div className="flex flex-col items-center pt-1 pb-0.5">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={svgWidth}
        height={svgHeight}
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        aria-label={`Barcode tiket ${value}`}
        className="fill-current text-[var(--brand-950)]/90"
      >
        {bars.map((bar, index) => {
          const x = currentX;
          currentX += bar.width + spacing;
          return <rect key={index} x={x} y="4" width={bar.width} height="44" rx="0.6" />;
        })}
      </svg>
      <p className="text-[11px] font-mono font-medium text-[var(--ink-400)] tracking-[0.32em] mt-2">
        {value}
      </p>
    </div>
  );
};

// Partikel konfeti lembut & deterministik agar 100% pure di React 19
const CONFETTI_COLORS = ["#0B63F6", "#60A5FA", "#34D399", "#FBBF24", "#818CF8", "#38BDF8"];
const CONFETTI_ITEMS = Array.from({ length: 48 }).map((_, i) => {
  const r1 = ((Math.sin(i * 12.9898 + 1.23) * 43758.5453) % 1 + 1) % 1;
  const r2 = ((Math.sin(i * 78.233 + 4.56) * 43758.5453) % 1 + 1) % 1;
  const r3 = ((Math.sin(i * 39.425 + 7.89) * 43758.5453) % 1 + 1) % 1;
  const r4 = ((Math.sin(i * 93.117 + 2.34) * 43758.5453) % 1 + 1) % 1;
  return {
    left: `${(r1 * 100).toFixed(2)}%`,
    top: `${(-14 + r2 * 10).toFixed(2)}%`,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    rotate: Math.round(r3 * 360),
    duration: (2.8 + r4 * 2.0).toFixed(2),
    delay: (r2 * 1.1).toFixed(2),
  };
});

const ConfettiExplosion = () => (
  <>
    <style>
      {`
        @keyframes blocorex-confetti-fall {
          0% {
            transform: translateY(-8vh) rotate(0deg);
            opacity: 0.9;
          }
          80% {
            opacity: 0.75;
          }
          100% {
            transform: translateY(108vh) rotate(540deg);
            opacity: 0;
          }
        }
      `}
    </style>
    <div className="fixed inset-0 z-[60] pointer-events-none overflow-hidden" aria-hidden="true">
      {CONFETTI_ITEMS.map((item, i) => (
        <div
          key={i}
          className="absolute w-1.5 h-3 rounded-full"
          style={{
            left: item.left,
            top: item.top,
            backgroundColor: item.color,
            transform: `rotate(${item.rotate}deg)`,
            animation: `blocorex-confetti-fall ${item.duration}s ${item.delay}s cubic-bezier(0.22, 0.61, 0.36, 1) forwards`,
          }}
        />
      ))}
    </div>
  </>
);

export interface AnimatedTicketModalProps {
  isOpen: boolean;
  onClose: () => void;
  ticketId: string;
  eventTitle: string;
  communityName: string;
  amount: number;
  eventDateLabel: string;
  participantName: string;
  paymentMethod?: PaymentMethod;
  paymentMethodLabel: string;
  autoCloseSeconds?: number;
}

export const AnimatedTicketModal: React.FC<AnimatedTicketModalProps> = ({
  isOpen,
  onClose,
  ticketId,
  eventTitle,
  communityName,
  amount,
  eventDateLabel,
  participantName,
  paymentMethod,
  paymentMethodLabel,
  autoCloseSeconds = 5,
}) => {
  const [secondsLeft, setSecondsLeft] = React.useState(autoCloseSeconds);
  const onCloseRef = React.useRef(onClose);

  React.useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  React.useEffect(() => {
    if (!isOpen) return;
    setSecondsLeft(autoCloseSeconds);

    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          window.setTimeout(() => onCloseRef.current(), 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isOpen, autoCloseSeconds]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="E-Tiket Pembayaran Berhasil"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#071A3C]/55 backdrop-blur-sm"
          />

          <ConfettiExplosion />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            style={{
              WebkitMaskImage:
                "radial-gradient(circle 13px at 0% 52%, transparent 98%, black 100%), radial-gradient(circle 13px at 100% 52%, transparent 98%, black 100%)",
              WebkitMaskComposite: "source-in",
              maskImage:
                "radial-gradient(circle 13px at 0% 52%, transparent 98%, black 100%), radial-gradient(circle 13px at 100% 52%, transparent 98%, black 100%)",
              maskComposite: "intersect",
            }}
            className={cn(
              "relative z-[65] w-full max-w-[360px] bg-white/98 text-[var(--ink-900)] rounded-[28px] shadow-[0_24px_60px_-12px_rgba(7,26,60,0.38)] ring-1 ring-[var(--line-200)] overflow-hidden"
            )}
          >
            {/* Tombol tutup manual */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup tiket"
              className="absolute top-4 right-4 w-7 h-7 rounded-full bg-[var(--bg-canvas)] hover:bg-[var(--bg-muted)] text-[var(--ink-400)] hover:text-[var(--ink-700)] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>

            {/* Header sukses */}
            <div className="px-7 pt-8 pb-5 flex flex-col items-center text-center">
              <motion.div
                initial={{ scale: 0.65, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.1, duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                className="w-14 h-14 rounded-full bg-[var(--brand-50)] ring-8 ring-[var(--brand-50)]/60 text-[var(--brand-600)] flex items-center justify-center"
              >
                <CheckCircle2 className="w-7 h-7" />
              </motion.div>
              <h2 className="font-display font-bold text-xl text-[var(--brand-950)] mt-4 tracking-tight">
                Pembayaran Berhasil!
              </h2>
              <p className="text-xs text-[var(--ink-500)] mt-1 leading-relaxed line-clamp-2 max-w-[260px]">
                E-Tiket untuk <strong className="text-[var(--brand-950)]">{eventTitle}</strong>{" "}
                telah diterbitkan.
              </p>
            </div>

            {/* Isi tiket */}
            <div className="px-7 pb-7 space-y-5">
              <DashedLine />

              <div className="grid grid-cols-2 gap-4 text-left">
                <div>
                  <p className="text-[10px] font-semibold text-[var(--ink-400)] uppercase tracking-wider">
                    Kode Tiket
                  </p>
                  <p className="font-mono font-semibold text-xs text-[var(--brand-950)] mt-1">
                    {ticketId}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-semibold text-[var(--ink-400)] uppercase tracking-wider">
                    Total Bayar
                  </p>
                  <p className="font-display font-extrabold text-base text-[var(--brand-950)] mt-0.5">
                    {formatRupiah(amount)}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-[10px] font-semibold text-[var(--ink-400)] uppercase tracking-wider">
                  Tanggal &amp; Penyelenggara
                </p>
                <p className="text-xs font-semibold text-[var(--brand-950)] mt-1">
                  {eventDateLabel}
                </p>
                <p className="text-[11px] text-[var(--ink-500)] mt-0.5">{communityName}</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--line-200)]/80 flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white border border-[var(--line-200)] text-[var(--brand-600)] flex items-center justify-center shrink-0 shadow-2xs">
                  {paymentMethod === "qris" ? (
                    <QrCode className="w-4 h-4" />
                  ) : (
                    <Building2 className="w-4 h-4" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[var(--brand-950)] truncate">
                    {participantName}
                  </p>
                  <p className="text-[11px] font-medium text-[var(--emerald-600)] mt-0.5">
                    Lunas · {paymentMethodLabel}
                  </p>
                </div>
              </div>

              <DashedLine />

              <Barcode value={ticketId} />

              {/* Countdown auto-close 5 detik halus (continuous bar) */}
              <div className="pt-1 space-y-2">
                <div className="w-full h-1 rounded-full bg-[var(--bg-muted)] overflow-hidden">
                  <motion.div
                    initial={{ scaleX: 1 }}
                    animate={{ scaleX: 0 }}
                    transition={{ duration: autoCloseSeconds, ease: "linear" }}
                    style={{ transformOrigin: "left center" }}
                    className="h-full w-full rounded-full bg-[var(--brand-600)]/80"
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-[var(--ink-500)]">
                  <span>
                    Akan ditutup dalam{" "}
                    <strong className="text-[var(--brand-950)]">{secondsLeft} detik</strong>
                  </span>
                  <button
                    type="button"
                    onClick={onClose}
                    className="font-semibold text-[var(--brand-600)] hover:underline cursor-pointer"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
