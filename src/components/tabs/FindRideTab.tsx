"use client";
import React, { useState, useMemo } from "react";
import {
  MapPin,
  Clock,
  Users,
  Star,
  ShieldCheck,
  Car,
  User,
  Lock,
  Briefcase,
  ChevronRight,
  Search,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { Listing, Currency } from "@/types";
import {
  convert,
  CURRENCY_SYMBOLS,
  TIER_CONFIG,
} from "@/lib/utils";
import { MapView } from "@/components/map/MapView";

export function FindRideTab() {
  const { state, dispatch } = useApp();
  const [listingTypeFilter, setListingTypeFilter] = useState<
    "ALL" | "DRIVER_OFFER" | "PASSENGER_REQUEST"
  >("ALL");
  const [selectedListingId, setSelectedListingId] = useState<string | null>(
    null
  );

  const displayCurrency = state.selectedCurrency;
  const rates = state.rates;

  const filteredListings = useMemo(
    () =>
      state.listings.filter(
        (l) =>
          l.status === "OPEN" &&
          (listingTypeFilter === "ALL" || l.type === listingTypeFilter)
      ),
    [state.listings, listingTypeFilter]
  );

  const selectedListing = useMemo(
    () => filteredListings.find((l) => l.id === selectedListingId),
    [filteredListings, selectedListingId]
  );

  function getLocalPrice(listing: Listing): string {
    const sym = CURRENCY_SYMBOLS[displayCurrency];
    const amount = convert(listing.price.usdAmount, "USD", displayCurrency, rates);
    if (displayCurrency === "SOL") return `◎${amount.toFixed(4)}`;
    return `${sym}${amount.toFixed(2)}`;
  }

  function getSolPrice(listing: Listing): string {
    return `◎${listing.price.solAmount.toFixed(4)}`;
  }

  function formatTime(iso: string): string {
    const d = new Date(iso);
    return d.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
  }

  function formatDate(iso: string): string {
    const d = new Date(iso);
    const today = new Date();
    if (d.toDateString() === today.toDateString()) return "Bugün";
    return d.toLocaleDateString("tr-TR", { day: "2-digit", month: "short" });
  }

  const mapMarkers = useMemo(
    () =>
      filteredListings.map((l) => ({
        coords: l.origin,
        color:
          l.type === "DRIVER_OFFER"
            ? "#9945FF"
            : "#14F195",
        label: l.type === "DRIVER_OFFER" ? "🚗" : "👤",
      })),
    [filteredListings]
  );

  return (
    <div className="flex h-full overflow-hidden">
      {/* Left: Listing Panel */}
      <div
        className="flex flex-col"
        style={{
          width: "380px",
          minWidth: "340px",
          background: "#131A2A",
          borderRight: "1px solid #2a3550",
        }}
      >
        {/* Filter tabs */}
        <div
          className="flex gap-2 p-3 border-b"
          style={{ borderColor: "#2a3550" }}
        >
          {(["ALL", "DRIVER_OFFER", "PASSENGER_REQUEST"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setListingTypeFilter(f)}
              className="flex-1 py-1.5 rounded-lg text-xs font-medium transition-all"
              style={{
                background:
                  listingTypeFilter === f ? "#9945FF" : "#0B0F19",
                color:
                  listingTypeFilter === f ? "white" : "#94a3b8",
                border:
                  listingTypeFilter === f
                    ? "1px solid #9945FF"
                    : "1px solid #2a3550",
              }}
            >
              {f === "ALL"
                ? "Tümü"
                : f === "DRIVER_OFFER"
                ? "🚗 Sürücü İlanları"
                : "👤 Yolcu Talepleri"}
            </button>
          ))}
        </div>

        {/* Count */}
        <div
          className="px-3 py-2 flex items-center justify-between"
          style={{ borderBottom: "1px solid #2a3550" }}
        >
          <span className="text-xs" style={{ color: "#94a3b8" }}>
            {filteredListings.length} ilan bulundu
          </span>
          <span className="text-xs flex items-center gap-1" style={{ color: "#14F195" }}>
            <div className="w-1.5 h-1.5 rounded-full pulse-dot" style={{ background: "#14F195" }} />
            Canlı
          </span>
        </div>

        {/* Listings */}
        <div className="flex-1 overflow-y-auto">
          {filteredListings.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full gap-3 p-6">
              <Search size={40} style={{ color: "#2a3550" }} />
              <p className="text-sm text-center" style={{ color: "#94a3b8" }}>
                Bu filtrede ilan bulunamadı.
                <br />
                Demo butonlarını kullanarak ilan ekleyebilirsiniz.
              </p>
            </div>
          )}
          {filteredListings.map((listing) => (
            <ListingCard
              key={listing.id}
              listing={listing}
              displayCurrency={displayCurrency}
              isSelected={listing.id === selectedListingId}
              onSelect={() =>
                setSelectedListingId(
                  listing.id === selectedListingId ? null : listing.id
                )
              }
              onReserve={() =>
                dispatch({
                  type: "SET_RESERVE_MODAL",
                  payload: listing.id,
                })
              }
              getLocalPrice={getLocalPrice}
              getSolPrice={getSolPrice}
              formatTime={formatTime}
              formatDate={formatDate}
            />
          ))}
        </div>
      </div>

      {/* Right: Map */}
      <div className="flex-1 relative">
        <MapView
          origin={selectedListing?.origin}
          destination={selectedListing?.destination}
          extraMarkers={selectedListing ? [] : mapMarkers}
          center={[39.9, 32.8]}
          zoom={4}
        />
        {/* Map overlay legend */}
        <div
          className="absolute top-3 right-3 rounded-lg p-3 text-xs z-10"
          style={{ background: "#131A2Aee", border: "1px solid #2a3550" }}
        >
          <div className="flex items-center gap-2 mb-1">
            <div className="w-3 h-3 rounded-full" style={{ background: "#9945FF" }} />
            <span style={{ color: "#94a3b8" }}>Sürücü İlanı</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full" style={{ background: "#14F195" }} />
            <span style={{ color: "#94a3b8" }}>Yolcu Talebi</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Listing Card ─────────────────────────────────────────────────────────────
interface ListingCardProps {
  listing: Listing;
  displayCurrency: Currency;
  isSelected: boolean;
  onSelect: () => void;
  onReserve: () => void;
  getLocalPrice: (l: Listing) => string;
  getSolPrice: (l: Listing) => string;
  formatTime: (iso: string) => string;
  formatDate: (iso: string) => string;
}

function ListingCard({
  listing,
  displayCurrency,
  isSelected,
  onSelect,
  onReserve,
  getLocalPrice,
  getSolPrice,
  formatTime,
  formatDate,
}: ListingCardProps) {
  const isDriverOffer = listing.type === "DRIVER_OFFER";
  const profile = isDriverOffer ? listing.driverProfile : listing.passengerProfile;
  const tier = profile?.tier ?? "STANDARD";
  const tierConf = TIER_CONFIG[tier];

  return (
    <div
      onClick={onSelect}
      className="m-3 rounded-xl cursor-pointer transition-all"
      style={{
        background: isSelected ? "#1a2235" : "#0B0F19",
        border: `1px solid ${isSelected ? "#9945FF" : "#2a3550"}`,
      }}
    >
      {/* Type badge */}
      <div
        className="flex items-center justify-between px-3 pt-3 pb-1"
      >
        <span
          className="text-xs px-2 py-0.5 rounded-full font-medium"
          style={{
            background: isDriverOffer ? "#9945FF20" : "#14F19520",
            color: isDriverOffer ? "#9945FF" : "#14F195",
            border: `1px solid ${isDriverOffer ? "#9945FF50" : "#14F19550"}`,
          }}
        >
          {isDriverOffer ? "🚗 Sürücü İlanı" : "👤 Yolcu Talebi"}
        </span>
        <div className="flex items-center gap-1 text-xs" style={{ color: "#94a3b8" }}>
          <Clock size={11} />
          {formatDate(listing.departureTime)} {formatTime(listing.departureTime)}
        </div>
      </div>

      {/* Driver/Passenger info */}
      <div className="px-3 pb-2 flex items-center gap-3">
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center text-xl flex-shrink-0"
          style={{ background: "#131A2A", border: "2px solid #2a3550" }}
        >
          {profile?.avatar ?? "🧑"}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="font-medium text-sm text-white truncate">
              {profile?.name ?? "Bilinmeyen"}
            </span>
            {profile?.kycVerified && (
              <ShieldCheck size={13} style={{ color: "#14F195" }} />
            )}
            <span
              className="text-xs px-1.5 py-0.5 rounded"
              style={{
                background: `${tierConf.color}20`,
                color: tierConf.color,
                border: `1px solid ${tierConf.color}50`,
              }}
            >
              {tierConf.label}
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs mt-0.5" style={{ color: "#94a3b8" }}>
            <div className="flex items-center gap-0.5">
              <Star size={11} style={{ color: "#FFD700" }} />
              <span>{profile?.rating?.toFixed(1) ?? "—"}</span>
            </div>
            <span>·</span>
            <span>{profile?.totalTrips ?? 0} sefer</span>
            {isDriverOffer && profile?.vehicle && (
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
        className="mx-3 p-2.5 rounded-lg mb-2"
        style={{ background: "#131A2A", border: "1px solid #2a3550" }}
      >
        <div className="flex items-start gap-2">
          <div className="flex flex-col items-center mt-1 flex-shrink-0">
            <div className="w-2.5 h-2.5 rounded-full" style={{ background: "#14F195" }} />
            <div className="w-0.5 h-5" style={{ background: "#2a3550" }} />
            <div className="w-2.5 h-2.5 rounded-full" style={{ background: "#9945FF" }} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-medium text-white mb-1 truncate">{listing.origin.label}</div>
            <div className="text-xs mb-1" style={{ color: "#94a3b8" }}>
              {listing.distanceKm.toFixed(0)} km · ~{listing.durationMin} dk
            </div>
            <div className="text-xs font-medium text-white truncate">{listing.destination.label}</div>
          </div>
        </div>
      </div>

      {/* Passenger / luggage info */}
      <div className="px-3 pb-2 flex items-center gap-3 text-xs" style={{ color: "#94a3b8" }}>
        <div className="flex items-center gap-1">
          <Users size={12} />
          <span>
            {listing.maxPassengers} kişilik
            {listing.type === "PASSENGER_REQUEST" && listing.currentPassengers
              ? ` · ${listing.currentPassengers} yolcu`
              : ""}
          </span>
        </div>
        {listing.luggageCount !== undefined && listing.luggageCount > 0 && (
          <div className="flex items-center gap-1">
            <Briefcase size={12} />
            <span>{listing.luggageCount} bavul</span>
          </div>
        )}
        {isDriverOffer && profile?.vehicle && (
          <div className="flex items-center gap-1">
            <MapPin size={12} />
            <span>{profile.vehicle.plate}</span>
          </div>
        )}
      </div>

      {/* Price + Action */}
      <div
        className="mx-3 mb-3 p-2.5 rounded-lg flex items-center justify-between"
        style={{ background: "#131A2A", border: "1px solid #2a3550" }}
      >
        <div>
          <div className="font-bold text-base" style={{ color: "#14F195" }}>
            {getLocalPrice(listing)}
          </div>
          <div className="text-xs mt-0.5 flex items-center gap-1" style={{ color: "#9945FF" }}>
            <Lock size={10} />
            {getSolPrice(listing)}
            {listing.price.currency !== displayCurrency && (
              <span style={{ color: "#94a3b8" }}>
                ({CURRENCY_SYMBOLS[listing.price.currency]}{listing.price.amount} {listing.price.currency})
              </span>
            )}
          </div>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onReserve();
          }}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all hover:opacity-90"
          style={{
            background: "linear-gradient(135deg, #9945FF, #14F195)",
            color: "white",
          }}
        >
          <Lock size={13} />
          {isDriverOffer ? "Escrow ile Rezerve Et" : "Teklifi Kabul Et"}
          <ChevronRight size={13} />
        </button>
      </div>
    </div>
  );
}
