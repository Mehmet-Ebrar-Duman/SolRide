"use client";

import React, { useRef, useState } from "react";
import { cn } from "@/lib/cn";

interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  spotlight?: boolean;
  color?: "sol" | "iris" | "gold" | "sky";
  as?: "div" | "article" | "section";
}

const spotlightColors: Record<
  NonNullable<SpotlightCardProps["color"]>,
  string
> = {
  sol: "rgba(20,241,149,0.09)",
  iris: "rgba(139,92,246,0.10)",
  gold: "rgba(245,196,81,0.09)",
  sky: "rgba(56,189,248,0.09)",
};

export function SpotlightCard({
  children,
  className,
  spotlight = true,
  color = "sol",
  ...props
}: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x: 50, y: 0 });
  const [visible, setVisible] = useState(false);

  function handleMouseMove(event: React.MouseEvent<HTMLDivElement>) {
    if (!spotlight || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    setPosition({
      x: ((event.clientX - rect.left) / rect.width) * 100,
      y: ((event.clientY - rect.top) / rect.height) * 100,
    });
  }

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-surface/80",
        className
      )}
      {...props}
    >
      {spotlight && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{
            background: `radial-gradient(420px circle at ${position.x}% ${position.y}%, ${spotlightColors[color]}, transparent 62%)`,
            opacity: visible ? 1 : 0,
          }}
        />
      )}
      <div className="relative z-10">{children}</div>
    </div>
  );
}

export function Card({
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-white/[0.08] bg-surface/80",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
