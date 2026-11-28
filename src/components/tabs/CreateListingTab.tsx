"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowRight,
  Briefcase,
  Calculator,
  CarFront,
  Clock,
  Info,
  Loader2,
  MapPin,
  Minus,
  Plus,
  Route,
  Sparkles,
  UserRound,
  Users,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/context/AppContext";
import { MapView } from "@/components/map/MapView";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import {
  CURRENCIES,
  CURRENCY_NAMES,
  CURRENCY_SYMBOLS,
  PRESET_LOCATIONS,
  convert,
  formatCurrency,
  formatDistance,
  formatDuration,
  getRouteInfo,
  getSuggestedPriceRange,
} from "@/lib/utils";
import type { RouteInfo } from "@/lib/utils";
import type { Coordinates, Currency, Listing } from "@/types";
import { cn } from "@/lib/cn";

const QUICK_ROUTES: { label: string; origin: Coordinates; destination: Coordinates }[] = [
  {
    label: "İstanbul → Sabiha",
    origin: PRESET_LOCATIONS[9],
    destination: PRESET_LOCATIONS[8],
  },
  {
    label: "Çanakkale → Assos",
    origin: PRESET_LOCATIONS[4],
    destination: PRESET_LOCATIONS[5],
  },
  {
    label: "Delhi → Agra",
    origin: PRESET_LOCATIONS[0],
    destination: PRESET_LOCATIONS[1],
  },
];

export function CreateListingTab() {
  const { state, dispatch } = useApp();
  const isDriver = state.activeRole === "driver";
  const needsVehicle = isDriver && !state.user.vehicle;

  const [origin, setOrigin] = useState<Coordinates | null>(null);
  const [destination, setDestination] = useState<Coordinates | null>(null);
  const [priceInput, setPriceInput] = useState("");
  const [priceCurrency, setPriceCurrency] = useState<Currency>(
    state.selectedCurrency
  );
  const [requestedPassengers, setRequestedPassengers] = useState(3);
  const [offeredSeats, setOfferedSeats] = useState<number>();
  const vehicleCapacity = state.user.vehicle?.seats ?? 3;
  const maxPassengers = isDriver ? Math.min(offeredSeats ?? vehicleCapacity, vehicleCapacity) : requestedPassengers;
  const [luggageCount, setLuggageCount] = useState(0);
  const [departureTime, setDepartureTime] = useState(() => {
    const d = new Date(Date.now() + 2 * 60 * 60 * 1000);
    return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
  });
  const [route, setRoute] = useState<{ origin: Coordinates; destination: Coordinates; info: RouteInfo }>();
  const routeRequested = Boolean(origin && destination && (origin.lat !== destination.lat || origin.lng !== destination.lng));
  const routeInfo = routeRequested && route?.origin === origin && route?.destination === destination ? route.info : null;
  const routeLoading = routeRequested && !routeInfo;

  useEffect(() => {
    if (!origin || !destination || !routeRequested) return;
    let current = true;
    void getRouteInfo(origin, destination).then((info) => {
      if (current) setRoute({ origin, destination, info });
    });
    return () => { current = false; };
  }, [origin, destination, routeRequested]);

  const priceNum = parseFloat(priceInput) || 0;
  const priceUSD =
    priceCurrency === "USD"
      ? priceNum
      : convert(priceNum, priceCurrency, "USD", state.rates);
  const priceSOL = convert(priceUSD, "USD", "SOL", state.rates);
  const priceDisplay = convert(priceUSD, "USD", state.selectedCurrency, state.rates);

  const suggestedRange = useMemo(
    () =>
      routeInfo
        ? getSuggestedPriceRange(routeInfo.distanceKm, priceCurrency, state.rates)
        : null,
    [routeInfo, priceCurrency, state.rates]
  );

  const canSubmit =
    Boolean(origin && destination && routeInfo) &&
    Number.isFinite(priceNum) && priceNum > 0 &&
    Number.isFinite(new Date(departureTime).getTime()) &&
    !routeLoading &&
    !needsVehicle;

  function applyQuickRoute(route: (typeof QUICK_ROUTES)[number]) {
    setOrigin(route.origin);
    setDestination(route.destination);
  }

  function handleSwap() {
    setOrigin(destination);
    setDestination(origin);
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!canSubmit || !origin || !destination || !routeInfo) return;
    const createdAt = new Date();
    if (new Date(departureTime).getTime() <= createdAt.getTime()) {
      toast.error("Kalkış saati gelecekte olmalı.");
      return;
    }

    const profile = {
      id: state.user.id,
      name: state.user.name,
      avatar: state.user.avatar,
      rating: state.user.rating,
      totalTrips: state.user.totalTrips,
      kycVerified: state.user.kycVerified,
      vehicle: state.user.vehicle,
      tier: state.user.tier,
    };

    const newListing: Listing = {
      id: `listing_user_${createdAt.getTime()}`,
      type: isDriver ? "DRIVER_OFFER" : "PASSENGER_REQUEST",
      ...(isDriver
        ? { driverId: state.user.id, driverProfile: profile }
        : { passengerId: state.user.id, passengerProfile: profile }),
      origin,
      destination,
      distanceKm: routeInfo.distanceKm,
      routePoints: routeInfo.estimated ? undefined : routeInfo.points,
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
      createdAt: createdAt.toISOString(),
      status: "OPEN",
      notes: isDriver
        ? "SolRide üzerinden oluşturulmuş sürücü ilanı."
        : "SolRide üzerinden oluşturulmuş yolcu talebi.",
    };

    dispatch({ type: "ADD_LISTING", payload: newListing });
    dispatch({ type: "SET_TAB", payload: "find" });
    toast.success(
      isDriver ? "Sürücü ilanı yayınlandı." : "Yolcu talebi yayınlandı."
    );

    setOrigin(null);
    setDestination(null);
    setPriceInput("");

  }

  return (
    <div className="flex h-full overflow-hidden">
      <section className="workspace-panel flex min-h-0 min-w-0 flex-1 flex-col bg-zinc-950/90 overflow-y-auto">
        <div className="border-b border-white/[0.06] p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <div
              className={cn(
                "grid h-11 w-11 shrink-0 place-items-center rounded-2xl border",
                isDriver
                  ? "border-iris/25 bg-iris/[0.08] text-iris"
                  : "border-sol/25 bg-sol/[0.08] text-sol"
              )}
            >
              {isDriver ? (
                <CarFront className="h-5 w-5" />
              ) : (
                <UserRound className="h-5 w-5" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-500">
                <Sparkles className="h-3 w-3 text-sol" />
                Yeni ilan
              </div>
              <h1 className="mt-1 text-xl font-semibold tracking-[-0.03em] text-white sm:text-2xl">
                {isDriver ? "Sürücü ilanı oluştur" : "Yolcu talebi yayınla"}
              </h1>
              <p className="mt-1 text-xs leading-relaxed text-ink-400">
                {isDriver
                  ? "Aracının kapasitesiyle bir sefer aç, yolcular rezerve etsin."
                  : "Rotanı, kişi sayını ve teklifini yayınla; sürücüler kabul etsin."}
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {QUICK_ROUTES.map((route) => (
              <button
                key={route.label}
                type="button"
                onClick={() => applyQuickRoute(route)}
                className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1.5 text-[10px] font-medium text-ink-300 transition-colors hover:border-sol/25 hover:bg-sol/[0.06] hover:text-sol"
              >
                {route.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-4 sm:p-5">
          {needsVehicle && (
            <div className="flex items-start gap-3 rounded-xl border border-gold/25 bg-gold/[0.06] p-3">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-white">
                  Sürücü ilanı için araç gerekli
                </div>
                <p className="mt-1 text-[10px] leading-relaxed text-ink-400">
                  Araç, plaka ve koltuk kapasitesini ekleyerek sürücü ilanı
                  yayınlayabilirsin.
                </p>
                <button
                  type="button"
                  onClick={() => dispatch({ type: "SET_TAB", payload: "kyc" })}
                  className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold text-gold"
                >
                  Araç &amp; KYC&apos;ye git
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          )}

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-400">
                Rota
              </label>
              <button
                type="button"
                onClick={handleSwap}
                className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[9px] font-medium text-ink-500 transition-colors hover:text-white"
              >
                <ArrowLeftRight className="h-3 w-3" />
                Yer değiştir
              </button>
            </div>
            <div className="space-y-2">
              <LocationCombobox
                label="Başlangıç"
                value={origin}
                onChange={setOrigin}
                tone="sol"
              />
              <LocationCombobox
                label="Varış"
                value={destination}
                onChange={setDestination}
                tone="iris"
              />
            </div>
          </div>

          <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
            {routeLoading ? (
              <div className="flex items-center gap-2 text-xs text-iris">
                <Loader2 className="h-4 w-4 animate-spin" />
                OSRM rotası hesaplanıyor...
              </div>
            ) : routeInfo ? (
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <div className="text-[9px] uppercase tracking-[0.14em] text-ink-500">
                    Mesafe
                  </div>
                  <div className="mono-num mt-1 text-sm font-semibold text-white">
                    {formatDistance(routeInfo.distanceKm)}
                  </div>
                </div>
                <div>
                  <div className="text-[9px] uppercase tracking-[0.14em] text-ink-500">
                    Süre
                  </div>
                  <div className="mono-num mt-1 text-sm font-semibold text-white">
                    {formatDuration(routeInfo.durationMin)}
                  </div>
                </div>
                <div>
                  <div className="text-[9px] uppercase tracking-[0.14em] text-ink-500">
                    Kaynak
                  </div>
                  <div className="mt-1 flex items-center gap-1 text-[10px] font-semibold text-sol">
                    <Route className="h-3 w-3" />
                    OSRM
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-[10px] text-ink-500">
                <Info className="h-3.5 w-3.5" />
                Başlangıç ve varış seçildiğinde mesafe otomatik hesaplanır.
              </div>
            )}
          </div>

          <div>
            <label className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-400">
              Zaman & kapasite
            </label>
            <div className="space-y-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
              <div>
                <div className="mb-1.5 flex items-center gap-1.5 text-[10px] text-ink-400">
                  <Clock className="h-3 w-3" />
                  Kalkış saati
                </div>
                <Input
                  type="datetime-local"
                  value={departureTime}
                  onChange={(event) => setDepartureTime(event.target.value)}
                  className="h-10 w-full rounded-lg border border-white/[0.08] bg-obsidian/60 px-3 text-xs text-white outline-none transition-colors focus:border-sol/30"
                  style={{ colorScheme: "dark" }}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="mb-1.5 flex items-center gap-1.5 text-[10px] text-ink-400">
                    <Users className="h-3 w-3" />
                    {isDriver ? "Koltuk kapasitesi" : "Yolcu sayısı"}
                  </div>
                  <Stepper
                    value={maxPassengers}
                    min={1}
                    max={isDriver ? vehicleCapacity : 6}
                    onChange={isDriver ? setOfferedSeats : setRequestedPassengers}
                  />
                </div>
                {!isDriver && (
                  <div>
                    <div className="mb-1.5 flex items-center gap-1.5 text-[10px] text-ink-400">
                      <Briefcase className="h-3 w-3" />
                      Bagaj
                    </div>
                    <Stepper
                      value={luggageCount}
                      min={0}
                      max={6}
                      onChange={setLuggageCount}
                    />
                  </div>
                )}
              </div>

              {isDriver && state.user.vehicle && (
                <div className="flex items-center gap-2 rounded-lg border border-iris/15 bg-iris/[0.05] px-2.5 py-2">
                  <CarFront className="h-3.5 w-3.5 text-iris" />
                  <span className="text-[10px] text-ink-300">
                    {state.user.vehicle.brand} {state.user.vehicle.model}
                  </span>
                  <span className="ml-auto font-mono text-[9px] text-ink-500">
                    {state.user.vehicle.plate}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-400">
              Ücret · araç / yolculuk başı
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-sm text-sol">
                  {CURRENCY_SYMBOLS[priceCurrency]}
                </span>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={priceInput}
                  onChange={(event) => setPriceInput(event.target.value)}
                  placeholder="0.00"
                  className="mono-num h-11 w-full rounded-xl border border-white/[0.08] bg-obsidian/60 pl-9 pr-3 text-sm text-white outline-none transition-colors placeholder:text-ink-500 focus:border-sol/30"
                />
              </div>
              <div className="relative">
                <Select value={priceCurrency} onValueChange={(value) => setPriceCurrency(value as Currency)}>
                  <SelectTrigger aria-label="İlan para birimi" className="h-11 bg-obsidian/60"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CURRENCIES.map((currency) => <SelectItem key={currency} value={currency}>{currency}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {suggestedRange && (
              <div className="mt-2 rounded-xl border border-sol/15 bg-sol/[0.04] p-3">
                <div className="flex items-center gap-1.5 text-[10px] font-semibold text-sol">
                  <Calculator className="h-3 w-3" />
                  Adil yakıt paylaşım aralığı
                </div>
                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <div className="mono-num text-xs text-ink-300">
                    {formatCurrency(suggestedRange.min, priceCurrency, state.rates)}{" "}
                    –{" "}
                    {formatCurrency(suggestedRange.max, priceCurrency, state.rates)}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setPriceInput(String(suggestedRange.suggested))
                    }
                    className="rounded-md border border-sol/20 bg-sol/[0.08] px-2 py-1 text-[9px] font-semibold text-sol transition-colors hover:bg-sol/[0.14]"
                  >
                    Öneriyi uygula
                  </button>
                </div>
                <div className="mt-1 text-[9px] text-ink-500">
                  Öneri: {formatCurrency(suggestedRange.suggested, priceCurrency, state.rates)} ·{" "}
                  {CURRENCY_NAMES[priceCurrency]}
                </div>
              </div>
            )}

            {priceNum > 0 && (
              <div className="mt-2 grid grid-cols-3 gap-2">
                <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-2">
                  <div className="text-[8px] uppercase tracking-[0.12em] text-ink-500">
                    SOL
                  </div>
                  <div className="mono-num mt-0.5 text-[11px] font-semibold text-iris">
                    {formatCurrency(priceSOL, "SOL")}
                  </div>
                </div>
                <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-2">
                  <div className="text-[8px] uppercase tracking-[0.12em] text-ink-500">
                    USD
                  </div>
                  <div className="mono-num mt-0.5 text-[11px] font-semibold text-white">
                    {formatCurrency(priceUSD, "USD")}
                  </div>
                </div>
                <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-2">
                  <div className="text-[8px] uppercase tracking-[0.12em] text-ink-500">
                    {state.selectedCurrency}
                  </div>
                  <div className="mono-num mt-0.5 text-[11px] font-semibold text-sol">
                    {formatCurrency(priceDisplay, state.selectedCurrency, state.rates)}
                  </div>
                </div>
              </div>
            )}
          </div>

          <Button
            type="submit"
            size="lg"
            shimmer
            disabled={!canSubmit}
            className="w-full"
          >
            <Plus className="h-4 w-4" />
            {isDriver ? "Sürücü ilanını yayınla" : "Yolcu talebini yayınla"}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </form>
      </section>

      <section className="workspace-map relative hidden flex-1 lg:block">
          <MapView
            origin={origin ?? undefined}
            destination={destination ?? undefined}
            showRoute={Boolean(routeInfo)}
            routePoints={routeInfo?.points}
            routeEstimated={routeInfo?.estimated}
            showGeofence={Boolean(destination)}
            center={[39.9, 32.8]}
            zoom={4}
          />

        <div className="pointer-events-none absolute inset-0 z-10 p-4">
          <div className="pointer-events-auto ml-auto w-[230px] rounded-2xl glass-float p-3.5">
            <div className="text-[9px] font-semibold uppercase tracking-[0.18em] text-ink-500">
              İlan özeti
            </div>
            <div className="mt-2 space-y-2">
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-ink-400">Mesafe</span>
                <span className="mono-num font-semibold text-white">
                  {routeInfo ? formatDistance(routeInfo.distanceKm) : "—"}
                </span>
              </div>
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-ink-400">Süre</span>
                <span className="mono-num font-semibold text-white">
                  {routeInfo ? formatDuration(routeInfo.durationMin) : "—"}
                </span>
              </div>
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-ink-400">Komisyon</span>
                <span className="mono-num font-semibold text-sol">%15</span>
              </div>
            </div>
            <div className="mt-3 border-t border-white/[0.08] pt-2.5">
              <div className="text-[9px] text-ink-500">Tahmini SOL</div>
              <div className="mono-num mt-0.5 text-lg font-semibold text-iris">
                {priceNum > 0 ? formatCurrency(priceSOL, "SOL") : "—"}
              </div>
            </div>
          </div>

          {routeInfo && suggestedRange && (
            <div className="pointer-events-auto absolute bottom-4 left-4 right-4 flex items-center gap-3 rounded-2xl glass-float p-3.5">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-sol/20 bg-sol/[0.08] text-sol">
                <Wallet className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[9px] font-semibold uppercase tracking-[0.16em] text-ink-500">
                  Önerilen adil aralık
                </div>
                <div className="mono-num mt-0.5 truncate text-sm font-semibold text-white">
                  {formatCurrency(suggestedRange.min, priceCurrency, state.rates)}{" "}
                  –{" "}
                  {formatCurrency(suggestedRange.max, priceCurrency, state.rates)}
                </div>
              </div>
              <div className="text-right">
                <div className="text-[9px] text-ink-500">Öneri</div>
                <div className="mono-num text-sm font-semibold text-sol">
                  {formatCurrency(suggestedRange.suggested, priceCurrency, state.rates)}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function Stepper({
  value,
  min,
  max,
  onChange,
}: {
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="flex h-10 items-center justify-between rounded-lg border border-white/[0.08] bg-obsidian/60 px-1.5">
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        className="grid h-7 w-7 place-items-center rounded-md text-ink-400 transition-colors hover:bg-white/[0.06] hover:text-white disabled:opacity-30"
        aria-label="Azalt"
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span className="mono-num text-sm font-semibold text-white">{value}</span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        className="grid h-7 w-7 place-items-center rounded-md text-ink-400 transition-colors hover:bg-white/[0.06] hover:text-white disabled:opacity-30"
        aria-label="Artır"
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

function LocationCombobox({
  label,
  value,
  onChange,
  tone,
}: {
  label: string;
  value: Coordinates | null;
  onChange: (value: Coordinates | null) => void;
  tone: "sol" | "iris";
}) {
  const [typed, setTyped] = useState("");
  const query = value?.label ?? typed;
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  const results = PRESET_LOCATIONS.filter((location) =>
    location.label.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="relative" ref={containerRef}>
      <div className="mb-1.5 flex items-center gap-1.5 text-[10px] text-ink-400">
        <MapPin
          className={cn(
            "h-3 w-3",
            tone === "sol" ? "text-sol" : "text-iris"
          )}
        />
        {label}
      </div>
      <Input
        aria-label={label}
        aria-expanded={open}
        value={query}
        onChange={(event) => {
          setTyped(event.target.value);
          if (value) onChange(null);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(event) => {
          if (event.key === "Escape") setOpen(false);
          if (event.key === "Enter" && open && results.length === 1) {
            event.preventDefault();
            onChange(results[0]);
            setTyped("");
            setOpen(false);
          }
        }}
        placeholder="Şehir veya konum ara..."
        className={cn(
          "h-10 w-full rounded-lg border bg-obsidian/60 px-3 text-xs text-white outline-none transition-colors placeholder:text-ink-500",
          value
            ? tone === "sol"
              ? "border-sol/30"
              : "border-iris/30"
            : "border-white/[0.08] focus:border-white/20"
        )}
      />
      {open && (
        <div className="absolute left-0 right-0 top-full z-50 mt-1.5 max-h-52 overflow-y-auto rounded-xl border border-white/[0.1] bg-surface-raised p-1.5 shadow-float">
          {results.length === 0 && (
            <div className="px-2.5 py-3 text-[10px] text-ink-500">
              Konum bulunamadı.
            </div>
          )}
          {results.map((location) => (
            <button
              key={location.label}
              type="button"
              onClick={() => {
                onChange(location);
                setTyped("");
                setOpen(false);
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[11px] text-ink-200 transition-colors hover:bg-white/[0.06] hover:text-white"
            >
              <MapPin
                className={cn(
                  "h-3 w-3 shrink-0",
                  tone === "sol" ? "text-sol" : "text-iris"
                )}
              />
              <span className="truncate">{location.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
