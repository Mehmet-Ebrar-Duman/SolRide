"use client";

import Link from "next/link";
import { useApp } from "@/context/AppContext";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { TripNavigation } from "@/components/TripNavigation";
import { WalletHud } from "@/components/ui/wallet-hud";
import { Logo } from "@/components/ui/logo";
import { CURRENCIES, CURRENCY_SYMBOLS } from "@/lib/utils";
import type { Currency } from "@/types";

export function Header() {
  const { state, dispatch } = useApp();

  return (
    <header className="relative z-40 grid shrink-0 grid-cols-[auto_1fr] items-center gap-x-3 border-b border-border bg-surface px-3 backdrop-blur-xl sm:px-5 lg:min-h-[72px] lg:grid-cols-[minmax(9rem,1fr)_auto_minmax(9rem,1fr)]">
      <Link href="/" aria-label="SolRide ana sayfa" className="col-start-1 row-start-1 my-2 w-fit rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sol" title="SolRide ana sayfa">
        <Logo iconOnly />
      </Link>
      <TripNavigation />
      <div className="col-start-2 row-start-1 flex shrink-0 items-center justify-self-end gap-2 sm:gap-3 lg:col-start-3">
        <Select value={state.selectedCurrency} onValueChange={(value) => dispatch({ type: "SET_CURRENCY", payload: value as Currency })}>
          <SelectTrigger aria-label={"Para birimi · " + state.selectedCurrency} title={"Para birimi · " + state.selectedCurrency}
            className="h-10 w-auto min-w-0 gap-1.5 rounded-lg border-border bg-surface px-3">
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
