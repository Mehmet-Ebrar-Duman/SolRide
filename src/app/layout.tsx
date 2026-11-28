import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "leaflet/dist/leaflet.css";
import "@solana/wallet-adapter-react-ui/styles.css";
import "./globals.css";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin", "latin-ext"],
  variable: "--font-sans",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin", "latin-ext"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SolRide — Web3 Ridesharing on Solana",
  description:
    "Find people heading your way. Search routes, reserve a seat, or share your ride with SolRide.",
  keywords: [
    "Solana",
    "Web3",
    "ridesharing",
    "escrow",
    "carpool",
    "SolRide",
  ],
  authors: [{ name: "SolRide" }],
  openGraph: {
    locale: "en_US",
    title: "SolRide — Web3 Ridesharing on Solana",
    description:
      "Shared rides for passengers and drivers heading the same way.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f4f6f7",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${sans.variable} ${mono.variable}`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
