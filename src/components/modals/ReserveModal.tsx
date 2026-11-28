"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { PublicKey, SystemProgram, Transaction } from "@solana/web3.js";
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  CarFront,
  CheckCircle2,
  Clock,
  Info,
  Lock,
  Minus,
  Plus,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Wallet,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/context/AppContext";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { TierBadge } from "@/components/ui/tier-badge";
import { SolanaMark } from "@/components/ui/solana-mark";
import {
  CURRENCY_SYMBOLS,
  TIER_CONFIG,
  calculateCommissionAndCashback,
  convert,
  formatCurrency,
  formatDateTime,
  formatDistance,
  formatDuration,
} from "@/lib/utils";
import {
  ESCROW_VAULT,
  generateDemoSignature,
  solToLamports,
  truncateAddress,
} from "@/lib/solana";
import type { EscrowProof } from "@/types";
import { cn } from "@/lib/cn";

export function ReserveModal() {
  const { state, dispatch } = useApp();
  const { connection } = useConnection();
  const { publicKey, connected, sendTransaction } = useWallet();

  const listing = state.listings.find(
    (item) => item.id === state.reserveModalListingId
  );
  const [passengerCount, setPassengerCount] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!listing) return;
    setPassengerCount(
      listing.type === "PASSENGER_REQUEST"
        ? listing.currentPassengers ?? listing.maxPassengers
        : 1
    );
  }, [
    listing,
    listing?.id,
    listing?.type,
    listing?.currentPassengers,
    listing?.maxPassengers,
  ]);

  const isDriverOffer = listing?.type === "DRIVER_OFFER";
  const profile = isDriverOffer
    ? listing?.driverProfile
    : listing?.passengerProfile;

  const economics = useMemo(() => {
    if (!listing) return null;
    const driverTier = isDriverOffer
      ? listing.driverProfile?.tier ?? "STANDARD"
      : state.user.tier;
    const passengerTier = isDriverOffer
      ? state.user.tier
      : listing.passengerProfile?.tier ?? "STANDARD";
    const result = calculateCommissionAndCashback(
      listing.price.solAmount,
      driverTier,
      passengerTier
    );
    return {
      ...result,
      userCashback:
        isDriverOffer ? result.passengerCashback : result.driverCashback,
    };
  }, [listing, isDriverOffer, state.user.tier]);

  if (!listing) return null;

  const localAmount = convert(
    listing.price.usdAmount,
    "USD",
    state.selectedCurrency,
    state.rates
  );
  const tier = profile?.tier ?? "STANDARD";
  const hasActiveTrip = state.activeTrip !== null;

  function close() {
    dispatch({ type: "SET_RESERVE_MODAL", payload: null });
  }

  function handleReject() {
    if (!listing) return;
    dispatch({ type: "REMOVE_LISTING", payload: listing.id });
    dispatch({ type: "SET_RESERVE_MODAL", payload: null });
    toast.success("Yolcu talebi reddedildi ve listeden kaldırıldı.");
  }

  async function handleConfirm() {    if (!listing || hasActiveTrip || submitting) return;
    setSubmitting(true);

    let proof: EscrowProof | undefined;

    if (connected && publicKey) {
      try {
        const transaction = new Transaction().add(
          SystemProgram.transfer({
            fromPubkey: publicKey,
            toPubkey: new PublicKey(ESCROW_VAULT),
            lamports: solToLamports(listing.price.solAmount),
          })
        );
        const signature = await sendTransaction(transaction, connection);
        await connection.confirmTransaction(signature, "confirmed");
        proof = {
          signature,
          mode: "devnet",
          wallet: publicKey.toBase58(),
          escrowWallet: ESCROW_VAULT,
          lockedAt: new Date().toISOString(),
        };
        toast.success("Escrow Devnet'te kilitlendi.");
      } catch {
        toast.warning(
          "Devnet işlemi tamamlanmadı. Kesintisiz demo moduna geçildi."
        );
      }
    }

    if (!proof) {
      proof = {
        signature: generateDemoSignature(),
        mode: "demo",
        escrowWallet: ESCROW_VAULT,
        lockedAt: new Date().toISOString(),
      };
      toast.success("Demo escrow kilidi oluşturuldu.");
    }

    dispatch({
      type: "RESERVE_LISTING",
      payload: { listingId: listing.id, passengerCount, escrowProof: proof },
    });
    setSubmitting(false);
  }

  return (
    <Modal
      open
      onClose={close}
      ariaLabel="Escrow ile rezervasyon"
      className="max-w-lg"
    >
      <div className="border-b border-white/[0.07] p-5">
        <div className="flex items-center gap-2.5">
          <div className="grid h-10 w-10 place-items-center rounded-xl border border-sol/25 bg-sol/[0.08] text-sol">
            <Lock className="h-[18px] w-[18px]" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-sol">
              <SolanaMark className="h-3 w-3" />
              Solana escrow
            </div>
            <h2 className="mt-0.5 text-base font-semibold tracking-[-0.02em] text-white">
              {isDriverOffer ? "Rezervasyonu kilitle" : "Yolcu talebini kabul et"}
            </h2>
          </div>
        </div>
      </div>

      <div className="space-y-3.5 p-5">
        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3.5">
          <div className="flex items-center gap-2.5">
            <Avatar
              name={profile?.name ?? "Bilinmeyen"}
              initials={profile?.avatar}
              size="md"
              verified={profile?.kycVerified}
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-sm font-semibold text-white">
                  {profile?.name ?? "Bilinmeyen"}
                </span>
                <TierBadge tier={tier} />
              </div>
              <div className="mt-0.5 flex items-center gap-2 text-[10px] text-ink-400">
                <span className="flex items-center gap-0.5">
                  <Star className="h-2.5 w-2.5 fill-gold text-gold" />
                  {profile?.rating.toFixed(1)}
                </span>
                <span>·</span>
                <span>{profile?.totalTrips} sefer</span>
                {profile?.vehicle && (
                  <>
                    <span>·</span>
                    <CarFront className="h-3 w-3" />
                    <span className="truncate">
                      {profile.vehicle.brand} {profile.vehicle.model}
                    </span>
                  </>
                )}
              </div>
            </div>
            {profile?.kycVerified && (
              <span className="flex items-center gap-1 rounded-md border border-sol/20 bg-sol/[0.08] px-1.5 py-1 text-[8px] font-bold uppercase tracking-[0.12em] text-sol">
                <ShieldCheck className="h-2.5 w-2.5" />
                KYC
              </span>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3.5">
          <div className="flex items-start gap-2.5">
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
                {formatDuration(listing.durationMin)} ·{" "}
                {formatDateTime(listing.departureTime)}
              </div>
              <div className="truncate text-xs font-semibold text-white">
                {listing.destination.label}
              </div>
            </div>
          </div>
          {listing.notes && (
            <p className="mt-2.5 border-t border-white/[0.06] pt-2.5 text-[10px] leading-relaxed text-ink-400">
              {listing.notes}
            </p>
          )}
        </div>

        {isDriverOffer ? (
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3.5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-400">
                <Users className="h-3 w-3" />
                Yolcu sayısı
              </span>
              <span className="text-[9px] text-ink-500">
                {listing.maxPassengers} koltuk kapasitesi
              </span>
            </div>
            <div className="mt-2.5 flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setPassengerCount((value) => Math.max(1, value - 1))
                }
                disabled={passengerCount <= 1}
                className="grid h-9 w-9 place-items-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-ink-300 transition-colors hover:text-white disabled:opacity-30"
                aria-label="Yolcu sayısını azalt"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <div className="mono-num flex-1 text-center text-xl font-semibold text-white">
                {passengerCount}
              </div>
              <button
                type="button"
                onClick={() =>
                  setPassengerCount((value) =>
                    Math.min(listing.maxPassengers, value + 1)
                  )
                }
                disabled={passengerCount >= listing.maxPassengers}
                className="grid h-9 w-9 place-items-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-ink-300 transition-colors hover:text-white disabled:opacity-30"
                aria-label="Yolcu sayısını artır"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="mt-2 text-[9px] leading-relaxed text-ink-500">
              Ücret araç/yolculuk başına toplam tutardır, kişi başı değildir.
            </p>
          </div>
        ) : (
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3.5">
            <div className="flex items-center justify-between text-[10px]">
              <span className="flex items-center gap-1.5 font-semibold uppercase tracking-[0.14em] text-ink-400">
                <Users className="h-3 w-3" />
                Yolcu detayı
              </span>
              <span className="mono-num text-white">
                {listing.currentPassengers ?? listing.maxPassengers} yolcu
              </span>
            </div>
            <div className="mt-2 flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-md bg-white/[0.04] px-1.5 py-1 text-[9px] text-ink-300">
                <Briefcase className="h-3 w-3" />
                {listing.luggageCount ?? 0} bavul
              </span>
              <span className="inline-flex items-center gap-1 rounded-md bg-white/[0.04] px-1.5 py-1 text-[9px] text-ink-300">
                <CarFront className="h-3 w-3" />
                {listing.maxPassengers} kişilik talep
              </span>
            </div>
            <p className="mt-2 text-[9px] leading-relaxed text-ink-500">
              Kabul ettiğinde tüm yolcular için tek escrow kilidi oluşturulur.
            </p>
          </div>
        )}

        <div className="rounded-2xl border border-iris/20 bg-iris/[0.045] p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-iris">
              Toplam escrow
            </span>
            <span className="flex items-center gap-1 text-[9px] text-ink-500">
              <Lock className="h-2.5 w-2.5" />
              Kur kilitlenir
            </span>
          </div>
          <div className="mt-2 grid grid-cols-3 gap-2">
            <div>
              <div className="text-[8px] uppercase tracking-[0.12em] text-ink-500">
                Yerel
              </div>
              <div className="mono-num mt-0.5 text-sm font-semibold text-sol">
                {CURRENCY_SYMBOLS[state.selectedCurrency]}
                {localAmount.toLocaleString("tr-TR", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </div>
            </div>
            <div>
              <div className="text-[8px] uppercase tracking-[0.12em] text-ink-500">
                SOL
              </div>
              <div className="mono-num mt-0.5 text-sm font-semibold text-iris">
                {formatCurrency(listing.price.solAmount, "SOL")}
              </div>
            </div>
            <div>
              <div className="text-[8px] uppercase tracking-[0.12em] text-ink-500">
                USD
              </div>
              <div className="mono-num mt-0.5 text-sm font-semibold text-white">
                {formatCurrency(listing.price.usdAmount, "USD")}
              </div>
            </div>
          </div>
          {listing.price.currency !== state.selectedCurrency && (
            <div className="mt-2 border-t border-white/[0.06] pt-2 text-[9px] text-ink-500">
              Orijinal fiyat:{" "}
              {formatCurrency(listing.price.amount, listing.price.currency)} ·{" "}
              {listing.price.currency}
            </div>
          )}
        </div>

        {economics && (
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-2.5">
              <div className="flex items-center gap-1 text-[8px] font-semibold uppercase tracking-[0.12em] text-ink-500">
                <Zap className="h-2.5 w-2.5 text-sol" />
                %15 komisyon
              </div>
              <div className="mono-num mt-1 text-xs font-semibold text-ink-200">
                {formatCurrency(economics.commission, "SOL")}
              </div>
            </div>
            <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-2.5">
              <div className="flex items-center gap-1 text-[8px] font-semibold uppercase tracking-[0.12em] text-ink-500">
                <Sparkles className="h-2.5 w-2.5 text-gold" />
                Senin cashback&apos;in
              </div>
              <div className="mono-num mt-1 text-xs font-semibold text-sol">
                + {formatCurrency(economics.userCashback, "SOL")}
              </div>
            </div>
          </div>
        )}

        <div className="flex items-start gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] p-2.5">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-400" />
          <p className="text-[9px] leading-relaxed text-ink-400">
            {connected
              ? `Cüzdan bağlı. Onayladığında ${formatCurrency(
                  listing.price.solAmount,
                  "SOL"
                )} Devnet escrow kasasına (${truncateAddress(
                  ESCROW_VAULT,
                  5
                )}) transfer edilir.`
              : "Cüzdan bağlı değil. Kesintisiz demo modunda gerçekçi bir işlem imzası üretilir; akışın tamamı çalışır."}
          </p>
        </div>

        {hasActiveTrip && (
          <div className="flex items-center gap-2 rounded-xl border border-red-500/25 bg-red-500/[0.06] p-2.5 text-[10px] text-red-400">
            <Info className="h-3.5 w-3.5" />
            Aktif bir yolculuğun var. Yeni rezervasyon için önce onu tamamla.
          </div>
        )}

        <div className="flex gap-2 pt-0.5">
          <Button
            variant="secondary"
            size="lg"
            className="flex-1"
            onClick={close}
          >
            İptal
          </Button>
          <Button
            size="lg"
            shimmer
            className="flex-[1.6]"
            loading={submitting}
            disabled={hasActiveTrip}
            onClick={() => void handleConfirm()}
          >
            {connected ? (
              <Wallet className="h-4 w-4" />
            ) : (
              <SolanaMark className="h-4 w-4" />
            )}
            {isDriverOffer ? "Escrow'u kilitle" : "Kabul et"}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>

        {!isDriverOffer && (
          <button
            type="button"
            onClick={handleReject}
            className="w-full rounded-lg py-1.5 text-[10px] font-medium text-ink-500 transition-colors hover:text-red-400"
          >
            Talebi reddet ve listeden kaldır
          </button>
        )}

        <div className="flex items-center justify-center gap-3 text-[9px] text-ink-500">
          <span className="flex items-center gap-1">
            <BadgeCheck className="h-3 w-3 text-sol" />
            Programatik escrow
          </span>
          <span className="h-2.5 w-px bg-white/[0.08]" />
          <span className="flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3 text-sol" />
            100 m geofence
          </span>
          <span className="h-2.5 w-px bg-white/[0.08]" />
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3 text-iris" />
            Anında release
          </span>
        </div>
      </div>
    </Modal>
  );
}
