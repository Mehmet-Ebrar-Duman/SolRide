"use client";
import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from "react";
import {
  ActiveTrip,
  Badge,
  CompletedTrip,
  Coordinates,
  Currency,
  EscrowProof,
  EscrowStatus,
  ExchangeRates,
  LeaderboardEntry,
  Listing,
  Review,
  SidebarTab,
  UserProfile,
  UserRole,
} from "@/types";
import {
  BADGE_LIBRARY,
  BASE_RATES,
  COUPON_LIBRARY,
  MOCK_REVIEWS,
  MOCK_EXTERNAL_USERS,
  PRESET_LOCATIONS,
  badgeForDestination,
  buildDefaultUserProfile,
  buildMockLeaderboard,
  buildSeedListings,
  calculateCo2Saved,
  calculateCommissionAndCashback,
  calculateLeaderboardScore,
  convert,
  getTierByRank,
  normalizeSearchText,
} from "@/lib/utils";

// ─── State Shape ──────────────────────────────────────────────────────────────
interface AppState {
  user: UserProfile;
  activeRole: UserRole;
  selectedCurrency: Currency;
  listings: Listing[];
  activeTrip: ActiveTrip | null;
  completedTrips: CompletedTrip[];
  leaderboard: LeaderboardEntry[];
  rates: ExchangeRates;
  activeSidebarTab: SidebarTab;
  claimedCoupons: string[];
  demoWalletConnected: boolean;
  reviews: Review[];
  hydrated: boolean;
  // UI state (not persisted)
  reserveModalListingId: string | null;
  ratingModalTripId: string | null;
  sosModalActive: boolean;
  walletModalOpen: boolean;
}

const STORAGE_KEY = "solride_v2";

function loadFromStorage(): Partial<AppState> | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem("solride_v1");
    if (!raw) return null;
    return JSON.parse(raw) as Partial<AppState>;
  } catch {
    return null;
  }
}

function saveToStorage(state: AppState) {
  if (typeof window === "undefined") return;
  const persisted: Partial<AppState> = { ...state };
  delete persisted.reserveModalListingId;
  delete persisted.ratingModalTripId;
  delete persisted.sosModalActive;
  delete persisted.walletModalOpen;
  delete persisted.hydrated;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
  } catch {}
}

// ─── Actions ──────────────────────────────────────────────────────────────────
type Action =
  | { type: "HYDRATE"; payload: Partial<AppState> }
  | { type: "SET_ROLE"; payload: UserRole }
  | { type: "SET_CURRENCY"; payload: Currency }
  | { type: "SET_TAB"; payload: SidebarTab }
  | { type: "ADD_LISTING"; payload: Listing }
  | { type: "REJECT_REQUEST"; payload: string }
  | { type: "SET_DEMO_WALLET"; payload: boolean }
  | { type: "SET_WALLET_MODAL"; payload: boolean }
  | { type: "DEMO_AIRDROP" }
  | {
      type: "RESERVE_LISTING";
      payload: {
        listingId: string;
        passengerCount: number;
        escrowProof: EscrowProof;
        lockedRates: ExchangeRates;
      };
    }
  | { type: "UPDATE_GPS_DISTANCE"; payload: number }
  | { type: "ACTIVATE_SOS" }
  | {
      type: "COMPLETE_TRIP";
      payload: { tripId: string; rating: number; comment: string };
    }
  | { type: "SET_RESERVE_MODAL"; payload: string | null }
  | { type: "SET_RATING_MODAL"; payload: string | null }
  | { type: "SET_SOS_MODAL"; payload: boolean }
  | { type: "UPDATE_USER_PROFILE"; payload: Partial<UserProfile> }
  | { type: "CLAIM_COUPON"; payload: string };

// ─── Reducer ──────────────────────────────────────────────────────────────────
function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "HYDRATE": {
      return mergeWithStorage(state, action.payload);
    }

    case "SET_ROLE":
      return { ...state, activeRole: action.payload };

    case "SET_CURRENCY":
      return { ...state, selectedCurrency: action.payload };

    case "SET_TAB":
      return { ...state, activeSidebarTab: action.payload };

    case "ADD_LISTING":
      return { ...state, listings: [action.payload, ...state.listings] };

    case "REJECT_REQUEST":
      if (state.activeRole !== "driver") return state;
      return {
        ...state,
        listings: state.listings.map((listing) => listing.id === action.payload && listing.type === "PASSENGER_REQUEST" && listing.status === "OPEN" && listing.passengerId !== state.user.id ? { ...listing, status: "CANCELLED" } : listing),
        reserveModalListingId: null,
      };

    case "SET_WALLET_MODAL":
      return { ...state, walletModalOpen: action.payload };

    case "SET_DEMO_WALLET":
      return { ...state, demoWalletConnected: action.payload };

    case "DEMO_AIRDROP":
      if (!state.demoWalletConnected) return state;
      return { ...state, user: { ...state.user, solBalance: state.user.solBalance + 1 } };

    case "RESERVE_LISTING": {
      const { listingId, passengerCount, escrowProof, lockedRates } = action.payload;
      const listing = state.listings.find((l) => l.id === listingId);
      if (!listing || listing.status !== "OPEN" || state.activeTrip) return state;
      const isOffer = listing.type === "DRIVER_OFFER";
      if ((isOffer ? "passenger" : "driver") !== state.activeRole ||
          (isOffer ? listing.driverId : listing.passengerId) === state.user.id ||
          !Number.isInteger(passengerCount) || passengerCount < 1 || passengerCount > listing.maxPassengers) return state;
      const solAmount = convert(listing.price.amount, listing.price.currency, "SOL", lockedRates);
      const usdAmount = convert(listing.price.amount, listing.price.currency, "USD", lockedRates);
      const demoDebit = escrowProof.mode === "demo" && isOffer ? solAmount : 0;
      if (demoDebit > state.user.solBalance) return state;

      const updatedListing: Listing = {
        ...listing,
        price: { ...listing.price, solAmount, usdAmount },
        status: "RESERVED",
        reservedBy: state.user.id,
        reservedAt: new Date().toISOString(),
        currentPassengers:
          listing.type === "DRIVER_OFFER"
            ? passengerCount
            : listing.currentPassengers ?? passengerCount,
        lockedRates,
      };

      const eta = new Date(
        Date.now() + listing.durationMin * 60 * 1000
      ).toISOString();

      const activeTrip: ActiveTrip = {
        id: `trip_${Date.now()}`,
        listingId,
        listing: updatedListing,
        escrowStatus: "LOCKED",
        lockedRates,
        startTime: new Date().toISOString(),
        estimatedArrival: eta,
        distanceToDestinationMeters: listing.distanceKm * 1000,
        userRole:
          listing.type === "DRIVER_OFFER" ? "passenger" : "driver",
        escrowProof,
        driverTierAtLock: isOffer ? listing.driverProfile?.tier : state.user.tier,
        passengerTierAtLock: isOffer ? state.user.tier : listing.passengerProfile?.tier,
      };

      return {
        ...state,
        listings: state.listings.map((l) =>
          l.id === listingId ? updatedListing : l
        ),
        activeTrip,
        user: { ...state.user, solBalance: state.user.solBalance - demoDebit },
        activeSidebarTab: "active",
        reserveModalListingId: null,
      };
    }

    case "UPDATE_GPS_DISTANCE": {
      if (state.activeTrip?.escrowStatus !== "LOCKED" || !Number.isFinite(action.payload)) return state;
      const dist = Math.max(0, Math.round(action.payload));
      let escrowStatus: EscrowStatus = state.activeTrip.escrowStatus;
      let releasedAt = state.activeTrip.releasedAt;
      let ratingModalTripId = state.ratingModalTripId;
      let arrivalBadge = state.activeTrip.arrivalBadge;
      let demoSettlementApplied = state.activeTrip.demoSettlementApplied;
      let user = state.user;

      // Auto-trigger escrow release + rating modal at <=100m
      if (dist <= 100 && escrowStatus === "LOCKED") {
        escrowStatus = "RELEASED_TO_DRIVER";
        releasedAt = new Date().toISOString();
        ratingModalTripId = state.activeTrip.id;
        const trip = state.activeTrip;
        if (trip.escrowProof?.mode !== "devnet" && !demoSettlementApplied) {
          const { driverNet, driverCashback, passengerCashback } = calculateCommissionAndCashback(
            trip.listing.price.solAmount,
            trip.driverTierAtLock ?? (trip.userRole === "driver" ? user.tier : trip.listing.driverProfile?.tier ?? "STANDARD"),
            trip.passengerTierAtLock ?? (trip.userRole === "passenger" ? user.tier : trip.listing.passengerProfile?.tier ?? "STANDARD")
          );
          const credit = trip.userRole === "driver" ? driverNet + driverCashback : passengerCashback;
          user = { ...user, solBalance: user.solBalance + credit };
          demoSettlementApplied = true;
        }
        const badge = badgeForDestination(trip.listing.destination.label);
        if (!state.user.badges.some(({ id }) => id === badge.id)) {
          arrivalBadge = badge;
          user = { ...user, badges: [...user.badges, badge] };
        }
      }

      return {
        ...state,
        activeTrip: {
          ...state.activeTrip,
          distanceToDestinationMeters: dist,
          escrowStatus,
          releasedAt,
          arrivalBadge,
          demoSettlementApplied,
        },
        user,
        ratingModalTripId,
      };
    }

    case "ACTIVATE_SOS":
      if (!state.activeTrip || state.activeTrip.escrowStatus === "RELEASED_TO_DRIVER") return state;
      return {
        ...state,
        activeTrip: {
          ...state.activeTrip,
          escrowStatus: "FROZEN_DISPUTE",
          sosActivated: true,
        },
        sosModalActive: true,
      };

    case "COMPLETE_TRIP": {
      const { tripId, rating, comment } = action.payload;
      if (state.activeTrip?.id !== tripId || state.activeTrip.escrowStatus !== "RELEASED_TO_DRIVER" ||
          !Number.isInteger(rating) || rating < 1 || rating > 5) return state;
      const trip = state.activeTrip;
      const listing = trip.listing;
      const distKm = listing.distanceKm;
      const totalSOL = listing.price.solAmount;

      const driverTier = trip.driverTierAtLock ?? (
        listing.type === "DRIVER_OFFER"
          ? (listing.driverProfile?.tier ?? "STANDARD")
          : state.user.tier);
      const passengerTier = trip.passengerTierAtLock ?? (
        listing.type === "PASSENGER_REQUEST"
          ? (listing.passengerProfile?.tier ?? "STANDARD")
          : state.user.tier);

      const { commission, driverNet, driverCashback, passengerCashback } =
        calculateCommissionAndCashback(totalSOL, driverTier, passengerTier);

      const co2 = calculateCo2Saved(distKm);
      const userCashback =
        trip.userRole === "driver" ? driverCashback : passengerCashback;
      const userNet = trip.userRole === "driver" ? driverNet : 0;

      // Determine earned badges
      const earnedBadges: Badge[] = [];
      const destBadge = trip.arrivalBadge ?? badgeForDestination(listing.destination.label);
      if (trip.arrivalBadge || !state.user.badges.some(({ id }) => id === destBadge.id)) earnedBadges.push(destBadge);

      if (state.user.totalTrips === 0)
        earnedBadges.push({
          ...BADGE_LIBRARY.first_ride,
          unlockedAt: new Date().toISOString(),
        });

      const newTotalTrips = state.user.totalTrips + 1;
      const newCo2 = state.user.co2SavedKg + co2;

      if (newCo2 >= 10 && state.user.co2SavedKg < 10)
        earnedBadges.push({
          ...BADGE_LIBRARY.eco_hero,
          unlockedAt: new Date().toISOString(),
        });

      if (newTotalTrips >= 10 && state.user.totalTrips < 10)
        earnedBadges.push({
          ...BADGE_LIBRARY.road_warrior,
          unlockedAt: new Date().toISOString(),
        });

      let user: UserProfile = {
        ...state.user,
        totalTrips: newTotalTrips,
        co2SavedKg: newCo2,
        badges: [...state.user.badges],
        solBalance: state.user.solBalance + (trip.escrowProof?.mode === "devnet" || trip.demoSettlementApplied ? 0 : userCashback + userNet),
      };
      for (const badge of earnedBadges) {
        if (!user.badges.some(({ id }) => id === badge.id)) user.badges.push(badge);
      }
      let ranked = rankUser(user, state.leaderboard);
      if (ranked.user.leaderboardRank <= 10 && !user.badges.some(({ id }) => id === BADGE_LIBRARY.elite_tier.id)) {
        const eliteBadge = { ...BADGE_LIBRARY.elite_tier, unlockedAt: new Date().toISOString() };
        user = { ...user, badges: [...user.badges, eliteBadge] };
        earnedBadges.push(eliteBadge);
        ranked = rankUser(user, ranked.leaderboard);
      }
      const newlyEarned = earnedBadges.filter((badge) => badge.id === trip.arrivalBadge?.id || !state.user.badges.some(({ id }) => id === badge.id));

      const completedTrip: CompletedTrip = {
        id: trip.id,
        listingId: trip.listingId,
        origin: listing.origin,
        destination: listing.destination,
        distanceKm: distKm,
        routePoints: listing.routePoints,
        priceSOL: totalSOL,
        priceLocal: listing.price.amount,
        localCurrency: listing.price.currency,
        co2SavedKg: co2,
        earnedBadges: newlyEarned,
        feedback: { rating, comment: comment.trim().slice(0, 320) || undefined },
        completedAt: new Date().toISOString(),
        commissionSOL: commission,
        cashbackSOL: userCashback,
        userRole: trip.userRole,
        escrowProof: trip.escrowProof,
      };

      const updatedListings = state.listings.map((l) =>
        l.id === trip.listingId ? { ...l, status: "COMPLETED" as const } : l
      );

      return {
        ...state,
        user: ranked.user,
        activeTrip: null,
        completedTrips: [completedTrip, ...state.completedTrips],
        listings: updatedListings,
        leaderboard: ranked.leaderboard,
        activeSidebarTab: "history",
        ratingModalTripId: null,
      };
    }

    case "SET_RESERVE_MODAL":
      return { ...state, reserveModalListingId: action.payload };

    case "SET_RATING_MODAL":
      return { ...state, ratingModalTripId: action.payload };

    case "SET_SOS_MODAL":
      return { ...state, sosModalActive: action.payload };

    case "UPDATE_USER_PROFILE":
      return { ...state, ...rankUser({ ...state.user, ...action.payload }, state.leaderboard) };

    case "CLAIM_COUPON": {
      const coupon = COUPON_LIBRARY.find(({ id }) => id === action.payload);
      if (!coupon || state.claimedCoupons.includes(action.payload) || state.user.badges.length < coupon.minBadges || (coupon.minRank !== undefined && state.user.leaderboardRank > coupon.minRank)) return state;
      return {
        ...state,
        claimedCoupons: [...state.claimedCoupons, action.payload],
      };
    }


    default:
      return state;
  }
}

// ─── Build Initial State ──────────────────────────────────────────────────────
function rankUser(user: UserProfile, entries: LeaderboardEntry[]) {
  const leaderboardScore = calculateLeaderboardScore(user.totalTrips, user.badges.length, user.rating);
  const current: LeaderboardEntry = {
    id: user.id, name: user.name, avatar: user.avatar, rating: user.rating, totalTrips: user.totalTrips,
    score: leaderboardScore, rank: user.leaderboardRank, tier: user.tier, co2SavedKg: user.co2SavedKg, badges: user.badges.length,
  };
  const leaderboard = [...entries.filter(({ id }) => id !== user.id), current]
    .sort((a, b) => b.score - a.score || a.rank - b.rank || a.id.localeCompare(b.id))
    .map((entry, index) => ({ ...entry, rank: index + 1, tier: getTierByRank(index + 1) }));
  const entry = leaderboard.find(({ id }) => id === user.id) ?? current;
  return { user: { ...user, leaderboardScore, leaderboardRank: entry.rank, tier: entry.tier }, leaderboard };
}

function buildInitialState(): AppState {
  const user = buildDefaultUserProfile();
  return {
    ...rankUser(user, buildMockLeaderboard(user)),
    activeRole: "passenger",
    selectedCurrency: "TRY",
    listings: buildSeedListings(),
    activeTrip: null,
    completedTrips: [],
    rates: BASE_RATES,
    activeSidebarTab: "find",
    claimedCoupons: [],
    demoWalletConnected: false,
    reviews: MOCK_REVIEWS,
    hydrated: false,
    reserveModalListingId: null,
    ratingModalTripId: null,
    sosModalActive: false,
    walletModalOpen: false,
  };
}

// Refresh built-in demo copy in saved snapshots while preserving ride and wallet state.
function localizeStoredDemo(base: AppState, stored: Partial<AppState>): Partial<AppState> {
  const badges = new Map(Object.values(BADGE_LIBRARY).map((badge) => [badge.id, badge]));
  const profiles = new Map(MOCK_EXTERNAL_USERS.map((profile) => [profile.id, profile.name]));
  const notes = new Map(base.listings.map((listing) => [listing.id, listing.notes]));
  const reviews = new Map(base.reviews.map((review) => [review.id, review]));
  const competitors = new Map(base.leaderboard.map((entry) => [entry.id, entry.name]));

  function localizeStop(stop: Coordinates): Coordinates {
    const known = PRESET_LOCATIONS.find(({ lat, lng }) => lat === stop.lat && lng === stop.lng);
    return known ? { ...stop, label: known.label } : stop;
  }

  const legacyStopLabels = new Map<string, Coordinates>([
    ["canakkale iskele", PRESET_LOCATIONS[4]],
    ["assos antik liman", PRESET_LOCATIONS[5]],
    ["troya antik kenti", PRESET_LOCATIONS[6]],
    ["istanbul kadikoy rihtim", PRESET_LOCATIONS[7]],
    ["sabiha gokcen havalimani", PRESET_LOCATIONS[8]],
    ["istanbul sultanahmet", PRESET_LOCATIONS[9]],
    ["istanbul besiktas", PRESET_LOCATIONS[10]],
    ["kapadokya goreme", PRESET_LOCATIONS[11]],
    ["efes antik kenti", PRESET_LOCATIONS[12]],
  ]);

  function localizeBadge(badge: Badge): Badge {
    const known = badges.get(badge.id);
    if (known) return { ...badge, name: known.name, description: known.description };
    if (!badge.id.startsWith("place:")) return badge;
    const stop = legacyStopLabels.get(normalizeSearchText(badge.name));
    const translated = badgeForDestination(stop?.label ?? badge.name);
    return stop ? { ...translated, unlockedAt: badge.unlockedAt } : { ...badge, description: translated.description };
  }

  function localizeBadges(earned: Badge[]): Badge[] {
    return [...new Map(earned.map(localizeBadge).map((badge) => [badge.id, badge])).values()];
  }

  function localizeListing(listing: Listing): Listing {
    const { driverProfile, passengerProfile } = listing;
    return {
      ...listing,
      origin: localizeStop(listing.origin),
      destination: localizeStop(listing.destination),
      notes: notes.get(listing.id) ?? listing.notes,
      driverProfile: driverProfile && { ...driverProfile, name: profiles.get(driverProfile.id) ?? driverProfile.name },
      passengerProfile: passengerProfile && { ...passengerProfile, name: profiles.get(passengerProfile.id) ?? passengerProfile.name },
    };
  }

  const { user, activeTrip } = stored;
  return {
    ...stored,
    user: user && {
      ...user,
      name: user.name === "Sen" && user.avatar === "SY" ? base.user.name : user.name,
      licenseFileName: user.licenseFileName === "ehliyet-demo.pdf" ? "demo-license.pdf" : user.licenseFileName,
      badges: user.badges ? localizeBadges(user.badges) : base.user.badges,
    },
    leaderboard: stored.leaderboard?.map((entry) => ({ ...entry, name: competitors.get(entry.id) ?? entry.name })),
    listings: stored.listings?.map(localizeListing),
    reviews: stored.reviews?.map((review) => {
      const known = reviews.get(review.id);
      return known ? { ...review, author: known.author, text: known.text } : review;
    }),
    activeTrip: activeTrip && {
      ...activeTrip,
      listing: localizeListing(activeTrip.listing),
      arrivalBadge: activeTrip.arrivalBadge && localizeBadge(activeTrip.arrivalBadge),
    },
    completedTrips: stored.completedTrips?.map((trip) => ({
      ...trip,
      origin: localizeStop(trip.origin),
      destination: localizeStop(trip.destination),
      earnedBadges: localizeBadges(trip.earnedBadges ?? []),
    })),
  };
}

function mergeWithStorage(
  base: AppState,
  saved: Partial<AppState>
): AppState {
  const stored = localizeStoredDemo(base, saved);
  return {
    ...base,
    ...rankUser({ ...base.user, ...stored.user }, stored.leaderboard ?? base.leaderboard),
    demoWalletConnected: stored.demoWalletConnected ?? false,
    reviews: stored.reviews ?? base.reviews,
    ...(stored.activeRole && { activeRole: stored.activeRole }),
    ...(stored.selectedCurrency && {
      selectedCurrency: stored.selectedCurrency,
    }),
    ...(stored.listings && { listings: stored.listings }),
    ...(stored.activeTrip !== undefined && { activeTrip: stored.activeTrip }),
    ...(stored.completedTrips && { completedTrips: stored.completedTrips }),
    ...(stored.rates && { rates: stored.rates }),
    ...(stored.activeSidebarTab && {
      activeSidebarTab: stored.activeSidebarTab,
    }),
    ...(stored.claimedCoupons && { claimedCoupons: stored.claimedCoupons }),
    hydrated: true,
    reserveModalListingId: null,
    ratingModalTripId: stored.activeTrip?.escrowStatus === "RELEASED_TO_DRIVER" ? stored.activeTrip.id : null,
    sosModalActive: false,
  };
}

// ─── Context ──────────────────────────────────────────────────────────────────
interface AppContextValue {
  state: AppState;
  dispatch: React.Dispatch<Action>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, buildInitialState);

  useEffect(() => {
    const stored = loadFromStorage();
    dispatch({ type: "HYDRATE", payload: stored ?? {} });
  }, []);

  // Persist to localStorage after hydration
  useEffect(() => {
    if (state.hydrated) saveToStorage(state);
  }, [state]);

  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}

export function useAppDispatch() {
  return useApp().dispatch;
}

export function useAppState() {
  return useApp().state;
}
