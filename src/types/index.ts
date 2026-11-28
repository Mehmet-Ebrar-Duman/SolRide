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

export interface Badge {
  id: string;
  name: string;
  emoji: string;
  description: string;
  unlockedAt: string; // ISO date
  type: "location" | "achievement" | "tier";
}

export interface Vehicle {
  brand: string;
  model: string;
  plate: string;
  seats: number;
  year?: number;
}

export interface UserProfile {
  id: string;
  name: string;
  avatar: string; // emoji
  rating: number;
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
}

export interface CompletedTrip {
  id: string;
  listingId: string;
  origin: Coordinates;
  destination: Coordinates;
  distanceKm: number;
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

export type SidebarTab =
  | "find"
  | "create"
  | "active"
  | "history"
  | "leaderboard"
  | "kyc";
