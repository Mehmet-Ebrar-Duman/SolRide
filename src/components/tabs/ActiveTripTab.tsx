"use client";
import React, { useState, useCallback } from "react";
import {
  Navigation,
  Lock,
  CheckCircle,
  AlertTriangle,
  Thermometer,
  MapPin,
  Clock,
  Car,
  User,
  ShieldAlert,
  Copy,
  X,
  Zap,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { convert, CURRENCY_SYMBOLS, TIER_CONFIG } from "@/lib/utils";
import { MapView } from "@/components/map/MapView";

export function ActiveTripTab() {
  const { state, dispatch } = useApp();
  const trip = state.activeTrip;

  if (!trip) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4"
        style={{ background: "#0B0F19" }}>
        <Navigation size={48} style={{ color: "#2a3550" }} />
        <div className="text-center">
          <h3 className="font-bold text-white mb-1">Aktif Yolculuk Yok</h3>
          <p className="text-sm" style={{ color: "#94a3b8" }}>
            Bir ilan rezerve ettiğinizde burada görünecek.
          </p>
        </div>
        <button
          onClick={() => dispatch({ type: "SET_TAB", payload: "find" })}
          className="px-4 py-2 rounded-lg text-sm font-medium"
          style={{
            background: "linear-gradient(135deg, #9945FF, #14F195)",
            color: "white",
          }}
        >
          Yolculuk Bul
        </button>
      </div>
    );
  }

  const listing = trip.listing;
  const escrow = trip.escrowStatus;
  const dist = trip.distanceToDestinationMeters;
  const totalDistMeters = listing.distanceKm * 1000;
  const progressPct = Math.max(
    0,
    Math.min(100, ((totalDistMeters - dist) / totalDistMeters) * 100)
  );
  const isArrived = dist <= 100;
  const isFrozen = escrow === "FROZEN_DISPUTE";

  const lockedRates = trip.lockedRates;
  const displayCurrency = state.selectedCurrency;
  const localAmount = convert(
    listing.price.usdAmount,
    "USD",
    displayCurrency,
    lockedRates
  );

  function handleGpsSlider(value: number) {
    // value 0 = at origin, 100 = at destination
    // distanceToDestinationMeters = totalDistMeters * (1 - value/100)
    const newDist = Math.max(0, totalDistMeters * (1 - value / 100));
    dispatch({ type: "UPDATE_GPS_DISTANCE", payload: Math.round(newDist) });
  }

  function handleNearDestination() {
    dispatch({ type: "UPDATE_GPS_DISTANCE", payload: 50 }); // 50m = arrived
  }

  function handleSos() {
    dispatch({ type: "ACTIVATE_SOS" });
  }

  function handleOpenRating() {
    if (escrow === "RELEASED_TO_DRIVER") {
      dispatch({ type: "SET_RATING_MODAL", payload: trip.id });
    }
  }

  const escrowBadgeColor =
    escrow === "LOCKED"
      ? "#14F195"
      : escrow === "RELEASED_TO_DRIVER"
      ? "#9945FF"
      : escrow === "FROZEN_DISPUTE"
      ? "#ef4444"
      : "#94a3b8";

  const escrowLabel =
    escrow === "LOCKED"
      ? "🔒 Kilitli (LOCKED)"
      : escrow === "RELEASED_TO_DRIVER"
      ? "✅ Sürücüye Serbest"
      : escrow === "FROZEN_DISPUTE"
      ? "🚨 DONDURULDU (SOS)"
      : escrow;

  const otherPartyProfile =
    trip.userRole === "passenger"
      ? listing.driverProfile
      : listing.passengerProfile;

  return (
    <div className="flex h-full overflow-hidden">
      {/* Left Panel */}
      <div
        className="flex flex-col overflow-y-auto"
        style={{
          width: "400px",
          minWidth: "360px",
          background: "#131A2A",
          borderRight: "1px solid #2a3550",
        }}
      >
        {/* Escrow Status Card */}
        <div
          className="m-3 p-4 rounded-xl"
          style={{
            background: "#0B0F19",
            border: `2px solid ${escrowBadgeColor}`,
            boxShadow: `0 0 20px ${escrowBadgeColor}30`,
          }}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-bold text-white">Escrow Durumu</span>
            <span
              className="text-xs font-bold px-3 py-1 rounded-full"
              style={{
                background: `${escrowBadgeColor}20`,
                color: escrowBadgeColor,
                border: `1px solid ${escrowBadgeColor}50`,
              }}
            >
              {escrowLabel}
            </span>
          </div>

          {/* Locked rate card */}
          <div
            className="p-3 rounded-lg mb-3"
            style={{ background: "#131A2A", border: "1px solid #2a3550" }}
          >
            <div className="text-xs mb-2 flex items-center gap-1" style={{ color: "#9945FF" }}>
              <Lock size={11} />
              Rezervasyon Anında Kilitlenmiş Kur
            </div>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div>
                <div style={{ color: "#94a3b8" }}>Yerel Fiyat</div>
                <div className="font-bold" style={{ color: "#14F195" }}>
                  {CURRENCY_SYMBOLS[displayCurrency]}{localAmount.toFixed(2)} {displayCurrency}
                </div>
              </div>
              <div>
                <div style={{ color: "#94a3b8" }}>SOL</div>
                <div className="font-bold" style={{ color: "#9945FF" }}>
                  ◎{listing.price.solAmount.toFixed(4)}
                </div>
              </div>
              <div>
                <div style={{ color: "#94a3b8" }}>USD</div>
                <div className="font-bold text-white">
                  ${listing.price.usdAmount.toFixed(2)}
                </div>
              </div>
            </div>
            {lockedRates.lockedAt && (
              <div className="mt-2 text-xs" style={{ color: "#2a3550" }}>
                Kilitlenme: {new Date(lockedRates.lockedAt).toLocaleString("tr-TR")}
              </div>
            )}
          </div>

          {/* Commission preview */}
          <div className="text-xs grid grid-cols-2 gap-2">
            <div
              className="p-2 rounded-lg"
              style={{ background: "#131A2A", border: "1px solid #2a3550" }}
            >
              <div style={{ color: "#94a3b8" }}>Platform Komisyonu</div>
              <div className="font-bold" style={{ color: "#ef4444" }}>
                %15 = ◎{(listing.price.solAmount * 0.15).toFixed(5)}
              </div>
            </div>
            <div
              className="p-2 rounded-lg"
              style={{ background: "#131A2A", border: "1px solid #2a3550" }}
            >
              <div style={{ color: "#94a3b8" }}>
                Cashback ({TIER_CONFIG[state.user.tier].label})
              </div>
              <div className="font-bold" style={{ color: "#14F195" }}>
                %{(TIER_CONFIG[state.user.tier].cashbackRate * 100).toFixed(1)} = ◎
                {(listing.price.solAmount * TIER_CONFIG[state.user.tier].cashbackRate).toFixed(5)}
              </div>
            </div>
          </div>
        </div>

        {/* Route Info */}
        <div
          className="mx-3 mb-3 p-3 rounded-xl"
          style={{ background: "#0B0F19", border: "1px solid #2a3550" }}
        >
          <div className="text-xs font-medium mb-2 text-white">Rota</div>
          <div className="flex items-start gap-2">
            <div className="flex flex-col items-center mt-1 flex-shrink-0">
              <div className="w-2.5 h-2.5 rounded-full" style={{ background: "#14F195" }} />
              <div className="w-0.5 h-6" style={{ background: "#2a3550" }} />
              <div className="w-2.5 h-2.5 rounded-full" style={{ background: "#9945FF" }} />
            </div>
            <div className="flex-1">
              <div className="text-sm font-medium text-white mb-1 truncate">{listing.origin.label}</div>
              <div className="text-xs mb-1" style={{ color: "#94a3b8" }}>
                {listing.distanceKm.toFixed(0)} km · ~{listing.durationMin} dk
              </div>
              <div className="text-sm font-medium text-white truncate">{listing.destination.label}</div>
            </div>
          </div>

          {/* Progress bar */}
          <div className="mt-3">
            <div className="flex items-center justify-between text-xs mb-1" style={{ color: "#94a3b8" }}>
              <span>İlerleme</span>
              <span>{progressPct.toFixed(0)}%</span>
            </div>
            <div className="w-full h-2 rounded-full" style={{ background: "#2a3550" }}>
              <div
                className="h-2 rounded-full transition-all duration-300"
                style={{
                  width: `${progressPct}%`,
                  background: "linear-gradient(90deg, #9945FF, #14F195)",
                }}
              />
            </div>
            <div className="text-xs mt-1" style={{ color: dist <= 1000 ? "#14F195" : "#94a3b8" }}>
              Hedefe kalan: {dist >= 1000 ? `${(dist / 1000).toFixed(1)} km` : `${dist} m`}
              {dist <= 100 && " 🏁 VARILDI!"}
            </div>
          </div>
        </div>

        {/* GPS Simulator */}
        {!isFrozen && (
          <div
            className="mx-3 mb-3 p-3 rounded-xl"
            style={{ background: "#0B0F19", border: "1px solid #9945FF50" }}
          >
            <div className="text-xs font-medium mb-3 flex items-center gap-1.5" style={{ color: "#9945FF" }}>
              <Thermometer size={13} />
              GPS Mesafe Simülatörü
              <span style={{ color: "#94a3b8", fontWeight: "normal" }}>· 100m altında Escrow otomatik serbest</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(progressPct)}
              onChange={(e) => handleGpsSlider(parseInt(e.target.value))}
              className="w-full h-2 rounded-lg appearance-none cursor-pointer"
              style={{
                background: `linear-gradient(90deg, #9945FF ${progressPct}%, #2a3550 ${progressPct}%)`,
                accentColor: "#9945FF",
              }}
            />
            <div className="flex items-center justify-between mt-2">
              <span className="text-xs" style={{ color: "#94a3b8" }}>Başlangıç</span>
              <button
                onClick={handleNearDestination}
                disabled={isArrived}
                className="px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all"
                style={{
                  background: isArrived ? "#2a3550" : "linear-gradient(135deg, #9945FF, #14F195)",
                  color: isArrived ? "#94a3b8" : "white",
                  cursor: isArrived ? "not-allowed" : "pointer",
                }}
              >
                <Zap size={12} />
                Hedefe Yaklaştır (100m)
              </button>
              <span className="text-xs" style={{ color: "#94a3b8" }}>Varış</span>
            </div>

            {/* Auto-trigger message */}
            {isArrived && escrow === "RELEASED_TO_DRIVER" && (
              <div
                className="mt-3 p-3 rounded-lg flex flex-col gap-2"
                style={{ background: "#14F19515", border: "1px solid #14F19550" }}
              >
                <div className="flex items-center gap-2 text-sm font-bold" style={{ color: "#14F195" }}>
                  <CheckCircle size={16} />
                  GPS Doğrulandı! Escrow Serbest Bırakıldı!
                </div>
                <p className="text-xs" style={{ color: "#94a3b8" }}>
                  Platform komisyonu (%15) kesildi, cashback hesabınıza yatırıldı.
                </p>
                <button
                  onClick={handleOpenRating}
                  className="w-full py-2 rounded-lg text-sm font-bold"
                  style={{ background: "linear-gradient(135deg, #9945FF, #14F195)", color: "white" }}
                >
                  ⭐ Karşılıklı Değerlendirme Yap
                </button>
              </div>
            )}
          </div>
        )}

        {/* SOS Button */}
        {!isFrozen && (
          <div className="mx-3 mb-3">
            <button
              onClick={handleSos}
              className="w-full py-3 rounded-xl font-bold text-white flex items-center justify-center gap-2 sos-pulse"
              style={{
                background: "linear-gradient(135deg, #ef4444, #dc2626)",
                border: "2px solid #ef4444",
              }}
            >
              <ShieldAlert size={20} />
              🆘 SOS — ACİL DURUM
            </button>
            <p className="text-xs text-center mt-1" style={{ color: "#ef444480" }}>
              Basıldığında Escrow dondurulur ve güvenlik kartı açılır
            </p>
          </div>
        )}

        {/* SOS info card (frozen) */}
        {isFrozen && <SosInfoCard trip={trip} listing={listing} otherParty={otherPartyProfile} />}
      </div>

      {/* Right: Map */}
      <div className="flex-1 relative">
        <MapView
          origin={listing.origin}
          destination={listing.destination}
        />
        {/* Overlay */}
        {isArrived && (
          <div
            className="absolute inset-0 flex items-center justify-center pointer-events-none"
            style={{ background: "rgba(20, 241, 149, 0.08)" }}
          >
            <div
              className="text-center p-6 rounded-2xl pointer-events-auto"
              style={{
                background: "#131A2Aee",
                border: "2px solid #14F195",
                boxShadow: "0 0 40px #14F19550",
              }}
            >
              <div className="text-4xl mb-2">🏁</div>
              <div className="font-bold text-xl" style={{ color: "#14F195" }}>Varışa Ulaşıldı!</div>
              <div className="text-sm mt-1" style={{ color: "#94a3b8" }}>GPS Doğrulama Tamamlandı</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function SosInfoCard({
  trip,
  listing,
  otherParty,
}: {
  trip: import("@/types").ActiveTrip;
  listing: import("@/types").Listing;
  otherParty?: import("@/types").ExternalUserProfile;
}) {
  const [copied, setCopied] = useState(false);

  const cardText = `🚨 SolRide GÜVENLIK KARTI
=============================
Tarih: ${new Date().toLocaleString("tr-TR")}
Yolculuk ID: ${trip.id}

👤 Karşı Taraf: ${otherParty?.name ?? "Bilinmeyen"}
⭐ Puan: ${otherParty?.rating ?? "—"}
🚗 Araç: ${otherParty?.vehicle ? `${otherParty.vehicle.brand} ${otherParty.vehicle.model}` : "—"}
🔖 Plaka: ${otherParty?.vehicle?.plate ?? "—"}
✅ KYC: ${otherParty?.kycVerified ? "Doğrulandı" : "Doğrulanmadı"}

📍 Başlangıç: ${listing.origin.label}
📍 Varış: ${listing.destination.label}
🔒 Escrow: FROZEN_DISPUTE

Acil Durum: 112`;

  function handleCopy() {
    navigator.clipboard?.writeText(cardText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div
      className="mx-3 mb-3 p-4 rounded-xl"
      style={{ background: "#ef444415", border: "2px solid #ef4444" }}
    >
      <div className="flex items-center gap-2 mb-3 font-bold" style={{ color: "#ef4444" }}>
        <ShieldAlert size={18} />
        🚨 ACİL DURUM — ESCROW DONDURULDU
      </div>
      <div
        className="p-3 rounded-lg text-xs font-mono whitespace-pre-wrap mb-3"
        style={{ background: "#0B0F19", color: "#94a3b8", border: "1px solid #2a3550" }}
      >
        {cardText}
      </div>
      <button
        onClick={handleCopy}
        className="w-full py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2"
        style={{
          background: copied ? "#14F19520" : "#ef444420",
          color: copied ? "#14F195" : "#ef4444",
          border: `1px solid ${copied ? "#14F195" : "#ef4444"}`,
        }}
      >
        <Copy size={14} />
        {copied ? "Kopyalandı!" : "Güvenlik Kartını Kopyala"}
      </button>
      <p className="text-xs text-center mt-2" style={{ color: "#94a3b8" }}>
        Acil: <strong>112</strong>
      </p>
    </div>
  );
}
