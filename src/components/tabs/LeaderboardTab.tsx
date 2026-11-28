"use client";

import React, { useMemo } from "react";
import { motion } from "framer-motion";
import {
  Award,
  Crown,
  Flame,
  Info,
  Leaf,
  Medal,
  Route,
  Sparkles,
  Star,
  Timer,
  TrendingUp,
  Trophy,
  Users,
  Zap,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { SpotlightCard } from "@/components/ui/card";
import { TierBadge } from "@/components/ui/tier-badge";
import { Avatar } from "@/components/ui/avatar";
import { Countdown } from "@/components/ui/countdown";
import { Progress } from "@/components/ui/progress";
import { DynamicIcon } from "@/components/ui/icon-map";
import {
  TIER_CONFIG,
  calculateLeaderboardScore,
  formatNumber,
} from "@/lib/utils";
import type { LeaderboardEntry } from "@/types";
import { cn } from "@/lib/cn";

export function LeaderboardTab() {
  const { state } = useApp();
  const user = state.user;

  const podium = useMemo(() => {
    const top = state.leaderboard.slice(0, 3);
    return [top[1], top[0], top[2]].filter(Boolean) as LeaderboardEntry[];
  }, [state.leaderboard]);

  const userEntry = useMemo(
    () => state.leaderboard.find((entry) => entry.id === user.id),
    [state.leaderboard, user.id]
  );

  const nearby = useMemo(() => {
    if (!userEntry) return state.leaderboard.slice(0, 12);
    const index = state.leaderboard.findIndex(
      (entry) => entry.id === user.id
    );
    const start = Math.max(0, index - 5);
    return state.leaderboard.slice(start, start + 12);
  }, [state.leaderboard, user.id, userEntry]);

  const topScore = state.leaderboard[0]?.score ?? 1;
  const myScore = userEntry?.score ?? user.leaderboardScore;

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto w-full max-w-[1240px] px-4 pb-10 pt-5 sm:px-6 sm:pt-6">
        {/* ─── Hero ─────────────────────────────────────────────────────── */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-500">
              <Trophy className="h-3 w-3 text-gold" />
              Sezon 04 · Kasım
            </div>
            <h1 className="mt-1.5 text-2xl font-semibold tracking-[-0.035em] text-white sm:text-3xl">
              Liderlik tablosu
            </h1>
            <p className="mt-1.5 max-w-lg text-xs leading-relaxed text-ink-400">
              Skor; tamamlanan yolculuk, rozet koleksiyonu ve değerlendirme
              puanından oluşur. İlk 10 Elit, ilk 100 Pro, ilk 1000 Kaşif olur.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-2xl border border-white/[0.08] bg-surface/60 px-3.5 py-2.5">
              <div className="flex items-center gap-1.5 text-[8px] font-semibold uppercase tracking-[0.16em] text-ink-500">
                <Timer className="h-3 w-3 text-iris" />
                Sezon bitişi
              </div>
              <Countdown className="mt-1.5" />
            </div>
            <div className="rounded-2xl border border-sol/20 bg-sol/[0.05] px-3.5 py-2.5">
              <div className="text-[8px] font-semibold uppercase tracking-[0.16em] text-sol">
                Senin sıralaman
              </div>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="mono-num text-2xl font-semibold tracking-[-0.04em] text-white">
                  #{userEntry?.rank ?? user.leaderboardRank}
                </span>
                <span className="mono-num text-[10px] text-ink-400">
                  {myScore.toLocaleString("tr-TR")} puan
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ─── Podium ───────────────────────────────────────────────────── */}
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {podium.map((entry, index) => {
            const isFirst = entry.rank === 1;
            return (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.08, duration: 0.4 }}
                className={cn(
                  "relative",
                  isFirst ? "sm:order-2 sm:-mt-3" : index === 0 ? "sm:order-1" : "sm:order-3"
                )}
              >
                <SpotlightCard
                  color={isFirst ? "gold" : index === 0 ? "sol" : "iris"}
                  className={cn(
                    "overflow-hidden p-4 text-center",
                    isFirst
                      ? "border-gold/25 bg-gradient-to-b from-gold/[0.1] to-surface/80"
                      : "bg-surface/70"
                  )}
                >
                  <div className="pointer-events-none absolute inset-x-0 -top-12 mx-auto h-24 w-24 rounded-full bg-gold/[0.12] blur-2xl" />
                  <div className="relative">
                    <div className="mx-auto mb-2 inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[9px] font-bold uppercase tracking-[0.14em]">
                      {entry.rank === 1 && (
                        <Crown className="h-3 w-3 text-gold" />
                      )}
                      {entry.rank === 2 && (
                        <Medal className="h-3 w-3 text-ink-200" />
                      )}
                      {entry.rank === 3 && (
                        <Award className="h-3 w-3 text-[#D08B5B]" />
                      )}
                      <span
                        className={
                          entry.rank === 1
                            ? "text-gold"
                            : entry.rank === 2
                              ? "text-ink-200"
                              : "text-[#D08B5B]"
                        }
                      >
                        #{entry.rank}
                      </span>
                    </div>
                    <Avatar
                      name={entry.name}
                      initials={entry.avatar}
                      size={isFirst ? "xl" : "lg"}
                      className="mx-auto"
                    />
                    <div className="mt-2 truncate text-sm font-semibold text-white">
                      {entry.name}
                    </div>
                    <div className="mt-1 flex items-center justify-center gap-1.5">
                      <TierBadge tier={entry.tier} />
                    </div>
                    <div className="mono-num mt-2 text-xl font-semibold tracking-[-0.04em] text-white">
                      {entry.score.toLocaleString("tr-TR")}
                    </div>
                    <div className="text-[8px] uppercase tracking-[0.14em] text-ink-500">
                      puan
                    </div>
                    <div className="mt-2 flex items-center justify-center gap-2 text-[9px] text-ink-400">
                      <span className="flex items-center gap-0.5">
                        <Star className="h-2.5 w-2.5 fill-gold text-gold" />
                        {entry.rating.toFixed(1)}
                      </span>
                      <span>·</span>
                      <span>{entry.totalTrips} sefer</span>
                      <span>·</span>
                      <span>{entry.badges} rozet</span>
                    </div>
                  </div>
                </SpotlightCard>
              </motion.div>
            );
          })}
        </div>

        {/* ─── Main grid ────────────────────────────────────────────────── */}
        <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_330px]">
          <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-surface/60">
            <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-3">
              <div className="flex items-center gap-2">
                <Flame className="h-4 w-4 text-gold" />
                <span className="text-xs font-semibold text-white">
                  Senin çevren
                </span>
                <span className="rounded-md bg-white/[0.05] px-1.5 py-0.5 text-[9px] text-ink-400">
                  ilk {state.leaderboard.length}
                </span>
              </div>
              <span className="hidden text-[9px] text-ink-500 sm:block">
                {userEntry
                  ? `Toplamda #${userEntry.rank}. sıradasın`
                  : "Sıralama hesaplanıyor"}
              </span>
            </div>

            <Table aria-label="Liderlik sıralaması">
              <TableHeader><TableRow className="border-white/10"><TableHead className="w-12 px-3">Sıra</TableHead><TableHead>Profil</TableHead><TableHead className="text-right">Puan</TableHead></TableRow></TableHeader>
              <TableBody>
              {nearby.map((entry) => {
                const isMe = entry.id === user.id;
                return (
                  <TableRow
                    key={entry.id}
                    className={cn(
                      "border-white/[0.05] transition-colors",
                      isMe
                        ? "bg-sol/[0.055]"
                        : "hover:bg-white/[0.02]"
                    )}
                  >
                    <TableCell className="px-3">
                    <div
                      className={cn(
                        "mono-num grid h-7 w-7 shrink-0 place-items-center rounded-lg border text-[10px] font-bold",
                        entry.rank === 1
                          ? "border-gold/25 bg-gold/[0.08] text-gold"
                          : entry.rank <= 10
                            ? "border-sol/20 bg-sol/[0.06] text-sol"
                            : entry.rank <= 100
                              ? "border-iris/20 bg-iris/[0.06] text-iris"
                              : "border-white/[0.06] bg-white/[0.02] text-ink-400"
                      )}
                    >
                      {entry.rank}
                    </div>
                    </TableCell>
                    <TableCell><div className="flex items-center gap-2">
                    <Avatar
                      name={entry.name}
                      initials={entry.avatar}
                      size="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={cn(
                            "truncate text-[11px] font-semibold",
                            isMe ? "text-sol" : "text-white"
                          )}
                        >
                          {entry.name}
                        </span>
                        {isMe && (
                          <span className="rounded bg-sol/15 px-1 py-0.5 text-[8px] font-bold uppercase tracking-[0.1em] text-sol">
                            Sen
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-[9px] text-ink-500">
                        <TierBadge tier={entry.tier} />
                        <span className="flex items-center gap-0.5">
                          <Star className="h-2.5 w-2.5 fill-gold text-gold" />
                          {entry.rating.toFixed(1)}
                        </span>
                        <span>·</span>
                        <span>{entry.totalTrips} sefer</span>
                        <span className="hidden sm:inline">·</span>
                        <span className="hidden items-center gap-0.5 sm:flex">
                          <Leaf className="h-2.5 w-2.5 text-sol" />
                          {formatNumber(entry.co2SavedKg, 0)} kg
                        </span>
                      </div>
                    </div>
                    </div></TableCell>
                    <TableCell className="text-right">
                      <div className="mono-num text-xs font-semibold text-white">
                        {entry.score.toLocaleString("tr-TR")}
                      </div>
                      <div className="text-[8px] uppercase tracking-[0.1em] text-ink-500">
                        puan
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody></Table>
          </div>

          <aside className="space-y-4">
            <SpotlightCard color="sol" className="p-4">
              <div className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-sol">
                <TrendingUp className="h-3 w-3" />
                Skor formülü
              </div>
              <div className="mt-2.5 rounded-xl border border-white/[0.07] bg-obsidian/50 p-3">
                <code className="block text-[10px] leading-relaxed text-ink-200">
                  <span className="text-sol">score</span> ={" "}
                  <span className="text-iris">trips</span> × 10
                  <br />
                  <span className="pl-[52px]">+ <span className="text-gold">badges</span> × 25</span>
                  <br />
                  <span className="pl-[52px]">+ round(<span className="text-sky-400">rating</span> × 5)</span>
                </code>
              </div>
              <div className="mt-2.5 space-y-1.5">
                <ScoreRow
                  label="Yolculuk katkısı"
                  value={user.totalTrips * 10}
                  icon={<Route className="h-3 w-3" />}
                />
                <ScoreRow
                  label="Rozet katkısı"
                  value={user.badges.length * 25}
                  icon={<Award className="h-3 w-3" />}
                />
                <ScoreRow
                  label="Puan katkısı"
                  value={Math.round(user.rating * 5)}
                  icon={<Star className="h-3 w-3" />}
                />
                <div className="flex items-center justify-between border-t border-white/[0.07] pt-1.5">
                  <span className="text-[10px] font-semibold text-white">
                    Toplam
                  </span>
                  <span className="mono-num text-xs font-semibold text-sol">
                    {calculateLeaderboardScore(
                      user.totalTrips,
                      user.badges.length,
                      user.rating
                    ).toLocaleString("tr-TR")}
                  </span>
                </div>
              </div>
              <div className="mt-3">
                <div className="mb-1.5 flex items-center justify-between text-[9px] text-ink-500">
                  <span>Liderin skoruna oran</span>
                  <span className="mono-num">
                    %{Math.min(100, Math.round((myScore / topScore) * 100))}
                  </span>
                </div>
                <Progress value={(myScore / topScore) * 100} tone="sol" />
              </div>
            </SpotlightCard>

            <div className="rounded-2xl border border-white/[0.08] bg-surface/60 p-4">
              <div className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-ink-500">
                <Zap className="h-3 w-3 text-gold" />
                Seviye ödülleri
              </div>
              <div className="mt-3 space-y-2">
                {(
                  ["ELITE", "PRO", "EXPLORER", "STANDARD"] as const
                ).map((tier) => {
                  const config = TIER_CONFIG[tier];
                  return (
                    <div
                      key={tier}
                      className="flex items-center justify-between rounded-lg border border-white/[0.05] bg-white/[0.02] px-2.5 py-2"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="grid h-6 w-6 place-items-center rounded-md border"
                          style={{
                            color: config.color,
                            borderColor: `${config.color}33`,
                            backgroundColor: `${config.color}12`,
                          }}
                        >
                          <DynamicIcon name={config.icon} className="h-3 w-3" />
                        </span>
                        <div>
                          <div className="text-[10px] font-semibold text-white">
                            {config.label}
                          </div>
                          <div className="mono-num text-[8px] text-ink-500">
                            {tier === "STANDARD"
                              ? "1000+"
                              : `#${config.minRank}–${config.maxRank}`}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="mono-num text-[10px] font-semibold text-sol">
                          %{Math.round(config.cashbackRate * 100)}
                        </div>
                        <div className="mono-num text-[8px] text-ink-500">
                          {config.monthlyRewardSOL} SOL/ay
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-iris/20 bg-iris/[0.04] p-3.5">
              <div className="flex items-start gap-2">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-iris" />
                <p className="text-[9px] leading-relaxed text-ink-400">
                  Sezon sonunda ilk 10 kullanıcı{" "}
                  <span className="font-semibold text-white">0.1 SOL</span>,
                  ilk 100 <span className="font-semibold text-white">0.01 SOL</span>,
                  ilk 1000 <span className="font-semibold text-white">0.001 SOL</span>{" "}
                  aylık ödül kazanır. Ödüller Devnet cüzdanına işlenir.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5 text-[9px] text-ink-500">
              <span className="flex items-center gap-1">
                <Users className="h-3 w-3 text-sol" />
                {state.leaderboard.length} aktif kullanıcı
              </span>
              <span className="h-2.5 w-px bg-white/[0.08]" />
              <span className="flex items-center gap-1">
                <Sparkles className="h-3 w-3 text-gold" />
                Adil sıralama
              </span>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

function ScoreRow({
  label,
  value,
  icon,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between text-[9px]">
      <span className="flex items-center gap-1.5 text-ink-400">
        <span className="text-ink-500">{icon}</span>
        {label}
      </span>
      <span className="mono-num font-semibold text-ink-200">
        +{value.toLocaleString("tr-TR")}
      </span>
    </div>
  );
}
