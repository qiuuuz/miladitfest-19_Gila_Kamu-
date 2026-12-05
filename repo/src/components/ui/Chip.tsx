import React from "react";
import { cn } from "@/lib/utils";

export interface ChipProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "brand" | "cyan" | "emerald" | "amber" | "rose" | "neutral" | "active";
  size?: "sm" | "md";
  interactive?: boolean;
}

export const Chip: React.FC<ChipProps> = ({
  className,
  variant = "neutral",
  size = "md",
  interactive = false,
  children,
  ...props
}) => {
  const variants = {
    brand: "bg-[var(--brand-50)] text-[var(--brand-700)] border border-[var(--brand-200)]",
    cyan: "bg-[var(--cyan-50)] text-[var(--cyan-600)] border border-[var(--cyan-100)]",
    emerald: "bg-[var(--emerald-50)] text-[var(--emerald-600)] border border-[var(--emerald-100)]",
    amber: "bg-[var(--amber-50)] text-[var(--amber-600)] border border-[var(--amber-100)]",
    rose: "bg-[var(--rose-50)] text-[var(--rose-600)] border border-[var(--rose-100)]",
    neutral:
      "bg-white/90 text-[var(--ink-700)] border border-[var(--line-200)] hover:border-[var(--brand-400)] hover:text-[var(--brand-700)]",
    active:
      "bg-[var(--brand-600)] text-white font-semibold border border-[var(--brand-600)] shadow-sm",
  };

  const sizes = {
    sm: "px-2.5 py-1 text-xs",
    md: "px-3.5 py-1.5 text-xs md:text-sm",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full font-medium transition-all select-none whitespace-nowrap",
        interactive && "cursor-pointer active:scale-95",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
};
