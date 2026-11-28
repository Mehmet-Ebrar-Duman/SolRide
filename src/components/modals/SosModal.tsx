"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  CarFront,
  Copy,
  MapPin,
  Phone,
  ShieldAlert,
  ShieldCheck,
  Snowflake,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/context/AppContext";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { TierBadge } from "@/components/ui/tier-badge";
import { formatDateTime, formatDistance } from "@/lib/utils";
import { truncateAddress } from "@/lib/solana";

export function SosModal() {
  const { state, dispatch } = useApp();
  const trip = state.activeTrip;
  const [copied, setCopied] = useState(false);

  const counterpart = useMemo(() => {
    if (!trip) return undefined;
    return trip.userRole === "passenger"
      ? trip.listing.driverProfile
      : trip.listing.passengerProfile;
  }, [trip]);

  const cardText = useMemo(() => {
    if (!trip) return "";
    const vehicle = counterpart?.vehicle;
    return [
      "SolRide Güvenlik Kartı",
      "======================",
      `Oluşturulma: ${new Date().toLocaleString("tr-TR")}`,
      `Yolculuk ID: ${trip.id}`,
      `Escrow: FROZEN_DISPUTE`,
      `İşlem: ${trip.escrowProof?.signature ?? "—"}`,
      `Karşı taraf: ${counterpart?.name ?? "Bilinmeyen"}`,
      `Puan: ${counterpart?.rating ?? "—"}`,
      `KYC: ${counterpart?.kycVerified ? "Doğrulandı" : "Doğrulanmadı"}`,
      `Araç: ${vehicle ? `${vehicle.brand} ${vehicle.model}` : "—"}`,
      `Plaka: ${vehicle?.plate ?? "—"}`,
      `Başlangıç: ${trip.listing.origin.label} (${trip.listing.origin.lat.toFixed(
        4
      )}, ${trip.listing.origin.lng.toFixed(4)})`,
      `Varış: ${trip.listing.destination.label} (${trip.listing.destination.lat.toFixed(
        4
      )}, ${trip.listing.destination.lng.toFixed(4)})`,
      `Mesafe: ${formatDistance(trip.listing.distanceKm)}`,
      "Acil: 112 · Polis: 155 · İtfaiye: 110",
    ].join("\n");
  }, [trip, counterpart]);

  if (!trip) return null;

  function close() {
    dispatch({ type: "SET_SOS_MODAL", payload: false });
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(cardText);
      setCopied(true);
      toast.success("Güvenlik kartı panoya kopyalandı.");
      setTimeout(() => setCopied(false), 2200);
    } catch {
      toast.error("Kart kopyalanamadı. Metni elle seçebilirsin.");
    }
  }

  return (
    <Modal
      open={state.sosModalActive}
      onClose={close}
      ariaLabel="Acil durum güvenlik kartı"
      className="max-w-md"
    >
      <div className="relative overflow-hidden border-b border-red-500/20 p-5">
        <div className="pointer-events-none absolute -right-8 -top-12 h-36 w-36 rounded-full bg-red-500/[0.14] blur-3xl" />
        <div className="relative flex items-center gap-2.5">
          <div className="grid h-10 w-10 place-items-center rounded-xl border border-red-500/30 bg-red-500/[0.1] text-red-400">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-red-400">
              <Snowflake className="h-3 w-3" />
              Escrow donduruldu
            </div>
            <h2 className="mt-0.5 text-base font-semibold tracking-[-0.02em] text-white">
              Acil durum güvenlik kartı
            </h2>
          </div>
        </div>
      </div>

      <div className="space-y-3.5 p-5">
        <div className="flex items-start gap-2.5 rounded-xl border border-red-500/20 bg-red-500/[0.05] p-3">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
          <p className="text-[10px] leading-relaxed text-red-200/80">
            Escrow{" "}
            <span className="font-mono font-semibold text-red-300">
              FROZEN_DISPUTE
            </span>{" "}
            durumuna alındı. Ödeme serbest bırakılmadı. Aşağıdaki kartı
            güvenlik birimleriyle paylaşabilirsin.
          </p>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-3.5">
          <div className="flex items-center gap-2.5">
            <Avatar
              name={counterpart?.name ?? "Bilinmeyen"}
              initials={counterpart?.avatar}
              size="md"
              verified={counterpart?.kycVerified}
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-sm font-semibold text-white">
                  {counterpart?.name ?? "Bilinmeyen"}
                </span>
                <TierBadge tier={counterpart?.tier ?? "STANDARD"} />
              </div>
              <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-ink-400">
                {trip.userRole === "passenger" ? (
                  <CarFront className="h-3 w-3 text-iris" />
                ) : (
                  <UserRound className="h-3 w-3 text-sol" />
                )}
                {trip.userRole === "passenger" ? "Sürücü" : "Yolcu"} ·{" "}
                {counterpart?.rating.toFixed(1)} puan
              </div>
            </div>
            {counterpart?.kycVerified && (
              <ShieldCheck className="h-4 w-4 text-sol" />
            )}
          </div>

          <div className="mt-3 space-y-1.5 rounded-xl border border-white/[0.06] bg-obsidian/50 p-2.5">
            <Row label="Yolculuk" value={trip.id} />
            <Row
              label="Araç"
              value={
                counterpart?.vehicle
                  ? `${counterpart.vehicle.brand} ${counterpart.vehicle.model}`
                  : "—"
              }
            />
            <Row label="Plaka" value={counterpart?.vehicle?.plate ?? "—"} />
            <Row
              label="KYC"
              value={counterpart?.kycVerified ? "Doğrulandı" : "Doğrulanmadı"}
              highlight={counterpart?.kycVerified}
            />
            <Row
              label="Canlı konum"
              value={`${trip.listing.origin.lat.toFixed(
                4
              )}, ${trip.listing.origin.lng.toFixed(4)}`}
            />
            <Row
              label="Escrow tx"
              value={truncateAddress(trip.escrowProof?.signature ?? "—", 8)}
            />
            <Row
              label="Başlangıç"
              value={formatDateTime(trip.startTime)}
            />
          </div>

          <div className="mt-2 flex items-center gap-1.5 text-[9px] text-ink-500">
            <MapPin className="h-3 w-3 text-red-400" />
            {trip.listing.origin.label} → {trip.listing.destination.label}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {[
            { label: "Acil", number: "112", icon: <Phone className="h-3 w-3" /> },
            { label: "Polis", number: "155", icon: <ShieldAlert className="h-3 w-3" /> },
            { label: "İtfaiye", number: "110", icon: <AlertTriangle className="h-3 w-3" /> },
          ].map((item) => (
            <a
              key={item.number}
              href={`tel:${item.number}`}
              className="flex flex-col items-center gap-1 rounded-xl border border-red-500/20 bg-red-500/[0.05] py-2 transition-colors hover:bg-red-500/[0.1]"
            >
              <span className="flex items-center gap-1 text-red-400">
                {item.icon}
              </span>
              <span className="mono-num text-sm font-bold text-red-300">
                {item.number}
              </span>
              <span className="text-[8px] uppercase tracking-[0.12em] text-ink-500">
                {item.label}
              </span>
            </a>
          ))}
        </div>

        <div className="flex gap-2">
          <Button
            variant="secondary"
            size="lg"
            className="flex-1"
            onClick={close}
          >
            Kapat
          </Button>
          <Button
            variant="danger"
            size="lg"
            className="flex-[1.6]"
            onClick={handleCopy}
          >
            <Copy className="h-4 w-4" />
            {copied ? "Kopyalandı" : "Güvenlik kartını kopyala"}
          </Button>
        </div>

        <p className="text-center text-[8px] leading-relaxed text-ink-500">
          Bu kart yalnızca acil durumlarda resmi birimlerle paylaşılmak üzere
          üretilmiştir. Demo verileri cihazında saklanır.
        </p>
      </div>
    </Modal>
  );
}

function Row({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-3 text-[10px]">
      <span className="shrink-0 text-ink-500">{label}</span>
      <span
        className={
          highlight
            ? "mono-num min-w-0 truncate text-right font-semibold text-sol"
            : "mono-num min-w-0 truncate text-right font-medium text-ink-200"
        }
      >
        {value}
      </span>
    </div>
  );
}
