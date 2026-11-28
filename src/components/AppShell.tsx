"use client";
import React from "react";
import { Header } from "@/components/Header";
import { Sidebar } from "@/components/Sidebar";
import { TabContent } from "@/components/TabContent";
import { ReserveModal } from "@/components/modals/ReserveModal";
import { RatingModal } from "@/components/modals/RatingModal";
import { SosModal } from "@/components/modals/SosModal";
import { useAppState } from "@/context/AppContext";

export function AppShell() {
  const state = useAppState();

  return (
    <div className="flex flex-col h-screen overflow-hidden" style={{ background: "#0B0F19" }}>
      {/* Top Header */}
      <Header />

      {/* Body: sidebar + content */}
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-hidden">
          <TabContent />
        </main>
      </div>

      {/* Global Modals */}
      {state.reserveModalListingId && <ReserveModal />}
      {state.ratingModalTripId && <RatingModal />}
      {state.sosModalActive && <SosModal />}
    </div>
  );
}
