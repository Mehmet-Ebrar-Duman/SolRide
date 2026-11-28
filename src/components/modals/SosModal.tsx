"use client";

import React, { useEffect, useMemo, useState } from "react";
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
  const geolocation = typeof navigator === "undefined" ? undefined : navigator.geolocation;
  const [location, setLocation] = useState(geolocation ? "Waiting for location permission" : "Device location is unavailable");

  useEffect(() => {
    if (!geolocation) return;
    const watch = geolocation.watchPosition(
      ({ coords }) => setLocation(coords.latitude.toFixed(6) + ", " + coords.longitude.toFixed(6)),
      () => setLocation("Unable to get device location"),
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 5000 }
    );
    return () => geolocation.clearWatch(watch);
  }, [geolocation]);

  const driver = trip?.userRole === "driver" ? state.user : trip?.listing.driverProfile;

  const counterpart = useMemo(() => {
    if (!trip) return undefined;
    return trip.userRole === "passenger"
      ? trip.listing.driverProfile
      : trip.listing.passengerProfile;
  }, [trip]);

  const cardText = useMemo(() => {
    if (!trip) return "";
    const vehicle = driver?.vehicle;
    return [
      "SolRide Safety Card",
      "======================",
      `Created: ${new Date().toLocaleString("en-US")}`,
      `Ride ID: ${trip.id}`,
      `Escrow: FROZEN_DISPUTE`,
      `Transaction: ${trip.escrowProof?.signature ?? "—"}`,
      "Driver: " + (driver?.name ?? "—"),
      `Other participant: ${counterpart?.name ?? "Unknown"}`,
      `Score: ${counterpart?.rating ?? "—"}`,
      `KYC: ${driver?.kycVerified ? "Verified" : "Unverified"}`,
      `Vehicle: ${vehicle ? `${vehicle.brand} ${vehicle.model}` : "—"}`,
      `License plate: ${vehicle?.plate ?? "—"}`,
      `Pickup: ${trip.listing.origin.label} (${trip.listing.origin.lat.toFixed(
        4
      )}, ${trip.listing.origin.lng.toFixed(4)})`,
      `Destination: ${trip.listing.destination.label} (${trip.listing.destination.lat.toFixed(
        4
      )}, ${trip.listing.destination.lng.toFixed(4)})`,
      `Distance: ${formatDistance(trip.listing.distanceKm)}`,
      "Device location: " + location,
      "Emergency number: 112",
    ].join("\n");
  }, [trip, counterpart, driver, location]);

  if (!trip) return null;

  function close() {
    dispatch({ type: "SET_SOS_MODAL", payload: false });
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(cardText);
      setCopied(true);
      toast.success("Safety card copied to the clipboard.");
      setTimeout(() => setCopied(false), 2200);
    } catch {
      toast.error("Unable to copy the card. You can select and copy the text manually.");
    }
  }

  return (
    <Modal
      open={state.sosModalActive}
      onClose={close}
      ariaLabel="Emergency safety card"
      className="max-w-md"
    >
      <div className="relative overflow-hidden border-b border-red-500/20 p-5">
        <div className="relative flex items-center gap-2.5">
          <div className="grid h-10 w-10 place-items-center rounded-lg border border-red-500/30 bg-red-500/[0.1] text-destructive">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-destructive">
              <Snowflake className="h-3 w-3" />
              {trip.escrowProof?.mode === "devnet" ? "Local dispute record" : "Demo escrow frozen"}
            </div>
            <h2 className="mt-0.5 text-base font-semibold tracking-[-0.02em] text-foreground">
              Emergency safety card
            </h2>
          </div>
        </div>
      </div>

      <div className="space-y-3.5 p-5">
        <div className="flex items-start gap-2.5 rounded-lg border border-red-500/20 bg-red-500/[0.05] p-3">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
          <p className="text-xs leading-relaxed text-destructive">
            Escrow{" "}
            <span className="font-mono font-semibold text-destructive">
              FROZEN_DISPUTE
            </span>{" "}
            is active. {trip.escrowProof?.mode === "devnet" && "The Devnet deposit remains in the vault. "}You can share this card
            with emergency responders.
          </p>
        </div>

        <div className="rounded-lg border border-border bg-muted p-3.5">
          <div className="flex items-center gap-2.5">
            <Avatar
              name={counterpart?.name ?? "Unknown"}
              initials={counterpart?.avatar}
              size="md"
              verified={counterpart?.kycVerified}
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-sm font-semibold text-foreground">
                  {counterpart?.name ?? "Unknown"}
                </span>
                <TierBadge tier={counterpart?.tier ?? "STANDARD"} />
              </div>
              <div className="mt-0.5 flex items-center gap-1.5 text-xs text-ink-400">
                {trip.userRole === "passenger" ? (
                  <CarFront className="h-3 w-3 text-iris" />
                ) : (
                  <UserRound className="h-3 w-3 text-sol" />
                )}
                {trip.userRole === "passenger" ? "Driver" : "Passenger"} ·{" "}
                {counterpart?.rating.toFixed(1)} points
              </div>
            </div>
            {counterpart?.kycVerified && (
              <ShieldCheck className="h-4 w-4 text-sol" />
            )}
          </div>

          <div className="mt-3 space-y-1.5 rounded-lg border border-border bg-obsidian/50 p-2.5">
            <Row label="Ride" value={trip.id} />
            <Row label="Driver" value={driver?.name ?? "—"} />
            <Row label="Vehicle" value={driver?.vehicle ? driver.vehicle.brand + " " + driver.vehicle.model : "—"} />
            <Row label="License plate" value={driver?.vehicle?.plate ?? "—"} />
            <Row label="KYC" value={driver?.kycVerified ? "Verified" : "Unverified"} highlight={driver?.kycVerified} />
            <Row label="Live device location" value={location} />
            <Row
              label="Escrow tx"
              value={truncateAddress(trip.escrowProof?.signature ?? "—", 8)}
            />
            <Row
              label="Pickup"
              value={formatDateTime(trip.startTime)}
            />
          </div>

          <div className="mt-2 flex items-center gap-1.5 text-xs text-ink-500">
            <MapPin className="h-3 w-3 text-destructive" />
            {trip.listing.origin.label} → {trip.listing.destination.label}
          </div>
        </div>

        <a href="tel:112" className="flex items-center justify-center gap-2 rounded-lg border border-red-500/25 bg-red-500/10 px-4 py-3 text-sm font-semibold text-destructive">
          <Phone className="h-4 w-4" /> Call 112
        </a>

        <div className="flex gap-2">
          <Button
            variant="secondary"
            size="lg"
            className="flex-1"
            onClick={close}
          >
            Close
          </Button>
          <Button
            variant="danger"
            size="lg"
            className="flex-[1.6]"
            onClick={handleCopy}
          >
            <Copy className="h-4 w-4" />
            {copied ? "Copied" : "Copy safety card"}
          </Button>
        </div>

        <p className="text-center text-xs leading-relaxed text-ink-500">
          Share this card with emergency responders when needed.
          Demo data is stored on your device.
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
    <div className="flex items-start justify-between gap-3 text-xs">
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
