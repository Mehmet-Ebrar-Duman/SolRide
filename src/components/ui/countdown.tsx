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
  const [remaining, setRemaining] = useState(getRemaining);

  useEffect(() => {
    const id = setInterval(() => setRemaining(getRemaining()), 1000);
    return () => clearInterval(id);
  }, []);

  const items = [
    { label: "DAY", value: remaining?.days },
    { label: "HR", value: remaining?.hours },
    { label: "MIN", value: remaining?.minutes },
    { label: "SEC", value: remaining?.seconds },
  ];

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {items.map((item) => (
        <div
          key={item.label}
          className="min-w-[52px] rounded-lg border border-border bg-muted px-2.5 py-2 text-center"
        >
          <div className="mono-num text-lg font-semibold tabular-nums text-foreground">
            {item.value === undefined
              ? "--"
              : String(item.value).padStart(2, "0")}
          </div>
          <div className="mt-0.5 text-xs font-semibold tracking-[0.18em] text-ink-500">
            {item.label}
          </div>
        </div>
      ))}
    </div>
  );
}
