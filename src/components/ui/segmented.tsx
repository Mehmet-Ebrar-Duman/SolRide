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
        "inline-flex w-full items-center gap-1 rounded-lg border border-border bg-muted p-1",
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
              size === "sm" ? "h-8 px-2 text-xs" : "h-9 px-3 text-xs",
              iconOnly && "w-9 flex-none rounded-full",
              active ? "text-foreground" : "text-ink-400 hover:text-ink-200"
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
                    : "border-border bg-muted"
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
                    "rounded-md px-1.5 py-0.5 text-xs font-bold",
                    active
                      ? "bg-muted text-foreground"
                      : "bg-muted text-ink-400"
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
