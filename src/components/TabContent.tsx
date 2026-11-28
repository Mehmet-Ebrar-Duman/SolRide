"use client";
import React from "react";
import { useAppState } from "@/context/AppContext";
import { FindRideTab } from "@/components/tabs/FindRideTab";
import { CreateListingTab } from "@/components/tabs/CreateListingTab";
import { ActiveTripTab } from "@/components/tabs/ActiveTripTab";
import { HistoryTab } from "@/components/tabs/HistoryTab";
import { LeaderboardTab } from "@/components/tabs/LeaderboardTab";
import { KycTab } from "@/components/tabs/KycTab";

export function TabContent() {
  const state = useAppState();

  switch (state.activeSidebarTab) {
    case "find":
      return <FindRideTab />;
    case "create":
      return <CreateListingTab />;
    case "active":
      return <ActiveTripTab />;
    case "history":
      return <HistoryTab />;
    case "leaderboard":
      return <LeaderboardTab />;
    case "kyc":
      return <KycTab />;
    default:
      return <FindRideTab />;
  }
}
