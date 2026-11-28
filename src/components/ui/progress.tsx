"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/cn";

const toneMap = {
  sol: "from-sol to-sol-soft shadow-[0_0_18px_rgba(20,241,149,0.35)]",
  iris: "from-iris to-iris-soft shadow-[0_0_18px_rgba(139,92,246,0.35)]",
  gold: "from-gold to-[#FFE29A] shadow-[0_0_18px_rgba(245,196,81,0.3)]",
  danger: "from-red-500 to-red-400 shadow-[0_0_18px_rgba(239,68,68,0.35)]",
};

interface ProgressProps {
  value: number;
  tone?: keyof typeof toneMap;
  className?: string;
  trackClassName?: string;
}

export function Progress({
  value,
  tone = "sol",
  className,
  trackClassName,
}: ProgressProps) {
  const clamped = Math.max(0, Math.min(100, value));

  return (
    <div
      className={cn(
        "h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]",
        trackClassName,
        className
      )}
    >
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${clamped}%` }}
        transition={{ type: "spring", stiffness: 90, damping: 20 }}
        className={cn("h-full rounded-full bg-gradient-to-r", toneMap[tone])}
      />
    </div>
  );
}
