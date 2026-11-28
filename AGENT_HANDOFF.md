# AGENT_HANDOFF.md — SolRide Faz 1 Devir Belgesi

> Bu belge, token/kota dolması veya oturum kesilmesi durumunda projeyi devralan bir AI ajanının
> (Gemini 4 Hydrogen veya eşdeğeri) saniyeler içinde durumu kavraması için tasarlanmıştır.

---

## ⚡ Durum Özeti (28 Kasım 2026)

**FAZ 1 TAMAMLANDI VE BUILD DOĞRULANDI** — `npx tsc --noEmit` ve `npm run build` sıfır hatayla geçti; uygulama `npm run dev` ile çalışır durumda.

| Alan | Durum |
|------|-------|
| Node.js LTS & `npm install` | ✅ |
| `npx tsc --noEmit` & `npm run build` | ✅ |
| Next.js kurulum | ✅ |
| TypeScript tipleri | ✅ |
| React Context + localStorage | ✅ |
| Header + Sidebar + TabRouter | ✅ |
| Leaflet SSR-safe harita | ✅ |
| OSRM + Haversine fallback | ✅ |
| FindRide sekmesi | ✅ |
| CreateListing sekmesi | ✅ |
| ActiveTrip + GPS simülatörü | ✅ |
| History + Rozetler | ✅ |
| Leaderboard | ✅ |
| KYC formu | ✅ |
| ReserveModal | ✅ |
| RatingModal | ✅ |
| SosModal | ✅ |
| Mock veriler (3 ilan) | ✅ |
| README.md | ✅ |

---

## 🗂️ Kritik Dosyalar

| Dosya | Ne İçerir |
|-------|-----------|
| `src/types/index.ts` | Tüm TS type definitions |
| `src/lib/utils.ts` | Kur tablosu, formüller, mock data builders |
| `src/context/AppContext.tsx` | State management, reducer, localStorage I/O |
| `src/components/AppShell.tsx` | Root layout bileşeni |
| `src/components/Header.tsx` | Üst bar (rol switch, para birimi, demo butonları) |
| `src/components/tabs/ActiveTripTab.tsx` | GPS slider, escrow logic, SOS |
| `src/components/modals/ReserveModal.tsx` | Rezervasyon akışı, locked rate |

---

## 🔑 State Mimarisi

```
AppContext (useReducer)
├── user: UserProfile           ← Tek birleşik profil
├── activeRole: "passenger" | "driver"
├── selectedCurrency: Currency
├── listings: Listing[]
├── activeTrip: ActiveTrip | null
├── completedTrips: CompletedTrip[]
├── leaderboard: LeaderboardEntry[]
├── rates: ExchangeRates         ← Mevcut kur (fallback: BASE_RATES)
├── activeSidebarTab: SidebarTab
├── reserveModalListingId: string | null  ← UI only, not persisted
├── ratingModalTripId: string | null      ← UI only, not persisted
└── sosModalActive: boolean               ← UI only, not persisted
```

**localStorage key:** `solride_v1`  
UI state (modaller) localStorage'a yazılmaz.

---

## 📐 İş Mantığı Özeti

### Fiyat Dönüşüm Zinciri
```
amount (source currency)
  → ÷ BASE_RATES[source]  → USD
  → × BASE_RATES[target]  → target currency
```

### Escrow Akışı
```
RESERVE_LISTING dispatch
  → escrowStatus: "LOCKED"
  → lockedRates = { ...currentRates, lockedAt: now }
  → activeTrip oluşturulur
  → activeSidebarTab = "active"

UPDATE_GPS_DISTANCE (dist ≤ 100)
  → escrowStatus: "RELEASED_TO_DRIVER" (otomatik)
  → SET_RATING_MODAL dispatch (kullanıcı tetikler)

COMPLETE_TRIP dispatch
  → commission = price.sol × 0.15
  → userCashback = price.sol × TIER_CONFIG[tier].cashbackRate
  → CO2 += distKm × 0.12
  → badges += location-based + achievement badges
  → score = (trips×10) + (badges×25) + round(rating×5)
  → activeTrip = null
  → activeSidebarTab = "history"

ACTIVATE_SOS
  → escrowStatus: "FROZEN_DISPUTE"
  → sosModalActive: true
```

---

## 🚀 FAZ 2 Başlangıç Noktaları

### 1. Wallet Adapter Kurulumu

```bash
npm install @solana/wallet-adapter-react @solana/wallet-adapter-react-ui @solana/wallet-adapter-wallets @solana/web3.js
```

Değiştirilecek dosya: `src/app/layout.tsx`
```tsx
// AppProvider içine WalletContextProvider sar:
<WalletContextProvider network="devnet">
  <AppProvider>{children}</AppProvider>
</WalletContextProvider>
```

Değiştirilecek dosya: `src/components/Header.tsx`
```tsx
// "Demo Cüzdan Bağlı" div'ini şununla değiştir:
<WalletMultiButton />
```

### 2. Anchor Escrow Program (Devnet)

Değiştirilecek dosya: `src/context/AppContext.tsx`  
Hedef action: `RESERVE_LISTING`
```typescript
// Bu satırın yerine:
// listing → status: "RESERVED" (sadece state)

// Bunu ekle:
import { Program, AnchorProvider } from "@project-serum/anchor";
const program = new Program(IDL, PROGRAM_ID, provider);
const escrowTx = await program.methods
  .lockEscrow(new BN(listing.price.solAmount * LAMPORTS_PER_SOL))
  .accounts({ ... })
  .rpc();
```

### 3. Pyth Oracle Entegrasyonu (Gerçek Kur)

Değiştirilecek dosya: `src/lib/utils.ts`  
`BASE_RATES` sabitini dinamikleştir:
```typescript
// fetchLiveRates() fonksiyonu ekle
// Pyth: https://pyth.network/developers
// Fallback olarak BASE_RATES kalsın
```

---

## 🐛 Bilinen Sınırlamalar (Faz 1)

1. **OSRM Rate Limit:** Çok hızlı ardışık çağrılarda rate limit verebilir → Haversine fallback devreye girer (normal)
2. **Leaflet CSS import:** `globals.css`'de `@import "leaflet/dist/leaflet.css"` satırı bazı Next.js versiyonlarında uyarı verebilir → `import "leaflet/dist/leaflet.css"` satırını `MapViewInner.tsx`'e taşıyarak çözülebilir
3. **GPS Simülatörü:** Gerçek GPS değil — Faz 2'de `navigator.geolocation.watchPosition` ile değiştirilecek
4. **Escrow:** Gerçek blockchain işlemi değil — Faz 2'de Anchor program çağrısı ile değiştirilecek
5. **KYC:** Simülasyon — Faz 3'te Civic veya Worldcoin ile değiştirilecek

---

## 📦 Bağımlılık Versiyonları

```json
{
  "next": "14.2.5",
  "react": "^18",
  "leaflet": "^1.9.4",
  "react-leaflet": "^4.2.1",
  "lucide-react": "^0.400.0",
  "tailwindcss": "^3.4.1",
  "typescript": "^5"
}
```

---

## 🔧 Hızlı Test Senaryosu

1. `npm run dev` → `http://localhost:3000`
2. Para birimi: TRY seç
3. "Yolculuk Bul" sekmesi → Aarav Sharma'nın (₹2400 INR) ilanını gör → TRY karşılığını kontrol et
4. "Escrow ile Rezerve Et" → Modal'da yolcu sayısı seç → Onayla
5. "Aktif Yolculuk" sekmesi → Slider'ı sağa çek → "Hedefe Yaklaştır" tıkla
6. Rating modal açılır → Değerlendir
7. "Geçmiş" sekmesi → Tamamlanan sefer + rozet gör
8. "Demo: +Sürücü" butonu → Yeni Hintli ilan eklenir
9. "Sıfırla" → Tüm veriler factory reset

---

*Bu belge SolRide Faz 1 tamamlanmasında oluşturulmuş ve build doğrulaması sonrasında güncellenmiştir — 28 Kasım 2026*
