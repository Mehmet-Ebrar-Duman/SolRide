import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { cn } from "@/lib/cn";

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] transition-colors [&>svg]:pointer-events-none [&>svg]:h-3 [&>svg]:w-3",
  {
    variants: {
      variant: {
        default: "border-sol/25 bg-sol/10 text-sol",
        secondary:
          "border-white/10 bg-white/[0.04] text-ink-300",
        iris: "border-iris/25 bg-iris/10 text-iris",
        gold: "border-gold/25 bg-gold/10 text-gold",
        destructive:
          "border-red-500/25 bg-red-500/10 text-red-400",
        outline: "border-white/15 bg-transparent text-ink-200",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

function Badge({
  className,
  variant = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span";

  return (
    <Comp
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
