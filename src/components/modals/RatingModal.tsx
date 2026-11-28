"use client";
import React, { useState } from "react";
import { Star, X, Award, Leaf, CheckCircle } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { TIER_CONFIG, calculateCommissionAndCashback } from "@/lib/utils";

export function RatingModal() {
  const { state, dispatch } = useApp();
  const trip = state.activeTrip;
  const [driverRating, setDriverRating] = useState(5);
  const [passengerRating, setPassengerRating] = useState(5);
  const [hoverDriver, setHoverDriver] = useState(0);
  const [hoverPassenger, setHoverPassenger] = useState(0);

  if (!trip) return null;

  const listing = trip.listing;
  const isUserPassenger = trip.userRole === "passenger";

  const { commission, driverCashback, passengerCashback } =
    calculateCommissionAndCashback(
      listing.price.solAmount,
      listing.driverProfile?.tier ?? "STANDARD",
      listing.passengerProfile?.tier ?? state.user.tier
    );

  const userCashback = isUserPassenger ? passengerCashback : driverCashback;
  const userNet = isUserPassenger
    ? 0
    : listing.price.solAmount - commission + driverCashback;

  function handleSubmit() {
    dispatch({
      type: "COMPLETE_TRIP",
      payload: { driverRating, passengerRating },
    });
  }

  return (
    <div className="modal-backdrop">
      <div
        className="rounded-2xl w-full max-w-md overflow-hidden"
        style={{ background: "#131A2A", border: "1px solid #2a3550" }}
      >
        {/* Header */}
        <div
          className="text-center px-5 py-6"
          style={{
            background: "linear-gradient(135deg, #9945FF20, #14F19510)",
            borderBottom: "1px solid #2a3550",
          }}
        >
          <div className="text-4xl mb-2">🏁</div>
          <h2 className="text-xl font-bold text-white mb-1">
            Yolculuk Tamamlandı!
          </h2>
          <p className="text-sm" style={{ color: "#94a3b8" }}>
            {listing.origin.label} → {listing.destination.label}
          </p>
        </div>

        <div className="p-5 flex flex-col gap-5">
          {/* Financial summary */}
          <div
            className="p-4 rounded-xl"
            style={{ background: "#0B0F19", border: "1px solid #14F19550" }}
          >
            <div className="text-sm font-bold text-white mb-3 flex items-center gap-1.5">
              <CheckCircle size={16} style={{ color: "#14F195" }} />
              Escrow Hesaplaması
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-2 rounded-lg" style={{ background: "#131A2A", border: "1px solid #2a3550" }}>
                <div style={{ color: "#94a3b8" }}>Toplam Ücret</div>
                <div className="font-bold text-white">◎{listing.price.solAmount.toFixed(5)}</div>
              </div>
              <div className="p-2 rounded-lg" style={{ background: "#131A2A", border: "1px solid #2a3550" }}>
                <div style={{ color: "#94a3b8" }}>Platform (%15)</div>
                <div className="font-bold" style={{ color: "#ef4444" }}>-◎{commission.toFixed(5)}</div>
              </div>
              <div className="p-2 rounded-lg" style={{ background: "#14F19515", border: "1px solid #14F19550" }}>
                <div style={{ color: "#94a3b8" }}>Cashback ({TIER_CONFIG[state.user.tier].label})</div>
                <div className="font-bold" style={{ color: "#14F195" }}>+◎{userCashback.toFixed(5)}</div>
              </div>
              {!isUserPassenger && (
                <div className="p-2 rounded-lg" style={{ background: "#9945FF15", border: "1px solid #9945FF50" }}>
                  <div style={{ color: "#94a3b8" }}>Net Kazancınız</div>
                  <div className="font-bold" style={{ color: "#9945FF" }}>◎{userNet.toFixed(5)}</div>
                </div>
              )}
            </div>
          </div>

          {/* CO2 */}
          <div
            className="flex items-center gap-3 p-3 rounded-xl"
            style={{ background: "#14F19510", border: "1px solid #14F19530" }}
          >
            <Leaf size={20} style={{ color: "#14F195" }} />
            <div>
              <div className="text-sm font-medium" style={{ color: "#14F195" }}>
                CO₂ Tasarrufu
              </div>
              <div className="text-xs" style={{ color: "#94a3b8" }}>
                Bu yolculukta {(listing.distanceKm * 0.12).toFixed(2)} kg CO₂ tasarruf edildi
              </div>
            </div>
          </div>

          {/* Rating: Driver */}
          <div>
            <div className="text-sm font-medium text-white mb-2">
              {isUserPassenger ? "Sürücüyü Değerlendir" : "Kendinizi Değerlendirin"}
            </div>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  className="star-btn text-2xl"
                  onMouseEnter={() => setHoverDriver(s)}
                  onMouseLeave={() => setHoverDriver(0)}
                  onClick={() => setDriverRating(s)}
                >
                  <Star
                    size={28}
                    fill={s <= (hoverDriver || driverRating) ? "#FFD700" : "none"}
                    stroke={s <= (hoverDriver || driverRating) ? "#FFD700" : "#2a3550"}
                  />
                </button>
              ))}
              <span className="text-sm font-bold text-white ml-2">
                {driverRating}/5
              </span>
            </div>
          </div>

          {/* Rating: Passenger */}
          <div>
            <div className="text-sm font-medium text-white mb-2">
              {isUserPassenger ? "Kendinizi Değerlendirin" : "Yolcuyu Değerlendir"}
            </div>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  className="star-btn"
                  onMouseEnter={() => setHoverPassenger(s)}
                  onMouseLeave={() => setHoverPassenger(0)}
                  onClick={() => setPassengerRating(s)}
                >
                  <Star
                    size={28}
                    fill={s <= (hoverPassenger || passengerRating) ? "#FFD700" : "none"}
                    stroke={s <= (hoverPassenger || passengerRating) ? "#FFD700" : "#2a3550"}
                  />
                </button>
              ))}
              <span className="text-sm font-bold text-white ml-2">
                {passengerRating}/5
              </span>
            </div>
          </div>

          {/* Submit */}
          <button
            onClick={handleSubmit}
            className="w-full py-3 rounded-xl font-bold text-white flex items-center justify-center gap-2"
            style={{ background: "linear-gradient(135deg, #9945FF, #14F195)" }}
          >
            <Award size={18} />
            Değerlendirmeyi Tamamla & Bitir
          </button>
        </div>
      </div>
    </div>
  );
}
