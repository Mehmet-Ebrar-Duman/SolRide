"use client";
import React, { useEffect, useRef } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import { Coordinates } from "@/types";

// Fix Leaflet default icon URLs (avoid broken marker images)
const createDivIcon = (color: string, label: string) =>
  L.divIcon({
    className: "",
    html: `
      <div style="
        background: ${color};
        width: 32px;
        height: 32px;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        border: 3px solid white;
        box-shadow: 0 2px 8px rgba(0,0,0,0.5);
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <div style="
          transform: rotate(45deg);
          color: white;
          font-size: 12px;
          font-weight: bold;
          text-align: center;
          line-height: 1;
        ">${label}</div>
      </div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });

function FitBounds({
  points,
}: {
  points: [number, number][];
}) {
  const map = useMap();
  useEffect(() => {
    if (points.length >= 2) {
      map.fitBounds(points, { padding: [40, 40] });
    } else if (points.length === 1) {
      map.setView(points[0], 12);
    }
  }, [map, points]);
  return null;
}

interface MapViewInnerProps {
  origin?: Coordinates;
  destination?: Coordinates;
  extraMarkers?: { coords: Coordinates; color: string; label: string }[];
  showRoute?: boolean;
  routePoints?: [number, number][];
  height?: string;
  center?: [number, number];
  zoom?: number;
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
}: MapViewInnerProps) {
  const originIcon = createDivIcon("#14F195", "A");
  const destinationIcon = createDivIcon("#9945FF", "B");

  const allPoints: [number, number][] = [];
  if (origin) allPoints.push([origin.lat, origin.lng]);
  if (destination) allPoints.push([destination.lat, destination.lng]);

  const linePoints: [number, number][] =
    routePoints.length > 0
      ? routePoints
      : allPoints.length === 2
      ? allPoints
      : [];

  return (
    <MapContainer
      center={center}
      zoom={zoom}
      style={{ height, width: "100%" }}
      zoomControl={true}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {allPoints.length > 0 && <FitBounds points={allPoints} />}

      {origin && (
        <Marker position={[origin.lat, origin.lng]} icon={originIcon}>
          <Popup>
            <div style={{ background: "#131A2A", padding: "8px", borderRadius: "8px", color: "#e2e8f0", minWidth: "150px" }}>
              <div style={{ color: "#14F195", fontWeight: "bold", marginBottom: "4px" }}>🟢 Başlangıç</div>
              <div style={{ fontSize: "12px" }}>{origin.label}</div>
            </div>
          </Popup>
        </Marker>
      )}

      {destination && (
        <Marker position={[destination.lat, destination.lng]} icon={destinationIcon}>
          <Popup>
            <div style={{ background: "#131A2A", padding: "8px", borderRadius: "8px", color: "#e2e8f0", minWidth: "150px" }}>
              <div style={{ color: "#9945FF", fontWeight: "bold", marginBottom: "4px" }}>🟣 Varış</div>
              <div style={{ fontSize: "12px" }}>{destination.label}</div>
            </div>
          </Popup>
        </Marker>
      )}

      {extraMarkers.map((m, i) => (
        <Marker
          key={i}
          position={[m.coords.lat, m.coords.lng]}
          icon={createDivIcon(m.color, m.label)}
        >
          <Popup>
            <div style={{ background: "#131A2A", padding: "8px", borderRadius: "8px", color: "#e2e8f0" }}>
              {m.coords.label}
            </div>
          </Popup>
        </Marker>
      ))}

      {linePoints.length >= 2 && (
        <Polyline
          positions={linePoints}
          pathOptions={{
            color: "#9945FF",
            weight: 4,
            opacity: 0.8,
            dashArray: "8 4",
          }}
        />
      )}
    </MapContainer>
  );
}
