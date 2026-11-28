"use client";
import React from "react";
import { History, MapPin, Leaf, Award, Star, Car, User } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { convert, CURRENCY_SYMBOLS, BADGE_LIBRARY } from "@/lib/utils";
import { MapView } from "@/components/map/MapView";

export function HistoryTab() {
  const { state } = useApp();
  const trips = state.completedTrips;
  const user = state.user;

  const [selectedTripIdx, setSelectedTripIdx] = React.useState<number | null>(null);
  const selectedTrip = selectedTripIdx !== null ? trips[selectedTripIdx] : null;

  if (trips.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4"
        style={{ background: "#0B0F19" }}>
        <History size={48} style={{ color: "#2a3550" }} />
        <div className="text-center">
          <h3 className="font-bold text-white mb-1">Henüz Yolculuk Yok</h3>
          <p className="text-sm" style={{ color: "#94a3b8" }}>
            Tamamlanan yolculuklar ve rozetler burada görünür.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full overflow-hidden">
      {/* Left: Trips list + badges */}
      <div
        className="flex flex-col overflow-y-auto"
        style={{
          width: "360px",
          minWidth: "320px",
          background: "#131A2A",
          borderRight: "1px solid #2a3550",
        }}
      >
        {/* Stats summary */}
        <div
          className="p-4 border-b grid grid-cols-3 gap-3"
          style={{ borderColor: "#2a3550" }}
        >
          <div
            className="p-2 rounded-lg text-center"
            style={{ background: "#0B0F19", border: "1px solid #2a3550" }}
          >
            <div className="text-lg font-bold" style={{ color: "#14F195" }}>
              {user.totalTrips}
            </div>
            <div className="text-xs" style={{ color: "#94a3b8" }}>Toplam Sefer</div>
          </div>
          <div
            className="p-2 rounded-lg text-center"
            style={{ background: "#0B0F19", border: "1px solid #2a3550" }}
          >
            <div className="text-lg font-bold" style={{ color: "#9945FF" }}>
              {user.badges.length}
            </div>
            <div className="text-xs" style={{ color: "#94a3b8" }}>Rozet</div>
          </div>
          <div
            className="p-2 rounded-lg text-center"
            style={{ background: "#0B0F19", border: "1px solid #2a3550" }}
          >
            <div className="text-lg font-bold" style={{ color: "#14F195" }}>
              {user.co2SavedKg.toFixed(1)}
            </div>
            <div className="text-xs" style={{ color: "#94a3b8" }}>kg CO₂</div>
          </div>
        </div>

        {/* Badge Collection */}
        {user.badges.length > 0 && (
          <div className="p-3 border-b" style={{ borderColor: "#2a3550" }}>
            <div className="text-xs font-medium mb-2 flex items-center gap-1" style={{ color: "#9945FF" }}>
              <Award size={13} />
              Mekan & Başarı Rozetleri
            </div>
            <div className="grid grid-cols-3 gap-2">
              {user.badges.map((badge) => (
                <div
                  key={badge.id}
                  className="badge-card"
                  title={badge.description}
                >
                  <div className="text-2xl mb-1">{badge.emoji}</div>
                  <div className="text-xs font-medium text-white truncate">{badge.name}</div>
                  <div className="text-xs mt-0.5" style={{ color: "#94a3b8" }}>
                    {new Date(badge.unlockedAt).toLocaleDateString("tr-TR")}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CO2 bar */}
        <div
          className="p-3 border-b"
          style={{ borderColor: "#2a3550" }}
        >
          <div className="flex items-center gap-1.5 mb-2 text-xs font-medium" style={{ color: "#14F195" }}>
            <Leaf size={13} />
            Toplam CO₂ Tasarrufu
          </div>
          <div className="flex items-center gap-3">
            <div className="flex-1 h-2 rounded-full" style={{ background: "#2a3550" }}>
              <div
                className="h-2 rounded-full"
                style={{
                  width: `${Math.min(100, (user.co2SavedKg / 100) * 100)}%`,
                  background: "linear-gradient(90deg, #14F195, #9945FF)",
                }}
              />
            </div>
            <span className="text-sm font-bold" style={{ color: "#14F195" }}>
              {user.co2SavedKg.toFixed(1)} kg
            </span>
          </div>
          <div className="text-xs mt-1" style={{ color: "#94a3b8" }}>
            Yaklaşık {(user.co2SavedKg / 0.12).toFixed(0)} km karbonsuz yolculuk
          </div>
        </div>

        {/* Trip list */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-3 text-xs font-medium" style={{ color: "#94a3b8" }}>
            Tamamlanan Seferler ({trips.length})
          </div>
          {trips.map((trip, idx) => (
            <div
              key={trip.id}
              onClick={() => setSelectedTripIdx(idx === selectedTripIdx ? null : idx)}
              className="mx-3 mb-3 p-3 rounded-xl cursor-pointer transition-all"
              style={{
                background: idx === selectedTripIdx ? "#1a2235" : "#0B0F19",
                border: `1px solid ${idx === selectedTripIdx ? "#9945FF" : "#2a3550"}`,
              }}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-1.5">
                  {trip.userRole === "driver" ? (
                    <Car size={13} style={{ color: "#9945FF" }} />
                  ) : (
                    <User size={13} style={{ color: "#14F195" }} />
                  )}
                  <span className="text-xs font-medium text-white">
                    {trip.userRole === "driver" ? "Sürücü" : "Yolcu"} olarak
                  </span>
                </div>
                <div className="flex items-center gap-0.5 text-xs" style={{ color: "#FFD700" }}>
                  <Star size={11} />
                  {trip.driverRating.toFixed(1)}
                </div>
              </div>
              <div className="text-xs font-medium text-white mb-1 truncate">{trip.origin.label}</div>
              <div className="text-xs mb-2 truncate" style={{ color: "#94a3b8" }}>→ {trip.destination.label}</div>
              <div className="flex items-center justify-between text-xs">
                <span style={{ color: "#14F195" }}>◎{trip.priceSOL.toFixed(4)}</span>
                <span style={{ color: "#94a3b8" }}>
                  {new Date(trip.completedAt).toLocaleDateString("tr-TR")}
                </span>
              </div>
              {trip.earnedBadges.length > 0 && (
                <div className="flex gap-1 mt-2">
                  {trip.earnedBadges.map((b) => (
                    <span key={b.id} title={b.name} className="text-sm">
                      {b.emoji}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Right: Map showing trip route */}
      <div className="flex-1">
        {selectedTrip ? (
          <MapView
            origin={selectedTrip.origin}
            destination={selectedTrip.destination}
          />
        ) : (
          <div
            className="w-full h-full flex flex-col items-center justify-center gap-4"
            style={{ background: "#0B0F19" }}
          >
            <MapPin size={40} style={{ color: "#2a3550" }} />
            <p className="text-sm" style={{ color: "#94a3b8" }}>
              Bir yolculuğu seçin — rota haritada görünür
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
