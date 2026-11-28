"use client";

import { Avatar } from "@/components/ui/avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAppState } from "@/context/AppContext";
import { TIER_CONFIG, formatNumber } from "@/lib/utils";
import type { LeaderboardEntry } from "@/types";

export function LeaderboardTab() {
  const { user, leaderboard } = useAppState();
  const userIndex = leaderboard.findIndex((entry) => entry.id === user.id);
  const leaders = leaderboard.slice(0, 3);
  const nearby = leaderboard.slice(Math.max(3, userIndex - 4), Math.max(12, userIndex + 5));
  const current = leaderboard[userIndex];

  function rankingTable(entries: LeaderboardEntry[], title: string) {
    return (
      <section className="overflow-hidden rounded-lg border border-border bg-surface">
        <h2 className="border-b border-border px-4 py-3 text-base font-semibold">{title}</h2>
        <Table aria-label={title}>
          <TableHeader>
            <TableRow><TableHead className="w-16">Rank</TableHead><TableHead>Profile</TableHead><TableHead className="text-right">Score</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            {entries.map((entry) => (
              <TableRow key={entry.id} className={entry.id === user.id ? "bg-accent" : undefined}>
                <TableCell className="tabular-nums text-ink-400">{entry.rank}</TableCell>
                <TableCell>
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Avatar name={entry.name} initials={entry.avatar} size="sm" />
                    <span className="text-sm font-semibold">{entry.name}{entry.id === user.id && <span className="ml-2 text-xs font-normal text-ink-400">You</span>}</span>
                  </div>
                </TableCell>
                <TableCell className="text-right font-semibold tabular-nums">{formatNumber(entry.score)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>
    );
  }

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-5xl space-y-5 px-4 py-6 sm:px-6 sm:py-8">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Leaderboard</h1>
          <p className="text-sm text-ink-400">Your rank <strong className="font-semibold text-foreground">#{current?.rank ?? user.leaderboardRank}</strong> · {formatNumber(current?.score ?? user.leaderboardScore)} points</p>
        </div>
        {rankingTable(leaders, "Top three")}
        {rankingTable(nearby, "Nearby ranks")}
        <details className="rounded-lg border border-border bg-surface px-4 py-3">
          <summary className="cursor-pointer text-sm font-semibold">Scoring and tier rewards</summary>
          <p className="mt-3 text-sm leading-relaxed text-ink-400">Each ride earns 10 points and each badge earns 25. Your average rating is multiplied by five and rounded to the nearest whole number.</p>
          <ul className="mt-3 divide-y divide-border text-sm">
            {Object.values(TIER_CONFIG).map(({ label, minRank, maxRank, cashbackRate, monthlyRewardSOL }) => (
              <li key={label} className="flex flex-wrap justify-between gap-2 py-2">
                <span>{label} · {maxRank === Infinity ? minRank + "+" : minRank + "–" + maxRank}</span>
                <span className="text-ink-400">{formatNumber(cashbackRate * 100, cashbackRate === 0.015 ? 1 : 0)}% cashback · {monthlyRewardSOL} SOL/month</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-ink-400">Rewards are simulated.</p>
        </details>
      </div>
    </div>
  );
}
