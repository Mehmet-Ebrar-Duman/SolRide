import React from "react";
import { cn } from "@/lib/cn";

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "relative flex h-full flex-col items-center justify-center overflow-hidden px-6 py-16 text-center",
        className
      )}
    >
      <div className="pointer-events-none absolute inset-0 grid-bg mask-fade opacity-60" />
      <div className="relative grid h-16 w-16 place-items-center rounded-2xl border border-white/[0.08] bg-white/[0.03] text-ink-400">
        {icon}
      </div>
      <h3 className="relative mt-5 text-lg font-semibold tracking-[-0.02em] text-white">
        {title}
      </h3>
      <p className="relative mt-2 max-w-sm text-sm leading-relaxed text-ink-400">
        {description}
      </p>
      {action && <div className="relative mt-6">{action}</div>}
    </div>
  );
}
