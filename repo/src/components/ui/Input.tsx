import React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  icon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", icon, ...props }, ref) => {
    return (
      <div className="relative flex items-center w-full">
        {icon && (
          <div className="absolute left-4 text-[var(--ink-400)] pointer-events-none flex items-center">
            {icon}
          </div>
        )}
        <input
          type={type}
          ref={ref}
          className={cn(
            "w-full h-11 min-h-[44px] bg-white/95 text-sm text-[var(--ink-900)] placeholder:text-[var(--ink-400)] rounded-[var(--radius-input)] transition-all shadow-xs",
            "border border-[var(--line-200)] focus:border-[var(--brand-600)] focus:outline-none focus:ring-3 focus:ring-[var(--brand-600)]/15",
            icon ? "pl-11 pr-4" : "px-4",
            className
          )}
          {...props}
        />
      </div>
    );
  }
);

Input.displayName = "Input";
