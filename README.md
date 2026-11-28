# SolRide

SolRide is a ridesharing prototype on Solana Devnet. Drivers post offers and passengers request rides. Listings, profiles, trips, reviews, and rewards are stored in the browser.

[Open the live demo](https://gule-gule.vercel.app/) · [View the source on GitHub](https://github.com/Mehmet-Ebrar-Duman/SolRide)

## Run locally

Use Node.js 22 and npm.

```bash
npm ci
npm run dev
```

The landing page is at [localhost:3000](http://localhost:3000) and the ride workspace is at [localhost:3000/rides](http://localhost:3000/rides).

```bash
npm run typecheck
npm run lint
npm run build
npm run start
```

If PowerShell blocks the npm script wrapper, use `npm.cmd`.

## Try the demo

1. Open **Wallet → Connect demo wallet**. It starts with 4.25 demo SOL. Use **1 SOL Demo Airdrop** from the wallet menu to add one demo SOL.
2. Open **Explore** to search by city, route, or name and compare driver offers and passenger requests on the map. With TRY selected, Aarav Sharma's 2,400 INR listing costs approximately ₺985.71 or 0.1571 SOL.
3. Choose a driver offer, select **Book ride**, set the passenger count within the vehicle's capacity, and confirm the total fare. Drivers can review party size and luggage when accepting or declining passenger requests.
4. In **Active ride**, move the GPS simulator within 100 m of the destination or select **Simulate arrival (50 m)**. The demo releases escrow, unlocks any new destination badge, and opens the review form.
5. Rate the other participant and add an optional comment. **History** shows completed rides and routes. **Brand coupons** shows unlocked demo codes and their QR codes.
6. In a locked ride, select **SOS · Emergency** to freeze the demo escrow and open a copyable safety card. With permission, the card includes device coordinates.
7. Open **Vehicle & Verification** to save vehicle details or complete demo verification. Only the license filename is stored. Open **Create a listing** to post a route and fare.

## Pricing, rewards, and maps

- Fares are for the whole vehicle. The fixed baseline is `1 USD = 34.50 TRY = 84 INR = 0.92 EUR = 0.0055 SOL`. The reservation saves a copy of the rate table in `lockedRates`.
- Both roles share a profile. The score is `rides × 10 + badges × 25 + round(average rating × 5)`. Estimated carbon savings are `distanceKm × 0.12` kg of CO₂.
- The simulated platform commission is 15%. Cashback is calculated separately for each participant. The top 10 receive 5%, the top 100 receive 3%, the top 1,000 receive 1.5%, and other ranks receive 0%. Monthly demo rewards are 0.1, 0.01, and 0.001 SOL for those first three tiers.
- Leaflet uses Esri World Light Gray Base and Reference tiles with an OpenStreetMap fallback. OSRM provides route geometry, distance, and travel time. If OSRM is unavailable, the app shows a dashed route and estimates distance at 1.25 times the Haversine distance.
- The interface uses Next.js, React, TypeScript, shadcn/ui, Radix, Framer Motion, and Lucide. The landing page adds an original WebGL animation with static and reduced-motion fallbacks.

## Phantom, Solflare, and Devnet deposits

The demo works with no environment variables. To test an on-chain deposit with **Devnet test SOL**, set the public address of a Devnet vault you control in `.env.local`.

```dotenv
NEXT_PUBLIC_DEVNET_ESCROW_VAULT=<public-vault-address>
NEXT_PUBLIC_SOLANA_RPC=https://api.devnet.solana.com
```

The RPC override is optional. The app checks the network's genesis hash before requesting a transfer. Store only public configuration in `NEXT_PUBLIC_*` variables and keep private keys out of the repository.

1. Connect Phantom or Solflare and switch the wallet to Devnet.
2. Open **Devnet airdrop** from the wallet menu. It copies your public address and opens the [Solana Faucet](https://faucet.solana.com/). Select Devnet and request test SOL.
3. Book a driver offer as a passenger. Approve the `SystemProgram.transfer` to the configured vault. The active ride displays a Solscan Devnet link after network confirmation.

The configured vault receives a real Devnet transfer. The vault owner handles any return of test SOL. GPS arrival, SOS holds, payouts, cashback, reviews, and passenger-request deposits are local simulations. Browser data and the demo leaderboard are specific to each device.

## Deploy to Vercel

Import the GitHub repository using the Next.js preset and Node.js 22. Add the public Devnet variables to the deployment environment if needed and redeploy. The build uses Webpack to handle optional Solana wallet dependencies. Leaflet is loaded on the client.
