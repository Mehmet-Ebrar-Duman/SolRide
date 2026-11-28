import {
  Badge,
  Coordinates,
  Coupon,
  Currency,
  ExchangeRates,
  ExternalUserProfile,
  LeaderboardEntry,
  Listing,
  PriceInfo,
  Review,
  UserProfile,
  UserTier,
} from "@/types";

// ─── Exchange Rates ──────────────────────────────────────────────────────────
// 1 USD = X units of each currency
export const BASE_RATES: ExchangeRates = {
  USD: 1,
  TRY: 34.5,
  INR: 84.0,
  EUR: 0.92,
  SOL: 0.0055, // 1 USD = 0.0055 SOL → 1 SOL ≈ 181.81 USD
};

export const CURRENCIES: Currency[] = ["TRY", "INR", "USD", "EUR", "SOL"];

export const CURRENCY_SYMBOLS: Record<Currency, string> = {
  USD: "$",
  TRY: "₺",
  INR: "₹",
  EUR: "€",
  SOL: "◎",
};

export const CURRENCY_NAMES: Record<Currency, string> = {
  USD: "US Dollar",
  TRY: "Turkish lira",
  INR: "Indian rupee",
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
  const usdAmount = from === "USD" ? amount : amount / rates[from];
  return to === "USD" ? usdAmount : usdAmount * rates[to];
}

/** Format currency amount for display with tabular-friendly locale output. */
export function formatCurrency(
  amount: number,
  currency: Currency,
  rates: ExchangeRates = BASE_RATES
): string {
  const digits = currency === "SOL" ? 4 : 2;
  const formatted = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(Number.isFinite(amount) ? amount : 0);
  return `${CURRENCY_SYMBOLS[currency]}${formatted}`;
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

export function formatNumber(value: number, digits = 0): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(Number.isFinite(value) ? value : 0);
}

export function formatCompact(value: number): string {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(Number.isFinite(value) ? value : 0);
}

export function formatDistance(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${formatNumber(km, km < 10 ? 1 : 0)} km`;
}

export function formatDuration(minutes: number): string {
  const rounded = Math.round(minutes);
  const h = Math.floor(rounded / 60);
  const m = rounded % 60;
  if (h <= 0) return `${m} min`;
  return `${h} hr ${m.toString().padStart(2, "0")} min`;
}

export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDateShort(iso: string): string {
  const d = new Date(iso);
  const today = new Date();
  if (d.toDateString() === today.toDateString()) return "Today";
  return d.toLocaleDateString("en-US", { day: "2-digit", month: "short" });
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-US", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDateLong(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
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
    icon: string;
    description: string;
  }
> = {
  ELITE: {
    label: "Elite",
    color: "#765c29",
    cashbackRate: 0.05,
    monthlyRewardSOL: 0.1,
    minRank: 1,
    maxRank: 10,
    icon: "crown",
    description: "Top 10 · highest rewards",
  },
  PRO: {
    label: "Pro",
    color: "#4b6a65",
    cashbackRate: 0.03,
    monthlyRewardSOL: 0.01,
    minRank: 11,
    maxRank: 100,
    icon: "zap",
    description: "Top 100 · higher cashback",
  },
  EXPLORER: {
    label: "Explorer",
    color: "#285776",
    cashbackRate: 0.015,
    monthlyRewardSOL: 0.001,
    minRank: 101,
    maxRank: 1000,
    icon: "compass",
    description: "Top 1,000 · explorer rewards",
  },
  STANDARD: {
    label: "Standard",
    color: "#A1A1AA",
    cashbackRate: 0,
    monthlyRewardSOL: 0,
    minRank: 1001,
    maxRank: Number.POSITIVE_INFINITY,
    icon: "circle",
    description: "Ranks 1,001 and below · standard access",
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
  const driverCashback = driverNet * TIER_CONFIG[driverTier].cashbackRate;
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
export interface RouteInfo {
  distanceKm: number;
  durationMin: number;
  points: [number, number][];
  estimated: boolean;
}

export async function getRouteInfo(
  origin: Coordinates,
  destination: Coordinates
): Promise<RouteInfo> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6000);
  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${origin.lng},${origin.lat};${destination.lng},${destination.lat}?overview=full&geometries=geojson`;
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error("OSRM error");
    const data = await res.json();
    if (data.code !== "Ok" || !data.routes?.[0]) throw new Error("No route");
    const route = data.routes[0];
    return {
      distanceKm: route.distance / 1000,
      durationMin: Math.max(1, Math.round(route.duration / 60)),
      points: route.geometry.coordinates.map(([lng, lat]: [number, number]) => [lat, lng]),
      estimated: false,
    };
  } catch {
    // Haversine fallback × 1.25
    const straightKm = haversineKm(origin, destination);
    const distanceKm = straightKm * 1.25;
    const durationMin = Math.round((distanceKm / 60) * 60); // assume 60 km/h avg
    return {
      distanceKm,
      durationMin,
      points: [[origin.lat, origin.lng], [destination.lat, destination.lng]],
      estimated: true,
    };
  } finally {
    clearTimeout(timeout);
  }
}

// ─── Badge Library ───────────────────────────────────────────────────────────
export const BADGE_LIBRARY: Record<string, Omit<Badge, "unlockedAt">> = {
  taj_mahal: {
    id: "taj_mahal",
    name: "Taj Mahal Explorer",
    icon: "landmark",
    description: "You earned the Taj Mahal badge by completing the Agra route.",
    type: "location",
    accent: "amber",
  },
  delhi_airport: {
    id: "delhi_airport",
    name: "IGI Airport",
    icon: "plane",
    description: "You completed a ride to New Delhi's airport.",
    type: "location",
    accent: "sky",
  },
  assos: {
    id: "assos",
    name: "Assos Ancient Harbor",
    icon: "anchor",
    description: "You completed the Aegean route to Assos Ancient Harbor.",
    type: "location",
    accent: "emerald",
  },
  sabiha: {
    id: "sabiha",
    name: "Sabiha Gokcen",
    icon: "plane",
    description: "You completed a transfer to Sabiha Gokcen Airport.",
    type: "location",
    accent: "violet",
  },
  troya: {
    id: "troya",
    name: "Troy",
    icon: "castle",
    description: "You completed a ride to the ancient city of Troy.",
    type: "location",
    accent: "amber",
  },
  bosphorus: {
    id: "bosphorus",
    name: "Bosphorus",
    icon: "waves",
    description: "You completed a ride along the Bosphorus.",
    type: "location",
    accent: "sky",
  },
  cappadocia: {
    id: "cappadocia",
    name: "Cappadocia",
    icon: "mountain",
    description: "You completed the route to Goreme in Cappadocia.",
    type: "location",
    accent: "amber",
  },
  ephesus: {
    id: "ephesus",
    name: "Ancient Ephesus",
    icon: "landmark",
    description: "You completed a ride to ancient Ephesus.",
    type: "location",
    accent: "violet",
  },
  first_ride: {
    id: "first_ride",
    name: "First Ride",
    icon: "route",
    description: "You completed your first ride on SolRide.",
    type: "achievement",
    accent: "emerald",
  },
  eco_hero: {
    id: "eco_hero",
    name: "Eco Hero",
    icon: "leaf",
    description: "Your estimated CO₂ savings reached 10 kg.",
    type: "achievement",
    accent: "emerald",
  },
  five_star: {
    id: "five_star",
    name: "Five Stars",
    icon: "star",
    description: "You received a five-star rating from the other participant.",
    type: "achievement",
    accent: "amber",
  },
  road_warrior: {
    id: "road_warrior",
    name: "Road Warrior",
    icon: "milestone",
    description: "You completed 10 rides.",
    type: "achievement",
    accent: "violet",
  },
  elite_tier: {
    id: "elite_tier",
    name: "Elite Member",
    icon: "crown",
    description: "You reached the top 10 on the leaderboard.",
    type: "tier",
    accent: "amber",
  },
  globe_trotter: {
    id: "globe_trotter",
    name: "Across Borders",
    icon: "globe",
    description: "You completed rides in different countries.",
    type: "achievement",
    accent: "sky",
  },
};

export function normalizeSearchText(value: string): string {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/\u0131/g, "i");
}

export function badgeForDestination(label: string): Badge {
  const value = normalizeSearchText(label);
  const now = new Date().toISOString();
  if (value.includes("agra") || value.includes("taj"))
    return { ...BADGE_LIBRARY.taj_mahal, unlockedAt: now };
  if (value.includes("delhi") || value.includes("igi"))
    return { ...BADGE_LIBRARY.delhi_airport, unlockedAt: now };
  if (value.includes("assos"))
    return { ...BADGE_LIBRARY.assos, unlockedAt: now };
  if (value.includes("sabiha") || value.includes("saw"))
    return { ...BADGE_LIBRARY.sabiha, unlockedAt: now };
  if (value.includes("troy") || value.includes("truva"))
    return { ...BADGE_LIBRARY.troya, unlockedAt: now };
  if (value.includes("bogaz") || value.includes("bosphorus"))
    return { ...BADGE_LIBRARY.bosphorus, unlockedAt: now };
  if (value.includes("cappadocia") || value.includes("kapadokya") || value.includes("goreme"))
    return { ...BADGE_LIBRARY.cappadocia, unlockedAt: now };
  if (value.includes("ephesus") || value.includes("efes") || value.includes("selcuk"))
    return { ...BADGE_LIBRARY.ephesus, unlockedAt: now };
  return {
    id: "place:" + label.trim().toLocaleLowerCase("en-US"),
    name: label,
    icon: "MapPin",
    description: "You completed your first ride to this destination.",
    type: "location",
    accent: "violet",
    unlockedAt: now,
  };
}

// ─── Mock External Users ──────────────────────────────────────────────────────
export const MOCK_EXTERNAL_USERS: ExternalUserProfile[] = [
  {
    id: "ext_aarav",
    name: "Aarav Sharma",
    avatar: "AS",
    rating: 4.9,
    totalTrips: 312,
    kycVerified: true,
    tier: "ELITE",
    vehicle: {
      brand: "Tata",
      model: "Nexon EV",
      plate: "DL 3C AB 1234",
      seats: 4,
      year: 2023,
      color: "Deep Forest",
      fuel: "electric",
    },
  },
  {
    id: "ext_zeynep",
    name: "Zeynep Kaya",
    avatar: "ZK",
    rating: 4.8,
    totalTrips: 187,
    kycVerified: true,
    tier: "PRO",
    vehicle: {
      brand: "Renault",
      model: "Megane E-Tech",
      plate: "17 TR 456",
      seats: 3,
      year: 2022,
      color: "Slate Grey",
      fuel: "hybrid",
    },
  },
  {
    id: "ext_kerem",
    name: "Kerem Demir",
    avatar: "KD",
    rating: 4.7,
    totalTrips: 56,
    kycVerified: true,
    tier: "EXPLORER",
  },
  {
    id: "ext_elif",
    name: "Elif Yildiz",
    avatar: "EY",
    rating: 4.9,
    totalTrips: 240,
    kycVerified: true,
    tier: "ELITE",
    vehicle: {
      brand: "Tesla",
      model: "Model 3",
      plate: "34 EL 1903",
      seats: 4,
      year: 2024,
      color: "Midnight Silver",
      fuel: "electric",
    },
  },
  {
    id: "ext_rohan",
    name: "Rohan Mehta",
    avatar: "RM",
    rating: 4.6,
    totalTrips: 98,
    kycVerified: true,
    tier: "PRO",
    vehicle: {
      brand: "Hyundai",
      model: "Creta",
      plate: "MH 02 BX 7788",
      seats: 4,
      year: 2023,
      color: "Polar White",
      fuel: "petrol",
    },
  },
];

// ─── Preset Locations ─────────────────────────────────────────────────────────
export const PRESET_LOCATIONS: Coordinates[] = [
  { lat: 28.5562, lng: 77.1, label: "New Delhi IGI Airport" },
  { lat: 27.1751, lng: 78.0421, label: "Taj Mahal, Agra" },
  { lat: 19.0896, lng: 72.8656, label: "Mumbai CSMIA" },
  { lat: 18.5204, lng: 73.8567, label: "Pune Station" },
  { lat: 40.1472, lng: 26.4047, label: "Canakkale Ferry Pier" },
  { lat: 39.4886, lng: 26.3426, label: "Assos Ancient Harbor" },
  { lat: 39.9574, lng: 26.2389, label: "Ancient Troy" },
  { lat: 40.9933, lng: 29.0251, label: "Kadikoy Ferry Pier, Istanbul" },
  { lat: 40.898, lng: 29.3092, label: "Sabiha Gokcen Airport" },
  { lat: 41.0082, lng: 28.9784, label: "Sultanahmet, Istanbul" },
  { lat: 41.0422, lng: 29.0094, label: "Besiktas, Istanbul" },
  { lat: 38.6431, lng: 34.8289, label: "Goreme, Cappadocia" },
  { lat: 37.9395, lng: 27.3417, label: "Ancient Ephesus" },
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
  const minUSD = distanceKm * 0.1;
  const maxUSD = distanceKm * 0.2;
  const suggestedUSD = distanceKm * 0.15;
  const digits = currency === "SOL" ? 6 : 2;
  return {
    min: parseFloat(convert(minUSD, "USD", currency, rates).toFixed(digits)),
    max: parseFloat(convert(maxUSD, "USD", currency, rates).toFixed(digits)),
    suggested: parseFloat(
      convert(suggestedUSD, "USD", currency, rates).toFixed(digits)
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
      notes: "Quiet ride with air conditioning and room for luggage.",
    },
    {
      id: "listing_002",
      type: "DRIVER_OFFER",
      driverId: "ext_zeynep",
      driverProfile: MOCK_EXTERNAL_USERS[1],
      origin: { lat: 40.1472, lng: 26.4047, label: "Canakkale Ferry Pier" },
      destination: {
        lat: 39.4886,
        lng: 26.3426,
        label: "Assos Ancient Harbor",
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
      notes: "Scenic route along the Aegean coast.",
    },
    {
      id: "listing_003",
      type: "PASSENGER_REQUEST",
      passengerId: "ext_kerem",
      passengerProfile: MOCK_EXTERNAL_USERS[2],
      origin: {
        lat: 40.9933,
        lng: 29.0251,
        label: "Kadikoy Ferry Pier, Istanbul",
      },
      destination: {
        lat: 40.898,
        lng: 29.3092,
        label: "Sabiha Gokcen Airport",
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
      notes: "Three passengers with two bags. We need to make a flight.",
    },
  ];
}

// ─── Default User Profile ─────────────────────────────────────────────────────
export function buildDefaultUserProfile(): UserProfile {
  return {
    id: "user_me",
    name: "You",
    avatar: "SY",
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
    tier: "PRO",
    solBalance: 4.25,
    kycVerified: false,
    licenseUploaded: false,
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
  };
}

// ─── Mock Leaderboard ─────────────────────────────────────────────────────────
const HIGH_NAMES = [
  "Aarav Sharma",
  "Elif Yildiz",
  "Zeynep Kaya",
  "Rohan Mehta",
  "Mei Lin",
  "Lucas Moreau",
  "Sofia Rossi",
  "Kenji Tanaka",
  "Amara Okafor",
  "Noah Williams",
  "Priya Nair",
  "Emre Sahin",
  "Elena Petrova",
  "Omar Haddad",
  "Isabella Costa",
  "Liam O'Connor",
  "Aylin Celik",
  "Mateo García",
  "Ananya Rao",
  "Jonas Weber",
  "Nadia Rahman",
  "Theo Laurent",
  "Hana Kim",
  "Diego Alvarez",
  "Freya Nielsen",
  "Yusuf Aydin",
  "Clara Schmidt",
  "Arjun Kapoor",
  "Leila Hosseini",
  "Marco Bianchi",
  "Selin Koc",
  "David Chen",
  "Nour El-Sayed",
  "Erik Johansson",
  "Merve Arslan",
  "Rahul Verma",
  "Julia Novak",
  "Kaan Ozturk",
  "Sara Lindqvist",
  "Aditya Joshi",
  "Lina Haddad",
];

const LOW_NAMES = [
  "Burak Yilmaz",
  "Neha Gupta",
  "Tom Baker",
  "Alina Popescu",
  "Can Demir",
  "Fatima Zahra",
  "Oliver Smith",
  "Irem Aksoy",
  "Vikram Singh",
  "Chloe Dubois",
  "Hakan Yildiz",
  "Maya Patel",
  "Felix Wagner",
  "Deniz Kurt",
  "Sara Ahmed",
  "Leo Martin",
  "Ece Yalcin",
  "Ravi Kumar",
  "Nora Jensen",
];

function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function buildMockLeaderboard(user?: UserProfile): LeaderboardEntry[] {
  const entries: LeaderboardEntry[] = [];

  HIGH_NAMES.forEach((name, i) => {
    const score = 3200 - i * 75;
    const totalTrips = Math.max(4, Math.round(score / 14));
    const badges = Math.max(1, Math.round(score / 320));
    entries.push({
      id: `ext_lb_${i}`,
      name,
      avatar: initials(name),
      rating: parseFloat((4.1 + ((i * 7) % 9) / 10).toFixed(1)),
      totalTrips,
      score,
      rank: 0,
      tier: "STANDARD",
      co2SavedKg: parseFloat((totalTrips * 28 * 0.12).toFixed(1)),
      badges,
    });
  });

  LOW_NAMES.forEach((name, i) => {
    const score = 110 - i * 3;
    const totalTrips = Math.max(2, Math.round(score / 14));
    entries.push({
      id: `ext_lb_low_${i}`,
      name,
      avatar: initials(name),
      rating: parseFloat((4.0 + ((i * 3) % 8) / 10).toFixed(1)),
      totalTrips,
      score,
      rank: 0,
      tier: "STANDARD",
      co2SavedKg: parseFloat((totalTrips * 22 * 0.12).toFixed(1)),
      badges: Math.max(0, Math.round(score / 300)),
    });
  });

  const profile = user ?? buildDefaultUserProfile();
  entries.push({
    id: profile.id,
    name: profile.name,
    avatar: profile.avatar,
    rating: profile.rating,
    totalTrips: profile.totalTrips,
    score: profile.leaderboardScore,
    rank: 0,
    tier: profile.tier,
    co2SavedKg: profile.co2SavedKg,
    badges: profile.badges.length,
  });

  return entries
    .sort((a, b) => b.score - a.score)
    .map((entry, index) => {
      const rank = index + 1;
      return { ...entry, rank, tier: getTierByRank(rank) };
    });
}

// ─── Coupons ──────────────────────────────────────────────────────────────────
export const COUPON_LIBRARY: Coupon[] = [
  {
    id: "coupon_kaffein",
    brand: "Kaffein",
    title: "Coffee Shop",
    description: "Use the QR code for a discount on any hot drink.",
    discount: "20%",
    code: "SOLRIDE20",
    minBadges: 2,
    icon: "coffee",
    accent: "amber",
  },
  {
    id: "coupon_voltway",
    brand: "Voltway",
    title: "EV Charging & Fuel",
    description: "One-time discount at participating stations.",
    discount: "10%",
    code: "VOLT10",
    minBadges: 2,
    minRank: 100,
    icon: "zap",
    accent: "emerald",
  },
  {
    id: "coupon_skypass",
    brand: "SkyPass",
    title: "Airport Transfer",
    description: "Discount on your next airport transfer.",
    discount: "15%",
    code: "FLY15",
    minBadges: 6,
    icon: "plane",
    accent: "sky",
  },
  {
    id: "coupon_lounge",
    brand: "Anatolia Lounge",
    title: "Elite Lounge Access",
    description: "Lounge access for two for riders in the top 10.",
    discount: "2×",
    code: "LOUNGE2",
    minBadges: 8,
    minRank: 10,
    icon: "armchair",
    accent: "violet",
  },
  {
    id: "coupon_taj",
    brand: "Taj Routes",
    title: "Guided Tour",
    description: "Guided tour for riders who earn the Taj Mahal badge.",
    discount: "%25",
    code: "TAJ25",
    minBadges: 1,
    icon: "landmark",
    accent: "amber",
  },
  {
    id: "coupon_ecogrid",
    brand: "EcoGrid",
    title: "Carbon Credit",
    description: "Bonus carbon credit with the Eco Hero badge.",
    discount: "0.005 SOL",
    code: "ECO5",
    minBadges: 3,
    icon: "leaf",
    accent: "emerald",
  },
];

export function getUnlockedCoupons(
  badgeCount: number,
  rank: number
): { coupon: Coupon; unlocked: boolean }[] {
  return COUPON_LIBRARY.map((coupon) => ({
    coupon,
    unlocked:
      badgeCount >= coupon.minBadges &&
      (coupon.minRank === undefined || rank <= coupon.minRank),
  }));
}

// ─── Reviews ──────────────────────────────────────────────────────────────────
export const MOCK_REVIEWS: Review[] = [
  {
    id: "review_1",
    author: "Zeynep Kaya",
    avatar: "ZK",
    role: "driver",
    rating: 5,
    text: "Communication was clear throughout the ride, and the driver helped with my bags. I would ride with them again.",
    date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "review_2",
    author: "Kerem Demir",
    avatar: "KD",
    role: "passenger",
    rating: 5,
    text: "The driver arrived on time and the car was clean. The escrow process made payment straightforward.",
    date: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "review_3",
    author: "Elif Yildiz",
    avatar: "EY",
    role: "driver",
    rating: 4,
    text: "Great conversation, and we reached the destination without any trouble.",
    date: new Date(Date.now() - 16 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "review_4",
    author: "Rohan Mehta",
    avatar: "RM",
    role: "passenger",
    rating: 5,
    text: "Cashback showed up right after the ride in the demo. The escrow flow was easy to follow.",
    date: new Date(Date.now() - 24 * 24 * 60 * 60 * 1000).toISOString(),
  },
];
