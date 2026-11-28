"use client";

import React, { useState } from "react";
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
import type { ActiveTrip, EscrowProof, ExternalUserProfile, Listing } from "@/types";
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
    listing.driverProfile?.tier ??
    (trip.userRole === "driver" ? state.user.tier : "STANDARD");
  const passengerTier =
    listing.passengerProfile?.tier ??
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
    ? "#F87171"
    : isReleased
      ? "#14F195"
      : "#14F195";

  const statusLabel = isFrozen
    ? "Donduruldu"
    : isReleased
      ? "Serbest bırakıldı"
      : "Kilitli";

  function handleGpsSlider(value: number) {
    const newDist = Math.max(0, totalDistMeters * (1 - value / 100));
    dispatch({ type: "UPDATE_GPS_DISTANCE", payload: Math.round(newDist) });
  }

  function handleArrive() {
    dispatch({ type: "UPDATE_GPS_DISTANCE", payload: 50 });
    toast.success("GPS doğrulandı. Escrow serbest bırakıldı.");
  }

  function handleOpenRating() {
    if (!trip) return;
    dispatch({ type: "SET_RATING_MODAL", payload: trip.id });
  }

  return (
    <div className="flex h-full flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
      <section className="order-2 flex min-w-0 flex-1 flex-col border-r border-white/[0.06] bg-surface/30 lg:order-1 lg:max-w-[460px] lg:overflow-y-auto">
        <div className="border-b border-white/[0.06] p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-500">
                <Radio className="h-3 w-3 text-sol" />
                Aktif yolculuk
              </div>
              <h1 className="mt-1.5 text-xl font-semibold tracking-[-0.03em] text-white sm:text-2xl">
                Escrow & canlı seyahat
              </h1>
              <p className="mt-1 text-xs leading-relaxed text-ink-400">
                {trip.userRole === "passenger"
                  ? "Yolcu olarak seyahat ediyorsun."
                  : "Sürücü olarak seyahat ediyorsun."}
              </p>
            </div>
            <span
              className="inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[9px] font-bold uppercase tracking-[0.14em]"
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
              boxShadow: `0 0 40px -18px ${statusColor}55`,
            }}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-[9px] font-semibold uppercase tracking-[0.18em] text-ink-500">
                  Escrow tutarı
                </div>
                <div className="mono-num mt-1.5 text-2xl font-semibold tracking-[-0.04em] text-white">
                  {formatCurrency(listing.price.solAmount, "SOL")}
                </div>
                <div className="mono-num mt-0.5 text-[11px] text-ink-400">
                  {formatCurrency(localAmount, displayCurrency, lockedRates)}{" "}
                  {displayCurrency}
                </div>
              </div>
              <div
                className="grid h-11 w-11 place-items-center rounded-2xl border"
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

            <div className="mt-4 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-iris">
                  <Lock className="h-3 w-3" />
                  Kilitli kur
                </span>
                <span className="text-[9px] text-ink-500">
                  {lockedRates.lockedAt
                    ? formatDateTime(lockedRates.lockedAt)
                    : "—"}
                </span>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-2">
                <div>
                  <div className="text-[8px] uppercase tracking-[0.12em] text-ink-500">
                    Orijinal
                  </div>
                  <div className="mono-num mt-0.5 text-[11px] font-semibold text-white">
                    {formatCurrency(listing.price.amount, listing.price.currency)}
                  </div>
                </div>
                <div>
                  <div className="text-[8px] uppercase tracking-[0.12em] text-ink-500">
                    1 USD
                  </div>
                  <div className="mono-num mt-0.5 text-[11px] font-semibold text-ink-200">
                    {formatNumber(lockedRates[displayCurrency], displayCurrency === "SOL" ? 4 : 2)}{" "}
                    {displayCurrency}
                  </div>
                </div>
                <div>
                  <div className="text-[8px] uppercase tracking-[0.12em] text-ink-500">
                    USD
                  </div>
                  <div className="mono-num mt-0.5 text-[11px] font-semibold text-sol">
                    {formatCurrency(listing.price.usdAmount, "USD")}
                  </div>
                </div>
              </div>
            </div>

            <TxProof proof={trip.escrowProof} />
          </SpotlightCard>

          <div className="rounded-2xl border border-white/[0.08] bg-surface/70 p-4">
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-semibold uppercase tracking-[0.18em] text-ink-500">
                Ekonomi
              </span>
              <span className="text-[9px] text-ink-500">%15 sabit komisyon</span>
            </div>
            <div className="mt-3 space-y-2">
              <EconomyRow
                label="Toplam escrow"
                value={formatCurrency(listing.price.solAmount, "SOL")}
              />
              <EconomyRow
                label="Platform komisyonu"
                value={`− ${formatCurrency(commission, "SOL")}`}
                valueClassName="text-red-400"
              />
              <EconomyRow
                label="Sürücü neti"
                value={formatCurrency(driverNet, "SOL")}
              />
              <div className="my-2 h-px bg-white/[0.06]" />
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[10px] text-ink-300">
                  <Wallet className="h-3 w-3 text-sol" />
                  Senin cashback&apos;in
                  <TierBadge tier={state.user.tier} />
                </span>
                <span className="mono-num text-xs font-semibold text-sol">
                  + {formatCurrency(userCashback, "SOL")}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-surface/70 p-4">
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-semibold uppercase tracking-[0.18em] text-ink-500">
                Rota
              </span>
              <span className="flex items-center gap-1 text-[9px] text-ink-500">
                <Clock className="h-3 w-3" />
                {formatDateTime(trip.startTime)}
              </span>
            </div>
            <div className="mt-3 flex items-start gap-2.5">
              <div className="mt-1 flex flex-col items-center">
                <span className="h-2 w-2 rounded-full bg-sol shadow-[0_0_10px_#14F195]" />
                <span className="my-1 h-6 w-px bg-white/15" />
                <span className="h-2 w-2 rounded-full bg-iris shadow-[0_0_10px_#8B5CF6]" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-semibold text-white">
                  {listing.origin.label}
                </div>
                <div className="my-1 text-[10px] text-ink-500">
                  {formatDistance(listing.distanceKm)} ·{" "}
                  {formatDuration(listing.durationMin)}
                </div>
                <div className="truncate text-xs font-semibold text-white">
                  {listing.destination.label}
                </div>
              </div>
            </div>

            <div className="mt-4">
              <div className="mb-1.5 flex items-center justify-between text-[10px]">
                <span className="text-ink-400">İlerleme</span>
                <span className="mono-num font-semibold text-white">
                  {progressPct.toFixed(0)}%
                </span>
              </div>
              <Progress value={progressPct} tone={isFrozen ? "danger" : "sol"} />
              <div className="mt-1.5 flex items-center justify-between text-[10px]">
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
            <div className="rounded-2xl border border-white/[0.08] bg-surface/70 p-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-sol">
                  <Gauge className="h-3 w-3" />
                  GPS geofence simülatörü
                </span>
                <span className="text-[9px] text-ink-500">≤ 100 m</span>
              </div>
              <p className="mt-1.5 text-[10px] leading-relaxed text-ink-500">
                Varış pinine 100 metre kaldığında GPS doğrulanır ve escrow
                otomatik olarak sürücüye serbest bırakılır.
              </p>
              <div className="mt-4">
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(progressPct)}
                  onChange={(event) =>
                    handleGpsSlider(parseInt(event.target.value, 10))
                  }
                  className="range-sol"
                  style={
                    {
                      "--range-progress": `${progressPct}%`,
                    } as React.CSSProperties
                  }
                  aria-label="GPS mesafe simülatörü"
                />
                <div className="mt-2 flex items-center justify-between text-[9px] text-ink-500">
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
                <div className="mt-3 rounded-xl border border-sol/25 bg-sol/[0.06] p-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-sol">
                    <CheckCircle2 className="h-4 w-4" />
                    GPS doğrulandı · Escrow serbest
                  </div>
                  <p className="mt-1 text-[10px] leading-relaxed text-ink-400">
                    %15 komisyon kesildi, çift taraflı cashback hesaplandı.
                    Karşılıklı değerlendirme ile yolculuğu tamamla.
                  </p>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="mt-2 w-full border-sol/20 text-sol hover:bg-sol/[0.08]"
                    onClick={handleOpenRating}
                  >
                    <SparklesIcon />
                    Değerlendirmeyi tamamla
                  </Button>
                </div>
              )}
            </div>
          )}

          {!isFrozen ? (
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
              <p className="mt-1.5 text-center text-[9px] text-red-400/60">
                Escrow dondurulur ve güvenlik kartı açılır.
              </p>
            </div>
          ) : (
            <SosInfoCard
              trip={trip}
              listing={listing}
              otherParty={otherParty}
              onClose={() => dispatch({ type: "SET_SOS_MODAL", payload: false })}
            />
          )}

          {otherParty && (
            <div className="rounded-2xl border border-white/[0.08] bg-surface/70 p-4">
              <div className="text-[9px] font-semibold uppercase tracking-[0.18em] text-ink-500">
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
                    <span className="truncate text-xs font-semibold text-white">
                      {otherParty.name}
                    </span>
                    <TierBadge tier={otherParty.tier} />
                  </div>
                  <div className="mt-0.5 flex items-center gap-2 text-[10px] text-ink-400">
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
                <span className="mono-num rounded-md bg-white/[0.04] px-1.5 py-1 text-[9px] text-ink-300">
                  {otherParty.vehicle?.plate ?? "—"}
                </span>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="relative order-1 h-[280px] shrink-0 lg:order-2 lg:h-auto lg:flex-1">
        <MapView
          origin={listing.origin}
          destination={listing.destination}
          showRoute
          showGeofence
        />

        <div className="pointer-events-none absolute inset-0 z-10 p-4">
          <div className="pointer-events-auto flex items-center justify-between gap-3 rounded-2xl glass-float p-3">
            <div className="flex items-center gap-2.5">
              <div
                className="grid h-9 w-9 place-items-center rounded-xl border"
                style={{
                  color: statusColor,
                  borderColor: `${statusColor}33`,
                  backgroundColor: `${statusColor}10`,
                }}
              >
                {isFrozen ? (
                  <ShieldAlert className="h-4 w-4" />
                ) : (
                  <Navigation className="h-4 w-4" />
                )}
              </div>
              <div>
                <div className="text-[9px] font-semibold uppercase tracking-[0.16em] text-ink-500">
                  Canlı takip
                </div>
                <div className="text-xs font-semibold text-white">
                  {isFrozen
                    ? "Escrow donduruldu"
                    : isReleased
                      ? "Varışa ulaşıldı"
                      : "Yolculuk devam ediyor"}
                </div>
              </div>
            </div>
            <span className="flex items-center gap-1 rounded-md border border-sol/20 bg-sol/[0.08] px-2 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-sol">
              <Radio className="h-3 w-3" />
              GPS
            </span>
          </div>

          <div className="pointer-events-auto absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
            <div className="w-full max-w-[330px] rounded-2xl glass-float p-3.5">
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-ink-400">Hedefe kalan</span>
                <span className="mono-num font-semibold text-white">
                  {formatDistance(dist / 1000)}
                </span>
              </div>
              <div className="mt-2">
                <Progress value={progressPct} tone={isFrozen ? "danger" : "sol"} />
              </div>
              <div className="mt-2 flex items-center justify-between text-[9px] text-ink-500">
                <span>{formatDistance(listing.distanceKm)} toplam</span>
                <span>%{progressPct.toFixed(0)}</span>
              </div>
            </div>
            <div className="hidden items-center gap-2 rounded-xl glass-float px-3 py-2 sm:flex">
              <Route className="h-3.5 w-3.5 text-sol" />
              <div>
                <div className="text-[8px] uppercase tracking-[0.14em] text-ink-500">
                  Escrow
                </div>
                <div className="text-[10px] font-semibold text-white">
                  {statusLabel}
                </div>
              </div>
            </div>
          </div>
        </div>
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
    <div className="flex items-center justify-between text-[10px]">
      <span className="text-ink-400">{label}</span>
      <span className={cn("mono-num font-semibold text-white", valueClassName)}>
        {value}
      </span>
    </div>
  );
}

function TxProof({ proof }: { proof?: EscrowProof }) {
  if (!proof) {
    return (
      <div className="mt-3 flex items-center gap-2 rounded-lg border border-white/[0.06] bg-white/[0.02] px-2.5 py-2 text-[9px] text-ink-500">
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
    <div className="mt-3 rounded-xl border border-white/[0.06] bg-obsidian/50 p-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-ink-500">
          <Wallet className="h-3 w-3 text-sol" />
          Escrow işlemi
        </span>
        <span
          className={cn(
            "rounded-md border px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-[0.12em]",
            proof.mode === "devnet"
              ? "border-sol/20 bg-sol/[0.08] text-sol"
              : "border-iris/20 bg-iris/[0.08] text-iris"
          )}
        >
          {proof.mode === "devnet" ? "Devnet" : "Demo"}
        </span>
      </div>
      <div className="mt-1.5 flex items-center gap-2">
        <span className="mono-num min-w-0 flex-1 truncate text-[10px] text-ink-200">
          {truncateAddress(proof.signature, 7)}
        </span>
        <button
          type="button"
          onClick={copySignature}
          className="grid h-6 w-6 shrink-0 place-items-center rounded-md text-ink-400 transition-colors hover:bg-white/[0.06] hover:text-white"
          aria-label="İşlem imzasını kopyala"
        >
          <Copy className="h-3 w-3" />
        </button>
        {proof.mode === "devnet" && (
          <a
            href={solscanTxUrl(proof.signature)}
            target="_blank"
            rel="noreferrer"
            className="grid h-6 w-6 shrink-0 place-items-center rounded-md text-ink-400 transition-colors hover:bg-white/[0.06] hover:text-sol"
            aria-label="Solscan'de aç"
          >
            <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </div>
      <div className="mt-1 text-[8px] text-ink-500">
        Vault {truncateAddress(proof.escrowWallet, 5)}
      </div>
    </div>
  );
}

function SosInfoCard({
  trip,
  listing,
  otherParty,
  onClose,
}: {
  trip: ActiveTrip;
  listing: Listing;
  otherParty?: ExternalUserProfile;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);

  const cardText = [
    "SolRide Güvenlik Kartı",
    "======================",
    `Tarih: ${new Date().toLocaleString("tr-TR")}`,
    `Yolculuk ID: ${trip.id}`,
    `Karşı taraf: ${otherParty?.name ?? "Bilinmeyen"}`,
    `Puan: ${otherParty?.rating ?? "—"}`,
    `Araç: ${
      otherParty?.vehicle
        ? `${otherParty.vehicle.brand} ${otherParty.vehicle.model}`
        : "—"
    }`,
    `Plaka: ${otherParty?.vehicle?.plate ?? "—"}`,
    `KYC: ${otherParty?.kycVerified ? "Doğrulandı" : "Doğrulanmadı"}`,
    `Başlangıç: ${listing.origin.label}`,
    `Varış: ${listing.destination.label}`,
    `Konum: ${listing.origin.lat.toFixed(4)}, ${listing.origin.lng.toFixed(4)}`,
    "Escrow: FROZEN_DISPUTE",
    "Acil: 112 · Polis: 155 · İtfaiye: 110",
  ].join("\n");

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(cardText);
      setCopied(true);
      toast.success("Güvenlik kartı kopyalandı.");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Güvenlik kartı kopyalanamadı.");
    }
  }

  return (
    <div className="rounded-2xl border border-red-500/35 bg-red-500/[0.06] p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-red-400">
          <ShieldAlert className="h-4 w-4" />
          Acil durum · Escrow donduruldu
        </div>
        <button
          type="button"
          onClick={onClose}
          className="text-[9px] font-medium text-red-400/70 hover:text-red-300"
        >
          Kapat
        </button>
      </div>
      <div className="mt-3 space-y-1.5 rounded-xl border border-red-500/20 bg-obsidian/50 p-3">
        <SosRow label="Yolculuk" value={trip.id} />
        <SosRow label="Karşı taraf" value={otherParty?.name ?? "—"} />
        <SosRow
          label="Araç"
          value={
            otherParty?.vehicle
              ? `${otherParty.vehicle.brand} ${otherParty.vehicle.model}`
              : "—"
          }
        />
        <SosRow label="Plaka" value={otherParty?.vehicle?.plate ?? "—"} />
        <SosRow
          label="KYC"
          value={otherParty?.kycVerified ? "Doğrulandı" : "Doğrulanmadı"}
        />
        <SosRow
          label="Konum"
          value={`${listing.origin.lat.toFixed(4)}, ${listing.origin.lng.toFixed(4)}`}
        />
      </div>
      <div className="mt-2 grid grid-cols-3 gap-1.5">
        {[
          { label: "Acil", number: "112" },
          { label: "Polis", number: "155" },
          { label: "İtfaiye", number: "110" },
        ].map((item) => (
          <a
            key={item.number}
            href={`tel:${item.number}`}
            className="rounded-lg border border-red-500/20 bg-red-500/[0.06] py-1.5 text-center transition-colors hover:bg-red-500/[0.12]"
          >
            <div className="mono-num text-sm font-bold text-red-400">
              {item.number}
            </div>
            <div className="text-[8px] text-ink-500">{item.label}</div>
          </a>
        ))}
      </div>
      <Button
        variant="danger"
        size="sm"
        className="mt-2 w-full"
        onClick={handleCopy}
      >
        <Copy className="h-3.5 w-3.5" />
        {copied ? "Kopyalandı" : "Güvenlik kartını kopyala"}
      </Button>
    </div>
  );
}

function SosRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3 text-[10px]">
      <span className="shrink-0 text-ink-500">{label}</span>
      <span className="mono-num min-w-0 truncate text-right font-medium text-ink-200">
        {value}
      </span>
    </div>
  );
}
