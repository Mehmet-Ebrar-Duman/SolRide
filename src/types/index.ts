// Core TypeScript types for SolRide

export type Currency = "TRY" | "INR" | "USD" | "EUR" | "SOL";

export type UserRole = "passenger" | "driver";

export type ListingType = "DRIVER_OFFER" | "PASSENGER_REQUEST";

export type EscrowStatus =
  | "NONE"
  | "LOCKED"
  | "RELEASED_TO_DRIVER"
  | "FROZEN_DISPUTE"
  | "REFUNDED";

export type UserTier = "ELITE" | "PRO" | "EXPLORER" | "STANDARD";

export type TransactionMode = "devnet" | "demo";

export type BadgeAccent = "emerald" | "violet" | "amber" | "sky";

export interface Badge {
  id: string;
  name: string;
  /** Lucide icon key used by the custom badge renderer. */
  icon: string;
  description: string;
  unlockedAt: string; // ISO date
  type: "location" | "achievement" | "tier";
  accent?: BadgeAccent;
}

export interface Vehicle {
  brand: string;
  model: string;
  plate: string;
  seats: number;
  year?: number;
  color?: string;
  fuel?: "electric" | "hybrid" | "petrol" | "diesel";
}

export interface UserProfile {
  id: string;
  name: string;
  /** Two-letter initials — rendered as a typographic avatar. */
  avatar: string;
  rating: number;
  ratingPointsInHundredths?: number;
  totalTrips: number;
  badges: Badge[];
  co2SavedKg: number;
  leaderboardScore: number;
  leaderboardRank: number;
  tier: UserTier;
  solBalance: number;
  vehicle?: Vehicle;
  kycVerified: boolean;
  licenseUploaded: boolean;
  licenseFileName?: string;
  createdAt: string;
}

export interface Coordinates {
  lat: number;
  lng: number;
  label: string;
}

export interface PriceInfo {
  amount: number;
  currency: Currency;
  solAmount: number;
  usdAmount: number;
}

export interface Listing {
  id: string;
  type: ListingType;
  driverId?: string;
  passengerId?: string;
  driverProfile?: ExternalUserProfile;
  passengerProfile?: ExternalUserProfile;
  origin: Coordinates;
  destination: Coordinates;
  distanceKm: number;
  durationMin: number;
  routePoints?: [number, number][];
  price: PriceInfo;
  maxPassengers: number;
  currentPassengers?: number;
  luggageCount?: number;
  departureTime: string; // ISO date
  createdAt: string;
  status: "OPEN" | "RESERVED" | "ACTIVE" | "COMPLETED" | "CANCELLED";
  reservedBy?: string;
  reservedAt?: string;
  lockedRates?: ExchangeRates;
  notes?: string;
}

export interface ExternalUserProfile {
  id: string;
  name: string;
  avatar: string;
  rating: number;
  totalTrips: number;
  kycVerified: boolean;
  vehicle?: Vehicle;
  tier: UserTier;
}

export interface ExchangeRates {
  TRY: number; // per 1 USD
  INR: number;
  EUR: number;
  SOL: number;
  USD: number; // always 1
  lockedAt?: string;
}

export interface EscrowProof {
  signature: string;
  mode: TransactionMode;
  wallet?: string;
  escrowWallet: string;
  lockedAt: string;
}

export interface ActiveTrip {
  id: string;
  listingId: string;
  listing: Listing;
  escrowStatus: EscrowStatus;
  lockedRates: ExchangeRates;
  startTime: string;
  estimatedArrival: string;
  distanceToDestinationMeters: number;
  driverRating?: number;
  passengerRating?: number;
  commissionAmountSOL?: number;
  cashbackAmountSOL?: number;
  netEarningsSOL?: number;
  sosActivated?: boolean;
  userRole: UserRole; // role user played in this trip
  escrowProof?: EscrowProof;
  releasedAt?: string;
  arrivalBadge?: Badge;
  demoSettlementApplied?: boolean;
  driverTierAtLock?: UserTier;
  passengerTierAtLock?: UserTier;
}

export interface CompletedTrip {
  id: string;
  listingId: string;
  origin: Coordinates;
  destination: Coordinates;
  distanceKm: number;
  routePoints?: [number, number][];
  priceSOL: number;
  priceLocal: number;
  localCurrency: Currency;
  co2SavedKg: number;
  earnedBadges: Badge[];
  driverRating: number;
  passengerRating: number;
  completedAt: string;
  commissionSOL: number;
  cashbackSOL: number;
  userRole: UserRole;
  escrowProof?: EscrowProof;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  avatar: string;
  rating: number;
  totalTrips: number;
  score: number;
  rank: number;
  tier: UserTier;
  co2SavedKg: number;
  badges: number;
}

export interface Coupon {
  id: string;
  brand: string;
  title: string;
  description: string;
  discount: string;
  code: string;
  minBadges: number;
  minRank?: number;
  icon: string;
  accent: BadgeAccent;
}

export interface Review {
  id: string;
  author: string;
  avatar: string;
  role: UserRole;
  rating: number;
  text: string;
  date: string;
}

export type SidebarTab =
  | "find"
  | "create"
  | "active"
  | "history"
  | "leaderboard"
  | "kyc";
