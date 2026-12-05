import React from "react";
import { cn } from "@/lib/utils";

export interface GlassProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "strong" | "lite" | "surface";
  as?: React.ElementType;
}

export const Glass = React.forwardRef<HTMLDivElement, GlassProps>(
  ({ className, variant = "default", as: Component = "div", children, ...props }, ref) => {
    const variantClass =
      variant === "strong"
        ? "glass-strong"
        : variant === "lite"
          ? "glass-lite"
          : variant === "surface"
            ? "card-surface"
            : "glass";

    return (
      <Component
        ref={ref}
        className={cn(variantClass, "rounded-[var(--radius-card)] text-[var(--ink-900)]", className)}
        {...props}
      >
        {children}
      </Component>
    );
  }
);

Glass.displayName = "Glass";
