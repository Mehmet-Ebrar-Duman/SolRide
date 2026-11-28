"use client";

import { Toaster as SonnerToaster } from "sonner";

export function Toaster() {
  return (
    <SonnerToaster
      theme="dark"
      position="bottom-right"
      closeButton
      toastOptions={{
        style: {
          background: "#18181B",
          border: "1px solid rgba(255,255,255,0.1)",
          color: "#FAFAFA",
          borderRadius: "14px",
          fontFamily: "var(--font-sans)",
          boxShadow: "0 24px 60px -20px rgba(0,0,0,0.9)",
        },
      }}
    />
  );
}
