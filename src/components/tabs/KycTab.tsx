"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  BadgeCheck,
  CalendarDays,
  CarFront,
  Check,
  CheckCircle2,
  FileText,
  Fuel,
  CreditCard,
  Info,
  Lock,
  Palette,
  Save,
  ShieldCheck,
  Sparkles,
  Upload,
  UserRound,
  Users,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/context/AppContext";
import { SpotlightCard } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { TierBadge } from "@/components/ui/tier-badge";
import { Progress } from "@/components/ui/progress";
import { formatDateLong } from "@/lib/utils";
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

  const completion = useMemo(() => {
    const checks = [
      Boolean(name.trim()),
      Boolean(brand.trim() && model.trim()),
      Boolean(plate.trim()),
      seats >= 1,
      licenseUploaded,
      user.kycVerified,
    ];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
  }, [name, brand, model, plate, seats, licenseUploaded, user.kycVerified]);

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
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-500">
              <ShieldCheck className="h-3 w-3 text-sol" />
              Kimlik & araç
            </div>
            <h1 className="mt-1.5 text-2xl font-semibold tracking-[-0.035em] text-white sm:text-3xl">
              Sürücü doğrulama merkezi
            </h1>
            <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-ink-400">
              Araç, ehliyet ve KYC bilgilerini tamamla. Doğrulanmış sürücüler
              daha yüksek güven puanı ve öncelikli eşleşme alır.
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-surface/60 px-3.5 py-2.5">
            <div className="min-w-[110px]">
              <div className="flex items-center justify-between text-[8px] font-semibold uppercase tracking-[0.14em] text-ink-500">
                <span>Profil</span>
                <span className="mono-num text-ink-300">%{completion}</span>
              </div>
              <div className="mt-1.5">
                <Progress
                  value={completion}
                  tone={completion === 100 ? "sol" : "iris"}
                />
              </div>
            </div>
            {user.kycVerified ? (
              <span className="flex items-center gap-1 rounded-lg border border-sol/25 bg-sol/[0.08] px-2 py-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-sol">
                <BadgeCheck className="h-3 w-3" />
                Doğrulandı
              </span>
            ) : (
              <span className="flex items-center gap-1 rounded-lg border border-gold/25 bg-gold/[0.08] px-2 py-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-gold">
                <AlertTriangle className="h-3 w-3" />
                Bekliyor
              </span>
            )}
          </div>
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_360px]">
          {/* ─── Form ───────────────────────────────────────────────────── */}
          <div className="space-y-4">
            <SpotlightCard color="sol" className="p-4 sm:p-5">
              <div className="flex items-center gap-2">
                <div className="grid h-9 w-9 place-items-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-ink-200">
                  <UserRound className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-white">
                    Kişisel bilgiler
                  </h2>
                  <p className="text-[9px] text-ink-500">
                    Görünen ad ve profil kimliği
                  </p>
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <Field label="Görünen ad">
                  <input
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Ad Soyad"
                    className="h-10 w-full rounded-lg border border-white/[0.08] bg-obsidian/60 px-3 text-xs text-white outline-none transition-colors placeholder:text-ink-500 focus:border-sol/30"
                  />
                </Field>
                <Field label="Cüzdan">
                  <div className="flex h-10 items-center gap-2 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3">
                    <Lock className="h-3 w-3 text-sol" />
                    <span className="mono-num truncate text-[10px] text-ink-300">
                      {state.activeRole === "driver"
                        ? "Sürücü profili"
                        : "Yolcu profili"}
                    </span>
                    <span className="ml-auto text-[8px] uppercase tracking-[0.12em] text-ink-500">
                      Devnet
                    </span>
                  </div>
                </Field>
              </div>
            </SpotlightCard>

            <SpotlightCard color="iris" className="p-4 sm:p-5">
              <div className="flex items-center gap-2">
                <div className="grid h-9 w-9 place-items-center rounded-xl border border-iris/20 bg-iris/[0.06] text-iris">
                  <CarFront className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-white">
                    Araç bilgileri
                  </h2>
                  <p className="text-[9px] text-ink-500">
                    Sürücü ilanlarında görünen araç kartı
                  </p>
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <Field label="Marka">
                  <input
                    value={brand}
                    onChange={(event) => setBrand(event.target.value)}
                    placeholder="Örn. Tesla"
                    className="h-10 w-full rounded-lg border border-white/[0.08] bg-obsidian/60 px-3 text-xs text-white outline-none transition-colors placeholder:text-ink-500 focus:border-iris/30"
                  />
                </Field>
                <Field label="Model">
                  <input
                    value={model}
                    onChange={(event) => setModel(event.target.value)}
                    placeholder="Örn. Model 3"
                    className="h-10 w-full rounded-lg border border-white/[0.08] bg-obsidian/60 px-3 text-xs text-white outline-none transition-colors placeholder:text-ink-500 focus:border-iris/30"
                  />
                </Field>
                <Field label="Plaka">
                  <input
                    value={plate}
                    onChange={(event) => setPlate(event.target.value)}
                    placeholder="34 SR 2026"
                    className="mono-num h-10 w-full rounded-lg border border-white/[0.08] bg-obsidian/60 px-3 text-xs uppercase text-white outline-none transition-colors placeholder:text-ink-500 focus:border-iris/30"
                  />
                </Field>
                <Field label="Renk">
                  <div className="relative">
                    <Palette className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-500" />
                    <input
                      value={color}
                      onChange={(event) => setColor(event.target.value)}
                      placeholder="Midnight Silver"
                      className="h-10 w-full rounded-lg border border-white/[0.08] bg-obsidian/60 pl-9 pr-3 text-xs text-white outline-none transition-colors placeholder:text-ink-500 focus:border-iris/30"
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
                      className="h-10 w-full appearance-none rounded-lg border border-white/[0.08] bg-obsidian/60 pl-9 pr-3 text-xs text-white outline-none transition-colors focus:border-iris/30"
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
                      className="mono-num h-10 w-full rounded-lg border border-white/[0.08] bg-obsidian/60 pl-9 pr-3 text-xs text-white outline-none transition-colors focus:border-iris/30"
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
                            "flex h-9 items-center justify-center gap-1 rounded-lg border text-[10px] font-semibold transition-colors",
                            active
                              ? "border-sol/30 bg-sol/[0.08] text-sol"
                              : "border-white/[0.07] bg-white/[0.02] text-ink-400 hover:text-ink-200"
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
                <div className="grid h-9 w-9 place-items-center rounded-xl border border-gold/20 bg-gold/[0.06] text-gold">
                  <CreditCard className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-white">
                    Ehliyet & KYC
                  </h2>
                  <p className="text-[9px] text-ink-500">
                    Dosya cihazında kalır; demo doğrulama anında tamamlanır
                  </p>
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className={cn(
                    "flex h-[104px] flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed transition-colors",
                    licenseUploaded
                      ? "border-sol/30 bg-sol/[0.05]"
                      : "border-white/[0.12] bg-white/[0.02] hover:border-white/[0.2]"
                  )}
                >
                  {licenseUploaded ? (
                    <>
                      <CheckCircle2 className="h-5 w-5 text-sol" />
                      <span className="text-[10px] font-semibold text-sol">
                        Ehliyet yüklendi
                      </span>
                      <span className="max-w-[180px] truncate text-[9px] text-ink-500">
                        {licenseFileName || "ehliyet-demo.pdf"}
                      </span>
                    </>
                  ) : (
                    <>
                      <Upload className="h-5 w-5 text-ink-400" />
                      <span className="text-[10px] font-semibold text-ink-200">
                        Ehliyet yükle
                      </span>
                      <span className="text-[9px] text-ink-500">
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

                <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
                  <div className="text-[9px] font-semibold uppercase tracking-[0.14em] text-ink-500">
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
              <p className="mt-2 flex items-start gap-1.5 text-[9px] leading-relaxed text-ink-500">
                <Info className="mt-0.5 h-3 w-3 shrink-0" />
                Demo ortamında KYC tek tıkla doğrulanır. Üretimde bu adım
                kimlik doğrulama sağlayıcısına bağlanır.
              </p>
            </SpotlightCard>
          </div>

          {/* ─── Preview ────────────────────────────────────────────────── */}
          <aside className="space-y-4">
            <SpotlightCard color="sol" className="overflow-hidden p-0">
              <div className="relative overflow-hidden border-b border-white/[0.08] bg-gradient-to-br from-sol/[0.14] via-transparent to-iris/[0.12] p-4">
                <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-sol/[0.14] blur-2xl" />
                <div className="relative flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[8px] font-bold uppercase tracking-[0.2em] text-sol">
                    <Sparkles className="h-3 w-3" />
                    SolRide sürücü kartı
                  </div>
                  <span className="mono-num text-[8px] text-ink-400">2026</span>
                </div>
                <div className="relative mt-4 flex items-center gap-3">
                  <Avatar
                    name={name || user.name}
                    initials={initialsOf(name || user.name)}
                    size="lg"
                    verified={user.kycVerified}
                  />
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-white">
                      {name || user.name}
                    </div>
                    <div className="mt-1 flex items-center gap-1.5">
                      <TierBadge tier={user.tier} />
                      {user.kycVerified && (
                        <span className="flex items-center gap-0.5 rounded-md border border-sol/20 bg-sol/[0.08] px-1.5 py-0.5 text-[8px] font-bold text-sol">
                          <BadgeCheck className="h-2.5 w-2.5" />
                          KYC
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              <div className="p-4">
                <div className="grid grid-cols-2 gap-3">
                  <PreviewItem
                    label="Araç"
                    value={
                      hasVehicle ? `${brand} ${model}` : "Henüz eklenmedi"
                    }
                  />
                  <PreviewItem
                    label="Plaka"
                    value={plate ? plate.toUpperCase() : "—"}
                    mono
                  />
                  <PreviewItem
                    label="Koltuk"
                    value={`${seats} koltuk`}
                  />
                  <PreviewItem
                    label="Yakıt"
                    value={
                      FUEL_OPTIONS.find((option) => option.value === fuel)
                        ?.label ?? "—"
                    }
                  />
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-white/[0.07] pt-3">
                  <span className="flex items-center gap-1 text-[9px] text-ink-500">
                    <StarBadge />
                    {user.rating.toFixed(1)} puan · {user.totalTrips} sefer
                  </span>
                  <span className="text-[9px] text-ink-500">
                    {formatDateLong(user.createdAt)}
                  </span>
                </div>
              </div>
            </SpotlightCard>

            <div className="rounded-2xl border border-white/[0.08] bg-surface/60 p-4">
              <div className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-ink-500">
                <Lock className="h-3 w-3 text-sol" />
                Güven katmanları
              </div>
              <div className="mt-3 space-y-2.5">
                {[
                  {
                    title: "Kimlik doğrulama",
                    description: "Ad, ehliyet ve araç sahipliği eşleşir.",
                    done: user.kycVerified,
                    icon: <CreditCard className="h-3.5 w-3.5" />,
                  },
                  {
                    title: "Escrow koruması",
                    description: "Ödeme 100 m geofence'e kadar kilitli kalır.",
                    done: true,
                    icon: <Lock className="h-3.5 w-3.5" />,
                  },
                  {
                    title: "Araç kaydı",
                    description: "Plaka ve koltuk kapasitesi ilanlarda görünür.",
                    done: hasVehicle,
                    icon: <CarFront className="h-3.5 w-3.5" />,
                  },
                ].map((item) => (
                  <div key={item.title} className="flex items-start gap-2.5">
                    <span
                      className={cn(
                        "mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg border",
                        item.done
                          ? "border-sol/20 bg-sol/[0.06] text-sol"
                          : "border-white/[0.07] bg-white/[0.02] text-ink-500"
                      )}
                    >
                      {item.icon}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-semibold text-white">
                          {item.title}
                        </span>
                        {item.done && (
                          <Check className="h-3 w-3 text-sol" />
                        )}
                      </div>
                      <p className="mt-0.5 text-[9px] leading-relaxed text-ink-500">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-iris/20 bg-iris/[0.04] p-3.5">
              <div className="flex items-start gap-2">
                <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-iris" />
                <p className="text-[9px] leading-relaxed text-ink-400">
                  Yüklediğin belgeler yalnızca bu tarayıcıda saklanır. Gerçek
                  üretim ortamında şifreli depolama ve KVKK uyumlu saklama
                  kullanılır.
                </p>
              </div>
            </div>
          </aside>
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
      <span className="mb-1.5 block text-[9px] font-semibold uppercase tracking-[0.14em] text-ink-400">
        {label}
      </span>
      {children}
    </label>
  );
}

function CheckRow({ label, done }: { label: string; done: boolean }) {
  return (
    <div className="flex items-center justify-between text-[9px]">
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

function PreviewItem({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div>
      <div className="text-[8px] uppercase tracking-[0.12em] text-ink-500">
        {label}
      </div>
      <div
        className={cn(
          "mt-0.5 truncate text-[10px] font-semibold text-white",
          mono && "mono-num"
        )}
      >
        {value}
      </div>
    </div>
  );
}

function StarBadge() {
  return (
    <svg viewBox="0 0 24 24" className="h-3 w-3 fill-gold" aria-hidden="true">
      <path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9L12 2.6z" />
    </svg>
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
