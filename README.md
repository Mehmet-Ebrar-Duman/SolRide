# SolRide — Decentralized Ridesharing on Solana

> **FAZ 1 — Çekirdek Mimari, Harita, Çoklu Para Birimi, Çift Yönlü İlan & GPS Geofence Escrow Simülasyonu**

---

## 🚀 Hızlı Başlangıç

```bash
# 1. Node.js 18+ yükleyin: https://nodejs.org
# 2. Proje dizinine gidin
cd "GÜLE GÜLE---Dev3 pack projesi"

# 3. Bağımlılıkları yükleyin
npm install

# 4. Geliştirme sunucusunu başlatın
npm run dev

# 5. Tarayıcıda açın
# http://localhost:3000
```

---

## 📁 Klasör Yapısı

```
src/
├── app/
│   ├── layout.tsx          # Root layout (AppProvider wrapper, metadata)
│   ├── page.tsx            # Ana sayfa → <AppShell />
│   └── globals.css         # Tailwind + Leaflet overrides + animasyonlar
├── types/
│   └── index.ts            # Tüm TypeScript type tanımları
├── lib/
│   └── utils.ts            # Yardımcı fonksiyonlar, kur tabloları, mock data
├── context/
│   └── AppContext.tsx       # React Context + useReducer + localStorage
└── components/
    ├── AppShell.tsx         # Ana layout wrapper
    ├── Header.tsx           # Üst bar (logo, rol, para birimi, demo, cüzdan)
    ├── Sidebar.tsx          # Sol kenar çubuğu (6 sekme)
    ├── TabContent.tsx       # Sekme router
    ├── map/
    │   ├── MapView.tsx      # Dynamic import wrapper (SSR koruması)
    │   └── MapViewInner.tsx # Gerçek Leaflet harita bileşeni
    ├── tabs/
    │   ├── FindRideTab.tsx      # İlan listesi + harita
    │   ├── CreateListingTab.tsx # İlan oluşturma formu + OSRM
    │   ├── ActiveTripTab.tsx    # Aktif yolculuk + GPS simülatörü + SOS
    │   ├── HistoryTab.tsx       # Geçmiş seferler + rozetler
    │   ├── LeaderboardTab.tsx   # Liderlik tablosu + tier bilgisi
    │   └── KycTab.tsx           # Araç formu + KYC simülasyonu
    └── modals/
        ├── ReserveModal.tsx     # Rezervasyon + yolcu sayısı seçimi
        ├── RatingModal.tsx      # 5 yıldız değerlendirme + finans özeti
        └── SosModal.tsx         # Acil durum + güvenlik kartı
```

---

## 🗄️ localStorage Veri Şemaları

**Anahtar:** `solride_v1`

```typescript
{
  user: UserProfile         // Kullanıcı profili
  activeRole: "passenger" | "driver"
  selectedCurrency: "TRY" | "INR" | "USD" | "EUR" | "SOL"
  listings: Listing[]       // Tüm ilanlar (açık/rezerve/tamamlandı)
  activeTrip: ActiveTrip | null
  completedTrips: CompletedTrip[]
  leaderboard: LeaderboardEntry[]
  rates: ExchangeRates      // Kur tablosu
}
```

**UserProfile şeması:**
```typescript
{
  id: string
  name: string
  avatar: string            // emoji
  rating: number            // 0–5
  totalTrips: number
  badges: Badge[]           // { id, name, emoji, description, unlockedAt, type }
  co2SavedKg: number        // distanceKm * 0.12
  leaderboardScore: number  // (trips*10) + (badges*25) + round(rating*5)
  leaderboardRank: number
  tier: "ELITE"|"PRO"|"EXPLORER"|"STANDARD"
  solBalance: number
  vehicle?: { brand, model, plate, seats, year }
  kycVerified: boolean
  licenseUploaded: boolean
  createdAt: string         // ISO 8601
}
```

---

## ⚙️ İş Kuralları (Faz 1)

| Kural | Değer |
|-------|-------|
| Platform komisyonu | %15 sabit |
| Karbon tasarrufu | `distanceKm × 0.12 kg` |
| Leaderboard puanı | `(trips×10) + (badges×25) + round(rating×5)` |
| Elit cashback | %5 + ◎0.1/ay |
| Pro cashback | %3 + ◎0.01/ay |
| Kaşif cashback | %1.5 + ◎0.001/ay |
| Standart | %0 + ◎0/ay |
| GPS Escrow tetik | ≤100m → `RELEASED_TO_DRIVER` |
| SOS Escrow durumu | `FROZEN_DISPUTE` |

**Kur Tablosu (Fallback):**
- 1 USD = 34.50 TRY = 84.00 INR = 0.92 EUR = 0.0055 SOL

---

## 🧪 TypeScript Build

```bash
# Sadece tip denetimi
npm run typecheck

# Full build
npm run build
```

---

## 🗺️ Teknik Notlar

### Harita (Leaflet)
- SSR hatası önlemek için `MapView.tsx` → `dynamic(() => import(...), { ssr: false })`
- Marker ikonları: `L.divIcon()` ile CSS tabanlı custom SVG-less ikonlar (broken image yok)
- Tile: OpenStreetMap CDN (dark-filter CSS ile)

### OSRM Rota API
- `https://router.project-osrm.org/route/v1/driving/{lng},{lat};{lng},{lat}`
- Timeout: 6 saniye
- Fallback: Haversine × 1.25

### localStorage Kalıcılık
- Her state değişiminde `useEffect` ile otomatik kayıt
- UI state (modaller) kayıt dışı bırakıldı
- Sayfa yenilemede `loadFromStorage()` ile geri yükleme

---

## 📋 FAZ 1 Tamamlanan Özellikler

- [x] Next.js 14 App Router + TypeScript + Tailwind
- [x] Dark Web3 tema (#0B0F19 / #9945FF / #14F195)
- [x] Tek birleşik kullanıcı profili
- [x] 5 para birimi desteği (TRY, INR, USD, EUR, SOL)
- [x] Sabit kur kilidi (Locked Rate) sistemi
- [x] OSRM rota + Haversine fallback
- [x] Çift yönlü ilan (DRIVER_OFFER + PASSENGER_REQUEST)
- [x] Grup rezervasyonu + yolcu sayısı seçimi
- [x] 3 başlangıç mock ilanı (Hindistan, Türkiye x2)
- [x] GPS Geofence Escrow simülatörü (100m)
- [x] SOS acil durum + güvenlik kartı
- [x] Karşılıklı 5 yıldız değerlendirme
- [x] Mekan rozetleri (Taj Mahal, Assos, SAW, Delhi)
- [x] CO₂ tasarrufu hesaplama
- [x] Liderlik tablosu + tier sistemi
- [x] Araç/Ehliyet/KYC formu (simülasyon)
- [x] localStorage kalıcılık
- [x] Demo butonları (sürücü/yolcu ilan ekleme, sıfırlama)
- [x] Leaflet SSR fix (dynamic import)

---

## 🔜 FAZ 2 — Solana Devnet Entegrasyonu

**Entegrasyon Noktaları:**

1. **Wallet Adapter** (`src/components/Header.tsx`)
   ```tsx
   // Şu an: Demo <div> bileşeni
   // Hedef: @solana/wallet-adapter-react + WalletMultiButton
   ```

2. **Escrow Program** (`src/context/AppContext.tsx` — `RESERVE_LISTING` action)
   ```tsx
   // Şu an: State güncellemesi
   // Hedef: await program.methods.lockEscrow(listingId, amountSOL).rpc()
   ```

3. **Release Trigger** (`UPDATE_GPS_DISTANCE` ≤100m)
   ```tsx
   // Hedef: await program.methods.releaseEscrow(tripId).rpc()
   ```

4. **Real-time Kur** (`src/lib/utils.ts` — `BASE_RATES`)
   ```tsx
   // Hedef: Pyth Network oracle / CoinGecko API
   ```

---

## 🔜 FAZ 3 — Zenginleştirme

- Geçmiş: Leaflet route replay (animasyonlu)
- Liderlik: Haftalık/aylık filtreler
- NFT rozetler (Metaplex)
- Gerçek KYC (Civic / Worldcoin)
- Push bildirimleri (WebSocket)
- Multi-driver grup seferi
- Fiyat müzakeresi (counter-offer)
