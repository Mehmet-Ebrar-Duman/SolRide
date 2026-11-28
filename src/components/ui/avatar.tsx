"use client";

import * as React from "react";
import { Avatar as AvatarPrimitive } from "radix-ui";
import { ShieldCheck } from "lucide-react";
import { cn } from "@/lib/cn";

const PALETTES = [
  ["#0B8F58", "#14F195"],
  ["#5B34C9", "#8B5CF6"],
  ["#8A5A12", "#F5C451"],
  ["#0E6A8A", "#38BDF8"],
  ["#8A2C4E", "#FB7185"],
  ["#3F5A2A", "#A3E635"],
];

function hashName(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) % 997;
  }
  return hash;
}

const sizeMap = {
  xs: "h-6 w-6 text-[9px]",
  sm: "h-8 w-8 text-[10px]",
  md: "h-10 w-10 text-[11px]",
  lg: "h-12 w-12 text-sm",
  xl: "h-16 w-16 text-lg",
};

function AvatarRoot({
  className,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Root>) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      className={cn(
        "relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full",
        className
      )}
      {...props}
    />
  );
}

function AvatarImage({
  className,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Image>) {
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      className={cn("aspect-square h-full w-full object-cover", className)}
      {...props}
    />
  );
}

function AvatarFallback({
  className,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Fallback>) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(
        "flex h-full w-full items-center justify-center rounded-full bg-surface-raised text-xs font-bold text-white",
        className
      )}
      {...props}
    />
  );
}

interface AvatarProps {
  name: string;
  initials?: string;
  size?: keyof typeof sizeMap;
  verified?: boolean;
  className?: string;
}

function Avatar({
  name,
  initials,
  size = "md",
  verified = false,
  className,
}: AvatarProps) {
  const palette = PALETTES[hashName(name) % PALETTES.length];
  const label =
    initials ??
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("");

  return (
    <div className={cn("relative shrink-0", className)}>
      <AvatarRoot
        className={cn(
          "border border-white/[0.14] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]",
          sizeMap[size]
        )}
      >
        <AvatarFallback
          className="bg-transparent font-bold tracking-[-0.02em] text-white"
          style={{
            background: `linear-gradient(135deg, ${palette[0]}, ${palette[1]})`,
          }}
        >
          {label}
        </AvatarFallback>
      </AvatarRoot>
      {verified && (
        <span className="absolute -bottom-0.5 -right-0.5 grid h-4 w-4 place-items-center rounded-full border border-obsidian bg-sol text-obsidian">
          <ShieldCheck className="h-2.5 w-2.5" strokeWidth={3} />
        </span>
      )}
    </div>
  );
}

export { Avatar, AvatarRoot, AvatarImage, AvatarFallback };
