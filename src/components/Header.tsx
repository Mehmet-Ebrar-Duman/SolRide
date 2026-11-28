"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CarFront,
  Check,
  ChevronDown,
  Plus,
  RefreshCw,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/context/AppContext";
import { Segmented } from "@/components/ui/segmented";
import { WalletHud } from "@/components/ui/wallet-hud";
import { Logo } from "@/components/ui/logo";
import { SolanaMark } from "@/components/ui/solana-mark";
import {
  CURRENCIES,
  CURRENCY_NAMES,
  CURRENCY_SYMBOLS,
  MOCK_EXTERNAL_USERS,
  convert,
} from "@/lib/utils";
import type { Currency, UserRole } from "@/types";
import { cn } from "@/lib/cn";

export function Header() {
  const { state, dispatch } = useApp();
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!currencyOpen) return;
    function onPointerDown(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setCurrencyOpen(false);
      }
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [currencyOpen]);

  function handleCurrencySelect(currency: Currency) {
    dispatch({ type: "SET_CURRENCY", payload: currency });
    setCurrencyOpen(false);
  }

  function addSampleDriverListing() {
    const now = new Date();
    const driver = MOCK_EXTERNAL_USERS[4];
    const amount = 1800;
    dispatch({
      type: "ADD_LISTING",
      payload: {
        id: `listing_demo_${Date.now()}`,
        type: "DRIVER_OFFER",
        driverId: driver.id,
        driverProfile: driver,
        origin: {
          lat: 19.0896,
          lng: 72.8656,
          label: "Mumbai CSMIA",
        },
        destination: { lat: 18.5204, lng: 73.8567, label: "Pune Station" },
        distanceKm: 149,
        durationMin: 165,
        price: {
          amount,
          currency: "INR",
          solAmount: parseFloat(convert(amount, "INR", "SOL").toFixed(6)),
          usdAmount: parseFloat(convert(amount, "INR", "USD").toFixed(4)),
        },
        maxPassengers: 4,
        currentPassengers: 0,
        departureTime: new Date(
          now.getTime() + 3 * 60 * 60 * 1000
        ).toISOString(),
        createdAt: now.toISOString(),
        status: "OPEN",
        notes: "Havalimanı çıkışlı, bagaj desteği mevcut.",
      },
    });
    toast.success("Örnek sürücü ilanı eklendi.");
  }

  function addSamplePassengerRequest() {
    const now = new Date();
    const passenger = MOCK_EXTERNAL_USERS[3];
    const amount = 350;
    dispatch({
      type: "ADD_LISTING",
      payload: {
        id: `listing_demo_pass_${Date.now()}`,
        type: "PASSENGER_REQUEST",
        passengerId: passenger.id,
        passengerProfile: passenger,
        origin: {
          lat: 41.0082,
          lng: 28.9784,
          label: "İstanbul Sultanahmet",
        },
        destination: {
          lat: 41.0422,
          lng: 29.0094,
          label: "İstanbul Beşiktaş",
        },
        distanceKm: 8.4,
        durationMin: 24,
        price: {
          amount,
          currency: "TRY",
          solAmount: parseFloat(convert(amount, "TRY", "SOL").toFixed(6)),
          usdAmount: parseFloat(convert(amount, "TRY", "USD").toFixed(4)),
        },
        maxPassengers: 2,
        currentPassengers: 2,
        luggageCount: 1,
        departureTime: new Date(
          now.getTime() + 45 * 60 * 1000
        ).toISOString(),
        createdAt: now.toISOString(),
        status: "OPEN",
        notes: "2 yolcu + 1 bavul. Boğaz hattı.",
      },
    });
    toast.success("Örnek yolcu talebi eklendi.");
  }

  const resetUnavailable = state.activeTrip?.escrowProof?.mode === "devnet";

  function resetDemo() {
    if (resetUnavailable) return;
    dispatch({ type: "RESET_DEMO" });
    toast.success("Demo verileri sıfırlandı.");
  }

  return (
    <header className="relative z-40 flex h-16 shrink-0 items-center gap-2 border-b border-white/[0.06] bg-obsidian/70 px-3 backdrop-blur-xl sm:gap-3 sm:px-4">
      <div className="flex min-w-0 items-center gap-3">
        <Logo />
        <div className="hidden h-6 w-px bg-white/[0.08] sm:block" />
        <div className="hidden items-center gap-1.5 rounded-full border border-sol/20 bg-sol/[0.06] px-2.5 py-1 sm:flex">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sol opacity-70" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-sol" />
          </span>
          <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-sol">
            Devnet
          </span>
          <SolanaMark className="h-3 w-3 text-sol/70" />
        </div>
      </div>

      <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
        <div className="hidden md:block">
          <Segmented<UserRole>
            options={[
              {
                value: "passenger",
                label: "Yolcu",
                icon: <UserRound className="h-3.5 w-3.5" />,
              },
              {
                value: "driver",
                label: "Sürücü",
                icon: <CarFront className="h-3.5 w-3.5" />,
              },
            ]}
            value={state.activeRole}
            onChange={(role) => dispatch({ type: "SET_ROLE", payload: role })}
            size="sm"
            tone="sol"
            className="w-[168px]"
          />
        </div>

        <button
          type="button"
          onClick={() =>
            dispatch({
              type: "SET_ROLE",
              payload: state.activeRole === "passenger" ? "driver" : "passenger",
            })
          }
          className="grid h-9 w-9 place-items-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-ink-300 transition-colors hover:text-white md:hidden"
          aria-label="Rol değiştir"
          title="Yolcu / Sürücü görünümü"
        >
          {state.activeRole === "passenger" ? (
            <UserRound className="h-4 w-4 text-sol" />
          ) : (
            <CarFront className="h-4 w-4 text-iris" />
          )}
        </button>

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setCurrencyOpen((open) => !open)}
            aria-expanded={currencyOpen}
            className="flex h-9 items-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.03] px-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/[0.06]"
          >
            <span className="mono-num text-sol">
              {CURRENCY_SYMBOLS[state.selectedCurrency]}
            </span>
            <span>{state.selectedCurrency}</span>
            <ChevronDown
              className={cn(
                "h-3 w-3 text-ink-400 transition-transform",
                currencyOpen && "rotate-180"
              )}
            />
          </button>
          <AnimatePresence>
            {currencyOpen && (
              <motion.div
                initial={{ opacity: 0, y: 6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.98 }}
                transition={{ duration: 0.16 }}
                className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-2xl border border-white/[0.1] bg-surface-raised p-1.5 shadow-float"
              >
                <div className="px-2.5 py-2 text-[9px] font-semibold uppercase tracking-[0.18em] text-ink-500">
                  Para birimi
                </div>
                {CURRENCIES.map((currency) => {
                  const active = state.selectedCurrency === currency;
                  return (
                    <button
                      key={currency}
                      type="button"
                      onClick={() => handleCurrencySelect(currency)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors",
                        active
                          ? "bg-sol/[0.08]"
                          : "hover:bg-white/[0.05]"
                      )}
                    >
                      <span className="mono-num grid h-8 w-8 place-items-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-sm text-sol">
                        {CURRENCY_SYMBOLS[currency]}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs font-semibold text-white">
                          {currency}
                        </span>
                        <span className="block truncate text-[10px] text-ink-400">
                          {CURRENCY_NAMES[currency]}
                        </span>
                      </span>
                      {active && <Check className="h-3.5 w-3.5 text-sol" />}
                    </button>
                  );
                })}
                <div className="mt-1 border-t border-white/[0.06] px-2.5 py-2">
                  <p className="text-[9px] leading-relaxed text-ink-500">
                    Kur rezervasyon anında kilitlenir.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="hidden items-center gap-1 rounded-xl border border-white/[0.08] bg-white/[0.02] p-1 xl:flex">
          <button
            type="button"
            onClick={addSampleDriverListing}
            title="Örnek sürücü ilanı ekle"
            aria-label="Örnek sürücü ilanı ekle"
            className="grid h-7 w-7 place-items-center rounded-lg text-ink-400 transition-colors hover:bg-iris/10 hover:text-iris"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={addSamplePassengerRequest}
            title="Örnek yolcu talebi ekle"
            aria-label="Örnek yolcu talebi ekle"
            className="grid h-7 w-7 place-items-center rounded-lg text-ink-400 transition-colors hover:bg-sol/10 hover:text-sol"
          >
            <UserRound className="h-3.5 w-3.5" />
          </button>
          <span className="mx-0.5 h-4 w-px bg-white/[0.08]" />
          <button
            type="button"
            onClick={resetDemo}
          disabled={resetUnavailable}
            title={resetUnavailable ? "Aktif Devnet depozitosu varken sıfırlama kapalı" : "Demo verilerini sıfırla"}
            aria-label="Demo verilerini sıfırla"
            className="grid h-7 w-7 place-items-center rounded-lg text-ink-400 transition-colors hover:bg-red-500/10 hover:text-red-400"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={resetDemo}
          disabled={resetUnavailable}
          title={resetUnavailable ? "Aktif Devnet depozitosu varken sıfırlama kapalı" : "Demo verilerini sıfırla"}
          aria-label="Demo verilerini sıfırla"
          className="grid h-9 w-9 place-items-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-ink-400 transition-colors hover:border-red-500/20 hover:bg-red-500/10 hover:text-red-400 xl:hidden"
        >
          <RefreshCw className="h-4 w-4" />
        </button>

        <WalletHud />
      </div>
    </header>
  );
}
