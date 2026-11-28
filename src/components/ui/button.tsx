import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { Slot } from "radix-ui";
import { cn } from "@/lib/cn";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 outline-none select-none focus-visible:ring-2 focus-visible:ring-sol/40 disabled:pointer-events-none disabled:opacity-40 active:scale-[0.985] [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-sol text-white hover:bg-sol-deep",
        primary:
          "bg-sol text-white hover:bg-sol-deep",
        violet:
          "bg-iris text-white hover:bg-iris-deep",
        secondary:
          "border border-border bg-muted text-ink-200 hover:border-border hover:bg-muted hover:text-foreground",
        outline:
          "border border-border bg-transparent text-ink-200 hover:border-border hover:bg-muted hover:text-foreground",
        ghost:
          "bg-transparent text-ink-300 hover:bg-muted hover:text-foreground",
        destructive:
          "border border-red-500/25 bg-red-500/15 text-destructive hover:border-red-500/40 hover:bg-red-500/25",
        danger:
          "border border-red-500/25 bg-red-500/15 text-destructive hover:border-red-500/40 hover:bg-red-500/25",
        link: "text-sol underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-3.5",
        xs: "h-7 rounded-lg px-2.5 text-xs",
        sm: "h-8 rounded-lg px-3 text-xs",
        lg: "h-11 rounded-lg px-5 text-sm",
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
      shimmer: _shimmer,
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
