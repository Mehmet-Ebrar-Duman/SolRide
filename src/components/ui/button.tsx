"use client";

import React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";

type Variant =
  | "primary"
  | "secondary"
  | "ghost"
  | "outline"
  | "danger"
  | "violet";
type Size = "sm" | "md" | "lg" | "icon";

const variants: Record<Variant, string> = {
  primary:
    "bg-sol text-obsidian hover:bg-sol-soft shadow-[0_10px_34px_-12px_rgba(20,241,149,0.7)]",
  secondary:
    "bg-white/[0.06] text-white border border-white/[0.1] hover:bg-white/[0.1] hover:border-white/[0.16]",
  ghost: "text-ink-300 hover:text-white hover:bg-white/[0.06]",
  outline:
    "border border-white/[0.12] text-white hover:border-white/[0.24] hover:bg-white/[0.04]",
  danger:
    "bg-red-500/[0.12] text-red-400 border border-red-500/30 hover:bg-red-500/[0.18] hover:text-red-300",
  violet:
    "bg-iris text-white hover:bg-iris-soft shadow-[0_10px_34px_-12px_rgba(139,92,246,0.7)]",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-3.5 text-xs rounded-lg gap-1.5",
  md: "h-11 px-4 text-sm rounded-xl gap-2",
  lg: "h-12 px-5 text-sm rounded-xl gap-2",
  icon: "h-10 w-10 rounded-xl",
};

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  shimmer?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      className,
      variant = "primary",
      size = "md",
      loading = false,
      shimmer = false,
      children,
      disabled,
      ...props
    },
    ref
  ) {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          "inline-flex select-none items-center justify-center whitespace-nowrap font-semibold tracking-[-0.01em] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sol/40 disabled:cursor-not-allowed disabled:opacity-50",
          variants[variant],
          sizes[size],
          shimmer && "btn-shimmer",
          className
        )}
        {...props}
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        {children}
      </button>
    );
  }
);
