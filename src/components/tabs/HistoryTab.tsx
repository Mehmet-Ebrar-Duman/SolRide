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
import { TierBadge } from "@/components/ui/tier-badge";
import { BadgeIcon } from "@/components/ui/badge-icon";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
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
  sky: "border-border bg-muted text-foreground",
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
    { coords: trip.origin, label: "Pickup", tone: "emerald" as const },
    { coords: trip.destination, label: "Destination", tone: "violet" as const },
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
  function claimCoupon(couponId: string) {
    const coupon = COUPON_LIBRARY.find((item) => item.id === couponId);
    dispatch({ type: "CLAIM_COUPON", payload: couponId });
    setShownCoupon(coupon);
    toast.success(
      `${coupon?.brand ?? "Coupon"} coupon added to your wallet. Code: ${
        coupon?.code ?? ""
      }`
    );
  }

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto w-full max-w-[1240px] px-4 pb-10 pt-5 sm:px-6 sm:pt-6">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">History and badges</h1>
          <p className="text-sm text-ink-400">{user.totalTrips} rides · {user.badges.length} badges · {formatNumber(user.co2SavedKg, 1)} kg CO₂ saved</p>
        </div>
        {/* ─── Section switch ───────────────────────────────────────────── */}
        <div className="mt-6 flex items-center gap-1 rounded-lg border border-border bg-muted p-1">
          {[
            { id: "trips" as const, label: "Ride history", icon: <History className="h-3.5 w-3.5" /> },
            { id: "badges" as const, label: "Badge collection", icon: <Award className="h-3.5 w-3.5" /> },
            { id: "coupons" as const, label: "Brand coupons", icon: <Ticket className="h-3.5 w-3.5" /> },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id)}
              className={cn(
                "relative flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-colors",
                section === item.id
                  ? "bg-muted text-foreground"
                  : "text-ink-400 hover:text-ink-200"
              )}
            >
              {item.icon}
              <span className="hidden sm:inline">{item.label}</span>
              <span className="sm:hidden">
                {item.id === "trips"
                  ? "History"
                  : item.id === "badges"
                    ? "Rozet"
                    : "Coupon"}
              </span>
              {item.id === "coupons" && (
                <span className="rounded-md bg-sol/10 px-1 py-0.5 text-xs text-sol">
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
                  <div className="rounded-lg border border-border bg-surface/60">
                    <EmptyState
                      icon={<History className="h-7 w-7" />}
                      title="No completed rides yet"
                      description="Complete your first ride to see your history, badges, and estimated carbon savings."
                      action={
                        <Button
                          onClick={() =>
                            dispatch({ type: "SET_TAB", payload: "find" })
                          }
                        >
                          <Compass className="h-4 w-4" />
                          Find a ride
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
                              <span className="inline-flex items-center gap-1.5 rounded-md border border-sol/20 bg-sol/[0.06] px-2 py-1 text-xs font-bold text-sol">
                                <Check className="h-3 w-3" />
                                Completed
                              </span>
                              <span className="flex items-center gap-1 text-xs text-ink-400">
                                <CalendarDays className="h-3 w-3" />
                                {formatDateLong(trip.completedAt)}
                              </span>
                            </div>

                            <div className="mt-3 flex items-start gap-2.5">
                              <div className="mt-1 flex flex-col items-center">
                                <span className="h-2 w-2 rounded-full bg-sol" />
                                <span className="my-1 h-5 w-px bg-muted" />
                                <span className="h-2 w-2 rounded-full bg-iris" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="truncate text-xs font-semibold text-foreground">
                                  {trip.origin.label}
                                </div>
                                <div className="my-1 text-xs text-ink-500">
                                  {formatDistance(trip.distanceKm)} ·{" "}
                                  {trip.userRole === "driver" ? "Driver" : "Passenger"}
                                </div>
                                <div className="truncate text-xs font-semibold text-foreground">
                                  {trip.destination.label}
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="mono-num text-sm font-semibold text-foreground">
                                  {formatCurrency(trip.priceSOL, "SOL")}
                                </div>
                                <div className="mono-num mt-0.5 text-xs text-ink-400">
                                  {formatCurrency(
                                    trip.priceLocal,
                                    trip.localCurrency
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="mt-3 flex flex-wrap items-center gap-1.5">
                              <span className="inline-flex items-center gap-1 rounded-md bg-sol/[0.06] px-1.5 py-1 text-xs text-sol">
                                <Leaf className="h-3 w-3" />
                                {formatNumber(trip.co2SavedKg, 1)} kg CO₂
                              </span>
                              <span className="inline-flex items-center gap-1 rounded-md bg-muted px-1.5 py-1 text-xs text-ink-300">
                                <Wallet className="h-3 w-3" />
                                +{formatCurrency(trip.cashbackSOL, "SOL")} cashback
                              </span>
                              {rating !== undefined && (
                                <span className="inline-flex items-center gap-1 text-xs text-ink-300">
                                  <Star className="h-3.5 w-3.5 fill-gold text-gold" />
                                  {trip.userRole === "passenger" ? "Driver" : "Passenger"} rating you gave · {rating}/5
                                </span>
                              )}
                              {trip.earnedBadges.length > 0 && (
                                <span className="inline-flex items-center gap-1 rounded-md bg-gold/[0.06] px-1.5 py-1 text-xs text-gold">
                                  <Award className="h-3 w-3" />
                                  {trip.earnedBadges.length} new badges
                                </span>
                              )}
                            </div>

                            {trip.feedback?.comment && <p className="mt-3 break-words text-sm text-ink-300">{trip.feedback.comment}</p>}
                            <Button size="sm" variant="secondary" className="mt-3" onClick={() => setMapTripId(trip.id)} aria-pressed={mapTrip?.id === trip.id}>
                              <Route className="h-3.5 w-3.5" /> Show on map
                            </Button>
                            {trip.earnedBadges.length > 0 && (
                              <div className="mt-3 flex items-center gap-2 border-t border-border pt-3">
                                {trip.earnedBadges.map((badge) => (
                                  <BadgeIcon
                                    key={badge.id}
                                    badge={badge}
                                    size="sm"
                                  />
                                ))}
                                <div className="min-w-0 flex-1">
                                  <div className="truncate text-xs font-semibold text-foreground">
                                    {trip.earnedBadges[0].name}
                                  </div>
                                  <div className="truncate text-xs text-ink-500">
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
                {mapTrip && <div className="isolate h-64 overflow-hidden rounded-lg border border-border" aria-label="Past routes"><MapView origin={mapTrip.origin} destination={mapTrip.destination} routePoints={mapTrip.routePoints} extraMarkers={historyMarkers} showRoute /></div>}
                <ReviewsCard />
              </div>
                <div className="rounded-lg border border-border bg-surface/60 p-4">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-500">
                    <Trophy className="h-3 w-3 text-gold" />
                    Membership tiers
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
                              ? "border-border bg-muted"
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
                              <div className="text-xs font-semibold text-foreground">
                                {config.label}
                              </div>
                              <div className="text-xs text-ink-500">
                                {config.description}
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="mono-num text-xs font-semibold text-sol">
                              {formatNumber(config.cashbackRate * 100, config.cashbackRate === 0.015 ? 1 : 0)}%
                            </div>
                            <div className="mono-num text-xs text-ink-500">
                              {config.monthlyRewardSOL} SOL/month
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
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-500">
                      <Award className="h-3 w-3 text-gold" />
                      Place badges
                    </div>
                    <h2 className="mt-1 text-base font-semibold tracking-[-0.02em] text-foreground">
                      Place collection
                    </h2>
                  </div>
                  <span className="mono-num rounded-lg border border-gold/20 bg-gold/[0.06] px-2 py-1 text-xs font-semibold text-gold">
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
                          "group relative flex flex-col items-center gap-1.5 rounded-lg border p-2.5 text-center transition-colors",
                          unlocked
                            ? "border-border bg-muted"
                            : "border-border bg-muted"
                        )}
                        title={badge.description}
                      >
                        <BadgeIcon
                          badge={unlockedBadge ?? badge}
                          unlocked={unlocked}
                          size="md"
                        />
                        <div className="line-clamp-2 text-xs font-semibold leading-tight text-ink-200">
                          {badge.name}
                        </div>
                        <div className="text-xs text-ink-500">
                          {unlocked ? "Unlocked" : "Locked"}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </SpotlightCard>

              <div className="space-y-4">
                <SpotlightCard color="sol" className="p-4">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-sol">
                    <Sparkles className="h-3 w-3" />
                    How to earn badges
                  </div>
                  <ul className="mt-3 space-y-2">
                    {[
                      "Complete a ride to a destination with a place badge.",
                      "Receive a five-star rating from the other participant.",
                      "Save an estimated 10 kg of CO₂ across your rides.",
                      "Reach the top 10 on the leaderboard.",
                    ].map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-xs leading-relaxed text-ink-300"
                      >
                        <span className="mt-1 grid h-3.5 w-3.5 shrink-0 place-items-center rounded-full border border-sol/25 bg-sol/[0.08] text-sol">
                          <Check className="h-2 w-2" />
                        </span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </SpotlightCard>

                <div className="rounded-lg border border-border bg-surface/60 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-ink-500">
                      Collection progress
                    </span>
                    <span className="mono-num text-xs text-foreground">
                      {Math.round((user.badges.length / allBadges.length) * 100)}%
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
                  <h2 className="text-base font-semibold tracking-[-0.02em] text-foreground">
                    Brand coupons
                  </h2>
                </div>
                <span className="rounded-lg border border-sol/20 bg-sol/[0.06] px-2 py-1 text-xs font-semibold text-sol">
                  {user.badges.length} badges · {coupons.filter((c) => c.unlocked).length} available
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
                        "relative overflow-hidden rounded-lg border p-4 transition-colors",
                        unlocked
                          ? "border-border bg-surface/70"
                          : "border-border bg-surface/30"
                      )}
                    >
                      <div className="relative flex items-start justify-between gap-2">
                        <div
                          className={cn(
                            "grid h-10 w-10 place-items-center rounded-lg border",
                            accent
                          )}
                        >
                          <DynamicIcon name={coupon.icon} className="h-[18px] w-[18px]" />
                        </div>
                        <div className="text-right">
                          <div className="mono-num text-lg font-semibold tracking-[-0.03em] text-foreground">
                            {coupon.discount}
                          </div>
                          <div className="text-xs text-ink-500">
                            off
                          </div>
                        </div>
                      </div>
                      <div className="relative mt-3">
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-semibold text-foreground">
                            {coupon.brand}
                          </span>
                          {!unlocked && (
                            <Lock className="h-3 w-3 text-ink-500" />
                          )}
                        </div>
                        <div className="mt-0.5 text-xs text-ink-400">
                          {coupon.title}
                        </div>
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-500">
                          {coupon.description}
                        </p>
                      </div>

                      <div className="relative mt-3 border-t border-border pt-2.5">
                        {unlocked ? (
                          claimed ? (
                            <Button size="sm" variant="secondary" className="w-full" onClick={() => setShownCoupon(coupon)}>
                              <Ticket className="h-3.5 w-3.5" /> Show QR code
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="secondary"
                              className="w-full"
                              onClick={() => claimCoupon(coupon.id)}
                            >
                              <Ticket className="h-3.5 w-3.5" />
                              Claim coupon
                            </Button>
                          )
                        ) : (
                          <div className="flex items-center justify-between text-xs text-ink-500">
                            <span className="flex items-center gap-1">
                              <Lock className="h-3 w-3" />
                              {coupon.minBadges} badges required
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
      <Modal open={Boolean(shownCoupon)} onClose={() => setShownCoupon(undefined)} ariaLabel="Discount coupon" className="max-w-sm">
        {shownCoupon && <div className="grid justify-items-center gap-3 p-6">
          <h2 className="text-lg font-semibold">{shownCoupon.brand} · {shownCoupon.discount}</h2>
          <QRCodeSVG value={shownCoupon.code} size={168} marginSize={4} title={shownCoupon.brand + " discount code"} />
          <code className="mono-num text-sol">{shownCoupon.code}</code>
          <p className="text-xs text-ink-400">Demo coupon</p>
        </div>}
      </Modal>
    </div>
  );
}

export function ReviewsCard() {
  const { state } = useApp();
  return (
    <div className="rounded-lg border border-border bg-surface/60 p-4">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-xs font-semibold text-ink-500">
          <Star className="h-3 w-3 fill-gold text-gold" />
          Recent reviews
        </span>
        <span className="text-xs text-ink-500">
          {state.reviews.length} reviews
        </span>
      </div>
      <div className="mt-3 space-y-3">
        {state.reviews.slice(0, 3).map((review) => (
          <div
            key={review.id}
            className="rounded-lg border border-border bg-muted p-2.5"
          >
            <div className="flex items-center gap-2">
              <Avatar name={review.author} initials={review.avatar} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-semibold text-foreground">
                  {review.author}
                </div>
                <div className="flex items-center gap-1 text-xs text-ink-500">
                  {review.role === "driver" ? (
                    <CarFront className="h-2.5 w-2.5" />
                  ) : (
                    <UserRound className="h-2.5 w-2.5" />
                  )}
                  {review.role === "driver" ? "Driver" : "Passenger"}
                  <span>·</span>
                  <span className="flex items-center gap-0.5">
                    <Star className="h-2 w-2 fill-gold text-gold" />
                    {review.rating}.0
                  </span>
                </div>
              </div>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-ink-300">
              {review.text}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
