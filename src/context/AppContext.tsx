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
  EscrowProof,
  EscrowStatus,
  ExchangeRates,
  LeaderboardEntry,
  Listing,
  SidebarTab,
  UserProfile,
  UserRole,
} from "@/types";
import {
  BADGE_LIBRARY,
  BASE_RATES,
  badgeForDestination,
  buildDefaultUserProfile,
  buildMockLeaderboard,
  buildSeedListings,
  calculateCo2Saved,
  calculateCommissionAndCashback,
  calculateLeaderboardScore,
  getTierByRank,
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
  hydrated: boolean;
  // UI state (not persisted)
  reserveModalListingId: string | null;
  ratingModalTripId: string | null;
  sosModalActive: boolean;
}

const STORAGE_KEY = "solride_v2";

function loadFromStorage(): Partial<AppState> | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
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
  | { type: "REMOVE_LISTING"; payload: string }
  | {
      type: "RESERVE_LISTING";
      payload: {
        listingId: string;
        passengerCount: number;
        escrowProof?: EscrowProof;
      };
    }
  | { type: "SET_ACTIVE_TRIP"; payload: ActiveTrip | null }
  | { type: "UPDATE_ESCROW"; payload: EscrowStatus }
  | { type: "UPDATE_GPS_DISTANCE"; payload: number }
  | { type: "ACTIVATE_SOS" }
  | {
      type: "COMPLETE_TRIP";
      payload: { driverRating: number; passengerRating: number };
    }
  | { type: "SET_RESERVE_MODAL"; payload: string | null }
  | { type: "SET_RATING_MODAL"; payload: string | null }
  | { type: "SET_SOS_MODAL"; payload: boolean }
  | { type: "UPDATE_USER_PROFILE"; payload: Partial<UserProfile> }
  | { type: "CLAIM_COUPON"; payload: string }
  | { type: "RESET_DEMO" };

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

    case "REMOVE_LISTING":
      return {
        ...state,
        listings: state.listings.filter((l) => l.id !== action.payload),
      };

    case "RESERVE_LISTING": {
      const { listingId, passengerCount, escrowProof } = action.payload;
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
      const dist = Math.max(0, Math.round(action.payload));
      let escrowStatus = state.activeTrip.escrowStatus;
      let releasedAt = state.activeTrip.releasedAt;
      let ratingModalTripId = state.ratingModalTripId;

      // Auto-trigger escrow release + rating modal at <=100m
      if (dist <= 100 && escrowStatus === "LOCKED") {
        escrowStatus = "RELEASED_TO_DRIVER";
        releasedAt = new Date().toISOString();
        ratingModalTripId = state.activeTrip.id;
      }

      return {
        ...state,
        activeTrip: {
          ...state.activeTrip,
          distanceToDestinationMeters: dist,
          escrowStatus,
          releasedAt,
        },
        ratingModalTripId,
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
      const userNet = trip.userRole === "driver" ? driverNet : 0;

      // Determine earned badges
      const earnedBadges: Badge[] = [];
      const destBadge = badgeForDestination(listing.destination.label);
      if (destBadge) earnedBadges.push(destBadge);

      if (state.user.totalTrips === 0)
        earnedBadges.push({
          ...BADGE_LIBRARY.first_ride,
          unlockedAt: new Date().toISOString(),
        });

      if (
        action.payload.driverRating === 5 ||
        action.payload.passengerRating === 5
      )
        earnedBadges.push({
          ...BADGE_LIBRARY.five_star,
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

      const newBadges = [...state.user.badges, ...earnedBadges].filter(
        (b, idx, arr) => arr.findIndex((x) => x.id === b.id) === idx
      );

      const avgRating =
        (state.user.rating * state.user.totalTrips +
          (trip.userRole === "passenger"
            ? action.payload.driverRating
            : action.payload.passengerRating)) /
        newTotalTrips;

      const newScore = calculateLeaderboardScore(
        newTotalTrips,
        newBadges.length,
        avgRating
      );

      // Update leaderboard and derive a real global rank
      const entriesWithUser = state.leaderboard.map((entry) =>
        entry.id === state.user.id
          ? {
              ...entry,
              score: newScore,
              totalTrips: newTotalTrips,
              co2SavedKg: newCo2,
              badges: newBadges.length,
              rating: parseFloat(avgRating.toFixed(2)),
            }
          : entry
      );
      const sortedLeaderboard = entriesWithUser
        .sort((a, b) => b.score - a.score)
        .map((entry, index) => ({
          ...entry,
          rank: index + 1,
          tier: getTierByRank(index + 1),
        }));
      const myRank =
        sortedLeaderboard.find((e) => e.id === state.user.id)?.rank ??
        state.user.leaderboardRank;
      const newTier = getTierByRank(myRank);

      if (myRank <= 10)
        earnedBadges.push({
          ...BADGE_LIBRARY.elite_tier,
          unlockedAt: new Date().toISOString(),
        });

      const finalBadges = [...newBadges, ...earnedBadges].filter(
        (b, idx, arr) => arr.findIndex((x) => x.id === b.id) === idx
      );

      const updatedUser: UserProfile = {
        ...state.user,
        totalTrips: newTotalTrips,
        co2SavedKg: newCo2,
        badges: finalBadges,
        rating: parseFloat(avgRating.toFixed(2)),
        leaderboardScore: newScore,
        leaderboardRank: myRank,
        tier: newTier,
        solBalance:
          state.user.solBalance + userCashback + userNet,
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
        escrowProof: trip.escrowProof,
      };

      const updatedListings = state.listings.map((l) =>
        l.id === trip.listingId ? { ...l, status: "COMPLETED" as const } : l
      );

      return {
        ...state,
        user: updatedUser,
        activeTrip: null,
        completedTrips: [completedTrip, ...state.completedTrips],
        listings: updatedListings,
        leaderboard: sortedLeaderboard.map((entry) =>
          entry.id === state.user.id
            ? {
                ...entry,
                score: newScore,
                rank: myRank,
                tier: newTier,
                totalTrips: newTotalTrips,
                co2SavedKg: newCo2,
                badges: finalBadges.length,
                rating: updatedUser.rating,
              }
            : entry
        ),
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

    case "CLAIM_COUPON":
      if (state.claimedCoupons.includes(action.payload)) return state;
      return {
        ...state,
        claimedCoupons: [...state.claimedCoupons, action.payload],
      };

    case "RESET_DEMO": {
      const freshState: AppState = { ...buildInitialState(), hydrated: true };
      saveToStorage(freshState);
      return freshState;
    }

    default:
      return state;
  }
}

// ─── Build Initial State ──────────────────────────────────────────────────────
function buildInitialState(): AppState {
  const user = buildDefaultUserProfile();
  return {
    user,
    activeRole: "passenger",
    selectedCurrency: "TRY",
    listings: buildSeedListings(),
    activeTrip: null,
    completedTrips: [],
    leaderboard: buildMockLeaderboard(user),
    rates: BASE_RATES,
    activeSidebarTab: "find",
    claimedCoupons: [],
    hydrated: false,
    reserveModalListingId: null,
    ratingModalTripId: null,
    sosModalActive: false,
  };
}

function mergeWithStorage(
  base: AppState,
  stored: Partial<AppState>
): AppState {
  return {
    ...base,
    ...(stored.user && { user: stored.user }),
    ...(stored.activeRole && { activeRole: stored.activeRole }),
    ...(stored.selectedCurrency && {
      selectedCurrency: stored.selectedCurrency,
    }),
    ...(stored.listings && { listings: stored.listings }),
    ...(stored.activeTrip !== undefined && { activeTrip: stored.activeTrip }),
    ...(stored.completedTrips && { completedTrips: stored.completedTrips }),
    ...(stored.leaderboard && { leaderboard: stored.leaderboard }),
    ...(stored.rates && { rates: stored.rates }),
    ...(stored.activeSidebarTab && {
      activeSidebarTab: stored.activeSidebarTab,
    }),
    ...(stored.claimedCoupons && { claimedCoupons: stored.claimedCoupons }),
    hydrated: true,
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
