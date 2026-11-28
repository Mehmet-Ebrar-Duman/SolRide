"use client";
import React from "react";
import {
  Map,
  Plus,
  Navigation,
  History,
  Trophy,
  ShieldCheck,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { SidebarTab } from "@/types";

const TABS: {
  id: SidebarTab;
  label: string;
  icon: React.ReactNode;
  badge?: string;
}[] = [
  { id: "find", label: "Yolculuk Bul", icon: <Map size={18} /> },
  { id: "create", label: "İlan Oluştur", icon: <Plus size={18} /> },
  { id: "active", label: "Aktif Yolculuk", icon: <Navigation size={18} />, badge: "ESCROW" },
  { id: "history", label: "Geçmiş & Rozetler", icon: <History size={18} /> },
  { id: "leaderboard", label: "Liderlik", icon: <Trophy size={18} /> },
  { id: "kyc", label: "Araç & KYC", icon: <ShieldCheck size={18} /> },
];

export function Sidebar() {
  const { state, dispatch } = useApp();

  return (
    <aside
      className="flex flex-col py-3 gap-1 flex-shrink-0"
      style={{
        width: "64px",
        background: "#131A2A",
        borderRight: "1px solid #2a3550",
      }}
    >
      {TABS.map((tab) => {
        const isActive = state.activeSidebarTab === tab.id;
        const hasActiveTrip = tab.id === "active" && state.activeTrip !== null;

        return (
          <button
            key={tab.id}
            onClick={() => dispatch({ type: "SET_TAB", payload: tab.id })}
            title={tab.label}
            className="relative mx-2 py-3 rounded-lg flex flex-col items-center gap-1 transition-all"
            style={{
              background: isActive ? "#9945FF20" : "transparent",
              border: isActive ? "1px solid #9945FF50" : "1px solid transparent",
              color: isActive ? "#9945FF" : "#94a3b8",
            }}
          >
            {tab.icon}
            <span className="text-xs" style={{ fontSize: "9px", lineHeight: 1.2 }}>
              {tab.id === "find"
                ? "Bul"
                : tab.id === "create"
                ? "Oluştur"
                : tab.id === "active"
                ? "Aktif"
                : tab.id === "history"
                ? "Geçmiş"
                : tab.id === "leaderboard"
                ? "Lider"
                : "KYC"}
            </span>
            {/* Active trip indicator */}
            {hasActiveTrip && (
              <span
                className="absolute top-1 right-1 w-2 h-2 rounded-full pulse-dot"
                style={{ background: "#14F195" }}
              />
            )}
          </button>
        );
      })}
    </aside>
  );
}
