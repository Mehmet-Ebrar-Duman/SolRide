import * as React from "react";
import { cn } from "@/lib/cn";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        ref={ref}
        type={type}
        data-slot="input"
        className={cn(
          "flex h-10 w-full min-w-0 rounded-lg border border-border bg-obsidian/70 px-3 py-2 text-xs text-foreground transition-colors outline-none file:border-0 file:bg-transparent file:text-xs file:font-medium placeholder:text-ink-500 focus-visible:border-sol/40 focus-visible:ring-2 focus-visible:ring-sol/20 disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export { Input };
