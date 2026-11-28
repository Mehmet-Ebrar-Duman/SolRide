"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Briefcase,
  CarFront,
  ChevronRight,
  Clock,
  Compass,
  List,
  Lock,
  Map,
  MapPin,
  Search,
  ShieldCheck,
  Star,
  UserRound,
  Users,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { MapView } from "@/components/map/MapView";
import { SpotlightCard } from "@/components/ui/card";
import { Segmented } from "@/components/ui/segmented";
import { TierBadge } from "@/components/ui/tier-badge";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import {
  CURRENCY_SYMBOLS,
  convert,
  formatCurrency,
  formatDateShort,
  formatDistance,
  formatDuration,
  formatTime,
} from "@/lib/utils";
import type { Currency, ExchangeRates, Listing } from "@/types";
import { cn } from "@/lib/cn";

type Filter = "ALL" | "DRIVER_OFFER" | "PASSENGER_REQUEST";

export function FindRideTab() {
  const { state, dispatch } = useApp();
  const [filter, setFilter] = useState<Filter>("ALL");
  const [search, setSearch] = useState("");
  const [selectedListingId, setSelectedListingId] = useState<string | null>(
    null
  );
  const [mobileView, setMobileView] = useState<"list" | "map">("list");

  const openListings = useMemo(
    () => state.listings.filter((listing) => listing.status === "OPEN"),
    [state.listings]
  );

  const filteredListings = useMemo(() => {
    const query = search.trim().toLowerCase();
    return openListings.filter((listing) => {
      const typeMatch = filter === "ALL" || listing.type === filter;
      if (!typeMatch) return false;
      if (!query) return true;
      const profile =
        listing.type === "DRIVER_OFFER"
          ? listing.driverProfile
          : listing.passengerProfile;
      return (
        listing.origin.label.toLowerCase().includes(query) ||
        listing.destination.label.toLowerCase().includes(query) ||
        profile?.name.toLowerCase().includes(query)
      );
    });
  }, [openListings, filter, search]);

  const selectedListing = useMemo(
    () => filteredListings.find((listing) => listing.id === selectedListingId),
    [filteredListings, selectedListingId]
  );

  const mapMarkers = useMemo(
    () =>
      filteredListings.map((listing) => ({
        coords: listing.origin,
        tone:
          listing.type === "DRIVER_OFFER"
            ? ("violet" as const)
            : ("emerald" as const),
        label:
          listing.type === "DRIVER_OFFER" ? "Sürücü ilanı" : "Yolcu talebi",
      })),
    [filteredListings]
  );

  const otherMarkers = useMemo(
    () =>
      mapMarkers.filter(
        (_, index) => filteredListings[index]?.id !== selectedListing?.id
      ),
    [mapMarkers, filteredListings, selectedListing?.id]
  );

  const counts = useMemo(
    () => ({
      all: openListings.length,
      driver: openListings.filter((l) => l.type === "DRIVER_OFFER").length,
      passenger: openListings.filter((l) => l.type === "PASSENGER_REQUEST")
        .length,
    }),
    [openListings]
  );

  function handleReserve(listingId: string) {
    dispatch({ type: "SET_RESERVE_MODAL", payload: listingId });
  }

  return (
    <div className="flex h-full overflow-hidden">
      <section
        className={cn(
          "flex min-w-0 flex-1 flex-col border-r border-white/[0.06] bg-surface/30 lg:max-w-[460px]",
          mobileView === "map" && "hidden lg:flex"
        )}
      >
        <div className="shrink-0 border-b border-white/[0.06] p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-500">
                <Compass className="h-3 w-3 text-sol" />
                Keşfet
              </div>
              <h1 className="mt-1.5 text-xl font-semibold tracking-[-0.03em] text-white sm:text-2xl">
                Yolculuk bul
              </h1>
              <p className="mt-1 text-xs leading-relaxed text-ink-400">
                Sürücü ilanları ve yolcu talepleri tek akışta.
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <div className="hidden items-center gap-1.5 rounded-lg border border-sol/20 bg-sol/[0.06] px-2 py-1 sm:flex">
                <span className="h-1.5 w-1.5 rounded-full bg-sol" />
                <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-sol">
                  Canlı
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  setMobileView((view) => (view === "list" ? "map" : "list"))
                }
                className="grid h-9 w-9 place-items-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-ink-300 transition-colors hover:text-white lg:hidden"
                aria-label={mobileView === "list" ? "Haritayı aç" : "Listeyi aç"}
              >
                {mobileView === "list" ? (
                  <Map className="h-4 w-4" />
                ) : (
                  <List className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <div className="relative mt-4">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Şehir, rota veya kişi ara..."
              className="h-11 w-full rounded-xl border border-white/[0.08] bg-white/[0.03] pl-10 pr-3 text-sm text-white outline-none transition-colors placeholder:text-ink-500 focus:border-sol/30 focus:bg-white/[0.04]"
            />
          </div>

          <Segmented<Filter>
            options={[
              { value: "ALL", label: "Tümü", count: counts.all },
              {
                value: "DRIVER_OFFER",
                label: "Sürücü",
                count: counts.driver,
              },
              {
                value: "PASSENGER_REQUEST",
                label: "Yolcu",
                count: counts.passenger,
              },
            ]}
            value={filter}
            onChange={setFilter}
            size="sm"
            className="mt-3"
          />
        </div>

        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3 sm:p-4">
          {filteredListings.length === 0 && (
            <EmptyState
              icon={<Search className="h-7 w-7" />}
              title="Bu filtrede ilan yok"
              description="Arama kriterlerini değiştir veya üst bardaki demo butonlarıyla yeni bir ilan ekle."
              action={
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setSearch("");
                    setFilter("ALL");
                  }}
                >
                  Filtreleri temizle
                </Button>
              }
              className="min-h-[420px]"
            />
          )}

          {filteredListings.map((listing, index) => (
            <motion.div
              key={listing.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(index * 0.04, 0.2), duration: 0.3 }}
            >
              <ListingCard
                listing={listing}
                displayCurrency={state.selectedCurrency}
                rates={state.rates}
                selected={listing.id === selectedListingId}
                onSelect={() => {
                  setSelectedListingId(
                    listing.id === selectedListingId ? null : listing.id
                  );
                  setMobileView("map");
                }}
                onReserve={() => handleReserve(listing.id)}
              />
            </motion.div>
          ))}
        </div>

        <div className="shrink-0 border-t border-white/[0.06] px-4 py-3">
          <div className="flex items-center justify-between gap-3 text-[10px] text-ink-500">
            <span className="flex items-center gap-1.5">
              <Lock className="h-3 w-3 text-sol" />
              Kur rezervasyonda kilitlenir
            </span>
            <span className="mono-num">
              1 SOL ≈ {formatCurrency(convert(1, "SOL", "USD", state.rates), "USD", state.rates)}
            </span>
          </div>
        </div>
      </section>

      <section
        className={cn(
          "relative min-w-0 flex-1",
          mobileView === "list" && "hidden lg:block"
        )}
      >
        <MapView
          origin={selectedListing?.origin}
          destination={selectedListing?.destination}
          extraMarkers={otherMarkers}
          showRoute={Boolean(selectedListing)}
          showGeofence={Boolean(selectedListing)}
          center={[39.9, 32.8]}
          zoom={4}
        />

        <div className="pointer-events-none absolute inset-0 z-10">
          <div className="pointer-events-auto absolute left-4 top-4 w-[210px] rounded-2xl glass-float p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-semibold uppercase tracking-[0.18em] text-ink-500">
                Canlı pazar
              </span>
              <span className="flex items-center gap-1 text-[9px] font-semibold text-sol">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-sol" />
                Açık
              </span>
            </div>
            <div className="mt-2 flex items-end justify-between">
              <div>
                <div className="mono-num text-2xl font-semibold tracking-[-0.04em] text-white">
                  {filteredListings.length}
                </div>
                <div className="text-[10px] text-ink-400">aktif ilan</div>
              </div>
              <div className="text-right">
                <div className="mono-num text-sm font-semibold text-sol">
                  %15
                </div>
                <div className="text-[9px] text-ink-500">komisyon</div>
              </div>
            </div>
          </div>

          <div className="pointer-events-auto absolute right-4 top-4 rounded-2xl glass-float p-3">
            <div className="mb-2 text-[9px] font-semibold uppercase tracking-[0.18em] text-ink-500">
              Harita
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-[10px] text-ink-300">
                <span className="h-2 w-2 rounded-full bg-iris shadow-[0_0_10px_#8B5CF6]" />
                Sürücü ilanı
              </div>
              <div className="flex items-center gap-2 text-[10px] text-ink-300">
                <span className="h-2 w-2 rounded-full bg-sol shadow-[0_0_10px_#14F195]" />
                Yolcu talebi
              </div>
              <div className="flex items-center gap-2 text-[10px] text-ink-300">
                <span className="h-px w-3 bg-sol" />
                Escrow rotası
              </div>
            </div>
          </div>

          <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
            <motion.div
              layout
              className="pointer-events-auto w-full max-w-[380px] rounded-2xl glass-float p-4"
            >
              {selectedListing ? (
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-sol/20 bg-sol/[0.08] px-2 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-sol">
                      <Lock className="h-3 w-3" />
                      Seçili rota
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedListingId(null)}
                      className="text-[10px] font-medium text-ink-400 transition-colors hover:text-white"
                    >
                      Kapat
                    </button>
                  </div>
                  <div className="mt-3 flex items-start gap-2.5">
                    <div className="mt-1 flex flex-col items-center">
                      <span className="h-2 w-2 rounded-full bg-sol shadow-[0_0_10px_#14F195]" />
                      <span className="my-1 h-5 w-px bg-white/15" />
                      <span className="h-2 w-2 rounded-full bg-iris shadow-[0_0_10px_#8B5CF6]" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-semibold text-white">
                        {selectedListing.origin.label}
                      </div>
                      <div className="my-1 text-[10px] text-ink-500">
                        {formatDistance(selectedListing.distanceKm)} ·{" "}
                        {formatDuration(selectedListing.durationMin)}
                      </div>
                      <div className="truncate text-xs font-semibold text-white">
                        {selectedListing.destination.label}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="mono-num text-base font-semibold text-sol">
                        {formatCurrency(
                          convert(
                            selectedListing.price.usdAmount,
                            "USD",
                            state.selectedCurrency,
                            state.rates
                          ),
                          state.selectedCurrency,
                          state.rates
                        )}
                      </div>
                      <div className="mono-num text-[10px] text-iris">
                        {formatCurrency(selectedListing.price.solAmount, "SOL")}
                      </div>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    className="mt-3 w-full"
                    onClick={() => handleReserve(selectedListing.id)}
                  >
                    <Lock className="h-3.5 w-3.5" />
                    Escrow ile rezerve et
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-sol">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-white">
                      Bir ilan seç
                    </div>
                    <div className="mt-0.5 text-[10px] leading-relaxed text-ink-400">
                      Rotayı ve escrow detaylarını haritada görüntüle.
                    </div>
                  </div>
                </div>
              )}
            </motion.div>

            <div className="pointer-events-auto hidden shrink-0 items-center gap-2 rounded-xl glass-float px-3 py-2 sm:flex">
              <MapPin className="h-3.5 w-3.5 text-sol" />
              <div>
                <div className="text-[9px] font-semibold uppercase tracking-[0.14em] text-ink-500">
                  Geofence
                </div>
                <div className="mono-num text-[11px] font-semibold text-white">
                  100 m
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

interface ListingCardProps {
  listing: Listing;
  displayCurrency: Currency;
  rates: ExchangeRates;
  selected: boolean;
  onSelect: () => void;
  onReserve: () => void;
}

function ListingCard({
  listing,
  displayCurrency,
  rates,
  selected,
  onSelect,
  onReserve,
}: ListingCardProps) {
  const isDriverOffer = listing.type === "DRIVER_OFFER";
  const profile = isDriverOffer
    ? listing.driverProfile
    : listing.passengerProfile;
  const localPrice = formatCurrency(
    convert(listing.price.usdAmount, "USD", displayCurrency, rates),
    displayCurrency,
    rates
  );
  const solPrice = formatCurrency(listing.price.solAmount, "SOL");
  const originalPrice =
    listing.price.currency !== displayCurrency
      ? `${CURRENCY_SYMBOLS[listing.price.currency]}${listing.price.amount.toLocaleString("tr-TR")} ${listing.price.currency}`
      : null;

  return (
    <SpotlightCard
      color={isDriverOffer ? "iris" : "sol"}
      className={cn(
        "cursor-pointer p-4 transition-all",
        selected
          ? "border-sol/35 bg-sol/[0.035] shadow-[0_0_0_1px_rgba(20,241,149,0.12)]"
          : "hover:border-white/[0.14]"
      )}
      onClick={onSelect}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[9px] font-bold uppercase tracking-[0.14em]",
            isDriverOffer
              ? "border-iris/25 bg-iris/[0.08] text-iris"
              : "border-sol/25 bg-sol/[0.08] text-sol"
          )}
        >
          {isDriverOffer ? (
            <CarFront className="h-3 w-3" />
          ) : (
            <UserRound className="h-3 w-3" />
          )}
          {isDriverOffer ? "Sürücü ilanı" : "Yolcu talebi"}
        </span>
        <span className="flex items-center gap-1 text-[10px] text-ink-400">
          <Clock className="h-3 w-3" />
          {formatDateShort(listing.departureTime)}{" "}
          {formatTime(listing.departureTime)}
        </span>
      </div>

      <div className="mt-3 flex items-center gap-2.5">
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
            {profile?.kycVerified && (
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-sol" />
            )}
          </div>
          <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-ink-400">
            <span className="flex items-center gap-0.5">
              <Star className="h-2.5 w-2.5 fill-gold text-gold" />
              {profile?.rating?.toFixed(1) ?? "—"}
            </span>
            <span className="text-ink-500">·</span>
            <span>{profile?.totalTrips ?? 0} sefer</span>
            {isDriverOffer && profile?.vehicle && (
              <>
                <span className="text-ink-500">·</span>
                <span className="truncate">
                  {profile.vehicle.brand} {profile.vehicle.model}
                </span>
              </>
            )}
          </div>
        </div>
        <TierBadge tier={profile?.tier ?? "STANDARD"} />
      </div>

      <div className="mt-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-2.5">
        <div className="flex items-start gap-2.5">
          <div className="mt-1 flex flex-col items-center">
            <span className="h-2 w-2 rounded-full bg-sol shadow-[0_0_8px_#14F195]" />
            <span className="my-1 h-5 w-px bg-white/15" />
            <span className="h-2 w-2 rounded-full bg-iris shadow-[0_0_8px_#8B5CF6]" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[11px] font-semibold text-white">
              {listing.origin.label}
            </div>
            <div className="my-1 text-[9px] text-ink-500">
              {formatDistance(listing.distanceKm)} ·{" "}
              {formatDuration(listing.durationMin)}
            </div>
            <div className="truncate text-[11px] font-semibold text-white">
              {listing.destination.label}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <span className="inline-flex items-center gap-1 rounded-md bg-white/[0.04] px-1.5 py-1 text-[9px] text-ink-300">
          <Users className="h-3 w-3" />
          {isDriverOffer
            ? `${listing.maxPassengers} koltuk`
            : `${listing.currentPassengers ?? listing.maxPassengers} yolcu`}
        </span>
        {listing.luggageCount !== undefined && listing.luggageCount > 0 && (
          <span className="inline-flex items-center gap-1 rounded-md bg-white/[0.04] px-1.5 py-1 text-[9px] text-ink-300">
            <Briefcase className="h-3 w-3" />
            {listing.luggageCount} bavul
          </span>
        )}
        {isDriverOffer && profile?.vehicle && (
          <span className="inline-flex items-center gap-1 rounded-md bg-white/[0.04] px-1.5 py-1 text-[9px] text-ink-300">
            <MapPin className="h-3 w-3" />
            {profile.vehicle.plate}
          </span>
        )}
      </div>

      {listing.notes && (
        <p className="mt-2.5 line-clamp-2 text-[10px] leading-relaxed text-ink-500">
          {listing.notes}
        </p>
      )}

      <div className="mt-3 flex items-end justify-between gap-3 border-t border-white/[0.06] pt-3">
        <div>
          <div className="mono-num text-lg font-semibold tracking-[-0.03em] text-sol">
            {localPrice}
          </div>
          <div className="mt-0.5 flex items-center gap-1 text-[10px] text-iris">
            <Lock className="h-2.5 w-2.5" />
            <span className="mono-num">{solPrice}</span>
            {originalPrice && (
              <span className="text-ink-500">· {originalPrice}</span>
            )}
          </div>
        </div>
        <Button
          size="sm"
          variant={isDriverOffer ? "primary" : "violet"}
          onClick={(event) => {
            event.stopPropagation();
            onReserve();
          }}
        >
          {isDriverOffer ? "Rezerve et" : "Kabul et"}
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Button>
      </div>
    </SpotlightCard>
  );
}
