import React from "react";
import { cn } from "@/lib/utils";

export const BlocorexLogo: React.FC<{
  className?: string;
  compact?: boolean;
}> = ({ className, compact = false }) => {
  return (
    <span className={cn("inline-flex items-center gap-2 select-none", className)}>
      <img
        src="/images/blocorex-logo.png"
        alt="Logo BlocoreX"
        width={34}
        height={34}
        className="w-8 h-8 object-contain shrink-0 block"
      />
      {!compact && (
        <span className="font-display font-extrabold text-lg leading-none tracking-tight text-[var(--brand-950)] translate-y-[2.5px]">
          Blocore<span className="text-[var(--brand-600)]">X</span>
        </span>
      )}
    </span>
  );
};
