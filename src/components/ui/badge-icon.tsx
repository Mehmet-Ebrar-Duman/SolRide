"use client";

import { useId } from "react";
import { Lock } from "lucide-react";
import type { Badge, BadgeAccent } from "@/types";
import { DynamicIcon } from "@/components/ui/icon-map";
import { cn } from "@/lib/cn";

const ACCENT: Record<BadgeAccent, string> = {
  emerald: "#14F195",
  violet: "#8B5CF6",
  amber: "#F5C451",
  sky: "#38BDF8",
};

const sizeMap = {
  sm: { box: "h-10 w-10", icon: 15 },
  md: { box: "h-14 w-14", icon: 21 },
  lg: { box: "h-20 w-20", icon: 30 },
};

interface BadgeIconProps {
  badge: Badge | Omit<Badge, "unlockedAt">;
  unlocked?: boolean;
  size?: keyof typeof sizeMap;
  className?: string;
}

export function BadgeIcon({
  badge,
  unlocked = true,
  size = "md",
  className,
}: BadgeIconProps) {
  const rawId = useId().replace(/[^a-zA-Z0-9]/g, "");
  const color = ACCENT[badge.accent ?? "emerald"];
  const dimensions = sizeMap[size];

  return (
    <div
      className={cn(
        "relative shrink-0 transition-all duration-300",
        dimensions.box,
        !unlocked && "opacity-35 grayscale",
        className
      )}
      title={badge.description}
    >
      <svg viewBox="0 0 64 64" className="h-full w-full">
        <defs>
          <linearGradient id={`bg-${rawId}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.28" />
            <stop offset="100%" stopColor={color} stopOpacity="0.05" />
          </linearGradient>
        </defs>
        <path
          d="M32 3.5 56.5 17.8v28.4L32 60.5 7.5 46.2V17.8L32 3.5Z"
          fill={`url(#bg-${rawId})`}
          stroke={color}
          strokeOpacity="0.42"
          strokeWidth="1.2"
        />
        <path
          d="M32 10.5 50 20.9v20.2L32 51.5 14 41.1V20.9L32 10.5Z"
          fill="none"
          stroke={color}
          strokeOpacity="0.18"
          strokeWidth="0.8"
        />
        <circle
          cx="32"
          cy="32"
          r="13"
          fill={color}
          fillOpacity="0.08"
          stroke={color}
          strokeOpacity="0.2"
        />
      </svg>
      <span
        className="absolute inset-0 grid place-items-center"
        style={{ color }}
      >
        <DynamicIcon
          name={badge.icon}
          style={{ width: dimensions.icon, height: dimensions.icon }}
          strokeWidth={1.8}
        />
      </span>
      {!unlocked && (
        <span className="absolute -bottom-0.5 -right-0.5 grid h-5 w-5 place-items-center rounded-full border border-white/10 bg-surface-high text-ink-400">
          <Lock className="h-2.5 w-2.5" />
        </span>
      )}
    </div>
  );
}
