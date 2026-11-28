"use client";
import React from "react";
import { Trophy, Star, Award } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { TIER_CONFIG } from "@/lib/utils";

export function LeaderboardTab() {
  const { state } = useApp();
  const sorted = [...state.leaderboard].sort((a, b) => b.score - a.score);

  return (
    <div className="flex h-full overflow-hidden">
      {/* Left: Tier Info */}
      <div
        className="flex flex-col overflow-y-auto p-4 gap-4"
        style={{
          width: "280px",
          minWidth: "240px",
          background: "#131A2A",
          borderRight: "1px solid #2a3550",
        }}
      >
        <div className="flex items-center gap-2">
          <Trophy size={18} style={{ color: "#FFD700" }} />
          <span className="font-bold text-white">Katman Sistemi</span>
        </div>

        {(["ELITE", "PRO", "EXPLORER", "STANDARD"] as const).map((tier) => {
          const conf = TIER_CONFIG[tier];
          return (
            <div
              key={tier}
              className="p-3 rounded-xl"
              style={{
                background: "#0B0F19",
                border: `1px solid ${conf.color}50`,
              }}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-sm" style={{ color: conf.color }}>
                  {tier === "ELITE"
                    ? "👑"
                    : tier === "PRO"
                    ? "⚡"
                    : tier === "EXPLORER"
                    ? "🗺️"
                    : "🌱"}{" "}
                  {conf.label}
                </span>
                <span className="text-xs" style={{ color: "#94a3b8" }}>
                  {tier === "STANDARD"
                    ? "1001+"
                    : `Sıra ${conf.minRank}–${conf.maxRank}`}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <div style={{ color: "#94a3b8" }}>Cashback</div>
                  <div className="font-bold" style={{ color: conf.color }}>
                    %{(conf.cashbackRate * 100).toFixed(1)}
                  </div>
                </div>
                <div>
                  <div style={{ color: "#94a3b8" }}>Aylık Ödül</div>
                  <div className="font-bold" style={{ color: conf.color }}>
                    {conf.monthlyRewardSOL > 0
                      ? `◎${conf.monthlyRewardSOL}`
                      : "—"}
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Score formula */}
        <div
          className="p-3 rounded-xl"
          style={{ background: "#0B0F19", border: "1px solid #9945FF50" }}
        >
          <div className="text-xs font-medium mb-2" style={{ color: "#9945FF" }}>
            Puan Formülü
          </div>
          <div className="text-xs font-mono" style={{ color: "#94a3b8" }}>
            Puan = (Sefer × 10)
            <br />+ (Rozet × 25)
            <br />+ (Puan × 5)
          </div>
        </div>

        {/* Commission info */}
        <div
          className="p-3 rounded-xl"
          style={{ background: "#0B0F19", border: "1px solid #ef444450" }}
        >
          <div className="text-xs font-medium mb-1" style={{ color: "#ef4444" }}>
            Platform Komisyonu
          </div>
          <div className="text-2xl font-bold" style={{ color: "#ef4444" }}>
            %15
          </div>
          <div className="text-xs mt-1" style={{ color: "#94a3b8" }}>
            Tüm yolculuklarda sabit
          </div>
        </div>
      </div>

      {/* Right: Leaderboard Table */}
      <div
        className="flex-1 overflow-y-auto p-4"
        style={{ background: "#0B0F19" }}
      >
        <div className="flex items-center gap-2 mb-4">
          <Trophy size={20} style={{ color: "#FFD700" }} />
          <h2 className="font-bold text-lg text-white">Küresel Liderlik Tablosu</h2>
        </div>

        <div className="overflow-hidden rounded-xl" style={{ border: "1px solid #2a3550" }}>
          {/* Header */}
          <div
            className="grid text-xs font-medium px-4 py-3"
            style={{
              background: "#131A2A",
              color: "#94a3b8",
              gridTemplateColumns: "48px 1fr 80px 80px 80px 80px",
              borderBottom: "1px solid #2a3550",
            }}
          >
            <div>#</div>
            <div>Kullanıcı</div>
            <div className="text-right">Puan</div>
            <div className="text-right">Sefer</div>
            <div className="text-right">CO₂</div>
            <div className="text-right">Rozet</div>
          </div>

          {/* Rows */}
          {sorted.map((entry, idx) => {
            const isMe = entry.id === state.user.id;
            const tierConf = TIER_CONFIG[entry.tier];
            const rank = idx + 1;

            return (
              <div
                key={entry.id}
                className="grid items-center px-4 py-3 transition-all"
                style={{
                  gridTemplateColumns: "48px 1fr 80px 80px 80px 80px",
                  background: isMe ? "#9945FF15" : "transparent",
                  borderBottom: "1px solid #2a3550",
                  border: isMe ? "1px solid #9945FF50" : undefined,
                }}
              >
                {/* Rank */}
                <div>
                  {rank === 1 ? (
                    <span className="text-xl">🥇</span>
                  ) : rank === 2 ? (
                    <span className="text-xl">🥈</span>
                  ) : rank === 3 ? (
                    <span className="text-xl">🥉</span>
                  ) : (
                    <span className="font-bold text-sm" style={{ color: "#94a3b8" }}>
                      #{rank}
                    </span>
                  )}
                </div>

                {/* User */}
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-xl">{entry.avatar}</span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="text-sm font-medium truncate"
                        style={{ color: isMe ? "#9945FF" : "#e2e8f0" }}
                      >
                        {entry.name}
                        {isMe && " (Sen)"}
                      </span>
                      <span
                        className="text-xs px-1.5 py-0.5 rounded flex-shrink-0"
                        style={{
                          background: `${tierConf.color}20`,
                          color: tierConf.color,
                        }}
                      >
                        {tierConf.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-0.5 text-xs" style={{ color: "#94a3b8" }}>
                      <Star size={10} style={{ color: "#FFD700" }} />
                      {entry.rating.toFixed(1)}
                    </div>
                  </div>
                </div>

                {/* Score */}
                <div className="text-right font-bold" style={{ color: "#14F195" }}>
                  {entry.score.toLocaleString()}
                </div>

                {/* Trips */}
                <div className="text-right text-sm text-white">
                  {entry.totalTrips}
                </div>

                {/* CO2 */}
                <div className="text-right text-xs" style={{ color: "#14F195" }}>
                  {entry.co2SavedKg.toFixed(0)}kg
                </div>

                {/* Badges */}
                <div className="text-right text-sm flex items-center justify-end gap-0.5">
                  <Award size={12} style={{ color: "#9945FF" }} />
                  <span className="text-white">{entry.badges}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
