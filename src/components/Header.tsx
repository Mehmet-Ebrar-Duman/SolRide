"use client";

import Link from "next/link";
import { CarFront, UserRound } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { Segmented } from "@/components/ui/segmented";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { TripNavigation } from "@/components/TripNavigation";
import { WalletHud } from "@/components/ui/wallet-hud";
import { Logo } from "@/components/ui/logo";
import { CURRENCIES, CURRENCY_SYMBOLS } from "@/lib/utils";
import type { Currency, UserRole } from "@/types";

export function Header() {
  const { state, dispatch } = useApp();

  return (
    <header className="relative z-40 grid shrink-0 grid-cols-[auto_1fr] items-center gap-x-3 border-b border-white/10 bg-[#101719]/95 px-3 backdrop-blur-xl sm:px-5 lg:min-h-[72px] lg:grid-cols-[minmax(9rem,1fr)_auto_minmax(9rem,1fr)]">
      <Link href="/" aria-label="SolRide ana sayfa" className="col-start-1 row-start-1 my-2 w-fit rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sol" title="SolRide ana sayfa">
        <Logo iconOnly />
      </Link>
      <TripNavigation />
      <div className="col-start-2 row-start-1 flex shrink-0 items-center justify-self-end gap-2 sm:gap-3 lg:col-start-3">
        <Segmented<UserRole>
          options={[
            { value: "passenger", label: "Yolcu", icon: <UserRound aria-hidden className="h-4 w-4" /> },
            { value: "driver", label: "Sürücü", icon: <CarFront aria-hidden className="h-4 w-4" /> },
          ]}
          value={state.activeRole}
          onChange={(role) => dispatch({ type: "SET_ROLE", payload: role })}
          size="sm" tone="sol" iconOnly className="w-auto rounded-full"
        />
        <Select value={state.selectedCurrency} onValueChange={(value) => dispatch({ type: "SET_CURRENCY", payload: value as Currency })}>
          <SelectTrigger aria-label={"Para birimi · " + state.selectedCurrency} title={"Para birimi · " + state.selectedCurrency}
            className="h-10 w-auto min-w-0 gap-1.5 rounded-full border-white/10 bg-white/[0.03] px-3">
            <span aria-hidden className="font-mono text-base text-sol">{CURRENCY_SYMBOLS[state.selectedCurrency]}</span>
          </SelectTrigger>
          <SelectContent>
            {CURRENCIES.map((currency) => <SelectItem key={currency} value={currency}>{currency}</SelectItem>)}
          </SelectContent>
        </Select>
        <WalletHud />
      </div>
    </header>
  );
}
