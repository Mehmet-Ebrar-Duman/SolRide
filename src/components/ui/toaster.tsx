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
          background: "#ffffff",
          border: "1px solid rgba(255,255,255,0.1)",
          color: "#182630",
          borderRadius: "14px",
          fontFamily: "var(--font-sans)",
          boxShadow: "0 24px 60px -20px rgba(0,0,0,0.9)",
        },
      }}
    />
  );
}
