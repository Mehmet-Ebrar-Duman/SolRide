"use client";

import React, { useRef, useState } from "react";
import {
  BadgeCheck,
  CalendarDays,
  CarFront,
  Check,
  CheckCircle2,
  Fuel,
  CreditCard,
  Palette,
  Save,
  ShieldCheck,
  Upload,
  UserRound,
  Users,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/context/AppContext";
import { ReviewsCard } from "@/components/tabs/HistoryTab";
import { SpotlightCard } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { Vehicle } from "@/types";
import { cn } from "@/lib/cn";

const FUEL_OPTIONS: { value: NonNullable<Vehicle["fuel"]>; label: string }[] = [
  { value: "electric", label: "Elektrik" },
  { value: "hybrid", label: "Hibrit" },
  { value: "petrol", label: "Benzin" },
  { value: "diesel", label: "Dizel" },
];

export function KycTab() {
  const { state, dispatch } = useApp();
  const user = state.user;

  const [name, setName] = useState(user.name);
  const [brand, setBrand] = useState(user.vehicle?.brand ?? "");
  const [model, setModel] = useState(user.vehicle?.model ?? "");
  const [plate, setPlate] = useState(user.vehicle?.plate ?? "");
  const [seats, setSeats] = useState(user.vehicle?.seats ?? 4);
  const [year, setYear] = useState(user.vehicle?.year ?? 2023);
  const [color, setColor] = useState(user.vehicle?.color ?? "");
  const [fuel, setFuel] = useState<NonNullable<Vehicle["fuel"]>>(
    user.vehicle?.fuel ?? "hybrid"
  );
  const [licenseFileName, setLicenseFileName] = useState(
    user.licenseFileName ?? ""
  );
  const [licenseUploaded, setLicenseUploaded] = useState(
    user.licenseUploaded
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  const hasVehicle = Boolean(brand.trim() && model.trim() && plate.trim());

  function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Dosya 5 MB'dan küçük olmalı.");
      return;
    }
    setLicenseFileName(file.name);
    setLicenseUploaded(true);
    toast.success("Ehliyet dosyası yüklendi (demo).");
  }

  function handleSave() {
    if (!hasVehicle) {
      toast.error("Araç bilgilerini tamamla: marka, model ve plaka.");
      return;
    }
    const vehicle: Vehicle = {
      brand: brand.trim(),
      model: model.trim(),
      plate: plate.trim().toUpperCase(),
      seats,
      year,
      color: color.trim() || undefined,
      fuel,
    };
    dispatch({
      type: "UPDATE_USER_PROFILE",
      payload: {
        name: name.trim() || user.name,
        avatar: initialsOf(name.trim() || user.name),
        vehicle,
        licenseUploaded,
        licenseFileName: licenseFileName || undefined,
      },
    });
    toast.success("Araç ve profil bilgileri kaydedildi.");
  }

  function handleVerifyKyc() {
    if (!hasVehicle) {
      toast.error("KYC için önce araç bilgilerini doldur.");
      return;
    }
    dispatch({
      type: "UPDATE_USER_PROFILE",
      payload: {
        name: name.trim() || user.name,
        avatar: initialsOf(name.trim() || user.name),
        kycVerified: true,
        licenseUploaded: true,
        licenseFileName: licenseFileName || "ehliyet-demo.pdf",
        vehicle: {
          brand: brand.trim(),
          model: model.trim(),
          plate: plate.trim().toUpperCase(),
          seats,
          year,
          color: color.trim() || undefined,
          fuel,
        },
      },
    });
    setLicenseUploaded(true);
    if (!licenseFileName) setLicenseFileName("ehliyet-demo.pdf");
    toast.success("KYC doğrulandı. Sürücü rozetin aktif.");
  }

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto w-full max-w-[1240px] px-4 pb-10 pt-5 sm:px-6 sm:pt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Profil ve araç</h1>
          <span className="text-sm text-ink-400">{user.kycVerified ? "KYC doğrulandı" : "KYC bekliyor"}</span>
        </div>
        <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_360px]">
          {/* ─── Form ───────────────────────────────────────────────────── */}
          <div className="space-y-4">
            <SpotlightCard color="sol" className="p-4 sm:p-5">
              <div className="flex items-center gap-2">
                <div className="grid h-9 w-9 place-items-center rounded-lg border border-border bg-muted text-ink-200">
                  <UserRound className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-foreground">
                    Kişisel bilgiler
                  </h2>
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <Field label="Görünen ad">
                  <input
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Ad Soyad"
                    className="h-10 w-full rounded-lg border border-border bg-obsidian/60 px-3 text-sm text-foreground outline-none transition-colors placeholder:text-ink-500 focus:border-sol/30"
                  />
                </Field>
              </div>
            </SpotlightCard>

            <SpotlightCard color="iris" className="p-4 sm:p-5">
              <div className="flex items-center gap-2">
                <div className="grid h-9 w-9 place-items-center rounded-lg border border-iris/20 bg-iris/[0.06] text-iris">
                  <CarFront className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-foreground">
                    Araç bilgileri
                  </h2>
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <Field label="Marka">
                  <input
                    value={brand}
                    onChange={(event) => setBrand(event.target.value)}
                    placeholder="Örn. Tesla"
                    className="h-10 w-full rounded-lg border border-border bg-obsidian/60 px-3 text-sm text-foreground outline-none transition-colors placeholder:text-ink-500 focus:border-iris/30"
                  />
                </Field>
                <Field label="Model">
                  <input
                    value={model}
                    onChange={(event) => setModel(event.target.value)}
                    placeholder="Örn. Model 3"
                    className="h-10 w-full rounded-lg border border-border bg-obsidian/60 px-3 text-sm text-foreground outline-none transition-colors placeholder:text-ink-500 focus:border-iris/30"
                  />
                </Field>
                <Field label="Plaka">
                  <input
                    value={plate}
                    onChange={(event) => setPlate(event.target.value)}
                    placeholder="34 SR 2026"
                    className="mono-num h-10 w-full rounded-lg border border-border bg-obsidian/60 px-3 text-sm uppercase text-foreground outline-none transition-colors placeholder:text-ink-500 focus:border-iris/30"
                  />
                </Field>
                <Field label="Renk">
                  <div className="relative">
                    <Palette className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-500" />
                    <input
                      value={color}
                      onChange={(event) => setColor(event.target.value)}
                      placeholder="Midnight Silver"
                      className="h-10 w-full rounded-lg border border-border bg-obsidian/60 pl-9 pr-3 text-sm text-foreground outline-none transition-colors placeholder:text-ink-500 focus:border-iris/30"
                    />
                  </div>
                </Field>
                <Field label="Koltuk kapasitesi">
                  <div className="relative">
                    <Users className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-500" />
                    <select
                      value={seats}
                      onChange={(event) =>
                        setSeats(parseInt(event.target.value, 10))
                      }
                      className="h-10 w-full appearance-none rounded-lg border border-border bg-obsidian/60 pl-9 pr-3 text-sm text-foreground outline-none transition-colors focus:border-iris/30"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((value) => (
                        <option key={value} value={value}>
                          {value} koltuk
                        </option>
                      ))}
                    </select>
                  </div>
                </Field>
                <Field label="Model yılı">
                  <div className="relative">
                    <CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-500" />
                    <input
                      type="number"
                      min={1990}
                      max={2027}
                      value={year}
                      onChange={(event) =>
                        setYear(parseInt(event.target.value, 10) || 2023)
                      }
                      className="mono-num h-10 w-full rounded-lg border border-border bg-obsidian/60 pl-9 pr-3 text-sm text-foreground outline-none transition-colors focus:border-iris/30"
                    />
                  </div>
                </Field>
              </div>

              <div className="mt-3">
                <Field label="Yakıt tipi">
                  <div className="grid grid-cols-4 gap-1.5">
                    {FUEL_OPTIONS.map((option) => {
                      const active = fuel === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => setFuel(option.value)}
                          className={cn(
                            "flex h-9 items-center justify-center gap-1 rounded-lg border text-sm font-semibold transition-colors",
                            active
                              ? "border-sol/30 bg-sol/[0.08] text-sol"
                              : "border-border bg-muted text-ink-400 hover:text-ink-200"
                          )}
                        >
                          {option.value === "electric" ? (
                            <Zap className="h-3 w-3" />
                          ) : (
                            <Fuel className="h-3 w-3" />
                          )}
                          {option.label}
                        </button>
                      );
                    })}
                  </div>
                </Field>
              </div>
            </SpotlightCard>

            <SpotlightCard color="gold" className="p-4 sm:p-5">
              <div className="flex items-center gap-2">
                <div className="grid h-9 w-9 place-items-center rounded-lg border border-gold/20 bg-gold/[0.06] text-gold">
                  <CreditCard className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-foreground">
                    Ehliyet & KYC
                  </h2>
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className={cn(
                    "flex h-[104px] flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed transition-colors",
                    licenseUploaded
                      ? "border-sol/30 bg-sol/[0.05]"
                      : "border-border bg-muted hover:border-border"
                  )}
                >
                  {licenseUploaded ? (
                    <>
                      <CheckCircle2 className="h-5 w-5 text-sol" />
                      <span className="text-sm font-semibold text-sol">
                        Ehliyet yüklendi
                      </span>
                      <span className="max-w-[180px] truncate text-sm text-ink-500">
                        {licenseFileName || "ehliyet-demo.pdf"}
                      </span>
                    </>
                  ) : (
                    <>
                      <Upload className="h-5 w-5 text-ink-400" />
                      <span className="text-sm font-semibold text-ink-200">
                        Ehliyet yükle
                      </span>
                      <span className="text-sm text-ink-500">
                        PDF / JPG · maks. 5 MB
                      </span>
                    </>
                  )}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="hidden"
                  onChange={handleFile}
                />

                <div className="rounded-lg border border-border bg-muted p-3">
                  <div className="text-sm font-medium text-ink-500">
                    Doğrulama durumu
                  </div>
                  <div className="mt-2 space-y-1.5">
                    <CheckRow
                      label="Ehliyet"
                      done={licenseUploaded}
                    />
                    <CheckRow
                      label="Araç bilgisi"
                      done={hasVehicle}
                    />
                    <CheckRow label="KYC" done={user.kycVerified} />
                  </div>
                </div>
              </div>

              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <Button
                  variant="secondary"
                  className="flex-1"
                  onClick={handleSave}
                >
                  <Save className="h-4 w-4" />
                  Bilgileri kaydet
                </Button>
                <Button
                  className="flex-1"
                  shimmer
                  onClick={handleVerifyKyc}
                  disabled={user.kycVerified && licenseUploaded}
                >
                  <ShieldCheck className="h-4 w-4" />
                  {user.kycVerified ? "KYC doğrulandı" : "KYC'yi doğrula"}
                </Button>
              </div>
              <p className="mt-3 text-sm text-ink-400">Demo doğrulaması. Yalnızca dosya adı ve doğrulama durumu kaydedilir.</p>
            </SpotlightCard>
          </div>

          {/* ─── Preview ────────────────────────────────────────────────── */}
          <aside><ReviewsCard /></aside>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-ink-400">
        {label}
      </span>
      {children}
    </label>
  );
}

function CheckRow({ label, done }: { label: string; done: boolean }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-ink-400">{label}</span>
      {done ? (
        <span className="flex items-center gap-1 font-semibold text-sol">
          <Check className="h-3 w-3" />
          Tamam
        </span>
      ) : (
        <span className="flex items-center gap-1 text-ink-500">
          <span className="h-1.5 w-1.5 rounded-full bg-ink-500" />
          Eksik
        </span>
      )}
    </div>
  );
}

function initialsOf(value: string): string {
  return value
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
