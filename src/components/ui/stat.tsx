import React from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { SpotlightCard } from "@/components/ui/card";
import { cn } from "@/lib/cn";

const accentMap = {
  sol: { text: "text-sol", bg: "bg-sol/10", border: "border-sol/20" },
  iris: { text: "text-iris", bg: "bg-iris/10", border: "border-iris/20" },
  gold: { text: "text-gold", bg: "bg-gold/10", border: "border-gold/20" },
  sky: { text: "text-sky-400", bg: "bg-sky-400/10", border: "border-sky-400/20" },
  neutral: {
    text: "text-ink-200",
    bg: "bg-white/[0.05]",
    border: "border-white/[0.08]",
  },
};

interface StatCardProps {
  label: string;
  value: React.ReactNode;
  hint?: string;
  icon?: React.ReactNode;
  accent?: keyof typeof accentMap;
  trend?: { value: string; positive?: boolean };
  className?: string;
  valueClassName?: string;
}

export function StatCard({
  label,
  value,
  hint,
  icon,
  accent = "neutral",
  trend,
  className,
  valueClassName,
}: StatCardProps) {
  const tone = accentMap[accent];

  return (
    <SpotlightCard
      color={accent === "neutral" ? "sol" : accent}
      className={cn("p-5", className)}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-400">
            {label}
          </p>
          <div
            className={cn(
              "mono-num mt-2 text-2xl font-semibold tracking-[-0.03em] text-white",
              valueClassName
            )}
          >
            {value}
          </div>
          {hint && <p className="mt-1.5 text-[11px] text-ink-400">{hint}</p>}
        </div>
        {icon && (
          <div
            className={cn(
              "grid h-10 w-10 shrink-0 place-items-center rounded-xl border",
              tone.bg,
              tone.border,
              tone.text
            )}
          >
            {icon}
          </div>
        )}
      </div>
      {trend && (
        <div
          className={cn(
            "mt-4 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold",
            trend.positive
              ? "bg-sol/10 text-sol"
              : "bg-red-500/10 text-red-400"
          )}
        >
          {trend.positive ? (
            <ArrowUpRight className="h-3 w-3" />
          ) : (
            <ArrowDownRight className="h-3 w-3" />
          )}
          {trend.value}
        </div>
      )}
    </SpotlightCard>
  );
}
