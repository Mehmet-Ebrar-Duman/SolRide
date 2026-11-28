"use client";

import React, { useEffect, useMemo } from "react";
import {
  Circle,
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import { Coordinates } from "@/types";

type PinTone = "emerald" | "violet" | "gold" | "sky";

function createPin(tone: PinTone): L.DivIcon {
  return L.divIcon({
    className: "",
    html: `<div class="sol-pin sol-pin--${tone}"><span class="sol-pin__ring"></span><span class="sol-pin__core"></span></div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    popupAnchor: [0, -18],
  });
}

function FitBounds({ points }: { points: [number, number][] }) {
  const map = useMap();

  useEffect(() => {
    if (points.length >= 2) {
      map.fitBounds(points, { padding: [64, 64], maxZoom: 11 });
    } else if (points.length === 1) {
      map.setView(points[0], 11);
    }
  }, [map, points]);

  return null;
}

interface MapViewInnerProps {
  origin?: Coordinates;
  destination?: Coordinates;
  extraMarkers?: { coords: Coordinates; tone: PinTone; label: string }[];
  showRoute?: boolean;
  routePoints?: [number, number][];
  height?: string;
  center?: [number, number];
  zoom?: number;
  showGeofence?: boolean;
}

export function MapViewInner({
  origin,
  destination,
  extraMarkers = [],
  showRoute = false,
  routePoints = [],
  height = "100%",
  center = [39.9, 32.8],
  zoom = 5,
  showGeofence = false,
}: MapViewInnerProps) {
  const originIcon = useMemo(() => createPin("emerald"), []);
  const destinationIcon = useMemo(() => createPin("violet"), []);

  const allPoints = useMemo<[number, number][]>(() => {
    const points: [number, number][] = [];
    if (origin) points.push([origin.lat, origin.lng]);
    if (destination) points.push([destination.lat, destination.lng]);
    return points;
  }, [origin, destination]);

  const linePoints: [number, number][] =
    routePoints.length > 0
      ? routePoints
      : allPoints.length === 2
        ? allPoints
        : [];

  const fitPoints = useMemo<[number, number][]>(() => {
    if (showRoute && allPoints.length > 0) return allPoints;
    if (extraMarkers.length > 0) {
      return extraMarkers.map((marker) => [
        marker.coords.lat,
        marker.coords.lng,
      ]);
    }
    return allPoints;
  }, [showRoute, allPoints, extraMarkers]);

  return (
    <MapContainer
      center={center}
      zoom={zoom}
      style={{ height, width: "100%" }}
      zoomControl
      scrollWheelZoom
      attributionControl
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        subdomains="abcd"
        maxZoom={20}
      />

      {fitPoints.length > 0 && <FitBounds points={fitPoints} />}

      {linePoints.length >= 2 && (
        <>
          <Polyline
            positions={linePoints}
            pathOptions={{
              color: "#14F195",
              weight: 9,
              opacity: 0.1,
              lineCap: "round",
            }}
          />
          <Polyline
            positions={linePoints}
            pathOptions={{
              color: "#14F195",
              weight: 2.5,
              opacity: 0.95,
              lineCap: "round",
            }}
          />
          <Polyline
            positions={linePoints}
            pathOptions={{
              color: "#09090B",
              weight: 1,
              opacity: 0.55,
              dashArray: "2 14",
              lineCap: "round",
            }}
          />
        </>
      )}

      {showGeofence && destination && (
        <Circle
          center={[destination.lat, destination.lng]}
          radius={100}
          pathOptions={{
            color: "#14F195",
            weight: 1,
            opacity: 0.55,
            fillColor: "#14F195",
            fillOpacity: 0.08,
            dashArray: "4 6",
          }}
        />
      )}

      {origin && (
        <Marker position={[origin.lat, origin.lng]} icon={originIcon}>
          <Popup>
            <div className="space-y-1">
              <div className="text-[9px] font-semibold uppercase tracking-[0.18em] text-sol">
                Başlangıç
              </div>
              <div className="text-xs font-semibold text-white">
                {origin.label}
              </div>
            </div>
          </Popup>
        </Marker>
      )}

      {destination && (
        <Marker
          position={[destination.lat, destination.lng]}
          icon={destinationIcon}
        >
          <Popup>
            <div className="space-y-1">
              <div className="text-[9px] font-semibold uppercase tracking-[0.18em] text-iris">
                Varış
              </div>
              <div className="text-xs font-semibold text-white">
                {destination.label}
              </div>
            </div>
          </Popup>
        </Marker>
      )}

      {extraMarkers.map((marker, index) => (
        <Marker
          key={`${marker.coords.label}-${index}`}
          position={[marker.coords.lat, marker.coords.lng]}
          icon={createPin(marker.tone)}
        >
          <Popup>
            <div className="space-y-1">
              <div className="text-[9px] font-semibold uppercase tracking-[0.18em] text-ink-400">
                {marker.label}
              </div>
              <div className="text-xs font-semibold text-white">
                {marker.coords.label}
              </div>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
