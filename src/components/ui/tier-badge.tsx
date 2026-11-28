import { TIER_CONFIG } from "@/lib/utils";
import { DynamicIcon } from "@/components/ui/icon-map";
import type { UserTier } from "@/types";
import { cn } from "@/lib/cn";

interface TierBadgeProps {
  tier: UserTier;
  size?: "sm" | "md";
  showIcon?: boolean;
  className?: string;
}

export function TierBadge({
  tier,
  size = "sm",
  showIcon = true,
  className,
}: TierBadgeProps) {
  const config = TIER_CONFIG[tier];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md border font-semibold tracking-wide",
        size === "sm" ? "px-1.5 py-0.5 text-[10px]" : "px-2 py-1 text-[11px]",
        className
      )}
      style={{
        color: config.color,
        backgroundColor: `${config.color}14`,
        borderColor: `${config.color}33`,
      }}
    >
      {showIcon && (
        <DynamicIcon name={config.icon} className="h-3 w-3" strokeWidth={2.5} />
      )}
      {config.label}
    </span>
  );
}
