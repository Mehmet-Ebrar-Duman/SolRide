"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  BadgeCheck,
  CarFront,
  CheckCircle2,
  Lock,
  Sparkles,
  Star,
  Unlock,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/context/AppContext";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { BadgeIcon } from "@/components/ui/badge-icon";
import {
  calculateCo2Saved,
  formatCurrency,
  formatDistance,
  TIER_CONFIG,
  badgeForDestination,
} from "@/lib/utils";
import { cn } from "@/lib/cn";

export function RatingModal() {
  const { state, dispatch } = useApp();
  const trip = state.activeTrip;

  const open = Boolean(
    trip?.escrowStatus === "RELEASED_TO_DRIVER" && state.ratingModalTripId && state.ratingModalTripId === trip.id
  );

  const [driverRating, setDriverRating] = useState(5);
  const [passengerRating, setPassengerRating] = useState(5);
  const [hover, setHover] = useState<{
    driver: number | null;
    passenger: number | null;
  }>({ driver: null, passenger: null });

  const counterpart = useMemo(() => {
    if (!trip) return undefined;
    return trip.userRole === "passenger"
      ? trip.listing.driverProfile
      : trip.listing.passengerProfile;
  }, [trip]);

  const destinationBadge = useMemo(
    () => (trip ? badgeForDestination(trip.listing.destination.label) : null),
    [trip]
  );

  if (!trip) return null;
  const devnetDeposit = trip.escrowProof?.mode === "devnet";

  function close() {
    dispatch({ type: "SET_RATING_MODAL", payload: null });
  }

  function handleSubmit() {
    if (!trip) return;
    dispatch({
      type: "COMPLETE_TRIP",
      payload: { driverRating, passengerRating },
    });
    toast.success(
      `Yolculuk tamamlandı. ${calculateCo2Saved(
        trip.listing.distanceKm
      ).toFixed(1)} kg CO₂ tasarrufu profile işlendi.`
    );
    setDriverRating(5);
    setPassengerRating(5);
  }

  return (
    <Modal
      open={open}
      onClose={close}
      ariaLabel="Yolculuk değerlendirmesi"
      className="max-w-md"
    >
      <div className="relative overflow-hidden border-b border-white/[0.07] p-5">
        <div className="pointer-events-none absolute -right-10 -top-14 h-40 w-40 rounded-full bg-sol/[0.12] blur-3xl" />
        <div className="relative flex items-center gap-2.5">
          <div className="grid h-10 w-10 place-items-center rounded-xl border border-sol/25 bg-sol/[0.08] text-sol">
            <Unlock className="h-[18px] w-[18px]" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-sol">
              <CheckCircle2 className="h-3 w-3" />
              {devnetDeposit ? "Varış simülasyonu tamamlandı" : "Demo escrow serbest bırakıldı"}
            </div>
            <h2 className="mt-0.5 text-base font-semibold tracking-[-0.02em] text-white">
              Yolculuğu değerlendir
            </h2>
          </div>
        </div>
      </div>

      <div className="space-y-4 p-5">
        <div className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3.5">
          <Avatar
            name={counterpart?.name ?? "Karşı taraf"}
            initials={counterpart?.avatar}
            size="lg"
            verified={counterpart?.kycVerified}
          />
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold text-white">
              {counterpart?.name ?? "Karşı taraf"}
            </div>
            <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-ink-400">
              {trip.userRole === "passenger" ? (
                <CarFront className="h-3 w-3 text-iris" />
              ) : (
                <UserRound className="h-3 w-3 text-sol" />
              )}
              {trip.userRole === "passenger" ? "Sürücü" : "Yolcu"} ·{" "}
              {formatDistance(trip.listing.distanceKm)}
            </div>
          </div>
          <span className="mono-num rounded-md border border-sol/20 bg-sol/[0.08] px-1.5 py-1 text-[9px] font-semibold text-sol">
            {formatCurrency(trip.listing.price.solAmount, "SOL")}
          </span>
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3.5">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-400">
              <CarFront className="h-3 w-3 text-iris" />
              Sürücü puanı
            </span>
            <span className="mono-num text-[10px] text-ink-500">
              {driverRating}.0 / 5
            </span>
          </div>
          <StarRow
            value={hover.driver ?? driverRating}
            onChange={setDriverRating}
            onHover={(value) => setHover((prev) => ({ ...prev, driver: value }))}
          />
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3.5">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-400">
              <UserRound className="h-3 w-3 text-sol" />
              Yolcu puanı
            </span>
            <span className="mono-num text-[10px] text-ink-500">
              {passengerRating}.0 / 5
            </span>
          </div>
          <StarRow
            value={hover.passenger ?? passengerRating}
            onChange={setPassengerRating}
            onHover={(value) =>
              setHover((prev) => ({ ...prev, passenger: value }))
            }
          />
        </div>

        <div className="rounded-2xl border border-gold/20 bg-gold/[0.05] p-3.5">
          <div className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-gold">
            <Sparkles className="h-3 w-3" />
            Bu yolculuğun kazanımları
          </div>
          <div className="mt-2.5 flex items-center gap-3">
            {destinationBadge ? (
              <BadgeIcon badge={destinationBadge} size="sm" />
            ) : (
              <div className="grid h-10 w-10 place-items-center rounded-xl border border-gold/20 bg-gold/[0.08] text-gold">
                <BadgeCheck className="h-4 w-4" />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="truncate text-[11px] font-semibold text-white">
                {destinationBadge?.name ?? "Yolculuk rozeti"}
              </div>
              <div className="mt-0.5 text-[9px] text-ink-400">
                {destinationBadge?.description ??
                  "Bu rota için mekân rozeti henüz tanımlı değil; deneyim puanına eklenir."}
              </div>
            </div>
            <div className="text-right">
              <div className="mono-num text-xs font-semibold text-sol">
                +{calculateCo2Saved(trip.listing.distanceKm).toFixed(2)}
              </div>
              <div className="text-[8px] uppercase tracking-[0.12em] text-ink-500">
                kg CO₂
              </div>
            </div>
          </div>
          <div className="mt-2.5 flex items-center gap-1.5 border-t border-white/[0.06] pt-2 text-[9px] text-ink-500">
            <Lock className="h-2.5 w-2.5 text-sol" />
            %15 komisyon · {devnetDeposit ? "simüle edilen cashback" : "demo cashback"} ·{" "}
            {TIER_CONFIG[state.user.tier].label} üye
          </div>
        </div>

        <Button
          size="lg"
          shimmer
          className="w-full"
          onClick={handleSubmit}
        >
          <Star className="h-4 w-4 fill-obsidian" />
          Değerlendirmeyi gönder ve bitir
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </Modal>
  );
}

function StarRow({
  value,
  onChange,
  onHover,
}: {
  value: number;
  onChange: (value: number) => void;
  onHover: (value: number | null) => void;
}) {
  return (
    <div className="mt-2 flex items-center gap-1.5">
      {[1, 2, 3, 4, 5].map((star) => {
        const active = star <= value;
        return (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            onMouseEnter={() => onHover(star)}
            onMouseLeave={() => onHover(null)}
            aria-label={`${star} yıldız`}
            className="group rounded-md p-0.5 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/40"
          >
            <Star
              className={cn(
                "h-6 w-6 transition-colors",
                active
                  ? "fill-gold text-gold drop-shadow-[0_0_8px_rgba(245,196,81,0.45)]"
                  : "fill-transparent text-ink-500 group-hover:text-gold/70"
              )}
            />
          </button>
        );
      })}
    </div>
  );
}
