"use client";

import React from "react";
import { Header } from "@/components/Header";
import { Sidebar } from "@/components/Sidebar";
import { TabContent } from "@/components/TabContent";
import { ReserveModal } from "@/components/modals/ReserveModal";
import { RatingModal } from "@/components/modals/RatingModal";
import { SosModal } from "@/components/modals/SosModal";

export function AppShell() {
  return (
    <div className="relative flex h-[100dvh] flex-col overflow-hidden bg-obsidian">
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute inset-0 grid-bg mask-fade opacity-40" />
        <div className="absolute -left-32 -top-40 h-[420px] w-[420px] rounded-full bg-sol/[0.05] blur-[120px]" />
        <div className="absolute -right-32 top-10 h-[380px] w-[380px] rounded-full bg-iris/[0.05] blur-[120px]" />
      </div>

      <Header />

      <div className="relative z-10 flex min-h-0 flex-1 overflow-hidden">
        <Sidebar />
        <main className="relative min-w-0 flex-1 overflow-hidden pb-[64px] lg:pb-0">
          <TabContent />
        </main>
      </div>

      <ReserveModal />
      <RatingModal />
      <SosModal />
    </div>
  );
}
