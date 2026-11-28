"use client";
import React, { useState } from "react";
import {
  ShieldCheck,
  Car,
  Upload,
  CheckCircle,
  AlertCircle,
  FileText,
  User,
  Award,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { Vehicle } from "@/types";

export function KycTab() {
  const { state, dispatch } = useApp();
  const user = state.user;

  const [vehicleForm, setVehicleForm] = useState<Partial<Vehicle>>(
    user.vehicle ?? {}
  );
  const [licenseFile, setLicenseFile] = useState<string | null>(null);

  function handleVehicleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!vehicleForm.brand || !vehicleForm.model || !vehicleForm.plate || !vehicleForm.seats)
      return;
    dispatch({
      type: "UPDATE_USER_PROFILE",
      payload: {
        vehicle: {
          brand: vehicleForm.brand,
          model: vehicleForm.model,
          plate: vehicleForm.plate,
          seats: vehicleForm.seats,
          year: vehicleForm.year,
        },
      },
    });
  }

  function handleLicenseUpload() {
    setLicenseFile("ehliyet_foto.jpg");
    dispatch({ type: "UPDATE_USER_PROFILE", payload: { licenseUploaded: true } });
  }

  function handleKyc() {
    dispatch({
      type: "UPDATE_USER_PROFILE",
      payload: { kycVerified: true },
    });
  }

  return (
    <div
      className="flex h-full overflow-y-auto p-6 gap-6 flex-wrap"
      style={{ background: "#0B0F19" }}
    >
      {/* Profile Summary */}
      <div
        className="p-5 rounded-2xl self-start"
        style={{
          background: "#131A2A",
          border: "1px solid #2a3550",
          minWidth: "280px",
        }}
      >
        <div className="flex items-center gap-3 mb-4">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center text-3xl"
            style={{ background: "#0B0F19", border: "2px solid #2a3550" }}
          >
            {user.avatar}
          </div>
          <div>
            <div className="font-bold text-white text-lg">{user.name}</div>
            <div className="flex items-center gap-2 mt-1">
              {user.kycVerified ? (
                <span
                  className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full"
                  style={{ background: "#14F19520", color: "#14F195", border: "1px solid #14F19550" }}
                >
                  <ShieldCheck size={11} />
                  KYC Doğrulandı
                </span>
              ) : (
                <span
                  className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full"
                  style={{ background: "#ef444420", color: "#ef4444", border: "1px solid #ef444450" }}
                >
                  <AlertCircle size={11} />
                  KYC Eksik
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 text-center">
          {[
            { label: "Toplam Sefer", value: user.totalTrips, color: "#14F195" },
            { label: "Puan", value: user.rating.toFixed(1) + " ★", color: "#FFD700" },
            { label: "Lider Sırası", value: `#${user.leaderboardRank}`, color: "#9945FF" },
            { label: "CO₂ Tasarrufu", value: `${user.co2SavedKg.toFixed(1)}kg`, color: "#14F195" },
          ].map((item) => (
            <div
              key={item.label}
              className="p-2 rounded-lg"
              style={{ background: "#0B0F19", border: "1px solid #2a3550" }}
            >
              <div className="font-bold" style={{ color: item.color }}>
                {item.value}
              </div>
              <div className="text-xs" style={{ color: "#94a3b8" }}>
                {item.label}
              </div>
            </div>
          ))}
        </div>

        {/* Badges */}
        {user.badges.length > 0 && (
          <div className="mt-4">
            <div className="text-xs font-medium mb-2 flex items-center gap-1" style={{ color: "#9945FF" }}>
              <Award size={12} />
              Rozetler ({user.badges.length})
            </div>
            <div className="flex flex-wrap gap-2">
              {user.badges.map((b) => (
                <span key={b.id} title={b.name} className="text-xl cursor-help">
                  {b.emoji}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Vehicle Form */}
      <div
        className="p-5 rounded-2xl flex-1"
        style={{
          background: "#131A2A",
          border: "1px solid #2a3550",
          minWidth: "300px",
          maxWidth: "420px",
        }}
      >
        <div className="flex items-center gap-2 mb-4">
          <Car size={18} style={{ color: "#9945FF" }} />
          <h3 className="font-bold text-white">Araç Bilgileri</h3>
          {user.vehicle && (
            <CheckCircle size={15} style={{ color: "#14F195" }} />
          )}
        </div>

        {user.vehicle && (
          <div
            className="mb-4 p-3 rounded-lg"
            style={{ background: "#0B0F19", border: "1px solid #14F19550" }}
          >
            <div className="text-xs font-medium mb-1" style={{ color: "#14F195" }}>
              Kayıtlı Araç
            </div>
            <div className="text-sm text-white">
              {user.vehicle.brand} {user.vehicle.model} ({user.vehicle.year ?? "—"})
            </div>
            <div className="text-xs mt-0.5" style={{ color: "#94a3b8" }}>
              Plaka: {user.vehicle.plate} · {user.vehicle.seats} koltuk
            </div>
          </div>
        )}

        <form onSubmit={handleVehicleSubmit} className="flex flex-col gap-3">
          {[
            { key: "brand", label: "Araç Markası", placeholder: "Örn: Renault" },
            { key: "model", label: "Araç Modeli", placeholder: "Örn: Megane" },
            { key: "plate", label: "Plaka", placeholder: "Örn: 34 TR 456" },
          ].map((field) => (
            <div key={field.key}>
              <label className="text-xs mb-1 block" style={{ color: "#94a3b8" }}>
                {field.label}
              </label>
              <input
                className="w-full px-3 py-2 rounded-lg text-sm outline-none"
                style={{
                  background: "#0B0F19",
                  border: "1px solid #2a3550",
                  color: "#e2e8f0",
                }}
                placeholder={field.placeholder}
                value={(vehicleForm as Record<string, string | number>)[field.key] as string ?? ""}
                onChange={(e) =>
                  setVehicleForm({ ...vehicleForm, [field.key]: e.target.value })
                }
              />
            </div>
          ))}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs mb-1 block" style={{ color: "#94a3b8" }}>
                Koltuk Sayısı
              </label>
              <input
                type="number"
                min={1}
                max={9}
                className="w-full px-3 py-2 rounded-lg text-sm outline-none"
                style={{
                  background: "#0B0F19",
                  border: "1px solid #2a3550",
                  color: "#e2e8f0",
                }}
                value={vehicleForm.seats ?? ""}
                onChange={(e) =>
                  setVehicleForm({ ...vehicleForm, seats: parseInt(e.target.value) })
                }
              />
            </div>
            <div>
              <label className="text-xs mb-1 block" style={{ color: "#94a3b8" }}>
                Model Yılı
              </label>
              <input
                type="number"
                min={2000}
                max={2026}
                className="w-full px-3 py-2 rounded-lg text-sm outline-none"
                style={{
                  background: "#0B0F19",
                  border: "1px solid #2a3550",
                  color: "#e2e8f0",
                }}
                value={vehicleForm.year ?? ""}
                onChange={(e) =>
                  setVehicleForm({ ...vehicleForm, year: parseInt(e.target.value) })
                }
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-lg font-medium text-white"
            style={{
              background: "linear-gradient(135deg, #9945FF, #14F195)",
            }}
          >
            Araç Bilgilerini Kaydet
          </button>
        </form>
      </div>

      {/* KYC & License */}
      <div
        className="p-5 rounded-2xl self-start"
        style={{
          background: "#131A2A",
          border: "1px solid #2a3550",
          minWidth: "280px",
          maxWidth: "340px",
        }}
      >
        <div className="flex items-center gap-2 mb-4">
          <ShieldCheck size={18} style={{ color: "#14F195" }} />
          <h3 className="font-bold text-white">KYC & Kimlik Doğrulama</h3>
        </div>

        {/* License Upload */}
        <div
          className="p-4 rounded-xl mb-4"
          style={{ background: "#0B0F19", border: "1px solid #2a3550" }}
        >
          <div className="flex items-center gap-2 mb-3">
            <FileText size={16} style={{ color: "#9945FF" }} />
            <span className="text-sm font-medium text-white">Ehliyet Yükleme</span>
            {user.licenseUploaded && (
              <CheckCircle size={14} style={{ color: "#14F195" }} />
            )}
          </div>

          {user.licenseUploaded ? (
            <div
              className="flex items-center gap-2 p-2 rounded-lg text-xs"
              style={{ background: "#14F19515", border: "1px solid #14F19530" }}
            >
              <CheckCircle size={12} style={{ color: "#14F195" }} />
              <span style={{ color: "#14F195" }}>
                {licenseFile ?? "ehliyet_foto.jpg"} — Yüklendi
              </span>
            </div>
          ) : (
            <button
              onClick={handleLicenseUpload}
              className="w-full py-3 rounded-lg border-2 border-dashed flex flex-col items-center gap-2 text-sm transition-all hover:opacity-80"
              style={{ borderColor: "#2a3550", color: "#94a3b8" }}
            >
              <Upload size={20} />
              Ehliyet Fotoğrafı Yükle (Simülasyon)
            </button>
          )}
        </div>

        {/* KYC Button */}
        <div
          className="p-4 rounded-xl"
          style={{ background: "#0B0F19", border: "1px solid #2a3550" }}
        >
          <div className="text-sm font-medium text-white mb-2">
            Kimlik Doğrulama (KYC)
          </div>
          <div className="text-xs mb-3" style={{ color: "#94a3b8" }}>
            Faz 2'de gerçek Civic/Worldcoin KYC entegre edilecek. Şimdilik demo doğrulama yapabilirsiniz.
          </div>
          {user.kycVerified ? (
            <div
              className="flex items-center gap-2 py-2 px-3 rounded-lg"
              style={{ background: "#14F19520", border: "1px solid #14F19550" }}
            >
              <ShieldCheck size={16} style={{ color: "#14F195" }} />
              <span className="font-bold" style={{ color: "#14F195" }}>
                KYC Doğrulandı ✓
              </span>
            </div>
          ) : (
            <button
              onClick={handleKyc}
              className="w-full py-2.5 rounded-lg font-bold text-white flex items-center justify-center gap-2"
              style={{
                background: "linear-gradient(135deg, #14F195, #9945FF)",
              }}
            >
              <ShieldCheck size={16} />
              KYC Doğrulamayı Tamamla (Demo)
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
