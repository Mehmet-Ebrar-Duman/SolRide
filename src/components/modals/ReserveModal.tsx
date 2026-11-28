"use client";

import React, { useRef, useState } from "react";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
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
  DEVNET_GENESIS_HASH,
  ESCROW_VAULT,
  generateDemoSignature,
  isValidPublicKey,
  solToLamports,
  truncateAddress,
} from "@/lib/solana";
import type { EscrowProof } from "@/types";
import { cn } from "@/lib/cn";

export function ReserveModal() {
  const { state, dispatch } = useApp();
  const { connection } = useConnection();
  const { visible: adapterVisible } = useWalletModal();
  const { publicKey, connected, sendTransaction } = useWallet();

  const listing = state.listings.find(
    (item) => item.id === state.reserveModalListingId
  );
  const [groupSize, setPassengerCount] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  const isDriverOffer = listing?.type === "DRIVER_OFFER";
  const passengerCount = isDriverOffer ? groupSize : listing?.currentPassengers ?? listing?.maxPassengers ?? 1;
  const profile = isDriverOffer
    ? listing?.driverProfile
    : listing?.passengerProfile;

  const priceSOL = listing ? convert(listing.price.amount, listing.price.currency, "SOL", state.rates) : 0;
  const priceUSD = listing ? convert(listing.price.amount, listing.price.currency, "USD", state.rates) : 0;
  const economics = listing ? (() => {
    const driverTier = isDriverOffer
      ? listing.driverProfile?.tier ?? "STANDARD"
      : state.user.tier;
    const passengerTier = isDriverOffer
      ? state.user.tier
      : listing.passengerProfile?.tier ?? "STANDARD";
    const result = calculateCommissionAndCashback(
      priceSOL,
      driverTier,
      passengerTier
    );
    return {
      ...result,
      userCashback:
        isDriverOffer ? result.passengerCashback : result.driverCashback,
    };
  })() : null;

  if (!listing || state.walletModalOpen || adapterVisible) return null;

  const localAmount = convert(
    priceUSD,
    "USD",
    state.selectedCurrency,
    state.rates
  );
  const tier = profile?.tier ?? "STANDARD";
  const hasActiveTrip = state.activeTrip !== null;
  const actualDeposit = isDriverOffer && connected && publicKey;
  const vaultConfigured = isValidPublicKey(ESCROW_VAULT);
  const walletReady = connected || state.demoWalletConnected;
  const hasFunds = !isDriverOffer || connected || state.user.solBalance >= priceSOL;

  function close() {
    dispatch({ type: "SET_RESERVE_MODAL", payload: null });
  }

  function handleReject() {
    if (!listing || submittingRef.current) return;
    dispatch({ type: "REJECT_REQUEST", payload: listing.id });
    dispatch({ type: "SET_RESERVE_MODAL", payload: null });
    toast.success("Passenger request declined and removed.");
  }

  async function handleConfirm() {
    if (!listing || listing.status !== "OPEN" || hasActiveTrip || submittingRef.current || !walletReady || !hasFunds) return;
    submittingRef.current = true;
    setSubmitting(true);
    const lockedAt = new Date().toISOString();
    const lockedRates = { ...state.rates, lockedAt };
    let proof: EscrowProof;

    try {
      if (actualDeposit) {
        if (!vaultConfigured) throw new Error("A Devnet vault address is required.");
        const payer = actualDeposit.toBase58();
        if (payer === ESCROW_VAULT) throw new Error("Use a payment wallet that differs from the vault wallet.");
        const pendingKey = "solride_devnet_pending:" + payer + ":" + listing.id;
        const saved = localStorage.getItem(pendingKey);
        let pending: { signature: string; blockhash: string; lastValidBlockHeight: number } | null = saved ? JSON.parse(saved) : null;
        if (await connection.getGenesisHash() !== DEVNET_GENESIS_HASH) throw new Error("The selected RPC is connected to a different Solana network. Select Devnet.");
        if (!pending) {
          const block = await connection.getLatestBlockhash("confirmed");
          const transaction = new Transaction({ ...block, feePayer: actualDeposit }).add(
            SystemProgram.transfer({
              fromPubkey: actualDeposit,
              toPubkey: new PublicKey(ESCROW_VAULT),
              lamports: solToLamports(priceSOL),
            })
          );
          pending = { ...block, signature: await sendTransaction(transaction, connection) };
          localStorage.setItem(pendingKey, JSON.stringify(pending));
        }
        let result;
        try {
          result = await connection.confirmTransaction(pending, "confirmed");
        } catch (error) {
          const status = (await connection.getSignatureStatuses([pending.signature], { searchTransactionHistory: true })).value[0];
          if (status?.confirmationStatus === "confirmed" || status?.confirmationStatus === "finalized") {
            result = { value: { err: status.err } };
          } else {
            if (!status && await connection.getBlockHeight("finalized") > pending.lastValidBlockHeight) localStorage.removeItem(pendingKey);
            throw error;
          }
        }
        if (result.value.err) {
          localStorage.removeItem(pendingKey);
          throw new Error("The Devnet transfer failed.");
        }
        proof = { signature: pending.signature, mode: "devnet", wallet: payer, escrowWallet: ESCROW_VAULT, lockedAt };
      } else {
        proof = { signature: generateDemoSignature(), mode: "demo", escrowWallet: "", lockedAt };
      }

      dispatch({ type: "RESERVE_LISTING", payload: { listingId: listing.id, passengerCount, escrowProof: proof, lockedRates } });
      toast.success(proof.mode === "devnet" ? "Devnet vault transfer confirmed." : "Demo escrow locked.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to confirm the Devnet transfer.");
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  return (
    <Modal
      open
      onClose={close}
      hideClose={submitting}
      ariaLabel="Reserve with escrow"
      className="max-w-lg"
    >
      <div className="border-b border-border p-5">
        <div className="flex items-center gap-2.5">
          <div className="grid h-10 w-10 place-items-center rounded-lg border border-sol/25 bg-sol/[0.08] text-sol">
            <Lock className="h-[18px] w-[18px]" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-sol">
              <SolanaMark className="h-3 w-3" />
              Solana escrow
            </div>
            <h2 className="mt-0.5 text-base font-semibold tracking-[-0.02em] text-foreground">
              {isDriverOffer ? "Confirm reservation" : "Accept passenger request"}
            </h2>
          </div>
        </div>
      </div>

      <div className="space-y-3.5 p-5">
        <div className="rounded-lg border border-border bg-muted p-3.5">
          <div className="flex items-center gap-2.5">
            <Avatar
              name={profile?.name ?? "Unknown"}
              initials={profile?.avatar}
              size="md"
              verified={profile?.kycVerified}
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-sm font-semibold text-foreground">
                  {profile?.name ?? "Unknown"}
                </span>
                <TierBadge tier={tier} />
              </div>
              <div className="mt-0.5 flex items-center gap-2 text-xs text-ink-400">
                <span className="flex items-center gap-0.5">
                  <Star className="h-2.5 w-2.5 fill-gold text-gold" />
                  {profile?.rating.toFixed(1)}
                </span>
                <span>·</span>
                <span>{profile?.totalTrips} trips</span>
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
              <span className="flex items-center gap-1 rounded-md border border-sol/20 bg-sol/[0.08] px-1.5 py-1 text-xs font-bold text-sol">
                <ShieldCheck className="h-2.5 w-2.5" />
                KYC
              </span>
            )}
          </div>
        </div>

        <div className="rounded-lg border border-border bg-muted p-3.5">
          <div className="flex items-start gap-2.5">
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
                {formatDuration(listing.durationMin)} ·{" "}
                {formatDateTime(listing.departureTime)}
              </div>
              <div className="truncate text-xs font-semibold text-foreground">
                {listing.destination.label}
              </div>
            </div>
          </div>
          {listing.notes && (
            <p className="mt-2.5 border-t border-border pt-2.5 text-xs leading-relaxed text-ink-400">
              {listing.notes}
            </p>
          )}
        </div>

        {isDriverOffer ? (
          <div className="rounded-lg border border-border bg-muted p-3.5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-ink-400">
                <Users className="h-3 w-3" />
                Passengers
              </span>
              <span className="text-xs text-ink-500">
                {listing.maxPassengers} seats available
              </span>
            </div>
            <div className="mt-2.5 flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setPassengerCount((value) => Math.max(1, value - 1))
                }
                disabled={passengerCount <= 1}
                className="grid h-9 w-9 place-items-center rounded-lg border border-border bg-muted text-ink-300 transition-colors hover:text-foreground disabled:opacity-30"
                aria-label="Remove a passenger"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <div className="mono-num flex-1 text-center text-xl font-semibold text-foreground">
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
                className="grid h-9 w-9 place-items-center rounded-lg border border-border bg-muted text-ink-300 transition-colors hover:text-foreground disabled:opacity-30"
                aria-label="Add a passenger"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-ink-500">
              The fare covers the vehicle.
            </p>
          </div>
        ) : (
          <div className="rounded-lg border border-border bg-muted p-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-semibold text-ink-400">
                <Users className="h-3 w-3" />
                Passenger details
              </span>
              <span className="mono-num text-foreground">
                {listing.currentPassengers ?? listing.maxPassengers} passengers
              </span>
            </div>
            <div className="mt-2 flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-md bg-muted px-1.5 py-1 text-xs text-ink-300">
                <Briefcase className="h-3 w-3" />
                {listing.luggageCount ?? 0} bags
              </span>
              <span className="inline-flex items-center gap-1 rounded-md bg-muted px-1.5 py-1 text-xs text-ink-300">
                <CarFront className="h-3 w-3" />
                {listing.maxPassengers} passengers requested
              </span>
            </div>
          </div>
        )}

        <div className="rounded-lg border border-iris/20 bg-iris/[0.045] p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-iris">
              Total escrow
            </span>
            <span className="flex items-center gap-1 text-xs text-ink-500">
              <Lock className="h-2.5 w-2.5" />
              Rate locks at booking
            </span>
          </div>
          <div className="mt-2 grid grid-cols-3 gap-2">
            <div>
              <div className="text-xs text-ink-500">
                Local currency
              </div>
              <div className="mono-num mt-0.5 text-sm font-semibold text-sol">
                {CURRENCY_SYMBOLS[state.selectedCurrency]}
                {localAmount.toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </div>
            </div>
            <div>
              <div className="text-xs text-ink-500">
                SOL
              </div>
              <div className="mono-num mt-0.5 text-sm font-semibold text-iris">
                {formatCurrency(priceSOL, "SOL")}
              </div>
            </div>
            <div>
              <div className="text-xs text-ink-500">
                USD
              </div>
              <div className="mono-num mt-0.5 text-sm font-semibold text-foreground">
                {formatCurrency(priceUSD, "USD")}
              </div>
            </div>
          </div>
          {listing.price.currency !== state.selectedCurrency && (
            <div className="mt-2 border-t border-border pt-2 text-xs text-ink-500">
              Original fare:{" "}
              {formatCurrency(listing.price.amount, listing.price.currency)} ·{" "}
              {listing.price.currency}
            </div>
          )}
        </div>

        {economics && (
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg border border-border bg-muted p-2.5">
              <div className="flex items-center gap-1 text-xs font-semibold text-ink-500">
                <Zap className="h-2.5 w-2.5 text-sol" />
                15% commission
              </div>
              <div className="mono-num mt-1 text-xs font-semibold text-ink-200">
                {formatCurrency(economics.commission, "SOL")}
              </div>
            </div>
            <div className="rounded-lg border border-border bg-muted p-2.5">
              <div className="flex items-center gap-1 text-xs font-semibold text-ink-500">
                <Sparkles className="h-2.5 w-2.5 text-gold" />
                Your cashback
              </div>
              <div className="mono-num mt-1 text-xs font-semibold text-sol">
                + {formatCurrency(economics.userCashback, "SOL")}
              </div>
            </div>
          </div>
        )}

        <div className="flex items-start gap-2 rounded-lg border border-border bg-muted p-2.5">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-400" />
          <p className="text-xs leading-relaxed text-ink-400">
            {actualDeposit
              ? vaultConfigured
                ? "Devnet vault address " + truncateAddress(ESCROW_VAULT) + ". The deposit is verified on-chain. This demo simulates GPS arrival, SOS, and payouts."
                : "Connect a demo wallet to try the flow. Devnet transfers require a configured vault address."
              : walletReady
                ? isDriverOffer ? "The app holds the fare from your demo balance." : "The passenger uses a simulated deposit."
                : "Choose a wallet to continue."}
            {!hasFunds && " Insufficient demo balance. Request a 1 SOL airdrop from the wallet menu."}
          </p>
        </div>

        {hasActiveTrip && (
          <div className="flex items-center gap-2 rounded-lg border border-red-500/25 bg-red-500/[0.06] p-2.5 text-xs text-destructive">
            <Info className="h-3.5 w-3.5" />
            Complete your active ride before booking another.
          </div>
        )}

        <div className="flex gap-2 pt-0.5">
          <Button
            variant="secondary"
            size="lg"
            className="flex-1"
            onClick={close}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button
            size="lg"
            shimmer
            className="flex-[1.6]"
            loading={submitting}
            disabled={hasActiveTrip || !hasFunds || Boolean(actualDeposit && !vaultConfigured)}
            onClick={() => {
              if (!walletReady) {
                dispatch({ type: "SET_WALLET_MODAL", payload: true });
                return;
              }
              void handleConfirm();
            }}
          >
            {connected ? (
              <Wallet className="h-4 w-4" />
            ) : (
              <SolanaMark className="h-4 w-4" />
            )}
            {walletReady ? isDriverOffer ? "Lock escrow" : "Accept" : "Choose wallet"}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>

        {!isDriverOffer && (
          <button
            type="button"
            onClick={handleReject}
            disabled={submitting}
            className="w-full rounded-lg py-1.5 text-xs font-medium text-ink-500 transition-colors hover:text-destructive"
          >
            Decline and remove request
          </button>
        )}

        <div className="flex items-center justify-center gap-3 text-xs text-ink-500">
          <span className="flex items-center gap-1">
            <BadgeCheck className="h-3 w-3 text-sol" />
            {actualDeposit ? "Devnet deposit" : "Demo escrow"}
          </span>
          <span className="h-2.5 w-px bg-muted" />
          <span className="flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3 text-sol" />
            100 m geofence
          </span>
          <span className="h-2.5 w-px bg-muted" />
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3 text-iris" />
            Simulated release
          </span>
        </div>
      </div>
    </Modal>
  );
}
