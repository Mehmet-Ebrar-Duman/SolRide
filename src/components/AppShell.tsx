"use client";

import React from "react";
import { MotionConfig, motion } from "framer-motion";
import { useAppState } from "@/context/AppContext";
import { Header } from "@/components/Header";
import { TabContent } from "@/components/TabContent";
import { ReserveModal } from "@/components/modals/ReserveModal";
import { RatingModal } from "@/components/modals/RatingModal";
import { SosModal } from "@/components/modals/SosModal";

export function AppShell() {
  const { hydrated, reserveModalListingId, sosModalActive, activeTrip } = useAppState();
  if (!hydrated) return <div className="grid h-[100dvh] place-items-center bg-zinc-950 text-sm text-ink-400" role="status">SolRide yükleniyor</div>;

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex h-[100dvh] flex-col overflow-hidden bg-[#101719]">
        <div className="shell-light" aria-hidden />

        <Header />

        <motion.main initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 min-h-0 min-w-0 flex-1 overflow-hidden" aria-label="Yolculuk çalışma alanı">
          <TabContent />
        </motion.main>

        <ReserveModal key={reserveModalListingId} />
        <RatingModal key={activeTrip?.id} />
        {sosModalActive && <SosModal />}
      </div>
    </MotionConfig>
  );
}
