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
  title: "SolRide — Solana Web3 Paylaşımlı Yolculuk",
  description:
    "SolRide ile aynı yöne giden yolcuları ve sürücüleri keşfet. Rota ara, yer ayır veya yolculuğunu paylaş.",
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
    title: "SolRide — Solana Web3 Paylaşımlı Yolculuk",
    description:
      "Aynı yöne giden yolcular ve sürücüler için paylaşımlı yolculuk.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#09090B",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr" data-scroll-behavior="smooth" className={`${sans.variable} ${mono.variable} dark`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
