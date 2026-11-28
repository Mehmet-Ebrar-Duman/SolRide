"use client";

import React from "react";
import { MotionConfig } from "framer-motion";
import { useAppState } from "@/context/AppContext";
import { Header } from "@/components/Header";
import { Sidebar } from "@/components/Sidebar";
import { TabContent } from "@/components/TabContent";
import { ReserveModal } from "@/components/modals/ReserveModal";
import { RatingModal } from "@/components/modals/RatingModal";
import { SosModal } from "@/components/modals/SosModal";

export function AppShell() {
  const { hydrated, reserveModalListingId, sosModalActive } = useAppState();
  if (!hydrated) return <div className="grid h-[100dvh] place-items-center bg-zinc-950 text-sm text-ink-400" role="status">SolRide yükleniyor</div>;

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex h-[100dvh] flex-col overflow-hidden bg-obsidian">
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          <div className="absolute inset-0 grid-bg mask-fade opacity-40" />
          <div className="absolute -left-32 -top-40 h-[420px] w-[420px] rounded-full bg-sol/[0.05] blur-[120px]" />
          <div className="absolute -right-32 top-10 h-[380px] w-[380px] rounded-full bg-iris/[0.05] blur-[120px]" />
        </div>

        <Header />

        <div className="relative z-10 flex min-h-0 flex-1 flex-col overflow-hidden lg:flex-row">
          <Sidebar />
          <main className="relative order-first min-h-0 min-w-0 flex-1 overflow-hidden lg:order-last">
            <TabContent />
          </main>
        </div>

        <ReserveModal key={reserveModalListingId} />
        <RatingModal />
        {sosModalActive && <SosModal />}
      </div>
    </MotionConfig>
  );
}
