"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Award,
  BadgeCheck,
  CalendarDays,
  CarFront,
  Check,
  Compass,
  History,
  Leaf,
  Lock,
  Route,
  Sparkles,
  Star,
  Ticket,
  Trophy,
  UserRound,
  Wallet,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { MapView } from "@/components/map/MapView";
import { Modal } from "@/components/ui/modal";
import type { Coupon } from "@/types";
import { toast } from "sonner";
import { useApp } from "@/context/AppContext";
import { SpotlightCard } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat";
import { TierBadge } from "@/components/ui/tier-badge";
import { BadgeIcon } from "@/components/ui/badge-icon";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { EmptyState } from "@/components/ui/empty-state";
import {
  BADGE_LIBRARY,
  COUPON_LIBRARY,
  TIER_CONFIG,
  formatCurrency,
  formatDateLong,
  formatDistance,
  formatNumber,
  getUnlockedCoupons,
} from "@/lib/utils";
import { DynamicIcon } from "@/components/ui/icon-map";
import { cn } from "@/lib/cn";

const ACCENT_CLASSES: Record<string, string> = {
  emerald: "border-sol/20 bg-sol/[0.06] text-sol",
  violet: "border-iris/20 bg-iris/[0.06] text-iris",
  amber: "border-gold/20 bg-gold/[0.06] text-gold",
  sky: "border-sky-400/20 bg-sky-400/[0.06] text-sky-400",
};

export function HistoryTab() {
  const { state, dispatch } = useApp();
  const [section, setSection] = useState<"trips" | "badges" | "coupons">(
    "trips"
  );

  const user = state.user;
  const [mapTripId, setMapTripId] = useState<string>();
  const [shownCoupon, setShownCoupon] = useState<Coupon>();
  const mapTrip = state.completedTrips.find(({ id }) => id === mapTripId) ?? state.completedTrips[0];
  const historyMarkers = useMemo(() => state.completedTrips.filter(({ id }) => id !== mapTrip?.id).flatMap((trip) => [
    { coords: trip.origin, label: "Başlangıç", tone: "emerald" as const },
    { coords: trip.destination, label: "Varış", tone: "violet" as const },
  ]), [state.completedTrips, mapTrip?.id]);
  const allBadges = useMemo(() => [
    ...Object.values(BADGE_LIBRARY),
    ...user.badges.filter((badge) => !Object.values(BADGE_LIBRARY).some(({ id }) => badge.id === id)),
  ], [user.badges]);
  const unlockedIds = useMemo(
    () => new Set(user.badges.map((badge) => badge.id)),
    [user.badges]
  );
  const coupons = useMemo(
    () => getUnlockedCoupons(user.badges.length, user.leaderboardRank),
    [user.badges.length, user.leaderboardRank]
  );
  const locationBadges = user.badges.filter(
    (badge) => badge.type === "location"
  ).length;

  const nextTier = useMemo(() => {
    if (user.leaderboardRank <= 10) return null;
    if (user.leaderboardRank <= 100) {
      return {
        target: 10,
        label: "Elit",
        need: user.leaderboardRank - 10,
      };
    }
    if (user.leaderboardRank <= 1000) {
      return { target: 100, label: "Pro", need: user.leaderboardRank - 100 };
    }
    return {
      target: 1000,
      label: "Kaşif",
      need: user.leaderboardRank - 1000,
    };
  }, [user.leaderboardRank]);

  function claimCoupon(couponId: string) {
    const coupon = COUPON_LIBRARY.find((item) => item.id === couponId);
    dispatch({ type: "CLAIM_COUPON", payload: couponId });
    setShownCoupon(coupon);
    toast.success(
      `${coupon?.brand ?? "Kupon"} kuponu cüzdanına eklendi. Kod: ${
        coupon?.code ?? ""
      }`
    );
  }

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto w-full max-w-[1240px] px-4 pb-10 pt-5 sm:px-6 sm:pt-6">
        {/* ─── Profile hero ─────────────────────────────────────────────── */}
        <SpotlightCard
          color="sol"
          className="relative overflow-hidden rounded-3xl p-5 sm:p-6"
        >
          <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-sol/[0.1] blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-iris/[0.08] blur-3xl" />

          <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3.5">
              <div className="relative">
                <Avatar
                  name={user.name}
                  initials={user.avatar}
                  size="xl"
                  verified={user.kycVerified}
                />
                <span className="absolute -bottom-1 -right-1 rounded-lg border border-obsidian bg-surface-raised px-1.5 py-0.5">
                  <span className="mono-num text-[9px] font-bold text-sol">
                    #{user.leaderboardRank}
                  </span>
                </span>
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl font-semibold tracking-[-0.03em] text-white sm:text-2xl">
                    {user.name}
                  </h1>
                  <TierBadge tier={user.tier} size="md" />
                  {user.kycVerified && (
                    <span className="inline-flex items-center gap-1 rounded-md border border-sol/20 bg-sol/[0.08] px-1.5 py-1 text-[8px] font-bold uppercase tracking-[0.12em] text-sol">
                      <BadgeCheck className="h-2.5 w-2.5" />
                      KYC
                    </span>
                  )}
                </div>
                <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-ink-400">
                  <span className="flex items-center gap-1">
                    <Star className="h-3 w-3 fill-gold text-gold" />
                    {user.rating.toFixed(1)} puan
                  </span>
                  <span>·</span>
                  <span>{user.totalTrips} tamamlanan yolculuk</span>
                  <span>·</span>
                  <span>{formatNumber(user.co2SavedKg, 1)} kg CO₂</span>
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <span className="rounded-md border border-white/[0.08] bg-white/[0.03] px-1.5 py-1 text-[9px] text-ink-300">
                    {user.badges.length} rozet
                  </span>
                  <span className="rounded-md border border-white/[0.08] bg-white/[0.03] px-1.5 py-1 text-[9px] text-ink-300">
                    {locationBadges} mekân
                  </span>
                  <span className="rounded-md border border-white/[0.08] bg-white/[0.03] px-1.5 py-1 text-[9px] text-ink-300">
                    {state.claimedCoupons.length} kupon
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:gap-3 lg:min-w-[360px]">
              <HeroMetric
                label="Skor"
                value={user.leaderboardScore.toLocaleString("tr-TR")}
                icon={<Trophy className="h-3.5 w-3.5" />}
                tone="sol"
              />
              <HeroMetric
                label="Cashback"
                value={formatCurrency(
                  TIER_CONFIG[user.tier].cashbackRate * 100,
                  "USD"
                ).replace("$", "%")}
                icon={<Wallet className="h-3.5 w-3.5" />}
                tone="iris"
              />
              <HeroMetric
                label="Aylık"
                value={`${TIER_CONFIG[user.tier].monthlyRewardSOL} SOL`}
                icon={<Sparkles className="h-3.5 w-3.5" />}
                tone="gold"
              />
            </div>
          </div>

          {nextTier && (
            <div className="relative mt-5 flex flex-col gap-2 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3 sm:flex-row sm:items-center">
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-sol" />
                <p className="text-[10px] text-ink-300">
                  <span className="font-semibold text-white">
                    {nextTier.label}
                  </span>{" "}
                  seviyesine{" "}
                  <span className="mono-num font-semibold text-sol">
                    {nextTier.need}
                  </span>{" "}
                  sıra kaldı.
                </p>
              </div>
              <div className="w-full sm:w-40">
                <Progress
                  value={
                    ((user.leaderboardRank - nextTier.target) /
                      (nextTier.target === 10 ? 90 : 900)) *
                    100
                  }
                  tone="sol"
                />
              </div>
            </div>
          )}
        </SpotlightCard>

        {/* ─── Stats ────────────────────────────────────────────────────── */}
        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard
            label="Toplam yolculuk"
            value={
              <AnimatedNumber
                value={user.totalTrips}
                format={(value) => formatNumber(value)}
              />
            }
            hint="Tamamlanan sefer"
            icon={<Route className="h-4 w-4" />}
            accent="sol"
          />
          <StatCard
            label="CO₂ tasarrufu"
            value={`${formatNumber(user.co2SavedKg, 1)} kg`}
            hint="Paylaşımlı sürüşle önlendi"
            icon={<Leaf className="h-4 w-4" />}
            accent="sol"
          />
          <StatCard
            label="Ortalama puan"
            value={user.rating.toFixed(2)}
            hint="Aldığın değerlendirmeler"
            icon={<Star className="h-4 w-4" />}
            accent="gold"
          />
          <StatCard
            label="Rozet koleksiyonu"
            value={`${user.badges.length}/${allBadges.length}`}
            hint={`${locationBadges} mekân rozeti açıldı`}
            icon={<Award className="h-4 w-4" />}
            accent="iris"
          />
        </div>

        {/* ─── Section switch ───────────────────────────────────────────── */}
        <div className="mt-6 flex items-center gap-1 rounded-xl border border-white/[0.08] bg-white/[0.03] p-1">
          {[
            { id: "trips" as const, label: "Yolculuk geçmişi", icon: <History className="h-3.5 w-3.5" /> },
            { id: "badges" as const, label: "Rozet vitrini", icon: <Award className="h-3.5 w-3.5" /> },
            { id: "coupons" as const, label: "Marka kuponları", icon: <Ticket className="h-3.5 w-3.5" /> },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id)}
              className={cn(
                "relative flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-colors",
                section === item.id
                  ? "bg-white/[0.08] text-white"
                  : "text-ink-400 hover:text-ink-200"
              )}
            >
              {item.icon}
              <span className="hidden sm:inline">{item.label}</span>
              <span className="sm:hidden">
                {item.id === "trips"
                  ? "Geçmiş"
                  : item.id === "badges"
                    ? "Rozet"
                    : "Kupon"}
              </span>
              {item.id === "coupons" && (
                <span className="rounded-md bg-sol/10 px-1 py-0.5 text-[9px] text-sol">
                  {coupons.filter((item) => item.unlocked).length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* ─── Section content ──────────────────────────────────────────── */}
        <div className="mt-4">
          {section === "trips" && (
            <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
              <div>
                {state.completedTrips.length === 0 ? (
                  <div className="rounded-2xl border border-white/[0.08] bg-surface/60">
                    <EmptyState
                      icon={<History className="h-7 w-7" />}
                      title="Henüz tamamlanan yolculuk yok"
                      description="İlk escrow yolculuğunu tamamladığında geçmiş, rozetler ve karbon tasarrufun burada birikir."
                      action={
                        <Button
                          onClick={() =>
                            dispatch({ type: "SET_TAB", payload: "find" })
                          }
                        >
                          <Compass className="h-4 w-4" />
                          Yolculuk bul
                        </Button>
                      }
                      className="min-h-[360px]"
                    />
                  </div>
                ) : (
                  <div className="space-y-3">
                    {state.completedTrips.map((trip, index) => {
                      const rating = trip.feedback?.rating ?? (trip.userRole === "passenger" ? trip.driverRating : trip.passengerRating);
                      return (
                        <motion.div
                          key={trip.id}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: Math.min(index * 0.04, 0.2) }}
                        >
                          <SpotlightCard
                            color={trip.userRole === "driver" ? "iris" : "sol"}
                            className="p-4"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1.5 rounded-md border border-sol/20 bg-sol/[0.06] px-2 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-sol">
                                <Check className="h-3 w-3" />
                                Tamamlandı
                              </span>
                              <span className="flex items-center gap-1 text-[10px] text-ink-400">
                                <CalendarDays className="h-3 w-3" />
                                {formatDateLong(trip.completedAt)}
                              </span>
                            </div>

                            <div className="mt-3 flex items-start gap-2.5">
                              <div className="mt-1 flex flex-col items-center">
                                <span className="h-2 w-2 rounded-full bg-sol shadow-[0_0_8px_#14F195]" />
                                <span className="my-1 h-5 w-px bg-white/15" />
                                <span className="h-2 w-2 rounded-full bg-iris shadow-[0_0_8px_#8B5CF6]" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="truncate text-xs font-semibold text-white">
                                  {trip.origin.label}
                                </div>
                                <div className="my-1 text-[10px] text-ink-500">
                                  {formatDistance(trip.distanceKm)} ·{" "}
                                  {trip.userRole === "driver" ? "Sürücü" : "Yolcu"}
                                </div>
                                <div className="truncate text-xs font-semibold text-white">
                                  {trip.destination.label}
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="mono-num text-sm font-semibold text-white">
                                  {formatCurrency(trip.priceSOL, "SOL")}
                                </div>
                                <div className="mono-num mt-0.5 text-[10px] text-ink-400">
                                  {formatCurrency(
                                    trip.priceLocal,
                                    trip.localCurrency
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="mt-3 flex flex-wrap items-center gap-1.5">
                              <span className="inline-flex items-center gap-1 rounded-md bg-sol/[0.06] px-1.5 py-1 text-[9px] text-sol">
                                <Leaf className="h-3 w-3" />
                                {formatNumber(trip.co2SavedKg, 1)} kg CO₂
                              </span>
                              <span className="inline-flex items-center gap-1 rounded-md bg-white/[0.04] px-1.5 py-1 text-[9px] text-ink-300">
                                <Wallet className="h-3 w-3" />
                                +{formatCurrency(trip.cashbackSOL, "SOL")} cashback
                              </span>
                              {rating !== undefined && (
                                <span className="inline-flex items-center gap-1 text-xs text-ink-300">
                                  <Star className="h-3.5 w-3.5 fill-gold text-gold" />
                                  {trip.userRole === "passenger" ? "Sürücüye" : "Yolcuya"} verdiğin puan · {rating}/5
                                </span>
                              )}
                              {trip.earnedBadges.length > 0 && (
                                <span className="inline-flex items-center gap-1 rounded-md bg-gold/[0.06] px-1.5 py-1 text-[9px] text-gold">
                                  <Award className="h-3 w-3" />
                                  {trip.earnedBadges.length} yeni rozet
                                </span>
                              )}
                            </div>

                            {trip.feedback?.comment && <p className="mt-3 break-words text-sm text-ink-300">{trip.feedback.comment}</p>}
                            <Button size="sm" variant="secondary" className="mt-3" onClick={() => setMapTripId(trip.id)} aria-pressed={mapTrip?.id === trip.id}>
                              <Route className="h-3.5 w-3.5" /> Haritada göster
                            </Button>
                            {trip.earnedBadges.length > 0 && (
                              <div className="mt-3 flex items-center gap-2 border-t border-white/[0.06] pt-3">
                                {trip.earnedBadges.map((badge) => (
                                  <BadgeIcon
                                    key={badge.id}
                                    badge={badge}
                                    size="sm"
                                  />
                                ))}
                                <div className="min-w-0 flex-1">
                                  <div className="truncate text-[10px] font-semibold text-white">
                                    {trip.earnedBadges[0].name}
                                  </div>
                                  <div className="truncate text-[9px] text-ink-500">
                                    {trip.earnedBadges[0].description}
                                  </div>
                                </div>
                              </div>
                            )}
                          </SpotlightCard>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </div>

              <aside className="space-y-4">
                <div className="space-y-4">
                {mapTrip && <div className="isolate h-64 overflow-hidden rounded-2xl border border-white/10" aria-label="Geçmiş rotalar"><MapView origin={mapTrip.origin} destination={mapTrip.destination} routePoints={mapTrip.routePoints} extraMarkers={historyMarkers} showRoute /></div>}
                <ReviewsCard />
              </div>
                <div className="rounded-2xl border border-white/[0.08] bg-surface/60 p-4">
                  <div className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-ink-500">
                    <Trophy className="h-3 w-3 text-gold" />
                    Seviye ekonomisi
                  </div>
                  <div className="mt-3 space-y-2">
                    {(
                      ["ELITE", "PRO", "EXPLORER", "STANDARD"] as const
                    ).map((tier) => {
                      const config = TIER_CONFIG[tier];
                      const active = user.tier === tier;
                      return (
                        <div
                          key={tier}
                          className={cn(
                            "flex items-center justify-between rounded-lg border px-2.5 py-2",
                            active
                              ? "border-white/[0.12] bg-white/[0.05]"
                              : "border-transparent"
                          )}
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
                              <DynamicIcon
                                name={config.icon}
                                className="h-3 w-3"
                              />
                            </span>
                            <div>
                              <div className="text-[10px] font-semibold text-white">
                                {config.label}
                              </div>
                              <div className="text-[8px] text-ink-500">
                                {config.description}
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
              </aside>
            </div>
          )}

          {section === "badges" && (
            <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
              <SpotlightCard color="gold" className="p-4 sm:p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-ink-500">
                      <Award className="h-3 w-3 text-gold" />
                      Mekân rozetleri
                    </div>
                    <h2 className="mt-1 text-base font-semibold tracking-[-0.02em] text-white">
                      Keşif vitrini
                    </h2>
                  </div>
                  <span className="mono-num rounded-lg border border-gold/20 bg-gold/[0.06] px-2 py-1 text-[10px] font-semibold text-gold">
                    {user.badges.length} / {allBadges.length}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2.5 sm:grid-cols-4 lg:grid-cols-5">
                  {allBadges.map((badge) => {
                    const unlocked = unlockedIds.has(badge.id);
                    const unlockedBadge = user.badges.find(
                      (item) => item.id === badge.id
                    );
                    return (
                      <div
                        key={badge.id}
                        className={cn(
                          "group relative flex flex-col items-center gap-1.5 rounded-2xl border p-2.5 text-center transition-colors",
                          unlocked
                            ? "border-white/[0.1] bg-white/[0.035]"
                            : "border-white/[0.05] bg-white/[0.015]"
                        )}
                        title={badge.description}
                      >
                        <BadgeIcon
                          badge={unlockedBadge ?? badge}
                          unlocked={unlocked}
                          size="md"
                        />
                        <div className="line-clamp-2 text-[9px] font-semibold leading-tight text-ink-200">
                          {badge.name}
                        </div>
                        <div className="text-[8px] uppercase tracking-[0.1em] text-ink-500">
                          {unlocked ? "Açıldı" : "Kilitli"}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </SpotlightCard>

              <div className="space-y-4">
                <SpotlightCard color="sol" className="p-4">
                  <div className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-sol">
                    <Sparkles className="h-3 w-3" />
                    Rozet nasıl kazanılır
                  </div>
                  <ul className="mt-3 space-y-2">
                    {[
                      "Varış noktası mekân rozetiyle eşleşen bir yolculuk tamamla.",
                      "Karşı taraftan 5 yıldız al.",
                      "Toplam 10 kg CO₂ tasarrufu eşiğini geç.",
                      "Liderlik tablosunda ilk 10'a gir.",
                    ].map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-[10px] leading-relaxed text-ink-300"
                      >
                        <span className="mt-1 grid h-3.5 w-3.5 shrink-0 place-items-center rounded-full border border-sol/25 bg-sol/[0.08] text-sol">
                          <Check className="h-2 w-2" />
                        </span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </SpotlightCard>

                <div className="rounded-2xl border border-white/[0.08] bg-surface/60 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-semibold uppercase tracking-[0.18em] text-ink-500">
                      Koleksiyon ilerlemesi
                    </span>
                    <span className="mono-num text-[10px] text-white">
                      %{Math.round((user.badges.length / allBadges.length) * 100)}
                    </span>
                  </div>
                  <div className="mt-2">
                    <Progress
                      value={(user.badges.length / allBadges.length) * 100}
                      tone="gold"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {section === "coupons" && (
            <div>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold tracking-[-0.02em] text-white">
                    Marka kuponları
                  </h2>
                </div>
                <span className="rounded-lg border border-sol/20 bg-sol/[0.06] px-2 py-1 text-[9px] font-semibold text-sol">
                  {user.badges.length} rozet · {coupons.filter((c) => c.unlocked).length} açık
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {coupons.map(({ coupon, unlocked }) => {
                  const claimed = state.claimedCoupons.includes(coupon.id);
                  const accent =
                    ACCENT_CLASSES[coupon.accent] ?? ACCENT_CLASSES.emerald;
                  return (
                    <div
                      key={coupon.id}
                      className={cn(
                        "relative overflow-hidden rounded-2xl border p-4 transition-colors",
                        unlocked
                          ? "border-white/[0.1] bg-surface/70"
                          : "border-white/[0.05] bg-surface/30"
                      )}
                    >
                      <div
                        className={cn(
                          "pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full blur-2xl",
                          coupon.accent === "emerald" && "bg-sol/[0.08]",
                          coupon.accent === "violet" && "bg-iris/[0.08]",
                          coupon.accent === "amber" && "bg-gold/[0.08]",
                          coupon.accent === "sky" && "bg-sky-400/[0.08]"
                        )}
                      />
                      <div className="relative flex items-start justify-between gap-2">
                        <div
                          className={cn(
                            "grid h-10 w-10 place-items-center rounded-xl border",
                            accent
                          )}
                        >
                          <DynamicIcon name={coupon.icon} className="h-[18px] w-[18px]" />
                        </div>
                        <div className="text-right">
                          <div className="mono-num text-lg font-semibold tracking-[-0.03em] text-white">
                            {coupon.discount}
                          </div>
                          <div className="text-[8px] uppercase tracking-[0.12em] text-ink-500">
                            indirim
                          </div>
                        </div>
                      </div>
                      <div className="relative mt-3">
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-semibold text-white">
                            {coupon.brand}
                          </span>
                          {!unlocked && (
                            <Lock className="h-3 w-3 text-ink-500" />
                          )}
                        </div>
                        <div className="mt-0.5 text-[10px] text-ink-400">
                          {coupon.title}
                        </div>
                        <p className="mt-1.5 line-clamp-2 text-[9px] leading-relaxed text-ink-500">
                          {coupon.description}
                        </p>
                      </div>

                      <div className="relative mt-3 border-t border-white/[0.06] pt-2.5">
                        {unlocked ? (
                          claimed ? (
                            <Button size="sm" variant="secondary" className="w-full" onClick={() => setShownCoupon(coupon)}>
                              <Ticket className="h-3.5 w-3.5" /> QR kodunu göster
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="secondary"
                              className="w-full"
                              onClick={() => claimCoupon(coupon.id)}
                            >
                              <Ticket className="h-3.5 w-3.5" />
                              Kuponu al
                            </Button>
                          )
                        ) : (
                          <div className="flex items-center justify-between text-[9px] text-ink-500">
                            <span className="flex items-center gap-1">
                              <Lock className="h-3 w-3" />
                              {coupon.minBadges} rozet gerekli
                            </span>
                            <span className="mono-num">
                              {user.badges.length}/{coupon.minBadges}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
      <Modal open={Boolean(shownCoupon)} onClose={() => setShownCoupon(undefined)} ariaLabel="İndirim kuponu" className="max-w-sm">
        {shownCoupon && <div className="grid justify-items-center gap-3 p-6">
          <h2 className="text-lg font-semibold">{shownCoupon.brand} · {shownCoupon.discount}</h2>
          <QRCodeSVG value={shownCoupon.code} size={168} marginSize={4} title={shownCoupon.brand + " indirim kodu"} />
          <code className="mono-num text-sol">{shownCoupon.code}</code>
          <p className="text-xs text-ink-400">Demo kuponu</p>
        </div>}
      </Modal>
    </div>
  );
}

function HeroMetric({
  label,
  value,
  icon,
  tone,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  tone: "sol" | "iris" | "gold";
}) {
  const toneClass = {
    sol: "text-sol border-sol/20 bg-sol/[0.06]",
    iris: "text-iris border-iris/20 bg-iris/[0.06]",
    gold: "text-gold border-gold/20 bg-gold/[0.06]",
  }[tone];

  return (
    <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-2.5">
      <div className={cn("inline-flex rounded-md border p-1", toneClass)}>
        {icon}
      </div>
      <div className="mono-num mt-1.5 truncate text-sm font-semibold text-white">
        {value}
      </div>
      <div className="text-[8px] uppercase tracking-[0.12em] text-ink-500">
        {label}
      </div>
    </div>
  );
}

export function ReviewsCard() {
  const { state } = useApp();
  return (
    <div className="rounded-2xl border border-white/[0.08] bg-surface/60 p-4">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-ink-500">
          <Star className="h-3 w-3 fill-gold text-gold" />
          Son yorumlar
        </span>
        <span className="text-[9px] text-ink-500">
          {state.reviews.length} yorum
        </span>
      </div>
      <div className="mt-3 space-y-3">
        {state.reviews.slice(0, 3).map((review) => (
          <div
            key={review.id}
            className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-2.5"
          >
            <div className="flex items-center gap-2">
              <Avatar name={review.author} initials={review.avatar} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="truncate text-[10px] font-semibold text-white">
                  {review.author}
                </div>
                <div className="flex items-center gap-1 text-[8px] text-ink-500">
                  {review.role === "driver" ? (
                    <CarFront className="h-2.5 w-2.5" />
                  ) : (
                    <UserRound className="h-2.5 w-2.5" />
                  )}
                  {review.role === "driver" ? "Sürücü" : "Yolcu"}
                  <span>·</span>
                  <span className="flex items-center gap-0.5">
                    <Star className="h-2 w-2 fill-gold text-gold" />
                    {review.rating}.0
                  </span>
                </div>
              </div>
            </div>
            <p className="mt-2 line-clamp-2 text-sm text-ink-300">
              {review.text}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
