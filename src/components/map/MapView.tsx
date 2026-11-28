"use client";
import dynamic from "next/dynamic";

// Dynamic import to avoid SSR issues with Leaflet
export const MapView = dynamic(
  () => import("./MapViewInner").then((m) => ({ default: m.MapViewInner })),
  {
    ssr: false,
    loading: () => (
      <div
        className="w-full h-full flex items-center justify-center"
        style={{ background: "#0B0F19" }}
      >
        <div className="text-center">
          <div
            className="w-10 h-10 rounded-full border-2 border-t-transparent animate-spin mx-auto mb-2"
            style={{ borderColor: "#9945FF", borderTopColor: "transparent" }}
          />
          <p className="text-sm" style={{ color: "#94a3b8" }}>Harita yükleniyor...</p>
        </div>
      </div>
    ),
  }
);
