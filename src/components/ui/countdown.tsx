"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

function getRemaining() {
  const now = new Date();
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 1, 0, 0, 0, 0);
  const diff = Math.max(0, end.getTime() - now.getTime());
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor((diff / 3_600_000) % 24),
    minutes: Math.floor((diff / 60_000) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

export function Countdown({ className }: { className?: string }) {
  const [remaining, setRemaining] = useState<ReturnType<
    typeof getRemaining
  > | null>(null);

  useEffect(() => {
    setRemaining(getRemaining());
    const id = setInterval(() => setRemaining(getRemaining()), 1000);
    return () => clearInterval(id);
  }, []);

  const items = [
    { label: "GÜN", value: remaining?.days },
    { label: "SAAT", value: remaining?.hours },
    { label: "DK", value: remaining?.minutes },
    { label: "SN", value: remaining?.seconds },
  ];

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {items.map((item) => (
        <div
          key={item.label}
          className="min-w-[52px] rounded-xl border border-white/[0.08] bg-white/[0.03] px-2.5 py-2 text-center"
        >
          <div className="mono-num text-lg font-semibold tabular-nums text-white">
            {item.value === undefined
              ? "--"
              : String(item.value).padStart(2, "0")}
          </div>
          <div className="mt-0.5 text-[8px] font-semibold tracking-[0.18em] text-ink-500">
            {item.label}
          </div>
        </div>
      ))}
    </div>
  );
}
