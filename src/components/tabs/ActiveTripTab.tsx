"use client";

import React from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  CarFront,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Gauge,
  Info,
  Lock,
  MapPin,
  Navigation,
  Radio,
  Route,
  ShieldAlert,
  ShieldCheck,
  Timer,
  Unlock,
  UserRound,
  Wallet,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/context/AppContext";
import { MapView } from "@/components/map/MapView";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { SpotlightCard } from "@/components/ui/card";
import { TierBadge } from "@/components/ui/tier-badge";
import { Avatar } from "@/components/ui/avatar";
import { EmptyState } from "@/components/ui/empty-state";
import {
  calculateCommissionAndCashback,
  convert,
  formatCurrency,
  formatDateTime,
  formatDistance,
  formatDuration,
  formatNumber,
  formatTime,
  TIER_CONFIG,
} from "@/lib/utils";
import { solscanTxUrl, truncateAddress } from "@/lib/solana";
import type { EscrowProof, ExternalUserProfile } from "@/types";
import { cn } from "@/lib/cn";

export function ActiveTripTab() {
  const { state, dispatch } = useApp();
  const trip = state.activeTrip;

  if (!trip) {
    return (
      <div className="relative h-full">
        <EmptyState
          icon={<Navigation className="h-7 w-7" />}
          title="Aktif yolculuk yok"
          description="Bir sürücü ilanı rezerve ettiğinde veya bir yolcu talebini kabul ettiğinde escrow akışı burada başlar."
          action={
            <Button
              onClick={() => dispatch({ type: "SET_TAB", payload: "find" })}
            >
              <Navigation className="h-4 w-4" />
              Yolculuk bul
            </Button>
          }
        />
      </div>
    );
  }

  const listing = trip.listing;
  const escrow = trip.escrowStatus;
  const totalDistMeters = Math.max(1, listing.distanceKm * 1000);
  const dist = trip.distanceToDestinationMeters;
  const progressPct = Math.max(
    0,
    Math.min(100, ((totalDistMeters - dist) / totalDistMeters) * 100)
  );
  const isArrived = dist <= 100;
  const isFrozen = escrow === "FROZEN_DISPUTE";
  const isReleased = escrow === "RELEASED_TO_DRIVER";
  const displayCurrency = state.selectedCurrency;
  const lockedRates = trip.lockedRates;
  const localAmount = convert(
    listing.price.usdAmount,
    "USD",
    displayCurrency,
    lockedRates
  );

  const driverTier =
    trip.driverTierAtLock ?? listing.driverProfile?.tier ??
    (trip.userRole === "driver" ? state.user.tier : "STANDARD");
  const passengerTier =
    trip.passengerTierAtLock ?? listing.passengerProfile?.tier ??
    (trip.userRole === "passenger" ? state.user.tier : "STANDARD");
  const { commission, driverNet, driverCashback, passengerCashback } =
    calculateCommissionAndCashback(
      listing.price.solAmount,
      driverTier,
      passengerTier
    );
  const userCashback =
    trip.userRole === "driver" ? driverCashback : passengerCashback;

  const otherParty: ExternalUserProfile | undefined =
    trip.userRole === "passenger" ? listing.driverProfile : listing.passengerProfile;

  const statusColor = isFrozen
    ? "#a63c43"
    : isReleased
      ? "#285776"
      : "#285776";

  const statusLabel = isFrozen
    ? "Donduruldu"
    : isReleased
      ? "Serbest bırakıldı"
      : "Kilitli";

  function handleGpsSlider(value: number) {
    const newDist = Math.max(0, Math.ceil(totalDistMeters) - value);
    dispatch({ type: "UPDATE_GPS_DISTANCE", payload: Math.round(newDist) });
  }

  function handleArrive() {
    dispatch({ type: "UPDATE_GPS_DISTANCE", payload: 50 });

  }

  function handleOpenRating() {
    if (!trip) return;
    dispatch({ type: "SET_RATING_MODAL", payload: trip.id });
  }

  return (
    <div className="flex h-full flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
      <section className="order-2 workspace-panel flex min-h-0 min-w-0 flex-1 flex-col bg-surface lg:order-1 lg:overflow-y-auto">
        <div className="border-b border-border p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">Aktif yolculuk</h1>
            </div>
            <span
              className="inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-xs font-bold"
              style={{
                color: statusColor,
                borderColor: `${statusColor}33`,
                backgroundColor: `${statusColor}12`,
              }}
            >
              {isFrozen ? (
                <ShieldAlert className="h-3 w-3" />
              ) : isReleased ? (
                <Unlock className="h-3 w-3" />
              ) : (
                <Lock className="h-3 w-3" />
              )}
              {statusLabel}
            </span>
          </div>
        </div>

        <div className="space-y-3 p-4 sm:p-5">
          <SpotlightCard
            color={isFrozen ? "gold" : "sol"}
            className="overflow-hidden p-4"
            style={{
              borderColor: `${statusColor}33`,
            }}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-ink-500">
                  Escrow tutarı
                </div>
                <div className="mono-num mt-1.5 text-xl font-semibold text-foreground">
                  {formatCurrency(listing.price.solAmount, "SOL")}
                </div>
                <div className="mono-num mt-0.5 text-xs text-ink-400">
                  {formatCurrency(localAmount, displayCurrency, lockedRates)}{" "}
                  {displayCurrency}
                </div>
              </div>
              <div
                className="grid h-11 w-11 place-items-center rounded-lg border"
                style={{
                  color: statusColor,
                  borderColor: `${statusColor}33`,
                  backgroundColor: `${statusColor}10`,
                }}
              >
                {isFrozen ? (
                  <ShieldAlert className="h-5 w-5" />
                ) : isReleased ? (
                  <Unlock className="h-5 w-5" />
                ) : (
                  <Lock className="h-5 w-5" />
                )}
              </div>
            </div>

            <div className="mt-4 rounded-lg border border-border bg-muted p-3">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-iris">
                  <Lock className="h-3 w-3" />
                  Kilitli kur
                </span>
                <span className="text-xs text-ink-500">
                  {lockedRates.lockedAt
                    ? formatDateTime(lockedRates.lockedAt)
                    : "—"}
                </span>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-2">
                <div>
                  <div className="text-xs text-ink-500">
                    Orijinal
                  </div>
                  <div className="mono-num mt-0.5 text-xs font-semibold text-foreground">
                    {formatCurrency(listing.price.amount, listing.price.currency)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-ink-500">
                    1 USD
                  </div>
                  <div className="mono-num mt-0.5 text-xs font-semibold text-ink-200">
                    {formatNumber(lockedRates[displayCurrency], displayCurrency === "SOL" ? 4 : 2)}{" "}
                    {displayCurrency}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-ink-500">
                    USD
                  </div>
                  <div className="mono-num mt-0.5 text-xs font-semibold text-sol">
                    {formatCurrency(listing.price.usdAmount, "USD")}
                  </div>
                </div>
              </div>
            </div>

            <TxProof proof={trip.escrowProof} />
          </SpotlightCard>

          <details className="rounded-lg border border-border bg-surface p-4">
            <summary className="cursor-pointer text-sm font-semibold">Ödeme dökümü</summary>
            <div className="mt-3 space-y-2">
              <EconomyRow
                label="Toplam escrow"
                value={formatCurrency(listing.price.solAmount, "SOL")}
              />
              <EconomyRow
                label="Platform komisyonu"
                value={`− ${formatCurrency(commission, "SOL")}`}
                valueClassName="text-destructive"
              />
              <EconomyRow
                label="Sürücü neti"
                value={formatCurrency(driverNet, "SOL")}
              />
              <Separator className="my-2 bg-muted" />
              <EconomyRow label="Sürücü cashback" value={formatCurrency(driverCashback, "SOL")} />
              <EconomyRow label="Yolcu cashback" value={formatCurrency(passengerCashback, "SOL")} />
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs text-ink-300">
                  <Wallet className="h-3 w-3 text-sol" />
                  Senin cashback&apos;in
                  <TierBadge tier={state.user.tier} />
                </span>
                <span className="mono-num text-xs font-semibold text-sol">
                  + {formatCurrency(userCashback, "SOL")}
                </span>
              </div>
            </div>
          </details>

          <div className="rounded-lg border border-border bg-surface/70 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-ink-500">
                Rota
              </span>
              <span className="flex items-center gap-1 text-xs text-ink-500">
                <Clock className="h-3 w-3" />
                {formatDateTime(trip.startTime)}
              </span>
            </div>
            <div className="mt-3 flex items-start gap-2.5">
              <div className="mt-1 flex flex-col items-center">
                <span className="h-2 w-2 rounded-full bg-sol" />
                <span className="my-1 h-6 w-px bg-muted" />
                <span className="h-2 w-2 rounded-full bg-iris" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-semibold text-foreground">
                  {listing.origin.label}
                </div>
                <div className="my-1 text-xs text-ink-500">
                  {formatDistance(listing.distanceKm)} ·{" "}
                  {formatDuration(listing.durationMin)}
                </div>
                <div className="truncate text-xs font-semibold text-foreground">
                  {listing.destination.label}
                </div>
              </div>
            </div>

            <div className="mt-4">
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="text-ink-400">İlerleme</span>
                <span className="mono-num font-semibold text-foreground">
                  {progressPct.toFixed(0)}%
                </span>
              </div>
              <Progress value={progressPct} tone={isFrozen ? "danger" : "sol"} />
              <div className="mt-1.5 flex items-center justify-between text-xs">
                <span
                  className={cn(
                    "mono-num",
                    dist <= 100 ? "font-semibold text-sol" : "text-ink-500"
                  )}
                >
                  Hedefe {formatDistance(dist / 1000)}
                </span>
                <span className="flex items-center gap-1 text-ink-500">
                  <Timer className="h-3 w-3" />
                  ETA {formatTime(trip.estimatedArrival)}
                </span>
              </div>
            </div>
          </div>

          {!isFrozen && (
            <div className="rounded-lg border border-border bg-surface/70 p-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-sol">
                  <Gauge className="h-3 w-3" />
                  GPS geofence simülatörü
                </span>
                <Badge variant="outline" className="text-ink-300">≤ 100 m</Badge>
              </div>
              <div className="mt-4">
                <Slider
                  min={0}
                  max={Math.ceil(totalDistMeters)}
                  step={1}
                  value={[Math.round(Math.max(0, totalDistMeters - dist))]}
                  disabled={isReleased}
                  onValueChange={([value]) => handleGpsSlider(value)}
                  aria-label="GPS mesafe simülatörü"
                />
                <div className="mt-2 flex items-center justify-between text-xs text-ink-500">
                  <span>Başlangıç</span>
                  <span className="mono-num">{formatDistance(dist / 1000)}</span>
                  <span>Varış</span>
                </div>
              </div>

              {!isArrived ? (
                <Button
                  size="sm"
                  className="mt-3 w-full"
                  onClick={handleArrive}
                >
                  <Zap className="h-3.5 w-3.5" />
                  Hedefe ulaştır (50 m)
                </Button>
              ) : (
                <div className="mt-3 rounded-lg border border-sol/25 bg-sol/[0.06] p-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-sol">
                    <CheckCircle2 className="h-4 w-4" />
                    Simüle edilen varış doğrulandı
                  </div>
                  {trip.arrivalBadge && <p className="mt-1 text-sm text-ink-300">{trip.arrivalBadge.name}</p>}
                  <Button
                    size="sm"
                    variant="secondary"
                    className="mt-2 w-full border-sol/20 text-sol hover:bg-sol/[0.08]"
                    onClick={handleOpenRating}
                  >
                    <SparklesIcon />
                    Karşı tarafı değerlendir
                  </Button>
                </div>
              )}
            </div>
          )}

          {!isFrozen && !isReleased ? (
            <div>
              <Button
                variant="danger"
                size="lg"
                className="w-full border-red-500/30"
                onClick={() => dispatch({ type: "ACTIVATE_SOS" })}
              >
                <ShieldAlert className="h-4 w-4" />
                SOS · Acil durum
              </Button>
            </div>
          ) : isFrozen ? (
            <Button variant="danger" onClick={() => dispatch({ type: "ACTIVATE_SOS" })}>
              <ShieldAlert className="h-4 w-4" /> Güvenlik kartını aç
            </Button>
          ) : null}

          {otherParty && (
            <div className="rounded-lg border border-border bg-surface/70 p-4">
              <div className="text-xs font-semibold text-ink-500">
                Karşı taraf
              </div>
              <div className="mt-2.5 flex items-center gap-2.5">
                <Avatar
                  name={otherParty.name}
                  initials={otherParty.avatar}
                  size="md"
                  verified={otherParty.kycVerified}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-xs font-semibold text-foreground">
                      {otherParty.name}
                    </span>
                    <TierBadge tier={otherParty.tier} />
                  </div>
                  <div className="mt-0.5 flex items-center gap-2 text-xs text-ink-400">
                    <span className="flex items-center gap-0.5">
                      <ShieldCheck className="h-3 w-3 text-sol" />
                      {otherParty.rating.toFixed(1)}
                    </span>
                    {otherParty.vehicle && (
                      <>
                        <span>·</span>
                        <CarFront className="h-3 w-3" />
                        <span className="truncate">
                          {otherParty.vehicle.brand} {otherParty.vehicle.model}
                        </span>
                      </>
                    )}
                  </div>
                </div>
                <span className="mono-num rounded-md bg-muted px-1.5 py-1 text-xs text-ink-300">
                  {otherParty.vehicle?.plate ?? "—"}
                </span>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="workspace-map relative order-1 h-[250px] shrink-0 lg:order-2 lg:h-auto lg:flex-1">
        <MapView
          routePoints={listing.routePoints}
          origin={listing.origin}
          destination={listing.destination}
          showRoute
          showGeofence
        />

      </section>
    </div>
  );
}

function SparklesIcon() {
  return <Zap className="h-3.5 w-3.5" />;
}

function EconomyRow({
  label,
  value,
  valueClassName,
}: {
  label: string;
  value: string;
  valueClassName?: string;
}) {
  return (
    <div className="flex items-center justify-between text-xs">
      <span className="text-ink-400">{label}</span>
      <span className={cn("mono-num font-semibold text-foreground", valueClassName)}>
        {value}
      </span>
    </div>
  );
}

function TxProof({ proof }: { proof?: EscrowProof }) {
  if (!proof) {
    return (
      <div className="mt-3 flex items-center gap-2 rounded-lg border border-border bg-muted px-2.5 py-2 text-xs text-ink-500">
        <Info className="h-3 w-3" />
        Escrow işlem kaydı yok.
      </div>
    );
  }

  async function copySignature() {
    if (!proof) return;
    try {
      await navigator.clipboard.writeText(proof.signature);
      toast.success("İşlem imzası kopyalandı.");
    } catch {
      toast.error("İşlem imzası kopyalanamadı.");
    }
  }

  return (
    <div className="mt-3 rounded-lg border border-border bg-obsidian/50 p-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-xs font-semibold text-ink-500">
          <Wallet className="h-3 w-3 text-sol" />
          Escrow işlemi
        </span>
        <span
          className={cn(
            "rounded-md border px-1.5 py-0.5 text-xs font-bold ",
            proof.mode === "devnet"
              ? "border-sol/20 bg-sol/[0.08] text-sol"
              : "border-iris/20 bg-iris/[0.08] text-iris"
          )}
        >
          {proof.mode === "devnet" ? "Devnet" : "Demo"}
        </span>
      </div>
      <div className="mt-1.5 flex items-center gap-2">
        <span className="mono-num min-w-0 flex-1 truncate text-xs text-ink-200">
          {truncateAddress(proof.signature, 7)}
        </span>
        <button
          type="button"
          onClick={copySignature}
          className="grid h-6 w-6 shrink-0 place-items-center rounded-md text-ink-400 transition-colors hover:bg-muted hover:text-foreground"
          aria-label="İşlem imzasını kopyala"
        >
          <Copy className="h-3 w-3" />
        </button>
        <a
            href={proof.mode === "devnet" ? solscanTxUrl(proof.signature) : "https://solscan.io/?cluster=devnet"}
            target="_blank"
            rel="noreferrer"
            className="grid h-6 w-6 shrink-0 place-items-center rounded-md text-ink-400 transition-colors hover:bg-muted hover:text-sol"
            aria-label={proof.mode === "devnet" ? "İşlemi Solscan Devnet’te aç" : "Solscan Devnet ağını aç"}
          >
            <ExternalLink className="h-3 w-3" />
          </a>
      </div>
      <div className="mt-1 text-xs text-ink-400">
        {proof.mode === "devnet" ? "Devnet kasası " + truncateAddress(proof.escrowWallet, 5) : "Yerel demo işlem kaydı"}
      </div>
    </div>
  );
}
