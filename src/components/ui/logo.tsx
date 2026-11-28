import { cn } from "@/lib/cn";
import { SolanaMark } from "@/components/ui/solana-mark";

export function Logo({ className, iconOnly = false }: { className?: string; iconOnly?: boolean }) {
  return (
    <div className={cn("flex shrink-0 items-center gap-2.5", className)} aria-label="SolRide" role="img">
      <div className="relative grid h-9 w-9 place-items-center overflow-hidden rounded-[11px] bg-gradient-to-br from-sol via-[#5FF7BD] to-[#0B8F58] text-obsidian shadow-[0_8px_24px_-8px_rgba(20,241,149,0.65)]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.55),transparent_45%)]" />
        <SolanaMark className="relative h-[18px] w-[18px]" />
      </div>
      <div className={cn("hidden leading-none", !iconOnly && "min-[380px]:block")} aria-hidden="true">
        <div className="text-[15px] font-bold tracking-[-0.03em] text-white sm:text-[17px]">
          SolRide
        </div>
      </div>
    </div>
  );
}
