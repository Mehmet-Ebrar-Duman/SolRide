"use client";
import React, { useState } from "react";
import { ShieldAlert, Copy, CheckCircle, Phone } from "lucide-react";
import { useApp } from "@/context/AppContext";

export function SosModal() {
  const { state, dispatch } = useApp();
  const [copied, setCopied] = useState(false);

  const trip = state.activeTrip;
  if (!trip) return null;

  const listing = trip.listing;
  const isUserPassenger = trip.userRole === "passenger";
  const otherParty = isUserPassenger
    ? listing.driverProfile
    : listing.passengerProfile;

  const cardText = `🚨 SolRide GÜVENLIK KARTI
=============================
Tarih: ${new Date().toLocaleString("tr-TR")}
Yolculuk ID: ${trip.id}

👤 Karşı Taraf: ${otherParty?.name ?? "Bilinmeyen"}
⭐ Puan: ${otherParty?.rating ?? "—"}
🚗 Araç: ${
    otherParty?.vehicle
      ? `${otherParty.vehicle.brand} ${otherParty.vehicle.model} (${otherParty.vehicle.year ?? "—"})`
      : "—"
  }
🔖 Plaka: ${otherParty?.vehicle?.plate ?? "—"}
✅ KYC: ${otherParty?.kycVerified ? "Doğrulandı" : "Doğrulanmadı"}

📍 Mevcut Konum (tahmini):
   Başlangıç: ${listing.origin.label}
   Varış: ${listing.destination.label}
   
🔒 Escrow Durumu: FROZEN_DISPUTE
   Yolculuk ID: ${trip.id}

Acil Servisler: 112
Polis: 155
İtfaiye: 110`;

  function handleCopy() {
    navigator.clipboard?.writeText(cardText);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  }

  function handleDismiss() {
    dispatch({ type: "SET_SOS_MODAL", payload: false });
  }

  return (
    <div className="modal-backdrop">
      <div
        className="rounded-2xl w-full max-w-md overflow-hidden"
        style={{
          background: "#131A2A",
          border: "2px solid #ef4444",
          boxShadow: "0 0 40px #ef444450",
        }}
      >
        {/* Header */}
        <div
          className="text-center py-5 px-5"
          style={{ background: "#ef444415", borderBottom: "1px solid #ef444450" }}
        >
          <div className="text-4xl mb-2">🚨</div>
          <h2 className="text-xl font-bold" style={{ color: "#ef4444" }}>
            ACİL DURUM — ESCROW DONDURULDU
          </h2>
          <p className="text-sm mt-1" style={{ color: "#94a3b8" }}>
            Escrow{" "}
            <strong style={{ color: "#ef4444" }}>FROZEN_DISPUTE</strong>{" "}
            durumuna alındı
          </p>
        </div>

        <div className="p-5 flex flex-col gap-4">
          {/* Emergency numbers */}
          <div
            className="grid grid-cols-3 gap-2 p-3 rounded-xl"
            style={{ background: "#ef444415", border: "1px solid #ef444450" }}
          >
            {[
              { label: "Acil", number: "112" },
              { label: "Polis", number: "155" },
              { label: "İtfaiye", number: "110" },
            ].map((n) => (
              <div key={n.number} className="text-center">
                <div className="text-xl font-bold" style={{ color: "#ef4444" }}>
                  {n.number}
                </div>
                <div className="text-xs" style={{ color: "#94a3b8" }}>{n.label}</div>
              </div>
            ))}
          </div>

          {/* Security card */}
          <div>
            <div className="text-xs font-medium mb-2 flex items-center gap-1.5" style={{ color: "#ef4444" }}>
              <ShieldAlert size={13} />
              Güvenlik Kartı (Yetkililere Gösterin veya Paylaşın)
            </div>
            <div
              className="p-3 rounded-lg text-xs font-mono whitespace-pre-wrap max-h-64 overflow-y-auto"
              style={{
                background: "#0B0F19",
                border: "1px solid #2a3550",
                color: "#94a3b8",
                lineHeight: "1.6",
              }}
            >
              {cardText}
            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-3">
            <button
              onClick={handleCopy}
              className="flex-1 py-3 rounded-xl font-medium flex items-center justify-center gap-2"
              style={{
                background: copied ? "#14F19520" : "#ef444420",
                border: `1px solid ${copied ? "#14F195" : "#ef4444"}`,
                color: copied ? "#14F195" : "#ef4444",
              }}
            >
              {copied ? (
                <CheckCircle size={16} />
              ) : (
                <Copy size={16} />
              )}
              {copied ? "Kopyalandı!" : "Kartı Kopyala"}
            </button>
            <button
              onClick={handleDismiss}
              className="flex-1 py-3 rounded-xl font-medium"
              style={{
                background: "#0B0F19",
                border: "1px solid #2a3550",
                color: "#94a3b8",
              }}
            >
              Kapat
            </button>
          </div>

          <p className="text-xs text-center" style={{ color: "#ef444480" }}>
            Escrow donduruldu — platform ekibi uyuşmazlığı inceleyecek
          </p>
        </div>
      </div>
    </div>
  );
}
