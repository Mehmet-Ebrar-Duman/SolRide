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
  Currency,
  EscrowStatus,
  ExchangeRates,
  Listing,
  SidebarTab,
  UserProfile,
  UserRole,
} from "@/types";
import {
  BASE_RATES,
  BADGE_LIBRARY,
  buildDefaultUserProfile,
  buildMockLeaderboard,
  buildSeedListings,
  calculateCo2Saved,
  calculateCommissionAndCashback,
  calculateLeaderboardScore,
  getTierByRank,
} from "@/lib/utils";
import type { LeaderboardEntry } from "@/types";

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
  // UI state (not persisted)
  reserveModalListingId: string | null;
  ratingModalTripId: string | null;
  sosModalActive: boolean;
}

const STORAGE_KEY = "solride_v1";

function loadFromStorage(): Partial<AppState> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<AppState>;
  } catch {
    return {};
  }
}

function saveToStorage(state: AppState) {
  if (typeof window === "undefined") return;
  // Destructure to omit UI-only state from persistence
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { reserveModalListingId: _r, ratingModalTripId: _rt, sosModalActive: _s, ...rest } =
    state;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(rest));
  } catch {}
}

// ─── Actions ──────────────────────────────────────────────────────────────────
type Action =
  | { type: "SET_ROLE"; payload: UserRole }
  | { type: "SET_CURRENCY"; payload: Currency }
  | { type: "SET_TAB"; payload: SidebarTab }
  | { type: "ADD_LISTING"; payload: Listing }
  | { type: "REMOVE_LISTING"; payload: string }
  | { type: "RESERVE_LISTING"; payload: { listingId: string; passengerCount: number } }
  | { type: "SET_ACTIVE_TRIP"; payload: ActiveTrip | null }
  | { type: "UPDATE_ESCROW"; payload: EscrowStatus }
  | { type: "UPDATE_GPS_DISTANCE"; payload: number }
  | { type: "ACTIVATE_SOS" }
  | { type: "COMPLETE_TRIP"; payload: { driverRating: number; passengerRating: number } }
  | { type: "SET_RESERVE_MODAL"; payload: string | null }
  | { type: "SET_RATING_MODAL"; payload: string | null }
  | { type: "SET_SOS_MODAL"; payload: boolean }
  | { type: "UPDATE_USER_PROFILE"; payload: Partial<UserProfile> }
  | { type: "RESET_DEMO" };

// ─── Reducer ──────────────────────────────────────────────────────────────────
function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "SET_ROLE":
      return { ...state, activeRole: action.payload };

    case "SET_CURRENCY":
      return { ...state, selectedCurrency: action.payload };

    case "SET_TAB":
      return { ...state, activeSidebarTab: action.payload };

    case "ADD_LISTING":
      return { ...state, listings: [action.payload, ...state.listings] };

    case "REMOVE_LISTING":
      return {
        ...state,
        listings: state.listings.filter((l) => l.id !== action.payload),
      };

    case "RESERVE_LISTING": {
      const { listingId, passengerCount } = action.payload;
      const listing = state.listings.find((l) => l.id === listingId);
      if (!listing) return state;

      const lockedRates: ExchangeRates = {
        ...state.rates,
        lockedAt: new Date().toISOString(),
      };

      const updatedListing: Listing = {
        ...listing,
        status: "RESERVED",
        reservedBy: state.user.id,
        reservedAt: new Date().toISOString(),
        currentPassengers: passengerCount,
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
          listing.type === "DRIVER_OFFER"
            ? "passenger"
            : "driver",
      };

      return {
        ...state,
        listings: state.listings.map((l) =>
          l.id === listingId ? updatedListing : l
        ),
        activeTrip,
        activeSidebarTab: "active",
        reserveModalListingId: null,
      };
    }

    case "SET_ACTIVE_TRIP":
      return { ...state, activeTrip: action.payload };

    case "UPDATE_ESCROW":
      if (!state.activeTrip) return state;
      return {
        ...state,
        activeTrip: { ...state.activeTrip, escrowStatus: action.payload },
      };

    case "UPDATE_GPS_DISTANCE": {
      if (!state.activeTrip) return state;
      const dist = action.payload;
      let escrowStatus = state.activeTrip.escrowStatus;

      // Auto-trigger escrow release at <=100m
      if (dist <= 100 && escrowStatus === "LOCKED") {
        escrowStatus = "RELEASED_TO_DRIVER";
      }

      return {
        ...state,
        activeTrip: {
          ...state.activeTrip,
          distanceToDestinationMeters: dist,
          escrowStatus,
        },
      };
    }

    case "ACTIVATE_SOS":
      if (!state.activeTrip) return state;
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
      if (!state.activeTrip) return state;
      const trip = state.activeTrip;
      const listing = trip.listing;
      const distKm = listing.distanceKm;
      const totalSOL = listing.price.solAmount;

      const driverTier =
        listing.type === "DRIVER_OFFER"
          ? (listing.driverProfile?.tier ?? "STANDARD")
          : state.user.tier;
      const passengerTier =
        listing.type === "PASSENGER_REQUEST"
          ? (listing.passengerProfile?.tier ?? "STANDARD")
          : state.user.tier;

      const { commission, driverNet, driverCashback, passengerCashback } =
        calculateCommissionAndCashback(totalSOL, driverTier, passengerTier);

      const co2 = calculateCo2Saved(distKm);
      const userCashback =
        trip.userRole === "driver" ? driverCashback : passengerCashback;

      // Determine location badge
      const earnedBadges: Badge[] = [];
      const destLabel = listing.destination.label.toLowerCase();
      if (destLabel.includes("agra") || destLabel.includes("taj"))
        earnedBadges.push({ ...BADGE_LIBRARY.taj_mahal, unlockedAt: new Date().toISOString() });
      if (destLabel.includes("assos"))
        earnedBadges.push({ ...BADGE_LIBRARY.assos, unlockedAt: new Date().toISOString() });
      if (destLabel.includes("sabiha") || destLabel.includes("saw"))
        earnedBadges.push({ ...BADGE_LIBRARY.sabiha, unlockedAt: new Date().toISOString() });
      if (destLabel.includes("delhi") || destLabel.includes("igi"))
        earnedBadges.push({ ...BADGE_LIBRARY.delhi_airport, unlockedAt: new Date().toISOString() });

      const isFirstRide = state.user.totalTrips === 0;
      if (isFirstRide)
        earnedBadges.push({ ...BADGE_LIBRARY.first_ride, unlockedAt: new Date().toISOString() });

      if (action.payload.driverRating === 5 || action.payload.passengerRating === 5)
        earnedBadges.push({ ...BADGE_LIBRARY.five_star, unlockedAt: new Date().toISOString() });

      const newTotalTrips = state.user.totalTrips + 1;
      const newCo2 = state.user.co2SavedKg + co2;
      const newBadges = [...state.user.badges, ...earnedBadges].filter(
        (b, idx, arr) => arr.findIndex((x) => x.id === b.id) === idx
      );
      const avgRating =
        (state.user.rating * state.user.totalTrips +
          (trip.userRole === "passenger"
            ? action.payload.driverRating
            : action.payload.passengerRating)) /
        newTotalTrips;

      const newScore = calculateLeaderboardScore(newTotalTrips, newBadges.length, avgRating);
      const newRank = Math.max(1, state.user.leaderboardRank - 1); // demo: improve rank
      const newTier = getTierByRank(newRank);

      const updatedUser: UserProfile = {
        ...state.user,
        totalTrips: newTotalTrips,
        co2SavedKg: newCo2,
        badges: newBadges,
        rating: parseFloat(avgRating.toFixed(2)),
        leaderboardScore: newScore,
        leaderboardRank: newRank,
        tier: newTier,
        solBalance: state.user.solBalance + userCashback + (trip.userRole === "driver" ? driverNet : 0),
      };

      const completedTrip: CompletedTrip = {
        id: trip.id,
        listingId: trip.listingId,
        origin: listing.origin,
        destination: listing.destination,
        distanceKm: distKm,
        priceSOL: totalSOL,
        priceLocal: listing.price.amount,
        localCurrency: listing.price.currency,
        co2SavedKg: co2,
        earnedBadges,
        driverRating: action.payload.driverRating,
        passengerRating: action.payload.passengerRating,
        completedAt: new Date().toISOString(),
        commissionSOL: commission,
        cashbackSOL: userCashback,
        userRole: trip.userRole,
      };

      const updatedListings = state.listings.map((l) =>
        l.id === trip.listingId ? { ...l, status: "COMPLETED" as const } : l
      );

      // Update leaderboard
      const updatedLeaderboard = state.leaderboard.map((entry) =>
        entry.id === state.user.id
          ? { ...entry, score: newScore, rank: newRank, tier: newTier, totalTrips: newTotalTrips, co2SavedKg: newCo2, badges: newBadges.length }
          : entry
      );

      return {
        ...state,
        user: updatedUser,
        activeTrip: null,
        completedTrips: [completedTrip, ...state.completedTrips],
        listings: updatedListings,
        leaderboard: updatedLeaderboard,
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
      return { ...state, user: { ...state.user, ...action.payload } };

    case "RESET_DEMO": {
      const freshState = buildInitialState();
      saveToStorage(freshState);
      return freshState;
    }

    default:
      return state;
  }
}

// ─── Build Initial State ──────────────────────────────────────────────────────
function buildInitialState(): AppState {
  return {
    user: buildDefaultUserProfile(),
    activeRole: "passenger",
    selectedCurrency: "TRY",
    listings: buildSeedListings(),
    activeTrip: null,
    completedTrips: [],
    leaderboard: buildMockLeaderboard(),
    rates: BASE_RATES,
    activeSidebarTab: "find",
    reserveModalListingId: null,
    ratingModalTripId: null,
    sosModalActive: false,
  };
}

function mergeWithStorage(base: AppState, stored: Partial<AppState>): AppState {
  return {
    ...base,
    ...(stored.user && { user: stored.user }),
    ...(stored.activeRole && { activeRole: stored.activeRole }),
    ...(stored.selectedCurrency && { selectedCurrency: stored.selectedCurrency }),
    ...(stored.listings && { listings: stored.listings }),
    ...(stored.activeTrip !== undefined && { activeTrip: stored.activeTrip }),
    ...(stored.completedTrips && { completedTrips: stored.completedTrips }),
    ...(stored.leaderboard && { leaderboard: stored.leaderboard }),
    ...(stored.rates && { rates: stored.rates }),
    // Reset UI state
    reserveModalListingId: null,
    ratingModalTripId: null,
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
  const [state, dispatch] = useReducer(reducer, undefined, () => {
    const base = buildInitialState();
    if (typeof window === "undefined") return base;
    const stored = loadFromStorage();
    return mergeWithStorage(base, stored);
  });

  // Persist to localStorage on every state change
  useEffect(() => {
    saveToStorage(state);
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
