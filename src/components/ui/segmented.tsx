"use client";

import React, { useId } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/cn";

interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  icon?: React.ReactNode;
  count?: number;
}

interface SegmentedProps<T extends string> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
  iconOnly?: boolean;
  size?: "sm" | "md";
  tone?: "neutral" | "sol";
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  className,
  size = "md",
  iconOnly = false,
  tone = "neutral",
}: SegmentedProps<T>) {
  const id = useId();

  return (
    <div
      className={cn(
        "inline-flex w-full items-center gap-1 rounded-xl border border-white/[0.08] bg-white/[0.03] p-1",
        className
      )}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            aria-label={option.label}
            title={iconOnly ? option.label : undefined}
            onClick={() => onChange(option.value)}
            className={cn(
              "relative flex flex-1 items-center justify-center gap-1.5 rounded-lg font-semibold transition-colors duration-200",
              size === "sm" ? "h-8 px-2 text-[11px]" : "h-9 px-3 text-xs",
              iconOnly && "w-9 flex-none rounded-full",
              active ? "text-white" : "text-ink-400 hover:text-ink-200"
            )}
          >
            {active && (
              <motion.span
                layoutId={`segmented-${id}`}
                className={cn(
                  "absolute inset-0 rounded-lg border",
                  iconOnly && "rounded-full",
                  tone === "sol"
                    ? "border-sol/25 bg-sol/[0.12]"
                    : "border-white/[0.1] bg-white/[0.08]"
                )}
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-1.5 whitespace-nowrap">
              {option.icon}
              {!iconOnly && option.label}
              {option.count !== undefined && (
                <span
                  className={cn(
                    "rounded-md px-1.5 py-0.5 text-[10px] font-bold",
                    active
                      ? "bg-white/10 text-white"
                      : "bg-white/[0.05] text-ink-400"
                  )}
                >
                  {option.count}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
