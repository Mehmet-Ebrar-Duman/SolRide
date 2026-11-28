# SolRide engineering handoff

SolRide is an English-language ridesharing prototype built with Next.js 16, React 19, and TypeScript. The landing page is at `/` and the workspace is at `/rides`. Earlier workspace links redirect to the English route.

## Code map

| Path | Responsibility |
| --- | --- |
| `src/app/layout.tsx` | Global metadata, fonts, and styles |
| `src/app/rides/layout.tsx` | Wallet, state, tooltip, and notification providers |
| `src/components/landing/` | Landing page, WebGL backdrop, and workspace transition |
| `src/components/{AppShell,Header,TripNavigation}.tsx` | Workspace shell and accessible top navigation |
| `src/components/tabs/` | Discovery, listing form, active rides, history, leaderboard, and vehicle verification |
| `src/components/modals/` | Reservations, role-aware reviews, and SOS |
| `src/components/map/` | Client-side Leaflet map, directions, and tile fallback |
| `src/context/AppContext.tsx` | Reducer, persistence, and ride lifecycle |
| `src/lib/utils.ts` | Rates, rewards, route calculation, and demo fixtures |
| `src/lib/solana.ts` | Devnet configuration and explorer URLs |
| `src/types/index.ts` | TypeScript domain types |

## State and persistence

The app saves one shared profile, listings, the current ride, completed rides, rates, coupons, and demo wallet state in `localStorage` under `solride_v2`. Earlier data can be read from `solride_v1`. Hydration refreshes built-in demo text while retaining saved transactions, ratings, and free-form feedback. Dialog state is transient. The reservation flow tracks any pending Devnet transfer separately so it can confirm that transfer when the user retries.

## Ride lifecycle

- Booking locks a copy of the exchange-rate table, changes the listing status, and opens the active ride. A passenger booking an eligible driver offer with a real wallet signs a test SOL transfer to the configured Devnet vault.
- The GPS simulator releases the demo hold at 100 m or less and opens the review. Reviews attach to the completed ride and target the other role.
- The reducer simulates commission, cashback, and badge awards. SOS freezes the local ride and shows a shareable safety card. Device coordinates require browser permission.
- There is no server-side profile store. The leaderboard, rewards, document verification, and payout calculations use browser state. The flow uses a standard Devnet transfer rather than an escrow smart contract.

## Verification

Run `npm run typecheck`, `npm run lint`, and `npm run build`. In the browser, connect the demo wallet, book a driver offer, simulate arrival, submit a review, and verify the history entry. Repeat as a driver by accepting a passenger request. Use a separate active ride to check the SOS freeze. Inspect the optional Devnet transfer with a configured public vault address and test SOL.

OSRM can throttle requests. Route geometry falls back to a distance estimate and a dashed line when routing is unavailable. Esri tile failures switch the map to OpenStreetMap. See the [README](README.md) for setup and deployment.
