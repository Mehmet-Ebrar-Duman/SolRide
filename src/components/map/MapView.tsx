"use client";

import dynamic from "next/dynamic";

export const MapView = dynamic(
  () => import("./MapViewInner").then((m) => ({ default: m.MapViewInner })),
  {
    ssr: false,
    loading: () => (
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#0B0B0D]">
        <div className="absolute inset-0 grid-bg opacity-40" />
        <div className="relative flex flex-col items-center gap-3">
          <div className="relative h-10 w-10">
            <div className="absolute inset-0 rounded-full border border-sol/20" />
            <div className="absolute inset-0 animate-spin rounded-full border-2 border-sol border-t-transparent" />
          </div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-500">
            Harita yükleniyor
          </p>
        </div>
      </div>
    ),
  }
);
