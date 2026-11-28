"use client";
import React, { useState, useMemo } from "react";
import {
  X,
  Lock,
  Users,
  Star,
  ShieldCheck,
  Car,
  MapPin,
  Clock,
  ChevronRight,
  AlertTriangle,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { convert, CURRENCY_SYMBOLS, TIER_CONFIG, formatCurrency } from "@/lib/utils";

export function ReserveModal() {
  const { state, dispatch } = useApp();
  const listing = state.listings.find((l) => l.id === state.reserveModalListingId);
  const [passengerCount, setPassengerCount] = useState(1);

  const displayCurrency = state.selectedCurrency;
  const rates = state.rates;

  const isDriverOffer = listing?.type === "DRIVER_OFFER";
  const profile = isDriverOffer ? listing?.driverProfile : listing?.passengerProfile;

  const localAmount = listing
    ? convert(listing.price.usdAmount, "USD", displayCurrency, rates)
    : 0;

  const tierConf = profile ? TIER_CONFIG[profile.tier] : TIER_CONFIG.STANDARD;

  function formatTime(iso: string): string {
    const d = new Date(iso);
    return d.toLocaleString("tr-TR", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  if (!listing) return null;

  const hasActiveTrip = state.activeTrip !== null;

  function handleConfirm() {
    if (hasActiveTrip) return;
    dispatch({
      type: "RESERVE_LISTING",
      payload: { listingId: listing.id, passengerCount },
    });
  }

  return (
    <div className="modal-backdrop" onClick={() => dispatch({ type: "SET_RESERVE_MODAL", payload: null })}>
      <div
        className="rounded-2xl w-full max-w-md overflow-hidden"
        style={{ background: "#131A2A", border: "1px solid #2a3550" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 py-4 border-b"
          style={{
            background: "linear-gradient(135deg, #9945FF20, #14F19510)",
            borderColor: "#2a3550",
          }}
        >
          <div className="flex items-center gap-2">
            <Lock size={18} style={{ color: "#9945FF" }} />
            <span className="font-bold text-white">
              {isDriverOffer ? "Escrow ile Rezerve Et" : "Yolcu Talebini Kabul Et"}
            </span>
          </div>
          <button
            onClick={() => dispatch({ type: "SET_RESERVE_MODAL", payload: null })}
            className="p-1 rounded-lg hover:opacity-70"
            style={{ color: "#94a3b8" }}
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-5 flex flex-col gap-4">
          {/* Driver/Passenger card */}
          <div
            className="p-4 rounded-xl flex items-center gap-3"
            style={{ background: "#0B0F19", border: "1px solid #2a3550" }}
          >
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center text-2xl"
              style={{ background: "#131A2A", border: "2px solid #2a3550" }}
            >
              {profile?.avatar ?? "🧑"}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-bold text-white">{profile?.name}</span>
                {profile?.kycVerified && (
                  <ShieldCheck size={14} style={{ color: "#14F195" }} />
                )}
                <span
                  className="text-xs px-2 py-0.5 rounded"
                  style={{ background: `${tierConf.color}20`, color: tierConf.color }}
                >
                  {tierConf.label}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs mt-0.5" style={{ color: "#94a3b8" }}>
                <Star size={11} style={{ color: "#FFD700" }} />
                <span>{profile?.rating?.toFixed(1)}</span>
                <span>·</span>
                <span>{profile?.totalTrips} sefer</span>
                {profile?.vehicle && (
                  <>
                    <span>·</span>
                    <Car size={11} />
                    <span>{profile.vehicle.brand} {profile.vehicle.model}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Route */}
          <div
            className="p-3 rounded-xl"
            style={{ background: "#0B0F19", border: "1px solid #2a3550" }}
          >
            <div className="flex items-start gap-2">
              <div className="flex flex-col items-center mt-1">
                <div className="w-2 h-2 rounded-full" style={{ background: "#14F195" }} />
                <div className="w-0.5 h-5" style={{ background: "#2a3550" }} />
                <div className="w-2 h-2 rounded-full" style={{ background: "#9945FF" }} />
              </div>
              <div className="flex-1">
                <div className="text-sm font-medium text-white mb-1">{listing.origin.label}</div>
                <div className="text-xs mb-1" style={{ color: "#94a3b8" }}>
                  {listing.distanceKm.toFixed(0)} km · ~{listing.durationMin} dk
                </div>
                <div className="text-sm font-medium text-white">{listing.destination.label}</div>
              </div>
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-xs" style={{ color: "#94a3b8" }}>
              <Clock size={11} />
              {formatTime(listing.departureTime)}
            </div>
          </div>

          {/* Passenger count selector (driver offer only) */}
          {isDriverOffer && (
            <div
              className="p-3 rounded-xl"
              style={{ background: "#0B0F19", border: "1px solid #2a3550" }}
            >
              <div className="text-sm font-medium text-white mb-2 flex items-center gap-1.5">
                <Users size={15} />
                Binecek Yolcu Sayısı
              </div>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setPassengerCount(Math.max(1, passengerCount - 1))}
                  className="w-9 h-9 rounded-lg flex items-center justify-center font-bold text-lg"
                  style={{ background: "#131A2A", border: "1px solid #2a3550", color: "#94a3b8" }}
                >
                  -
                </button>
                <span className="text-2xl font-bold text-white w-10 text-center">
                  {passengerCount}
                </span>
                <button
                  onClick={() =>
                    setPassengerCount(
                      Math.min(listing.maxPassengers, passengerCount + 1)
                    )
                  }
                  className="w-9 h-9 rounded-lg flex items-center justify-center font-bold text-lg"
                  style={{ background: "#131A2A", border: "1px solid #2a3550", color: "#94a3b8" }}
                >
                  +
                </button>
                <span className="text-sm" style={{ color: "#94a3b8" }}>
                  / {listing.maxPassengers} max koltuk
                </span>
              </div>
              <p className="text-xs mt-2" style={{ color: "#94a3b8" }}>
                Onaylandıktan sonra araç tamamen size tahsis edilir, 3. yolcu eklenemez.
              </p>
            </div>
          )}

          {/* Price + locked rate */}
          <div
            className="p-4 rounded-xl"
            style={{
              background: "#0B0F19",
              border: "1px solid #9945FF50",
              boxShadow: "0 0 12px #9945FF20",
            }}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-white">Ödeme</span>
              <span className="text-xs flex items-center gap-1" style={{ color: "#9945FF" }}>
                <Lock size={11} />
                Onayda kur kilitlenir
              </span>
            </div>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div>
                <div className="text-xs mb-1" style={{ color: "#94a3b8" }}>Yerel</div>
                <div className="font-bold" style={{ color: "#14F195" }}>
                  {CURRENCY_SYMBOLS[displayCurrency]}{localAmount.toFixed(2)}
                </div>
                <div className="text-xs" style={{ color: "#94a3b8" }}>{displayCurrency}</div>
              </div>
              <div>
                <div className="text-xs mb-1" style={{ color: "#94a3b8" }}>SOL</div>
                <div className="font-bold" style={{ color: "#9945FF" }}>
                  ◎{listing.price.solAmount.toFixed(4)}
                </div>
              </div>
              <div>
                <div className="text-xs mb-1" style={{ color: "#94a3b8" }}>USD</div>
                <div className="font-bold text-white">
                  ${listing.price.usdAmount.toFixed(2)}
                </div>
              </div>
            </div>
            {listing.price.currency !== displayCurrency && (
              <div className="text-xs text-center mt-2" style={{ color: "#94a3b8" }}>
                Orijinal: {CURRENCY_SYMBOLS[listing.price.currency]}{listing.price.amount} {listing.price.currency}
              </div>
            )}
          </div>

          {/* Active trip warning */}
          {hasActiveTrip && (
            <div
              className="flex items-center gap-2 p-3 rounded-lg text-xs"
              style={{ background: "#ef444415", border: "1px solid #ef444450", color: "#ef4444" }}
            >
              <AlertTriangle size={14} />
              Zaten aktif bir yolculuğunuz var. Önce onu tamamlayın.
            </div>
          )}

          {/* Action buttons */}
          <div className="flex gap-3">
            <button
              onClick={() => dispatch({ type: "SET_RESERVE_MODAL", payload: null })}
              className="flex-1 py-3 rounded-xl font-medium"
              style={{
                background: "#0B0F19",
                border: "1px solid #2a3550",
                color: "#94a3b8",
              }}
            >
              İptal
            </button>
            <button
              onClick={handleConfirm}
              disabled={hasActiveTrip}
              className="flex-1 py-3 rounded-xl font-bold text-white flex items-center justify-center gap-2 transition-all"
              style={{
                background: hasActiveTrip
                  ? "#2a3550"
                  : "linear-gradient(135deg, #9945FF, #14F195)",
                cursor: hasActiveTrip ? "not-allowed" : "pointer",
              }}
            >
              <Lock size={16} />
              {isDriverOffer ? "Escrow'u Kilitle & Rezerve Et" : "Teklifi Kabul Et"}
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
