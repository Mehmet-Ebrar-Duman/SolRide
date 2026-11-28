# SolRide — Solana'da Decentralized Ridesharing

SolRide, Solana Devnet escrow'u, çift taraflı cashback ekonomisi ve oyunlaştırılmış mekân rozetleriyle çalışan küresel ölçekli bir Web3 paylaşımlı yolculuk platformudur. Bu depo, **Faz 2** (Solana cüzdan + escrow) ve **Faz 3** (KYC, konum rozetleri, marka kuponları, liderlik ekonomisi) özelliklerini içeren tam UI/UX yeniden yapımını barındırır.

> Demo odaklıdır: Cüzdan bağlı değilken bile tüm akışlar gerçekçi bir demo işlem imzasıyla kesintisiz çalışır. Veriler tarayıcıdaki `localStorage` üzerinde saklanır.

---

## İçindekiler

- [Öne çıkan özellikler](#öne-çıkan-özellikler)
- [Ekran görüntüsü akışı](#ekran-görüntüsü-akışı)
- [Teknoloji yığını](#teknoloji-yığını)
- [Kurulum](#kurulum)
- [Ortam değişkenleri](#ortam-değişkenleri)
- [Demo senaryoları](#demo-senaryoları)
- [İş kuralları](#iş-kuralları)
- [Klasör yapısı](#klasör-yapısı)
- [GitHub'a yükleme](#githuba-yükleme)
- [Vercel'e dağıtım](#vercele-dağıtım)
- [Bilinen notlar](#bilinen-notlar)

---

## Öne çıkan özellikler

### Tasarım sistemi
- Obsidyen `#09090B` zemin, `#111114` / `#18181B` yüzeyler ve `rgba(255,255,255,0.08)` saç teli kenarlıklar.
- Solana zümrütü `#14F195`, indigo-violet `#8B5CF6` ve altın `#F5C451` vurguları.
- **Plus Jakarta Sans** başlık/gövde, **JetBrains Mono + `tabular-nums`** fiyat, mesafe, cüzdan adresi ve SOL bakiyeleri için.
- Framer Motion geçişleri, spotlight kartlar, cam efektli harita kontrolleri, özel SVG rozetler ve baş harf avatarları.
- Emoji yok; tüm ikonlar `lucide-react` ve özel SVG bileşenleri.
- CartoDB **Dark Matter** harita karoları, nabız atan özel pinler, zümrüt rota çizgisi ve 100 m geofence dairesi.

### Altı ana sekme
| Sekme | İçerik |
| --- | --- |
| **Yolculuk Bul** | Sürücü ilanları + yolcu talepleri, arama, filtre, harita önizleme, escrow ile rezervasyon |
| **İlan Oluştur** | Rol bazlı ilan formu, OSRM rota hesabı, adil yakıt paylaşım aralığı, koltuk/bagaj seçimi |
| **Aktif Yolculuk** | Escrow durumu, kilitli kur, canlı GPS geofence simülatörü, SOS, komisyon/cashback dökümü |
| **Geçmiş & Rozetler** | Profil özeti, tamamlanan yolculuklar, rozet vitrini, marka kuponları, yorumlar |
| **Liderlik** | Podyum, sıralama tablosu, skor formülü, seviye ödülleri, sezon geri sayımı |
| **Araç & KYC** | Araç/ehliyet formu, tek tıkla KYC doğrulama, dijital sürücü kartı |

### Web3 / Solana
- `@solana/web3.js` + resmi wallet-adapter paketleri.
- **Phantom** ve **Solflare** cüzdan bağlantısı (Devnet).
- Bakiye gösterimi, 20 saniyede bir otomatik yenileme.
- Tek tıkla **1 Devnet SOL airdrop**.
- Cüzdan bağlıyken gerçek `SystemProgram.transfer` ile escrow kasasına transfer ve Solscan Devnet bağlantısı.
- Cüzdan yokken/iptal durumunda gerçekçi 88 karakterlik base58 demo imzası.
- Escrow kasası: `9xQeWvG816bUx9EPjHmaT23yvVM2ZWbrrpZb9PusVFin` (sembolik PDA).

### Oyunlaştırma & ekonomi
- Birleşik profil: `totalTrips`, `badges`, `co2SavedKg`, `rating`, `leaderboardScore`.
- Skor formülü: `(totalTrips × 10) + (badges.length × 25) + round(rating × 5)`.
- CO₂ tasarrufu: `distanceKm × 0.12` kg.
- Sabit **%15** platform komisyonu.
- Çift taraflı cashback: Elit %5 / Pro %3 / Kaşif %1,5 / Standart %0.
- Aylık ödüller: Elit 0.1 SOL, Pro 0.01 SOL, Kaşif 0.001 SOL, Standart 0 SOL.
- 60 kişilik mock liderlik tablosu; kullanıcı başlangıçta 42. sırada ve Pro.
- 14 mekân/başarım rozeti (Taj Mahal, Çanakkale Troya, İstanbul Boğazı, Assos, Kapadokya, Efes…).
- Rozet sayısına göre açılan marka kuponları (Kaffein %20, Voltway %10, SkyPass %15, EcoGrid, Taj Routes, Anatolia Lounge).

### Demo dayanıklılığı
- Tüm veriler `solride_v2` anahtarıyla `localStorage`'a yazılır.
- Üst bardaki tek tıkla **Demo Verilerini Sıfırla**.
- Örnek sürücü ilanı ve örnek yolcu talebi ekleme kısayolları.
- Para birimi seçici (TRY / INR / USD / EUR / SOL); kur rezervasyon anında kilitlenir.
- Seed ilanlar: Aarav Sharma (2400 INR), Zeynep Kaya (450 TRY), Kerem Demir (600 TRY, 3 yolcu + 2 bavul).

---

## Ekran görüntüsü akışı

1. **Keşfet** → haritada sürücü ilanlarını gör, filtrele.
2. **Rezerve et** → escrow özeti, koltuk sayısı, kilitli kur ve cashback.
3. **Aktif yolculuk** → GPS slider'ını %100'e çek veya "Hedefe ulaştır"a bas.
4. **100 m altı** → escrow otomatik serbest kalır, rozet açılır, 5 yıldızlı değerlendirme modalı açılır.
5. **Geçmiş** → tamamlanan yolculuk, kazanılan rozetler, kuponlar ve güncel sıralama.

---

## Teknoloji yığını

| Katman | Teknoloji |
| --- | --- |
| Framework | Next.js 14 (App Router) |
| Dil | TypeScript (strict) |
| Stil | Tailwind CSS 3 + özel CSS değişkenleri |
| Animasyon | Framer Motion |
| Harita | Leaflet + react-leaflet, CartoDB Dark Matter |
| Web3 | @solana/web3.js, wallet-adapter |
| İkonlar | lucide-react |
| Bildirim | sonner |
| Fontlar | next/font/google (Plus Jakarta Sans, JetBrains Mono) |

---

## Kurulum

Gereksinimler: **Node.js 18+** ve npm.

```bash
npm install
npm run dev
```

Uygulama `http://localhost:3000` adresinde açılır.

Diğer komutlar:

```bash
npm run typecheck   # tsc --noEmit
npm run build       # production build
npm run start       # production sunucu
npm run lint        # next lint
```

> Windows PowerShell'de script çalıştırma politikası nedeniyle `npm` yerine `npm.cmd` / `npx.cmd` kullanmanız gerekebilir.

---

## Ortam değişkenleri

Zorunlu değildir. Varsayılan olarak Solana Devnet kullanılır.

```env
# Opsiyonel: özel Devnet RPC
NEXT_PUBLIC_SOLANA_RPC=https://api.devnet.solana.com
```

Gerçek bir escrow programına geçişte:
- `src/lib/solana.ts` içindeki `ESCROW_VAULT` adresini PDA ile değiştirin.
- `ReserveModal` içindeki `SystemProgram.transfer` çağrısını program instruction'ına dönüştürün.

---

## Demo senaryoları

### 1. Cüzdansız kesintisiz demo
1. Üst bardan **Cüzdan Bağla** olmadan bir ilan seç.
2. **Escrow'u kilitle** → gerçekçi demo imzası oluşur.
3. Aktif yolculukta GPS slider'ını sona çek → escrow serbest kalır.
4. Değerlendirme modalında 5 yıldız ver → geçmişe ve rozetlere işlenir.

### 2. Gerçek Devnet escrow
1. Phantom/Solflare ile Devnet'e bağlan.
2. Gerekirse damla ikonundan **1 Devnet SOL** al.
3. Bir ilanı rezerve et → Phantom imza ister.
4. Onaydan sonra işlem imzası Solscan'de açılabilir.

### 3. SOS / acil durum
1. Aktif yolculukta **SOS · Acil durum**.
2. Escrow `FROZEN_DISPUTE` olur.
3. Güvenlik kartında araç, plaka, KYC, canlı koordinat ve işlem imzası görünür.
4. **Güvenlik kartını kopyala** ile tüm bilgiler panoya alınır.

### 4. KYC ve sürücü ilanı
1. **Araç & KYC** sekmesinde marka/model/plaka gir.
2. Ehliyet dosyası yükle (demo, cihazda kalır).
3. **KYC'yi doğrula** → yeşil rozet.
4. Sürücü rolüne geçip **İlan Oluştur** ile araç kapasitesi kadar koltuk aç.

---

## İş kuralları

### Fiyatlandırma
- Fiyat **araç/yolculuk başına toplam** tutardır, kişi başı değildir.
- Sürücü ilanlarında rezervasyon sırasında 1..kapasite arası yolcu seçilir.
- Yolcu talepleri kişi sayısı + bagaj bilgisi taşır; sürücü kabul veya reddedebilir.
- Önerilen adil aralık: `distanceKm × 0.10 – 0.20 USD`, öneri `× 0.15 USD`.
- Kur rezervasyon anında `lockedRates` olarak saklanır ve yolculuk boyunca değişmez.

### Escrow yaşam döngüsü
```
NONE → LOCKED → RELEASED_TO_DRIVER
             ↘ FROZEN_DISPUTE (SOS)
```
- GPS mesafesi ≤ 100 m olduğunda `LOCKED` otomatik olarak `RELEASED_TO_DRIVER` olur.
- Serbest bırakmada %15 komisyon düşülür; sürücü neti ve iki tarafın cashback'i hesaplanır.
- SOS escrow'u dondurur; ödeme serbest bırakılmaz.

### Seviyeler
| Seviye | Sıra | Cashback | Aylık ödül |
| --- | --- | --- | --- |
| Elit | 1–10 | %5 | 0.1 SOL |
| Pro | 11–100 | %3 | 0.01 SOL |
| Kaşif | 101–1000 | %1,5 | 0.001 SOL |
| Standart | 1000+ | %0 | 0 SOL |

### Kuponlar
- Kaffein: 2 rozet → %20 kahve.
- Voltway: 4 rozet → %10 EV/akaryakıt.
- SkyPass: 6 rozet → %15 havalimanı transferi.
- EcoGrid: 3 rozet → 0.005 SOL karbon kredisi.
- Taj Routes: 1 rozet → %25 rehberli tur.
- Anatolia Lounge: 8 rozet + ilk 10 → 2 kişilik lounge.

---

## Klasör yapısı

```
src/
├── app/
│   ├── globals.css          # tasarım sistemi, Leaflet ve cüzdan stilleri
│   ├── layout.tsx           # fontlar, provider'lar, toaster
│   └── page.tsx             # AppShell
├── components/
│   ├── AppShell.tsx         # header + sidebar + içerik + modallar
│   ├── Header.tsx           # marka, rol, para birimi, demo kontrolleri, cüzdan
│   ├── Sidebar.tsx          # masaüstü dikey menü + mobil alt dock
│   ├── TabContent.tsx       # sekme yönlendirme + geçiş animasyonu
│   ├── map/                 # Leaflet haritası (SSR-safe dynamic import)
│   ├── modals/              # Reserve, Rating, SOS
│   ├── tabs/                # 6 ana sekme
│   ├── ui/                  # buton, kart, modal, rozet, avatar, HUD...
│   └── wallet/              # Solana provider
├── context/
│   └── AppContext.tsx       # reducer, localStorage, escrow, rozet, sıralama
├── lib/
│   ├── cn.ts                # clsx + tailwind-merge
│   ├── solana.ts            # endpoint, vault, lamport, demo imza, Solscan
│   └── utils.ts             # kurlar, formüller, mock veri, rozet/kupon kütüphanesi
└── types/
    └── index.ts             # tüm domain tipleri
```

---

## GitHub'a yükleme

Depo henüz oluşturulmadıysa:

```bash
git init
git add .
git commit -m "feat: SolRide Web3 ridesharing — Faz 2 & Faz 3"
git branch -M main
git remote add origin https://github.com/<kullanici>/<repo>.git
git push -u origin main
```

`.gitignore` sayesinde `node_modules`, `.next`, `.env*` ve build çıktıları yüklenmez.

---

## Vercel'e dağıtım

### Panel üzerinden
1. [vercel.com/new](https://vercel.com/new) → GitHub deposunu içe aktar.
2. Framework preset: **Next.js** (otomatik algılanır).
3. Build command: `npm run build`, Output: `.next`.
4. İsteğe bağlı `NEXT_PUBLIC_SOLANA_RPC` ekle.
5. **Deploy**.

### CLI üzerinden
```bash
npm i -g vercel
vercel
vercel --prod
```

`next.config.mjs` içinde Solana bağımlılıkları için gerekli webpack externals tanımlıdır:

```js
config.externals.push("pino-pretty", "lokijs", "encoding");
```

Leaflet SSR'de patlamaması için harita `dynamic(..., { ssr: false })` ile yüklenir.

---

## Bilinen notlar

- Demo verileri tarayıcıya özeldir; farklı cihazlar arasında senkronize olmaz.
- Devnet airdrop sık sık rate-limit'e takılır; uygulama bu durumda demo moduna düşer.
- Escrow kasası semboliktir; üretimde program türetilmiş adres (PDA) ve on-chain escrow programı gerekir.
- OSRM demo sunucusu zaman zaman yavaş olabilir; Haversine × 1.25 fallback devreye girer.
- Fiyat/kur verileri sabit kodludur (`1 USD = 34.50 TRY = 84.00 INR = 0.92 EUR = 0.0055 SOL`); üretimde oracle entegrasyonu önerilir.

---

## Lisans

Bu proje demo/portföy amaçlıdır. Üretim kullanımından önce hukuki, KVKK/GDPR ve finansal uyumluluk incelemesi yapılmalıdır.
