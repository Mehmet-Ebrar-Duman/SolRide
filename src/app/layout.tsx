import type { Metadata } from "next";
import { AppProvider } from "@/context/AppContext";
import "./globals.css";

export const metadata: Metadata = {
  title: "SolRide — Decentralized Ridesharing on Solana",
  description:
    "Küresel ölçekli, oyunlaştırılmış Web3 paylaşımlı yolculuk platformu. Solana blockchain üzerinde güvenli escrow ile seyahat et.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr">
      <body>
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
