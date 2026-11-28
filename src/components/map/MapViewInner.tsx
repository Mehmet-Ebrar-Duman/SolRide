"use client";

import React, { useEffect, useMemo, useState } from "react";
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
import { getRouteInfo } from "@/lib/utils";

type PinTone = "emerald" | "violet" | "gold" | "sky";

const PIN_COLORS: Record<PinTone, string> = { emerald: "#34d399", violet: "#a78bfa", gold: "#fbbf24", sky: "#38bdf8" };
const ESRI = "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas";
const EMPTY_POINTS: [number, number][] = [];
const EMPTY_MARKERS: NonNullable<MapViewInnerProps["extraMarkers"]> = [];

function createPin(tone: PinTone): L.DivIcon {
  return L.divIcon({
    className: "route-pin",
    html: '<svg width="32" height="40" viewBox="0 0 32 40" aria-hidden="true"><path d="M16 38C13 34 2 23 2 16a14 14 0 1 1 28 0c0 7-11 18-14 22Z" fill="' + PIN_COLORS[tone] + '" stroke="#111114" stroke-width="2"/><circle cx="16" cy="15" r="4.5" fill="white"/></svg>',
    iconSize: [32, 40],
    iconAnchor: [16, 38],
    popupAnchor: [0, -36],
  });
}
function FitBounds({ points }: { points: [number, number][] }) {
  const map = useMap();

  useEffect(() => {
    if (points.length >= 2) {
      const panel = map.getContainer().closest(".workspace-map") && window.matchMedia("(min-width: 1024px)").matches ? 454 : 0;
      map.fitBounds(points, { paddingTopLeft: [panel + 48, 66], paddingBottomRight: [48, 56], maxZoom: 15, animate: false });
    } else if (points.length === 1) {
      map.setView(points[0], 11, { animate: false });
    }
  }, [map, points]);

  return null;
}

interface MapViewInnerProps {
  origin?: Coordinates;
  destination?: Coordinates;
  extraMarkers?: { coords: Coordinates; tone: PinTone; label: string; onSelect?: () => void }[];
  showRoute?: boolean;
  routePoints?: [number, number][];
  routeEstimated?: boolean;
  height?: string;
  center?: [number, number];
  zoom?: number;
  showGeofence?: boolean;
}

export function MapViewInner({
  origin,
  destination,
  extraMarkers = EMPTY_MARKERS,
  showRoute = false,
  routePoints = EMPTY_POINTS,
  routeEstimated = false,
  height = "100%",
  center = [39.9, 32.8],
  zoom = 5,
  showGeofence = false,
}: MapViewInnerProps) {
  const [fallbackTiles, setFallbackTiles] = useState(false);
  const [fetchedRoute, setFetchedRoute] = useState<{ origin: Coordinates; destination: Coordinates; points: [number, number][]; estimated: boolean }>();
  useEffect(() => {
    if (!showRoute || !origin || !destination || routePoints.length) return;
    let current = true;
    void getRouteInfo(origin, destination).then((route) => {
      if (current) setFetchedRoute({ origin, destination, points: route.points, estimated: route.estimated });
    });
    return () => { current = false; };
  }, [origin, destination, routePoints, showRoute]);
  const route = fetchedRoute?.origin === origin && fetchedRoute?.destination === destination ? fetchedRoute : undefined;
  const originIcon = useMemo(() => createPin("emerald"), []);
  const destinationIcon = useMemo(() => createPin("violet"), []);

  const allPoints = useMemo<[number, number][]>(() => {
    const points: [number, number][] = [];
    if (origin) points.push([origin.lat, origin.lng]);
    if (destination) points.push([destination.lat, destination.lng]);
    return points;
  }, [origin, destination]);

  const linePoints = routePoints.length ? routePoints : route?.points ?? allPoints;

  const fitPoints = useMemo<[number, number][]>(() => {
    if (showRoute && allPoints.length > 0) return [...allPoints, ...linePoints];
    if (extraMarkers.length > 0) {
      return extraMarkers.map((marker) => [
        marker.coords.lat,
        marker.coords.lng,
      ]);
    }
    return allPoints;
  }, [showRoute, allPoints, extraMarkers, linePoints]);

  return (
    <MapContainer
      center={center}
      zoom={zoom}
      style={{ height, width: "100%" }}
      zoomControl
      zoomAnimation={false}
      scrollWheelZoom
      attributionControl
    >
      {fallbackTiles ? (
        <TileLayer key="osm" className="dark-map-tiles" maxNativeZoom={19} maxZoom={20}
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' />
      ) : (
        <>
          <TileLayer key="esri-base" url={ESRI + "/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}"}
            className="esri-dark-tiles" maxNativeZoom={16} maxZoom={20} attribution="Tiles &copy; Esri, HERE, Garmin, OpenStreetMap contributors"
            eventHandlers={{ tileerror: () => setFallbackTiles(true) }} />
          <TileLayer key="esri-labels" url={ESRI + "/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}"}
            maxNativeZoom={16} maxZoom={20} />
        </>
      )}

      {fitPoints.length > 0 && <FitBounds points={fitPoints} />}

      {showRoute && linePoints.length >= 2 && (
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
              dashArray: (routeEstimated || (!routePoints.length && (!route || route.estimated))) ? "6 7" : undefined,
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
        <Marker position={[origin.lat, origin.lng]} icon={originIcon} alt={"Başlangıç " + origin.label}>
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
          alt={"Varış " + destination.label}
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
          alt={marker.coords.label}
          eventHandlers={marker.onSelect ? { click: marker.onSelect } : undefined}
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
