import type { Metadata } from "next";
import { AppProvider } from "@/context/AppContext";
import { SolanaProvider } from "@/components/wallet/SolanaProvider";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

export const metadata: Metadata = { title: "Yolculuklar | SolRide" };

export default function TripLayout({ children }: { children: React.ReactNode }) {
  return (
    <TooltipProvider delayDuration={150}>
      <SolanaProvider>
        <AppProvider>
          {children}
          <Toaster />
        </AppProvider>
      </SolanaProvider>
    </TooltipProvider>
  );
}
