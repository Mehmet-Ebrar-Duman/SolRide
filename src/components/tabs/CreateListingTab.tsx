"use client";
import React, { useState, useEffect, useCallback } from "react";
import {
  MapPin,
  Clock,
  Users,
  Car,
  User,
  Briefcase,
  Calculator,
  ChevronDown,
  Plus,
  ArrowRight,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { Currency, Coordinates, Listing } from "@/types";
import {
  convert,
  CURRENCY_SYMBOLS,
  CURRENCY_NAMES,
  PRESET_LOCATIONS,
  getSuggestedPriceRange,
  getRouteInfo,
  formatCurrency,
  BASE_RATES,
} from "@/lib/utils";
import { MapView } from "@/components/map/MapView";

const CURRENCIES: Currency[] = ["TRY", "INR", "USD", "EUR", "SOL"];

export function CreateListingTab() {
  const { state, dispatch } = useApp();
  const isDriver = state.activeRole === "driver";

  const [origin, setOrigin] = useState<Coordinates | null>(null);
  const [destination, setDestination] = useState<Coordinates | null>(null);
  const [priceInput, setPriceInput] = useState("");
  const [priceCurrency, setPriceCurrency] = useState<Currency>(
    state.selectedCurrency
  );
  const [maxPassengers, setMaxPassengers] = useState(2);
  const [luggageCount, setLuggageCount] = useState(0);
  const [departureTime, setDepartureTime] = useState(() => {
    const d = new Date(Date.now() + 2 * 60 * 60 * 1000);
    return d.toISOString().slice(0, 16);
  });
  const [routeInfo, setRouteInfo] = useState<{
    distanceKm: number;
    durationMin: number;
  } | null>(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [originSearch, setOriginSearch] = useState("");
  const [destSearch, setDestSearch] = useState("");
  const [showOriginDropdown, setShowOriginDropdown] = useState(false);
  const [showDestDropdown, setShowDestDropdown] = useState(false);

  // Fetch route when both locations are set
  useEffect(() => {
    if (!origin || !destination) {
      setRouteInfo(null);
      return;
    }
    setRouteLoading(true);
    getRouteInfo(origin, destination).then((info) => {
      setRouteInfo(info);
      setRouteLoading(false);
    });
  }, [origin, destination]);

  const suggestedRange = routeInfo
    ? getSuggestedPriceRange(routeInfo.distanceKm, priceCurrency, state.rates)
    : null;

  const priceNum = parseFloat(priceInput) || 0;
  const priceUSD =
    priceCurrency === "USD"
      ? priceNum
      : convert(priceNum, priceCurrency, "USD", state.rates);
  const priceSOL = convert(priceUSD, "USD", "SOL", state.rates);
  const priceOtherCurrency = state.selectedCurrency !== priceCurrency
    ? convert(priceUSD, "USD", state.selectedCurrency, state.rates)
    : null;

  const filteredOriginLocations = PRESET_LOCATIONS.filter((l) =>
    l.label.toLowerCase().includes(originSearch.toLowerCase())
  );
  const filteredDestLocations = PRESET_LOCATIONS.filter((l) =>
    l.label.toLowerCase().includes(destSearch.toLowerCase())
  );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!origin || !destination || priceNum <= 0 || !routeInfo) return;

    const newListing: Listing = {
      id: `listing_user_${Date.now()}`,
      type: isDriver ? "DRIVER_OFFER" : "PASSENGER_REQUEST",
      ...(isDriver
        ? {
            driverId: state.user.id,
            driverProfile: {
              id: state.user.id,
              name: state.user.name,
              avatar: state.user.avatar,
              rating: state.user.rating,
              totalTrips: state.user.totalTrips,
              kycVerified: state.user.kycVerified,
              vehicle: state.user.vehicle,
              tier: state.user.tier,
            },
          }
        : {
            passengerId: state.user.id,
            passengerProfile: {
              id: state.user.id,
              name: state.user.name,
              avatar: state.user.avatar,
              rating: state.user.rating,
              totalTrips: state.user.totalTrips,
              kycVerified: state.user.kycVerified,
              tier: state.user.tier,
            },
          }),
      origin,
      destination,
      distanceKm: routeInfo.distanceKm,
      durationMin: routeInfo.durationMin,
      price: {
        amount: priceNum,
        currency: priceCurrency,
        solAmount: parseFloat(priceSOL.toFixed(6)),
        usdAmount: parseFloat(priceUSD.toFixed(4)),
      },
      maxPassengers,
      currentPassengers: isDriver ? 0 : maxPassengers,
      luggageCount: isDriver ? 0 : luggageCount,
      departureTime: new Date(departureTime).toISOString(),
      createdAt: new Date().toISOString(),
      status: "OPEN",
    };

    dispatch({ type: "ADD_LISTING", payload: newListing });
    dispatch({ type: "SET_TAB", payload: "find" });

    // Reset
    setOrigin(null);
    setDestination(null);
    setPriceInput("");
    setRouteInfo(null);
  }

  return (
    <div className="flex h-full overflow-hidden">
      {/* Left: Form */}
      <div
        className="flex flex-col overflow-y-auto"
        style={{
          width: "420px",
          minWidth: "380px",
          background: "#131A2A",
          borderRight: "1px solid #2a3550",
        }}
      >
        {/* Header */}
        <div className="p-4 border-b" style={{ borderColor: "#2a3550" }}>
          <div className="flex items-center gap-3 mb-2">
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center"
              style={{
                background: isDriver ? "#9945FF20" : "#14F19520",
                border: `1px solid ${isDriver ? "#9945FF50" : "#14F19550"}`,
              }}
            >
              {isDriver ? (
                <Car size={18} style={{ color: "#9945FF" }} />
              ) : (
                <User size={18} style={{ color: "#14F195" }} />
              )}
            </div>
            <div>
              <h2 className="font-bold text-white">
                {isDriver ? "Sürücü İlanı Oluştur" : "Yolcu Talebi Yayınla"}
              </h2>
              <p className="text-xs" style={{ color: "#94a3b8" }}>
                {isDriver
                  ? "Yolcuların bulabileceği bir sefer ilanı aç"
                  : "Sürücülerin kabul edebileceği bir talep yayınla"}
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-4">
          {/* Origin */}
          <div className="relative">
            <label className="text-xs font-medium mb-1 block" style={{ color: "#94a3b8" }}>
              Başlangıç Noktası
            </label>
            <div className="relative">
              <MapPin size={14} className="absolute left-3 top-3" style={{ color: "#14F195" }} />
              <input
                className="w-full pl-8 pr-3 py-2.5 rounded-lg text-sm bg-transparent outline-none"
                style={{
                  background: "#0B0F19",
                  border: `1px solid ${origin ? "#14F195" : "#2a3550"}`,
                  color: "#e2e8f0",
                }}
                placeholder="Şehir veya konum ara..."
                value={origin ? origin.label : originSearch}
                onChange={(e) => {
                  setOriginSearch(e.target.value);
                  setOrigin(null);
                  setShowOriginDropdown(true);
                }}
                onFocus={() => setShowOriginDropdown(true)}
              />
            </div>
            {showOriginDropdown && filteredOriginLocations.length > 0 && !origin && (
              <div
                className="absolute z-50 w-full mt-1 rounded-lg overflow-hidden shadow-2xl max-h-48 overflow-y-auto"
                style={{ background: "#131A2A", border: "1px solid #2a3550" }}
              >
                {filteredOriginLocations.map((loc) => (
                  <button
                    type="button"
                    key={loc.label}
                    onClick={() => {
                      setOrigin(loc);
                      setOriginSearch(loc.label);
                      setShowOriginDropdown(false);
                    }}
                    className="w-full text-left px-3 py-2 text-sm flex items-center gap-2 hover:bg-opacity-50"
                    style={{ color: "#e2e8f0" }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "#1a2235")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                  >
                    <MapPin size={12} style={{ color: "#14F195" }} />
                    {loc.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Destination */}
          <div className="relative">
            <label className="text-xs font-medium mb-1 block" style={{ color: "#94a3b8" }}>
              Varış Noktası
            </label>
            <div className="relative">
              <MapPin size={14} className="absolute left-3 top-3" style={{ color: "#9945FF" }} />
              <input
                className="w-full pl-8 pr-3 py-2.5 rounded-lg text-sm outline-none"
                style={{
                  background: "#0B0F19",
                  border: `1px solid ${destination ? "#9945FF" : "#2a3550"}`,
                  color: "#e2e8f0",
                }}
                placeholder="Şehir veya konum ara..."
                value={destination ? destination.label : destSearch}
                onChange={(e) => {
                  setDestSearch(e.target.value);
                  setDestination(null);
                  setShowDestDropdown(true);
                }}
                onFocus={() => setShowDestDropdown(true)}
              />
            </div>
            {showDestDropdown && filteredDestLocations.length > 0 && !destination && (
              <div
                className="absolute z-50 w-full mt-1 rounded-lg overflow-hidden shadow-2xl max-h-48 overflow-y-auto"
                style={{ background: "#131A2A", border: "1px solid #2a3550" }}
              >
                {filteredDestLocations.map((loc) => (
                  <button
                    type="button"
                    key={loc.label}
                    onClick={() => {
                      setDestination(loc);
                      setDestSearch(loc.label);
                      setShowDestDropdown(false);
                    }}
                    className="w-full text-left px-3 py-2 text-sm flex items-center gap-2"
                    style={{ color: "#e2e8f0" }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "#1a2235")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                  >
                    <MapPin size={12} style={{ color: "#9945FF" }} />
                    {loc.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Route Info */}
          {routeLoading && (
            <div className="flex items-center gap-2 text-xs" style={{ color: "#9945FF" }}>
              <div className="w-4 h-4 border border-t-transparent rounded-full animate-spin" style={{ borderColor: "#9945FF", borderTopColor: "transparent" }} />
              Rota hesaplanıyor (OSRM)...
            </div>
          )}
          {routeInfo && !routeLoading && (
            <div
              className="p-3 rounded-lg"
              style={{ background: "#0B0F19", border: "1px solid #2a3550" }}
            >
              <div className="flex items-center gap-4 text-sm">
                <div>
                  <span style={{ color: "#94a3b8" }}>Mesafe: </span>
                  <span className="font-medium text-white">{routeInfo.distanceKm.toFixed(1)} km</span>
                </div>
                <div>
                  <span style={{ color: "#94a3b8" }}>Süre: </span>
                  <span className="font-medium text-white">~{routeInfo.durationMin} dk</span>
                </div>
              </div>
            </div>
          )}

          {/* Price */}
          <div>
            <label className="text-xs font-medium mb-1 block" style={{ color: "#94a3b8" }}>
              Ücret (Araç/Yolculuk başı toplam)
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                min="0"
                step="0.01"
                value={priceInput}
                onChange={(e) => setPriceInput(e.target.value)}
                className="flex-1 px-3 py-2.5 rounded-lg text-sm outline-none"
                style={{
                  background: "#0B0F19",
                  border: `1px solid ${priceNum > 0 ? "#14F195" : "#2a3550"}`,
                  color: "#e2e8f0",
                }}
                placeholder="0.00"
              />
              <select
                value={priceCurrency}
                onChange={(e) => setPriceCurrency(e.target.value as Currency)}
                className="px-3 py-2.5 rounded-lg text-sm outline-none"
                style={{
                  background: "#0B0F19",
                  border: "1px solid #2a3550",
                  color: "#e2e8f0",
                }}
              >
                {CURRENCIES.map((c) => (
                  <option key={c} value={c} style={{ background: "#0B0F19" }}>
                    {CURRENCY_SYMBOLS[c]} {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Price preview */}
            {priceNum > 0 && (
              <div
                className="mt-2 p-2.5 rounded-lg text-xs"
                style={{ background: "#0B0F19", border: "1px solid #9945FF50" }}
              >
                <div className="flex items-center justify-between">
                  <span style={{ color: "#94a3b8" }}>SOL karşılığı:</span>
                  <span style={{ color: "#9945FF" }}>◎{priceSOL.toFixed(6)}</span>
                </div>
                <div className="flex items-center justify-between mt-1">
                  <span style={{ color: "#94a3b8" }}>USD karşılığı:</span>
                  <span style={{ color: "#14F195" }}>${priceUSD.toFixed(2)}</span>
                </div>
                {priceOtherCurrency !== null && state.selectedCurrency !== priceCurrency && (
                  <div className="flex items-center justify-between mt-1">
                    <span style={{ color: "#94a3b8" }}>{state.selectedCurrency} karşılığı:</span>
                    <span style={{ color: "#e2e8f0" }}>
                      {CURRENCY_SYMBOLS[state.selectedCurrency]}{priceOtherCurrency.toFixed(2)}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Suggested range */}
            {suggestedRange && (
              <div
                className="mt-2 p-2.5 rounded-lg text-xs"
                style={{ background: "#14F19510", border: "1px solid #14F19530" }}
              >
                <div className="flex items-center gap-1 mb-1" style={{ color: "#14F195" }}>
                  <Calculator size={11} />
                  <span className="font-medium">Önerilen Adil Yakıt Paylaşım Aralığı</span>
                </div>
                <div style={{ color: "#94a3b8" }}>
                  {CURRENCY_SYMBOLS[priceCurrency]}{suggestedRange.min} – {CURRENCY_SYMBOLS[priceCurrency]}{suggestedRange.max}
                  &nbsp;· Öneri: <span style={{ color: "#14F195" }}>{CURRENCY_SYMBOLS[priceCurrency]}{suggestedRange.suggested}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setPriceInput(String(suggestedRange.suggested))}
                  className="mt-1 text-xs underline"
                  style={{ color: "#14F195" }}
                >
                  Önerilen fiyatı kullan
                </button>
              </div>
            )}
          </div>

          {/* Passengers */}
          <div>
            <label className="text-xs font-medium mb-1 block" style={{ color: "#94a3b8" }}>
              {isDriver ? "Maksimum Yolcu Kapasitesi" : "Binecek Yolcu Sayısı"}
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMaxPassengers(Math.max(1, maxPassengers - 1))}
                className="w-8 h-8 rounded-lg flex items-center justify-center font-bold"
                style={{ background: "#0B0F19", border: "1px solid #2a3550", color: "#94a3b8" }}
              >
                -
              </button>
              <span className="text-lg font-bold text-white w-8 text-center">{maxPassengers}</span>
              <button
                type="button"
                onClick={() => setMaxPassengers(Math.min(8, maxPassengers + 1))}
                className="w-8 h-8 rounded-lg flex items-center justify-center font-bold"
                style={{ background: "#0B0F19", border: "1px solid #2a3550", color: "#94a3b8" }}
              >
                +
              </button>
              <span className="text-xs" style={{ color: "#94a3b8" }}>kişi</span>
            </div>
          </div>

          {/* Luggage (passenger only) */}
          {!isDriver && (
            <div>
              <label className="text-xs font-medium mb-1 block" style={{ color: "#94a3b8" }}>
                Bavul / Bagaj Sayısı
              </label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setLuggageCount(Math.max(0, luggageCount - 1))}
                  className="w-8 h-8 rounded-lg flex items-center justify-center font-bold"
                  style={{ background: "#0B0F19", border: "1px solid #2a3550", color: "#94a3b8" }}
                >
                  -
                </button>
                <span className="text-lg font-bold text-white w-8 text-center">{luggageCount}</span>
                <button
                  type="button"
                  onClick={() => setLuggageCount(Math.min(6, luggageCount + 1))}
                  className="w-8 h-8 rounded-lg flex items-center justify-center font-bold"
                  style={{ background: "#0B0F19", border: "1px solid #2a3550", color: "#94a3b8" }}
                >
                  +
                </button>
                <Briefcase size={14} style={{ color: "#94a3b8" }} />
              </div>
            </div>
          )}

          {/* Departure Time */}
          <div>
            <label className="text-xs font-medium mb-1 block" style={{ color: "#94a3b8" }}>
              Kalkış Saati
            </label>
            <input
              type="datetime-local"
              value={departureTime}
              onChange={(e) => setDepartureTime(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg text-sm outline-none"
              style={{
                background: "#0B0F19",
                border: "1px solid #2a3550",
                color: "#e2e8f0",
                colorScheme: "dark",
              }}
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={!origin || !destination || priceNum <= 0 || !routeInfo || routeLoading}
            className="w-full py-3 rounded-xl font-bold text-white flex items-center justify-center gap-2 transition-all"
            style={{
              background:
                !origin || !destination || priceNum <= 0 || !routeInfo
                  ? "#2a3550"
                  : "linear-gradient(135deg, #9945FF, #14F195)",
              cursor:
                !origin || !destination || priceNum <= 0 || !routeInfo
                  ? "not-allowed"
                  : "pointer",
            }}
          >
            <Plus size={18} />
            {isDriver ? "Sürücü İlanını Yayınla" : "Yolcu Talebini Yayınla"}
            <ArrowRight size={18} />
          </button>
        </form>
      </div>

      {/* Right: Map Preview */}
      <div className="flex-1 relative">
        {origin || destination ? (
          <MapView
            origin={origin ?? undefined}
            destination={destination ?? undefined}
          />
        ) : (
          <div
            className="w-full h-full flex flex-col items-center justify-center gap-4"
            style={{ background: "#0B0F19" }}
          >
            <MapPin size={48} style={{ color: "#2a3550" }} />
            <p className="text-sm" style={{ color: "#94a3b8" }}>
              Başlangıç ve varış seçin, haritada önizleyin
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
