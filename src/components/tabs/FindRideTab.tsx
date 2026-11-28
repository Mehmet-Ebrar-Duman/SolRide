"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Briefcase, CarFront, Clock3, List, LockKeyhole, Map, MapPin, Search, ShieldCheck, Star, UserRound, Users } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { MapView } from "@/components/map/MapView";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/cn";
import { convert, formatCurrency, formatDateShort, formatDistance, formatDuration, formatTime } from "@/lib/utils";
import type { Listing } from "@/types";

type Filter = "ALL" | Listing["type"];

function searchKey(value: string) {
  return value.toLocaleLowerCase("tr-TR").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i");
}

export function FindRideTab() {
  const { state, dispatch } = useApp();
  const [filter, setFilter] = useState<Filter>("ALL");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string>();
  const [showMobileMap, setShowMobileMap] = useState(false);

  const filtered = useMemo(() => {
    const query = searchKey(search.trim());
    return state.listings.filter((listing) => {
      if (listing.status !== "OPEN" || (filter !== "ALL" && listing.type !== filter)) return false;
      return [listing.origin.label, listing.destination.label, listing.driverProfile?.name, listing.passengerProfile?.name]
        .some((value) => value && searchKey(value).includes(query));
    });
  }, [state.listings, search, filter]);

  const selected = filtered.find(({ id }) => id === selectedId) ?? filtered[0];
  const otherMarkers = useMemo(() => filtered.filter(({ id }) => id !== selected?.id).map((listing) => ({
    coords: listing.origin,
    tone: "sky" as const,
    label: listing.type === "DRIVER_OFFER" ? "Sürücü ilanı" : "Yolcu talebi",
    onSelect: () => setSelectedId(listing.id),
  })), [filtered, selected?.id]);

  function reserve(listing: Listing) {
    setSelectedId(listing.id);
    dispatch({ type: "SET_RESERVE_MODAL", payload: listing.id });
  }

  function actionFor(listing: Listing) {
    const offer = listing.type === "DRIVER_OFFER";
    return {
      ours: (offer ? listing.driverId : listing.passengerId) === state.user.id,
      role: offer ? "passenger" as const : "driver" as const,
      label: offer ? "Rezerve et" : "Teklifi kabul et",
    };
  }

  function actionButton(listing: Listing) {
    const action = actionFor(listing);
    if (action.ours) return <Badge variant="outline" className="text-ink-300">Senin ilanın</Badge>;
    return (
      <Button
        size="sm"
        variant={state.activeRole === action.role ? "primary" : "secondary"}
        onClick={() => {
          if (state.activeRole !== action.role) dispatch({ type: "SET_ROLE", payload: action.role });
          reserve(listing);
        }}
      >
        {action.label}
        <ArrowUpRight className="h-3.5 w-3.5" />
      </Button>
    );
  }

  return (
    <div className="relative isolate flex h-full overflow-hidden">
      <section className={cn("workspace-panel flex min-h-0 min-w-0 flex-1 flex-col bg-zinc-950/90", showMobileMap && "hidden lg:flex")}>
        <div className="shrink-0 border-b border-white/10 px-4 pb-4 pt-5 sm:px-5">
          <div className="flex items-center justify-between gap-3">
            <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.045em] text-white">Yolculuk bul</h1>
            <Button variant="secondary" size="sm" className="lg:hidden" onClick={() => setShowMobileMap(true)}>
              <Map className="h-4 w-4" /> Harita
            </Button>
          </div>
          <div className="relative mt-4">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <Input value={search} onChange={(event) => setSearch(event.target.value)} aria-label="İlan ara" placeholder="Şehir, rota veya kişi ara" className="h-11 bg-white/[0.045] pl-9 text-sm" />
          </div>
          <Tabs value={filter} onValueChange={(value) => setFilter(value as Filter)} className="mt-3">
            <TabsList aria-label="İlan türü" className="grid h-auto w-full grid-cols-[0.72fr_1.14fr_1.14fr] bg-white/[0.05] p-1">
              <TabsTrigger value="ALL" className="px-1 py-2 text-[11px]">Tümü</TabsTrigger>
              <TabsTrigger value="DRIVER_OFFER" className="px-1 py-2 text-[11px]">Sürücü İlanları</TabsTrigger>
              <TabsTrigger value="PASSENGER_REQUEST" className="px-1 py-2 text-[11px]">Yolcu Talepleri</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4 sm:px-5">
          <p className="px-0.5 text-xs text-ink-400" aria-live="polite">{filtered.length} açık ilan</p>
          {filtered.length === 0 && (
            <EmptyState
              icon={<Search className="h-6 w-6" />}
              title="Eşleşen ilan yok"
              description="Başka bir konum, kişi veya ilan türü ara."
              action={<Button variant="secondary" onClick={() => { setSearch(""); setFilter("ALL"); }}>Filtreleri temizle</Button>}
              className="min-h-56"
            />
          )}
          {filtered.map((listing, index) => {
            const offer = listing.type === "DRIVER_OFFER";
            const profile = offer ? listing.driverProfile : listing.passengerProfile;
            const price = convert(listing.price.amount, listing.price.currency, state.selectedCurrency, state.rates);
            const sol = convert(listing.price.amount, listing.price.currency, "SOL", state.rates);
            const active = selected?.id === listing.id;
            return (
              <motion.div key={listing.id} layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22, delay: Math.min(index * 0.035, 0.14) }}>
                <Card onClick={() => { setSelectedId(listing.id); setShowMobileMap(true); }} className={cn("relative cursor-pointer overflow-hidden border-white/10 bg-zinc-900 p-3.5 shadow-none transition-colors hover:border-white/20", active && "border-emerald-400/45 bg-emerald-400/[0.045]")}>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="outline" className={cn("gap-1.5", offer ? "border-violet-400/25 text-violet-300" : "border-emerald-400/25 text-emerald-300")}>
                      {offer ? <CarFront className="h-3 w-3" /> : <UserRound className="h-3 w-3" />}
                      {offer ? "Sürücü ilanı" : "Yolcu talebi"}
                    </Badge>
                    <span className="flex shrink-0 items-center gap-1 text-[11px] text-ink-400">
                      <Clock3 className="h-3 w-3" /> {formatDateShort(listing.departureTime)} · {formatTime(listing.departureTime)}
                    </span>
                  </div>
                  <button type="button" aria-pressed={active} onClick={(event) => { event.stopPropagation(); setSelectedId(listing.id); setShowMobileMap(true); }} className="mt-3 flex w-full items-center gap-2.5 rounded-md text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-sol">
                    <RouteSummary listing={listing} />
                    <MapPin className="ml-auto mr-1 h-4 w-4 shrink-0 text-ink-400" aria-hidden />
                    <span className="sr-only">Rotayı haritada göster</span>
                  </button>
                  <div className="mt-3 flex items-center gap-2">
                    <Avatar name={profile?.name ?? "Bilinmeyen"} initials={profile?.avatar} size="sm" verified={profile?.kycVerified} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-xs font-semibold text-white">{profile?.name ?? "Bilinmeyen"}</span>
                        {profile?.kycVerified && <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-sol" aria-label="KYC onaylı" />}
                      </div>
                      <div className="mt-0.5 flex items-center gap-1 text-[10px] text-ink-400">
                        <Star className="h-2.5 w-2.5 fill-gold text-gold" />
                        {profile?.rating.toFixed(1) ?? "—"}
                        {offer && profile?.vehicle && <span className="truncate">· {profile.vehicle.brand} {profile.vehicle.model}</span>}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2 text-[11px] text-ink-300">
                      <span className="flex items-center gap-1"><Users className="h-3 w-3" />{offer ? listing.maxPassengers + " koltuk" : (listing.currentPassengers ?? listing.maxPassengers) + " yolcu"}</span>
                      {!offer && <span className="flex items-center gap-1"><Briefcase className="h-3 w-3" />{listing.luggageCount ?? 0}</span>}
                    </div>
                  </div>
                  <div onClick={(event) => event.stopPropagation()} className="mt-3 flex min-w-0 items-end justify-between gap-2 border-t border-white/10 pt-3">
                    <div className="min-w-0">
                      <div className="mono-num truncate text-base font-semibold text-white">{formatCurrency(price, state.selectedCurrency)} <span className="text-[10px] font-medium text-ink-400">{state.selectedCurrency}</span></div>
                      <div className="flex flex-wrap items-baseline gap-x-1 text-[11px]"><span className="mono-num whitespace-nowrap text-violet-300">{formatCurrency(sol, "SOL")} SOL</span><span className="whitespace-nowrap text-ink-400">· araç başı</span></div>
                    </div>
                    <div className="shrink-0">{actionButton(listing)}</div>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
        <div className="flex shrink-0 items-center gap-2 border-t border-white/10 px-5 py-3 text-[11px] text-ink-400">
          <LockKeyhole className="h-3 w-3 text-sol" /> Kur rezervasyon onayında kilitlenir.
        </div>
      </section>

      <section aria-label="Yolculuk haritası" className={cn("workspace-map relative min-w-0 flex-1", !showMobileMap && "hidden lg:block")}>
        <MapView origin={selected?.origin} destination={selected?.destination} routePoints={selected?.routePoints} extraMarkers={otherMarkers} showRoute={Boolean(selected)} />
        <div className="pointer-events-none absolute inset-0 z-10 px-3 py-4 sm:px-5">
          <Button variant="secondary" size="sm" className="pointer-events-auto bg-zinc-950 lg:hidden" onClick={() => setShowMobileMap(false)}>
            <List className="h-4 w-4" /> İlan listesi
          </Button>
          {selected && (
            <div className="pointer-events-auto absolute bottom-7 left-3 right-3 max-w-[350px] sm:left-5 sm:right-5">
              <motion.div key={selected.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
                <Card className="flex items-end justify-between gap-3 bg-zinc-950/95 p-3.5">
                  <RouteSummary listing={selected} />
                  <div className="shrink-0">{actionButton(selected)}</div>
                </Card>
              </motion.div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function RouteSummary({ listing }: { listing: Listing }) {
  return (
    <div className="min-w-0 space-y-1">
      <div className="flex items-center gap-2.5 text-xs font-semibold text-white"><span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" /><span className="truncate">{listing.origin.label}</span></div>
      <div className="ml-[3px] border-l border-white/25 pl-3.5 text-[10px] text-ink-400">{formatDistance(listing.distanceKm)} · {formatDuration(listing.durationMin)}</div>
      <div className="flex items-center gap-2.5 text-xs font-semibold text-white"><span className="h-2 w-2 shrink-0 rounded-full bg-violet-400" /><span className="truncate">{listing.destination.label}</span></div>
    </div>
  );
}
