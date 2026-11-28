"use client";
import React from "react";
import {
  Zap,
  Car,
  User,
  ChevronDown,
  Plus,
  RefreshCw,
  Wallet,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import {
  buildSeedListings,
  CURRENCY_SYMBOLS,
  MOCK_EXTERNAL_USERS,
  buildDefaultUserProfile,
  buildMockLeaderboard,
  BASE_RATES,
} from "@/lib/utils";
import { Currency, UserRole } from "@/types";

const CURRENCIES: Currency[] = ["TRY", "INR", "USD", "EUR", "SOL"];

export function Header() {
  const { state, dispatch } = useApp();
  const [currencyOpen, setCurrencyOpen] = React.useState(false);

  function handleRoleToggle() {
    dispatch({
      type: "SET_ROLE",
      payload: state.activeRole === "passenger" ? "driver" : "passenger",
    });
  }

  function handleCurrencySelect(c: Currency) {
    dispatch({ type: "SET_CURRENCY", payload: c });
    setCurrencyOpen(false);
  }

  function addSampleDriverListing() {
    // Hintli Sürücü İlanı #2 (farklı rota)
    const now = new Date();
    dispatch({
      type: "ADD_LISTING",
      payload: {
        id: `listing_demo_${Date.now()}`,
        type: "DRIVER_OFFER",
        driverId: "ext_aarav",
        driverProfile: MOCK_EXTERNAL_USERS[0],
        origin: {
          lat: 19.0896,
          lng: 72.8656,
          label: "Mumbai Chhatrapati Shivaji Maharaj Airport",
        },
        destination: { lat: 18.5204, lng: 73.8567, label: "Pune Station" },
        distanceKm: 149,
        durationMin: 165,
        price: {
          amount: 1800,
          currency: "INR",
          solAmount: parseFloat((1800 / 84 * 0.0055).toFixed(6)),
          usdAmount: parseFloat((1800 / 84).toFixed(4)),
        },
        maxPassengers: 4,
        currentPassengers: 0,
        departureTime: new Date(
          now.getTime() + 3 * 60 * 60 * 1000
        ).toISOString(),
        createdAt: now.toISOString(),
        status: "OPEN",
      },
    });
  }

  function addSamplePassengerRequest() {
    const now = new Date();
    dispatch({
      type: "ADD_LISTING",
      payload: {
        id: `listing_demo_pass_${Date.now()}`,
        type: "PASSENGER_REQUEST",
        passengerId: "ext_zeynep",
        passengerProfile: MOCK_EXTERNAL_USERS[1],
        origin: {
          lat: 41.0082,
          lng: 28.9784,
          label: "İstanbul Sultanahmet",
        },
        destination: {
          lat: 41.0351,
          lng: 28.9833,
          label: "İstanbul Kapalıçarşı",
        },
        distanceKm: 3.5,
        durationMin: 20,
        price: {
          amount: 120,
          currency: "TRY",
          solAmount: parseFloat((120 / 34.5 * 0.0055).toFixed(6)),
          usdAmount: parseFloat((120 / 34.5).toFixed(4)),
        },
        maxPassengers: 2,
        currentPassengers: 2,
        luggageCount: 1,
        departureTime: new Date(
          now.getTime() + 30 * 60 * 1000
        ).toISOString(),
        createdAt: now.toISOString(),
        status: "OPEN",
      },
    });
  }

  function resetDemo() {
    dispatch({ type: "RESET_DEMO" });
  }

  return (
    <header
      className="flex items-center justify-between px-4 py-3 border-b flex-shrink-0"
      style={{ background: "#131A2A", borderColor: "#2a3550" }}
    >
      {/* Logo */}
      <div className="flex items-center gap-2">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ background: "linear-gradient(135deg, #9945FF, #14F195)" }}
        >
          <Zap size={16} className="text-white" />
        </div>
        <span className="font-bold text-lg gradient-text">SolRide</span>
        <span className="text-xs px-2 py-0.5 rounded-full ml-1"
          style={{ background: "#0B0F19", color: "#14F195", border: "1px solid #14F19550" }}>
          FAZ 1
        </span>
      </div>

      {/* Center controls */}
      <div className="flex items-center gap-3">
        {/* Role Toggle */}
        <button
          onClick={handleRoleToggle}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all"
          style={{
            background: "#0B0F19",
            border: "1px solid #2a3550",
            color: "#e2e8f0",
          }}
        >
          {state.activeRole === "passenger" ? (
            <>
              <User size={14} style={{ color: "#14F195" }} />
              <span>Yolcu Görünümü</span>
            </>
          ) : (
            <>
              <Car size={14} style={{ color: "#9945FF" }} />
              <span>Sürücü Görünümü</span>
            </>
          )}
          <ChevronDown size={12} style={{ color: "#94a3b8" }} />
        </button>

        {/* Currency Selector */}
        <div className="relative">
          <button
            onClick={() => setCurrencyOpen(!currencyOpen)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium"
            style={{
              background: "#0B0F19",
              border: "1px solid #2a3550",
              color: "#e2e8f0",
            }}
          >
            <span style={{ color: "#9945FF" }}>
              {CURRENCY_SYMBOLS[state.selectedCurrency]}
            </span>
            <span>{state.selectedCurrency}</span>
            <ChevronDown size={12} style={{ color: "#94a3b8" }} />
          </button>
          {currencyOpen && (
            <div
              className="absolute top-full mt-1 right-0 rounded-lg overflow-hidden shadow-2xl z-50 py-1"
              style={{ background: "#131A2A", border: "1px solid #2a3550", minWidth: "100px" }}
            >
              {CURRENCIES.map((c) => (
                <button
                  key={c}
                  onClick={() => handleCurrencySelect(c)}
                  className="w-full text-left px-3 py-2 text-sm flex items-center gap-2 hover:bg-opacity-80"
                  style={{
                    color: state.selectedCurrency === c ? "#14F195" : "#e2e8f0",
                    background:
                      state.selectedCurrency === c ? "#0B0F19" : "transparent",
                  }}
                >
                  <span>{CURRENCY_SYMBOLS[c]}</span>
                  <span>{c}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Demo Controls */}
        <div
          className="flex items-center gap-1 px-2 py-1 rounded-lg"
          style={{ background: "#0B0F19", border: "1px solid #2a3550" }}
        >
          <span className="text-xs mr-1" style={{ color: "#94a3b8" }}>Demo:</span>
          <button
            onClick={addSampleDriverListing}
            title="Örnek Hintli Sürücü İlanı Ekle"
            className="px-2 py-1 rounded text-xs flex items-center gap-1 hover:opacity-80"
            style={{ background: "#9945FF20", color: "#9945FF", border: "1px solid #9945FF50" }}
          >
            <Car size={12} />
            <span className="hidden sm:inline">+Sürücü</span>
          </button>
          <button
            onClick={addSamplePassengerRequest}
            title="Örnek Yolcu Talebi Ekle"
            className="px-2 py-1 rounded text-xs flex items-center gap-1 hover:opacity-80"
            style={{ background: "#14F19520", color: "#14F195", border: "1px solid #14F19550" }}
          >
            <User size={12} />
            <span className="hidden sm:inline">+Yolcu</span>
          </button>
          <button
            onClick={resetDemo}
            title="Demo Verilerini Sıfırla"
            className="px-2 py-1 rounded text-xs flex items-center gap-1 hover:opacity-80"
            style={{ background: "#ef444420", color: "#ef4444", border: "1px solid #ef444450" }}
          >
            <RefreshCw size={12} />
            <span className="hidden sm:inline">Sıfırla</span>
          </button>
        </div>
      </div>

      {/* Wallet */}
      <div
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg"
        style={{ background: "#0B0F19", border: "1px solid #9945FF50" }}
      >
        <Wallet size={14} style={{ color: "#9945FF" }} />
        <div className="text-xs">
          <div className="font-medium" style={{ color: "#e2e8f0" }}>
            Demo Cüzdan Bağlı
          </div>
          <div style={{ color: "#9945FF" }}>
            7xKX...9sWp | ◎{state.user.solBalance.toFixed(2)} SOL
          </div>
        </div>
        <div className="w-2 h-2 rounded-full pulse-dot" style={{ background: "#14F195" }} />
      </div>
    </header>
  );
}
