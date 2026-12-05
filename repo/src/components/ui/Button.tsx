import React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "destructive" | "ghost" | "outline" | "soft";
  size?: "sm" | "md" | "lg" | "pill" | "icon";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", children, ...props }, ref) => {
    const variants = {
      primary:
        "bg-[var(--brand-600)] text-white font-semibold shadow-xs hover:bg-[var(--brand-700)] active:scale-[0.99] transition-colors",
      secondary:
        "bg-white border border-[var(--line-200)] text-[var(--brand-950)] font-semibold shadow-xs hover:border-[var(--brand-400)] transition-colors",
      soft:
        "bg-[var(--brand-50)] text-[var(--brand-700)] border border-[var(--brand-200)] font-semibold hover:bg-[var(--brand-100)] transition-colors",
      destructive:
        "bg-[var(--rose-600)] text-white font-semibold hover:brightness-95 transition-colors",
      ghost:
        "text-[var(--ink-700)] hover:text-[var(--brand-700)] hover:bg-[var(--bg-muted)] transition-colors",
      outline:
        "bg-white border border-[var(--line-300)] text-[var(--brand-950)] font-medium hover:border-[var(--brand-500)] hover:text-[var(--brand-600)] transition-colors",
    };

    const sizes = {
      sm: "h-9 px-3.5 text-xs rounded-xl",
      md: "h-11 min-h-[44px] px-5 text-sm rounded-[var(--radius-input)]",
      lg: "h-12 min-h-[48px] px-6 text-sm md:text-base rounded-full",
      pill: "h-11 min-h-[44px] px-5 text-sm rounded-full",
      icon: "h-10 w-10 min-h-[40px] min-w-[40px] p-0 flex items-center justify-center rounded-full",
    };

    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-[var(--brand-600)] disabled:opacity-50 disabled:pointer-events-none",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
