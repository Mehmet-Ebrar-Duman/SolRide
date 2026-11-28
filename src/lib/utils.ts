import {
  Currency,
  ExchangeRates,
  UserTier,
  Badge,
  UserProfile,
  Listing,
  ExternalUserProfile,
  PriceInfo,
  Coordinates,
} from "@/types";

// ─── Exchange Rates ──────────────────────────────────────────────────────────
// 1 USD = X units of each currency
export const BASE_RATES: ExchangeRates = {
  USD: 1,
  TRY: 34.5,
  INR: 84.0,
  EUR: 0.92,
  SOL: 0.0055, // 1 USD = 0.0055 SOL  →  1 SOL ≈ 181.81 USD
};

export const CURRENCY_SYMBOLS: Record<Currency, string> = {
  USD: "$",
  TRY: "₺",
  INR: "₹",
  EUR: "€",
  SOL: "◎",
};

export const CURRENCY_NAMES: Record<Currency, string> = {
  USD: "US Dollar",
  TRY: "Turkish Lira",
  INR: "Indian Rupee",
  EUR: "Euro",
  SOL: "Solana",
};

/** Convert amount from sourceCurrency to targetCurrency */
export function convert(
  amount: number,
  from: Currency,
  to: Currency,
  rates: ExchangeRates = BASE_RATES
): number {
  if (from === to) return amount;
  // Convert to USD first, then to target
  const usdAmount = from === "USD" ? amount : amount / rates[from];
  return to === "USD" ? usdAmount : usdAmount * rates[to];
}

/** Format currency amount for display */
export function formatCurrency(
  amount: number,
  currency: Currency,
  rates: ExchangeRates = BASE_RATES
): string {
  const sym = CURRENCY_SYMBOLS[currency];
  if (currency === "SOL") {
    return `${sym}${amount.toFixed(4)}`;
  }
  if (currency === "USD" || currency === "EUR") {
    return `${sym}${amount.toFixed(2)}`;
  }
  return `${sym}${amount.toFixed(2)}`;
}

/** Format price: local currency + SOL amount */
export function formatPrice(
  price: PriceInfo,
  displayCurrency: Currency,
  rates: ExchangeRates = BASE_RATES
): { local: string; sol: string; usd: string } {
  const localAmount = convert(price.usdAmount, "USD", displayCurrency, rates);
  return {
    local: formatCurrency(localAmount, displayCurrency, rates),
    sol: formatCurrency(price.solAmount, "SOL"),
    usd: formatCurrency(price.usdAmount, "USD"),
  };
}

// ─── Tier Logic ──────────────────────────────────────────────────────────────
export const TIER_CONFIG: Record<
  UserTier,
  {
    label: string;
    color: string;
    cashbackRate: number;
    monthlyRewardSOL: number;
    minRank: number;
    maxRank: number;
  }
> = {
  ELITE: {
    label: "Elit",
    color: "#FFD700",
    cashbackRate: 0.05,
    monthlyRewardSOL: 0.1,
    minRank: 1,
    maxRank: 10,
  },
  PRO: {
    label: "Pro",
    color: "#9945FF",
    cashbackRate: 0.03,
    monthlyRewardSOL: 0.01,
    minRank: 11,
    maxRank: 100,
  },
  EXPLORER: {
    label: "Kaşif",
    color: "#14F195",
    cashbackRate: 0.015,
    monthlyRewardSOL: 0.001,
    minRank: 101,
    maxRank: 1000,
  },
  STANDARD: {
    label: "Standart",
    color: "#94a3b8",
    cashbackRate: 0,
    monthlyRewardSOL: 0,
    minRank: 1001,
    maxRank: Infinity,
  },
};

export function getTierByRank(rank: number): UserTier {
  if (rank <= 10) return "ELITE";
  if (rank <= 100) return "PRO";
  if (rank <= 1000) return "EXPLORER";
  return "STANDARD";
}

export function calculateLeaderboardScore(
  totalTrips: number,
  badgesCount: number,
  rating: number
): number {
  return totalTrips * 10 + badgesCount * 25 + Math.round(rating * 5);
}

export function calculateCo2Saved(distanceKm: number): number {
  return distanceKm * 0.12;
}

// ─── Commission & Cashback ───────────────────────────────────────────────────
export const COMMISSION_RATE = 0.15; // 15%

export function calculateCommissionAndCashback(
  totalSOL: number,
  driverTier: UserTier,
  passengerTier: UserTier
): {
  commission: number;
  driverNet: number;
  driverCashback: number;
  passengerCashback: number;
} {
  const commission = totalSOL * COMMISSION_RATE;
  const driverNet = totalSOL - commission;
  const driverCashback =
    driverNet * TIER_CONFIG[driverTier].cashbackRate;
  const passengerCashback =
    totalSOL * TIER_CONFIG[passengerTier].cashbackRate;
  return { commission, driverNet, driverCashback, passengerCashback };
}

// ─── Haversine Distance ──────────────────────────────────────────────────────
export function haversineKm(a: Coordinates, b: Coordinates): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos((a.lat * Math.PI) / 180) *
      Math.cos((b.lat * Math.PI) / 180) *
      sinLng *
      sinLng;
  return R * 2 * Math.asin(Math.sqrt(h));
}

/** Fetch route distance from OSRM, with Haversine × 1.25 fallback */
export async function getRouteInfo(
  origin: Coordinates,
  destination: Coordinates
): Promise<{ distanceKm: number; durationMin: number }> {
  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${origin.lng},${origin.lat};${destination.lng},${destination.lat}?overview=false`;
    const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (!res.ok) throw new Error("OSRM error");
    const data = await res.json();
    if (data.code !== "Ok" || !data.routes?.[0]) throw new Error("No route");
    const route = data.routes[0];
    return {
      distanceKm: route.distance / 1000,
      durationMin: Math.round(route.duration / 60),
    };
  } catch {
    // Haversine fallback × 1.25
    const straightKm = haversineKm(origin, destination);
    const distanceKm = straightKm * 1.25;
    const durationMin = Math.round((distanceKm / 60) * 60); // assume 60 km/h avg
    return { distanceKm, durationMin };
  }
}

// ─── Mock Badge Library ───────────────────────────────────────────────────────
export const BADGE_LIBRARY: Record<string, Omit<Badge, "unlockedAt">> = {
  taj_mahal: {
    id: "taj_mahal",
    name: "Taj Mahal",
    emoji: "🕌",
    description: "Taj Mahal'e rota tamamlandı!",
    type: "location",
  },
  delhi_airport: {
    id: "delhi_airport",
    name: "New Delhi Havalimanı",
    emoji: "✈️",
    description: "IGI Havalimanı'nda uçuş buluşması!",
    type: "location",
  },
  assos: {
    id: "assos",
    name: "Assos Antik Limanı",
    emoji: "⚓",
    description: "Assos Antik Limanı'na ulaştın!",
    type: "location",
  },
  sabiha: {
    id: "sabiha",
    name: "Sabiha Gökçen",
    emoji: "🛫",
    description: "SAW Havalimanı'nda yolculuk tamamlandı!",
    type: "location",
  },
  first_ride: {
    id: "first_ride",
    name: "İlk Yolculuk",
    emoji: "🚀",
    description: "İlk yolculuğunu tamamladın!",
    type: "achievement",
  },
  eco_hero: {
    id: "eco_hero",
    name: "Eko Kahraman",
    emoji: "🌱",
    description: "10 kg CO₂ tasarrufu sağladın!",
    type: "achievement",
  },
  five_star: {
    id: "five_star",
    name: "Beş Yıldız",
    emoji: "⭐",
    description: "5 yıldızlı değerlendirme aldın!",
    type: "achievement",
  },
  elite_tier: {
    id: "elite_tier",
    name: "Elit Üye",
    emoji: "👑",
    description: "Liderlik tablosunda İlk 10'a girdin!",
    type: "tier",
  },
};

// ─── Mock External Users ──────────────────────────────────────────────────────
export const MOCK_EXTERNAL_USERS: ExternalUserProfile[] = [
  {
    id: "ext_aarav",
    name: "Aarav Sharma",
    avatar: "🧑‍💼",
    rating: 4.9,
    totalTrips: 312,
    kycVerified: true,
    tier: "ELITE",
    vehicle: {
      brand: "Tata",
      model: "Nexon",
      plate: "DL 3C AB 1234",
      seats: 4,
      year: 2023,
    },
  },
  {
    id: "ext_zeynep",
    name: "Zeynep Kaya",
    avatar: "👩‍💼",
    rating: 4.8,
    totalTrips: 187,
    kycVerified: true,
    tier: "PRO",
    vehicle: {
      brand: "Renault",
      model: "Megane",
      plate: "17 TR 456",
      seats: 3,
      year: 2022,
    },
  },
  {
    id: "ext_kerem",
    name: "Kerem Demir",
    avatar: "👨‍🎒",
    rating: 4.7,
    totalTrips: 56,
    kycVerified: true,
    tier: "EXPLORER",
  },
];

// ─── Preset Locations ─────────────────────────────────────────────────────────
export const PRESET_LOCATIONS: Coordinates[] = [
  { lat: 28.5562, lng: 77.1, label: "New Delhi IGI Airport" },
  { lat: 27.1751, lng: 78.0421, label: "Taj Mahal, Agra" },
  { lat: 40.1472, lng: 26.4047, label: "Çanakkale İskele" },
  { lat: 39.4886, lng: 26.3426, label: "Assos Antik Liman" },
  { lat: 40.9933, lng: 29.0251, label: "İstanbul Kadıköy Rıhtım" },
  { lat: 40.898, lng: 29.3092, label: "Sabiha Gökçen Havalimanı" },
  { lat: 41.0082, lng: 28.9784, label: "İstanbul Sultanahmet" },
  { lat: 48.8566, lng: 2.3522, label: "Paris, France" },
  { lat: 51.5074, lng: -0.1278, label: "London, UK" },
  { lat: 40.7128, lng: -74.006, label: "New York, USA" },
];

// ─── Suggested Fair Price ─────────────────────────────────────────────────────
export function getSuggestedPriceRange(
  distanceKm: number,
  currency: Currency,
  rates: ExchangeRates = BASE_RATES
): { min: number; max: number; suggested: number } {
  // Base: ~0.10–0.20 USD per km
  const minUSD = distanceKm * 0.1;
  const maxUSD = distanceKm * 0.2;
  const suggestedUSD = distanceKm * 0.15;
  return {
    min: parseFloat(convert(minUSD, "USD", currency, rates).toFixed(2)),
    max: parseFloat(convert(maxUSD, "USD", currency, rates).toFixed(2)),
    suggested: parseFloat(
      convert(suggestedUSD, "USD", currency, rates).toFixed(2)
    ),
  };
}

// ─── Build Seed Listings ──────────────────────────────────────────────────────
export function buildSeedListings(): Listing[] {
  const now = new Date();
  const future1 = new Date(now.getTime() + 2 * 60 * 60 * 1000).toISOString();
  const future2 = new Date(now.getTime() + 4 * 60 * 60 * 1000).toISOString();
  const future3 = new Date(now.getTime() + 1 * 60 * 60 * 1000).toISOString();

  return [
    {
      id: "listing_001",
      type: "DRIVER_OFFER",
      driverId: "ext_aarav",
      driverProfile: MOCK_EXTERNAL_USERS[0],
      origin: {
        lat: 28.5562,
        lng: 77.1,
        label: "New Delhi IGI Airport",
      },
      destination: { lat: 27.1751, lng: 78.0421, label: "Taj Mahal, Agra" },
      distanceKm: 231,
      durationMin: 215,
      price: {
        amount: 2400,
        currency: "INR",
        solAmount: parseFloat(convert(2400, "INR", "SOL").toFixed(6)),
        usdAmount: parseFloat(convert(2400, "INR", "USD").toFixed(4)),
      },
      maxPassengers: 4,
      currentPassengers: 0,
      departureTime: future1,
      createdAt: now.toISOString(),
      status: "OPEN",
    },
    {
      id: "listing_002",
      type: "DRIVER_OFFER",
      driverId: "ext_zeynep",
      driverProfile: MOCK_EXTERNAL_USERS[1],
      origin: { lat: 40.1472, lng: 26.4047, label: "Çanakkale İskele" },
      destination: {
        lat: 39.4886,
        lng: 26.3426,
        label: "Assos Antik Liman",
      },
      distanceKm: 86,
      durationMin: 95,
      price: {
        amount: 450,
        currency: "TRY",
        solAmount: parseFloat(convert(450, "TRY", "SOL").toFixed(6)),
        usdAmount: parseFloat(convert(450, "TRY", "USD").toFixed(4)),
      },
      maxPassengers: 3,
      currentPassengers: 0,
      departureTime: future2,
      createdAt: now.toISOString(),
      status: "OPEN",
    },
    {
      id: "listing_003",
      type: "PASSENGER_REQUEST",
      passengerId: "ext_kerem",
      passengerProfile: MOCK_EXTERNAL_USERS[2],
      origin: {
        lat: 40.9933,
        lng: 29.0251,
        label: "İstanbul Kadıköy Rıhtım",
      },
      destination: {
        lat: 40.898,
        lng: 29.3092,
        label: "Sabiha Gökçen Havalimanı",
      },
      distanceKm: 42,
      durationMin: 55,
      price: {
        amount: 600,
        currency: "TRY",
        solAmount: parseFloat(convert(600, "TRY", "SOL").toFixed(6)),
        usdAmount: parseFloat(convert(600, "TRY", "USD").toFixed(4)),
      },
      maxPassengers: 3,
      currentPassengers: 3,
      luggageCount: 2,
      departureTime: future3,
      createdAt: now.toISOString(),
      status: "OPEN",
    },
  ];
}

// ─── Default User Profile ─────────────────────────────────────────────────────
export function buildDefaultUserProfile(): UserProfile {
  return {
    id: "user_me",
    name: "Sen (Demo Kullanıcı)",
    avatar: "🧑‍💻",
    rating: 4.6,
    totalTrips: 7,
    badges: [
      {
        ...BADGE_LIBRARY.first_ride,
        unlockedAt: new Date(
          Date.now() - 7 * 24 * 60 * 60 * 1000
        ).toISOString(),
      },
    ],
    co2SavedKg: 12.6,
    leaderboardScore: calculateLeaderboardScore(7, 1, 4.6),
    leaderboardRank: 42,
    tier: "EXPLORER",
    solBalance: 4.25,
    kycVerified: false,
    licenseUploaded: false,
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
  };
}

// ─── Mock Leaderboard ─────────────────────────────────────────────────────────
export function buildMockLeaderboard(): import("@/types").LeaderboardEntry[] {
  return [
    {
      id: "ext_aarav",
      name: "Aarav Sharma",
      avatar: "🧑‍💼",
      rating: 4.9,
      totalTrips: 312,
      score: calculateLeaderboardScore(312, 8, 4.9),
      rank: 1,
      tier: "ELITE",
      co2SavedKg: 312 * 100 * 0.12,
      badges: 8,
    },
    {
      id: "ext_zeynep",
      name: "Zeynep Kaya",
      avatar: "👩‍💼",
      rating: 4.8,
      totalTrips: 187,
      score: calculateLeaderboardScore(187, 5, 4.8),
      rank: 8,
      tier: "ELITE",
      co2SavedKg: 187 * 50 * 0.12,
      badges: 5,
    },
    {
      id: "user_me",
      name: "Sen (Demo Kullanıcı)",
      avatar: "🧑‍💻",
      rating: 4.6,
      totalTrips: 7,
      score: calculateLeaderboardScore(7, 1, 4.6),
      rank: 42,
      tier: "EXPLORER",
      co2SavedKg: 12.6,
      badges: 1,
    },
    {
      id: "ext_kerem",
      name: "Kerem Demir",
      avatar: "👨‍🎒",
      rating: 4.7,
      totalTrips: 56,
      score: calculateLeaderboardScore(56, 3, 4.7),
      rank: 15,
      tier: "PRO",
      co2SavedKg: 56 * 30 * 0.12,
      badges: 3,
    },
  ].sort((a, b) => b.score - a.score);
}
