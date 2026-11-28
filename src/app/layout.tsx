import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "leaflet/dist/leaflet.css";
import "@solana/wallet-adapter-react-ui/styles.css";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import { SolanaProvider } from "@/components/wallet/SolanaProvider";
import { Toaster } from "@/components/ui/toaster";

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
  title: "SolRide — Solana'da Decentralized Ridesharing",
  description:
    "Küresel ölçekli, oyunlaştırılmış Web3 paylaşımlı yolculuk platformu. Solana Devnet escrow, çift taraflı cashback ve mekan rozetleriyle seyahat et.",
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
    title: "SolRide — Solana'da Decentralized Ridesharing",
    description:
      "Escrow ile güvenli, oyunlaştırılmış ve sınırlar ötesi paylaşımlı yolculuk deneyimi.",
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
    <html lang="tr" className={`${sans.variable} ${mono.variable}`}>
      <body className="font-sans">
        <SolanaProvider>
          <AppProvider>
            {children}
            <Toaster />
          </AppProvider>
        </SolanaProvider>
      </body>
    </html>
  );
}
