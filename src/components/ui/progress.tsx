"use client";

import * as React from "react";
import { Progress as ProgressPrimitive } from "radix-ui";
import { cn } from "@/lib/cn";

const toneMap = {
  sol: "from-sol to-sol-soft shadow-[0_0_18px_rgba(20,241,149,0.35)]",
  iris: "from-iris to-iris-soft shadow-[0_0_18px_rgba(139,92,246,0.35)]",
  gold: "from-gold to-[#FFE29A] shadow-[0_0_18px_rgba(245,196,81,0.3)]",
  danger: "from-red-500 to-red-400 shadow-[0_0_18px_rgba(239,68,68,0.35)]",
};

interface ProgressProps
  extends React.ComponentPropsWithoutRef<typeof ProgressPrimitive.Root> {
  value?: number;
  tone?: keyof typeof toneMap;
  trackClassName?: string;
}

const Progress = React.forwardRef<
  React.ElementRef<typeof ProgressPrimitive.Root>,
  ProgressProps
>(({ className, trackClassName, value = 0, tone = "sol", ...props }, ref) => {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <ProgressPrimitive.Root
      ref={ref}
      data-slot="progress"
      value={clamped}
      className={cn(
        "relative h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]",
        trackClassName,
        className
      )}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className={cn(
          "h-full w-full flex-1 rounded-full bg-gradient-to-r transition-transform duration-300 ease-out",
          toneMap[tone]
        )}
        style={{ transform: `translateX(-${100 - clamped}%)` }}
      />
    </ProgressPrimitive.Root>
  );
});
Progress.displayName = ProgressPrimitive.Root.displayName;

export { Progress };
