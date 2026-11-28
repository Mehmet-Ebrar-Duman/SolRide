"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Compass,
  History,
  Navigation,
  Plus,
  ShieldCheck,
  Trophy,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { Avatar } from "@/components/ui/avatar";
import { TierBadge } from "@/components/ui/tier-badge";
import { cn } from "@/lib/cn";
import type { SidebarTab } from "@/types";

const TABS: {
  id: SidebarTab;
  label: string;
  short: string;
  icon: React.ReactNode;
}[] = [
  {
    id: "find",
    label: "Yolculuk Bul",
    short: "Keşfet",
    icon: <Compass className="h-[18px] w-[18px]" />,
  },
  {
    id: "create",
    label: "İlan Oluştur",
    short: "Oluştur",
    icon: <Plus className="h-[18px] w-[18px]" />,
  },
  {
    id: "active",
    label: "Aktif Yolculuk",
    short: "Aktif",
    icon: <Navigation className="h-[18px] w-[18px]" />,
  },
  {
    id: "history",
    label: "Geçmiş & Rozetler",
    short: "Geçmiş",
    icon: <History className="h-[18px] w-[18px]" />,
  },
  {
    id: "leaderboard",
    label: "Liderlik",
    short: "Lider",
    icon: <Trophy className="h-[18px] w-[18px]" />,
  },
  {
    id: "kyc",
    label: "Araç & KYC",
    short: "KYC",
    icon: <ShieldCheck className="h-[18px] w-[18px]" />,
  },
];

export function Sidebar() {
  const { state, dispatch } = useApp();

  function selectTab(tab: SidebarTab) {
    dispatch({ type: "SET_TAB", payload: tab });
  }

  return (
    <>
      <aside className="hidden w-[88px] shrink-0 flex-col border-r border-white/[0.06] bg-surface/30 lg:flex">
        <div className="flex h-16 items-center justify-center border-b border-white/[0.06]">
          <div className="flex items-center gap-1">
            <span className="h-1 w-1 rounded-full bg-sol" />
            <span className="text-[8px] font-bold uppercase tracking-[0.22em] text-ink-500">
              Menu
            </span>
          </div>
        </div>

        <nav className="flex flex-1 flex-col items-center gap-1.5 px-3 py-4">
          {TABS.map((tab) => {
            const active = state.activeSidebarTab === tab.id;
            const hasActiveTrip =
              tab.id === "active" && state.activeTrip !== null;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => selectTab(tab.id)}
                title={tab.label}
                aria-label={tab.label}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group relative flex h-[58px] w-[58px] flex-col items-center justify-center gap-1 rounded-2xl transition-colors duration-200",
                  active
                    ? "text-sol"
                    : "text-ink-400 hover:bg-white/[0.04] hover:text-ink-200"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="sidebar-active"
                    className="absolute inset-0 rounded-2xl border border-sol/20 bg-sol/[0.08]"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                <span className="relative z-10">{tab.icon}</span>
                <span className="relative z-10 text-[9px] font-semibold tracking-tight">
                  {tab.short}
                </span>
                {hasActiveTrip && (
                  <span className="absolute right-2 top-2 z-10 flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sol opacity-70" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-sol" />
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/[0.06] p-3">
          <button
            type="button"
            onClick={() => selectTab("kyc")}
            className="group flex w-full flex-col items-center gap-2 rounded-2xl px-1 py-2 transition-colors hover:bg-white/[0.04]"
            title="Profil ve KYC"
          >
            <Avatar
              name={state.user.name}
              initials={state.user.avatar}
              size="md"
              verified={state.user.kycVerified}
            />
            <div className="flex flex-col items-center gap-1">
              <TierBadge tier={state.user.tier} size="sm" />
              <span className="mono-num text-[9px] font-medium text-ink-500">
                #{state.user.leaderboardRank}
              </span>
            </div>
          </button>
        </div>
      </aside>

      {/* Mobile bottom dock */}
      <nav className="fixed inset-x-0 bottom-0 z-40 flex h-[64px] items-center justify-around border-t border-white/[0.08] bg-obsidian/90 px-1 backdrop-blur-2xl lg:hidden safe-bottom">
        {TABS.map((tab) => {
          const active = state.activeSidebarTab === tab.id;
          const hasActiveTrip =
            tab.id === "active" && state.activeTrip !== null;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => selectTab(tab.id)}
              aria-label={tab.label}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl transition-colors",
                active ? "text-sol" : "text-ink-500"
              )}
            >
              {active && (
                <motion.span
                  layoutId="mobile-nav-active"
                  className="absolute inset-x-2 inset-y-1 rounded-xl border border-sol/15 bg-sol/[0.08]"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
              <span className="relative z-10">{tab.icon}</span>
              <span className="relative z-10 text-[8px] font-semibold">
                {tab.short}
              </span>
              {hasActiveTrip && (
                <span className="absolute right-3 top-2 z-10 h-1.5 w-1.5 rounded-full bg-sol" />
              )}
            </button>
          );
        })}
      </nav>
    </>
  );
}
