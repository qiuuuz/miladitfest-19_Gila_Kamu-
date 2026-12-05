import React from "react";
import { cn } from "@/lib/utils";

export const BlocorexLogo: React.FC<{
  className?: string;
  compact?: boolean;
}> = ({ className, compact = false }) => {
  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <svg
        width="34"
        height="34"
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="bx-blue" x1="6" y1="6" x2="34" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0B63F6" />
            <stop offset="100%" stopColor="#09389E" />
          </linearGradient>
          <linearGradient id="bx-cyan" x1="34" y1="8" x2="8" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#22D3EE" />
            <stop offset="100%" stopColor="#0B63F6" />
          </linearGradient>
        </defs>
        <circle cx="20" cy="7.5" r="3.4" fill="#0B63F6" />
        <path
          d="M9.5 13.5L20 23.5L30.5 13.5"
          stroke="url(#bx-cyan)"
          strokeWidth="4.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M10.5 32.5L20 22.8L29.5 32.5"
          stroke="url(#bx-blue)"
          strokeWidth="4.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {!compact && (
        <span className="font-display font-extrabold text-lg tracking-tight text-[var(--brand-950)] leading-none">
          Blocore<span className="text-[var(--cyan-500)]">X</span>
        </span>
      )}
    </span>
  );
};
