import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { Slot } from "radix-ui";
import { cn } from "@/lib/cn";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl text-xs font-semibold tracking-tight transition-all duration-200 outline-none select-none focus-visible:ring-2 focus-visible:ring-sol/40 disabled:pointer-events-none disabled:opacity-40 active:scale-[0.985] [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-sol text-obsidian shadow-[0_1px_0_rgba(255,255,255,0.3)_inset,0_10px_28px_-10px_rgba(20,241,149,0.5)] hover:bg-[#2BF5A1]",
        primary:
          "bg-sol text-obsidian shadow-[0_1px_0_rgba(255,255,255,0.3)_inset,0_10px_28px_-10px_rgba(20,241,149,0.5)] hover:bg-[#2BF5A1]",
        violet:
          "bg-iris text-white shadow-[0_1px_0_rgba(255,255,255,0.22)_inset,0_10px_28px_-10px_rgba(139,92,246,0.55)] hover:bg-[#9B72FF]",
        secondary:
          "border border-white/10 bg-white/[0.04] text-ink-200 hover:border-white/20 hover:bg-white/[0.08] hover:text-white",
        outline:
          "border border-white/10 bg-transparent text-ink-200 hover:border-white/20 hover:bg-white/[0.06] hover:text-white",
        ghost:
          "bg-transparent text-ink-300 hover:bg-white/[0.06] hover:text-white",
        destructive:
          "border border-red-500/25 bg-red-500/15 text-red-400 hover:border-red-500/40 hover:bg-red-500/25",
        danger:
          "border border-red-500/25 bg-red-500/15 text-red-400 hover:border-red-500/40 hover:bg-red-500/25",
        link: "text-sol underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-3.5",
        xs: "h-7 rounded-lg px-2.5 text-[11px]",
        sm: "h-8 rounded-lg px-3 text-[11px]",
        lg: "h-11 rounded-xl px-5 text-sm",
        icon: "h-9 w-9",
        "icon-sm": "h-7 w-7 rounded-lg",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
  shimmer?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "default",
      asChild = false,
      loading = false,
      shimmer = false,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot.Root : "button";
    return (
      <Comp
        ref={ref}
        data-slot="button"
        className={cn(
          buttonVariants({ variant, size }),
          shimmer && "btn-shimmer",
          className
        )}
        disabled={disabled || loading}
        {...props}
      >
        {asChild ? (
          children
        ) : (
          <>
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {children}
          </>
        )}
      </Comp>
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
