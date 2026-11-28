"use client";

import { CarFront, UserRound } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { Segmented } from "@/components/ui/segmented";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { WalletHud } from "@/components/ui/wallet-hud";
import { Logo } from "@/components/ui/logo";
import { CURRENCIES, CURRENCY_SYMBOLS } from "@/lib/utils";
import type { Currency, UserRole } from "@/types";

export function Header() {
  const { state, dispatch } = useApp();

  return (
    <header className="relative z-40 flex h-16 shrink-0 items-center justify-between border-b border-white/10 bg-[#101719]/95 px-4 backdrop-blur-xl sm:px-6">
      <Logo iconOnly />
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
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
