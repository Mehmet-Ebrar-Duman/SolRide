import { cn } from "@/lib/cn";
import { SolanaMark } from "@/components/ui/solana-mark";

export function Logo({ className, iconOnly = false }: { className?: string; iconOnly?: boolean }) {
  return (
    <div className={cn("flex shrink-0 items-center gap-2.5", className)} aria-label="SolRide" role="img">
      <div className="relative grid h-9 w-9 place-items-center overflow-hidden rounded-full bg-sol text-white">
        <SolanaMark className="relative h-[18px] w-[18px]" />
      </div>
      <div className={cn("leading-none", iconOnly && "hidden")} aria-hidden="true">
        <div className="text-[15px] font-bold tracking-[-0.03em] text-foreground sm:text-[17px]">
          SolRide
        </div>
      </div>
    </div>
  );
}
