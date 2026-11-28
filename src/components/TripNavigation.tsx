"use client";

import { motion } from "framer-motion";
import { Compass, History, Navigation, Plus, ShieldCheck, Trophy } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { cn } from "@/lib/cn";
import type { SidebarTab } from "@/types";

const tabs = [
  { id: "find", label: "Yolculuk Bul", short: "Keşfet", icon: Compass },
  { id: "create", label: "İlan Oluştur", short: "Oluştur", icon: Plus },
  { id: "active", label: "Aktif Yolculuk", short: "Aktif", icon: Navigation },
  { id: "history", label: "Geçmiş & Rozetler", short: "Geçmiş", icon: History },
  { id: "leaderboard", label: "Liderlik", short: "Liderlik", icon: Trophy },
  { id: "kyc", label: "Araç & KYC", short: "Profil", icon: ShieldCheck },
] satisfies { id: SidebarTab; label: string; short: string; icon: typeof Compass }[];

export function TripNavigation() {
  const { state, dispatch } = useApp();

  return (
    <nav aria-label="Yolculuk menüsü" className="col-span-full row-start-2 mb-2 flex w-full justify-center lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:mb-0">
      <div className="flex max-w-full gap-1 rounded-full border border-white/10 bg-white/[0.025] px-1 py-1">
        {tabs.map(({ id, label, short, icon: Icon }) => {
          const active = state.activeSidebarTab === id;
          return (
            <button key={id} type="button" title={label} aria-label={label} aria-current={active ? "page" : undefined}
              onClick={() => dispatch({ type: "SET_TAB", payload: id })}
              className={cn("relative flex h-9 w-9 items-center justify-center gap-1.5 rounded-full px-2 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-sol min-[410px]:w-auto min-[410px]:px-2.5 xl:px-3.5",
                active ? "text-sol" : "text-ink-300 hover:bg-white/[0.06] hover:text-white")}>
              {active && <motion.span aria-hidden layoutId="trip-navigation-pill" className="absolute inset-0 rounded-full border border-sol/20 bg-sol/10"
                transition={{ type: "spring", stiffness: 380, damping: 34 }} />}
              <Icon aria-hidden className="relative h-4 w-4 shrink-0" />
              <span className="relative hidden whitespace-nowrap text-xs font-semibold sm:inline">{short}</span>
              {id === "active" && state.activeTrip && <span aria-hidden className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-sol" />}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
