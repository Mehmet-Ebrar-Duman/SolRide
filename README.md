# SolRide — Solana Web3 Paylaşımlı Yolculuk

SolRide, sürücü ilanları ve yolcu talepleri için Türkçe bir Devnet prototipidir. İlanlar, profil, yolculuklar, puanlar ve kuponlar tarayıcıda `localStorage` üzerinden saklanır.

## Çalıştırma

Node.js 22, Next.js 16 ve React 19 ile:

```bash
npm ci
npm run dev
```

Açılış sayfası [localhost:3000](http://localhost:3000) adresinde, yolculuk ekranı [localhost:3000/yolculuk](http://localhost:3000/yolculuk) adresinde açılır. Yolculuk menüsü üst bardadır. Üretim derlemesini doğrulamak için:

```bash
npx tsc --noEmit
npm run build
npm run start
```

PowerShell betik yürütmeyi engelliyorsa `npm.cmd` ve `npx.cmd` kullanın.

## Demo akışı

1. **Cüzdan → Demo Cüzdan Bağla** seçeneğiyle 4,25 SOL demo bakiyesini açın. Cüzdan menüsündeki demo airdrop bakiyeye 1 SOL ekler.
2. **Keşfet** sekmesinde şehir, rota veya kişi arayın. Aarav Sharma'nın 2.400 INR ilanı TRY seçiliyken 985,71 TRY ve yaklaşık 0,1571 SOL gösterir.
3. Bir sürücü ilanını seçin, **Rezerve et** düğmesine basın, kişi sayısını araç kapasitesine kadar ayarlayın ve toplam ücreti onaylayın. Sürücü rolünde yolcu talebinin kişi ve bagaj bilgilerini inceleyip talebi kabul veya reddedebilirsiniz.
4. **Aktif Yolculuk** sekmesindeki GPS simülatöründe 100 m eşiğine ulaşın veya **Hedefe ulaştır (50 m)** seçeneğini kullanın. Demo escrow serbest kalır, varsa yeni mekân rozeti açılır ve puanlama penceresi görünür.
5. Yalnızca karşı tarafı puanlayın. İsterseniz yorum ekleyin. Yolculuk **Geçmiş** sekmesine taşınır. Geçmiş kartından rotayı haritada açabilir, **Marka kuponları** bölümünden açılan demo kodunun QR'ını görebilirsiniz.
6. Kilitli bir yolculukta **SOS** güvenlik kartını açar ve demo escrow'u dondurur. Konum izni verilirse kart cihazın anlık koordinatlarını gösterir. Kart tek tıkla kopyalanabilir.
7. **Araç & KYC** bölümünden aracı kaydedin veya demo KYC doğrulamasını tamamlayın. Dosyanın yalnızca adı kaydedilir. Sürücü rolünde **İlan Oluştur** üzerinden kendi rotanızı ve ücreti yayınlayın.

### Ekonomi ve harita

- Fiyat araç başı toplam ücrettir. Sabit başlangıç kuru `1 USD = 34,50 TRY = 84 INR = 0,92 EUR = 0,0055 SOL`. Rezervasyon mevcut kur tablosunu `lockedRates` alanına kaydeder.
- Her iki roldeki tamamlanan yolculuklar aynı profili günceller. Puan `sefer × 10 + rozet × 25 + round(puan ortalaması × 5)`. CO₂ tasarrufu `mesafeKm × 0,12` kg.
- Platform komisyonu %15. İki tarafın cashback oranı kendi sırasına göre İlk 10 için %5, İlk 100 için %3, İlk 1000 için %1,5. Aylık demo ödülleri sırasıyla 0,1, 0,01 ve 0,001 SOL.
- Leaflet, Esri World Dark Gray Base ve Reference katmanlarını kullanır. Esri taban karosu hata verirse koyu filtreli OpenStreetMap devreye girer. OSRM rota çizgisini, mesafeyi ve süreyi sağlar. Rota hizmeti yanıt vermezse Haversine × 1,25 tahmini ve kesik çizgi gösterilir.
- Arayüzde shadcn/ui ve Radix bileşenleri, Framer Motion, Lucide ikonları ve JetBrains Mono kullanılır. `components.json` mevcut shadcn CLI kurulumunu tanımlar.

## Phantom, Solflare ve Devnet depozitosu

Demo için ortam değişkeni gerekmez. Bir gerçek **Devnet test SOL** depozitosu denemek için denetiminizdeki Devnet kasa açık adresini `.env.local` dosyasına ekleyin:

```dotenv
NEXT_PUBLIC_DEVNET_ESCROW_VAULT=<kasa-acik-adresi>
NEXT_PUBLIC_SOLANA_RPC=https://api.devnet.solana.com
```

İkinci değişken isteğe bağlıdır. Özel RPC kullanılacaksa Devnet ağına işaret etmelidir. Uygulama ödeme öncesi ağın genesis hash'ini denetler. Değişkenler açık adres içindir. Özel anahtarları depoya veya `NEXT_PUBLIC_*` değişkenlerine koymayın.

1. Phantom veya Solflare ile bağlanın, cüzdanın ağını Devnet olarak seçin.
2. Cüzdan menüsündeki Devnet airdrop bağlantısı açık adresi kopyalar ve [resmî Solana Faucet](https://faucet.solana.com/) sayfasını açar. Devnet'i seçerek 1 SOL isteyin.
3. Bir sürücü ilanını yolcu olarak rezerve edin. İşlem cüzdanda onaylanır ve Devnet kasasına `SystemProgram.transfer` ile gönderilir. Ağ onayı geldikten sonra aktif yolculukta Solscan Devnet bağlantısı görünür.
4. Demo akışındaki işlem kimlikleri uygulama içinde görünür. Devnet bağlantısı zincirde doğrulanmış transferler için açılır.

Bu prototipte kasa transferi zincirde gerçekleşir. Sosyal akışlar, GPS varışı, uyuşmazlık dondurma, değerlendirme ve bakiye dağıtımı yerel simülasyondur. Devnet kasasına giden test SOL'ün geri alınması kasa sahibi tarafından yapılır. Örnek yolcu taleplerinde yolcu depozitosu simüle edilir. Tarayıcı profilleri ve liderlik tablosu cihazlar arasında paylaşılmaz.

## Vercel

GitHub deposunu Vercel'e içe aktarın, **Next.js** preset'ini ve Node.js 22'yi seçin. Vercel'in varsayılan kurulum ve build ayarlarını kullanın. Devnet kasa senaryosu açıksa ilgili `NEXT_PUBLIC_*` değerlerini dağıtım ortamına ekleyip yeniden build alın. `next.config.mjs` cüzdan bağımlılıklarının isteğe bağlı Node modüllerini webpack external olarak tutar. Next.js derleme komutu bu ayarı uygulamak için Webpack kullanır. Leaflet istemcide dinamik yüklenir.

```bash
git add .
git commit -m "v2"
git push
```
