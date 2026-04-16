import { useEffect, useMemo, useRef, useState } from "react";
import { MapContainer, Polygon, Polyline, Popup, TileLayer, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { FieldMapViewProps } from "./mapTypes";
import { zoneFill } from "./zoneStyle";

function FitBounds({ boundary }: { boundary: [number, number][] }) {
  const map = useMap();
  useEffect(() => {
    if (boundary.length < 2) return;
    const b = L.latLngBounds(
      boundary.map(([lat, lng]) => L.latLng(lat, lng))
    );
    map.fitBounds(b, { padding: [24, 24], maxZoom: 19 });
  }, [map, boundary]);
  return null;
}

/**
 * Pans/zooms the map whenever the `center` prop changes.
 * react-leaflet's <MapContainer center=...> is honoured only on the first render,
 * so without this the map would appear frozen after a location search.
 */
function FlyToCenter({ center, zoom = 15 }: { center: [number, number]; zoom?: number }) {
  const map = useMap();
  const lastRef = useRef<string>("");
  useEffect(() => {
    const key = `${center[0].toFixed(5)},${center[1].toFixed(5)}`;
    if (key === lastRef.current) return;
    lastRef.current = key;
    map.flyTo(center, zoom, { duration: 0.8 });
  }, [map, center, zoom]);
  return null;
}

function DrawField({
  enabled,
  onBoundaryMapped,
}: {
  enabled: boolean;
  onBoundaryMapped?: (ring: [number, number][]) => void;
}) {
  const [points, setPoints] = useState<[number, number][]>([]);

  useMapEvents({
    click(event) {
      if (!enabled) return;
      const { lat, lng } = event.latlng;
      setPoints((prev) => [...prev, [lat, lng]]);
    },
    dblclick() {
      if (!enabled) return;
      setPoints((current) => {
        if (current.length < 3) return current;
        const ring: [number, number][] = [...current, current[0]];
        onBoundaryMapped?.(ring);
        return current;
      });
    },
  });

  const path = points.length < 2 ? points : [...points];

  if (!enabled || points.length === 0) return null;

  return (
    <>
      {path.length > 1 ? (
        <Polyline
          positions={path}
          pathOptions={{
            color: "#1A73E8",
            weight: 2,
            dashArray: "6 6",
            opacity: 0.95,
          }}
        />
      ) : null}
    </>
  );
}

const dronePath = (boundary: [number, number][]): [number, number][] => {
  if (boundary.length < 2) return [];
  const [a, b, c] = [boundary[0], boundary[1], boundary[2] ?? boundary[1]];
  return [a, b, c, boundary[boundary.length - 1] ?? c, a];
};

export function FieldMapLeaflet({
  center,
  boundary,
  zones,
  selectedZoneId,
  onSelectZone,
  onBoundaryMapped,
  showDronePath,
  phase,
  className = "",
  dronePath: providedDronePath,
  followCenter = false,
}: FieldMapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const path = useMemo(
    () => (providedDronePath && providedDronePath.length > 1 ? providedDronePath : dronePath(boundary)),
    [providedDronePath, boundary]
  );

  return (
    <div ref={containerRef} className={`relative isolate min-h-[280px] flex-1 overflow-hidden rounded-card border border-borderDefault ${className}`}>
      <MapContainer
        center={center}
        zoom={15}
        className="h-full min-h-[320px] w-full"
        scrollWheelZoom
        doubleClickZoom={false}
        attributionControl
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
          maxNativeZoom={19}
        />
        {followCenter ? <FlyToCenter center={center} /> : <FitBounds boundary={boundary} />}
        <DrawField enabled={Boolean(onBoundaryMapped)} onBoundaryMapped={onBoundaryMapped} />
        <Polygon
          positions={boundary}
          pathOptions={{ color: "#0D2B55", weight: 3, fillOpacity: 0 }}
          eventHandlers={{
            click: () => {
              onSelectZone(null);
            },
          }}
        />
        {zones.map((z) => {
          const style = zoneFill(z);
          const selected = z.id === selectedZoneId;
          return (
            <Polygon
              key={z.id}
              positions={z.polygon}
              pathOptions={{
                color: selected ? "#1A73E8" : style.color,
                weight: selected ? 3 : 2,
                fillColor: style.color,
                fillOpacity: style.fillOpacity,
              }}
              eventHandlers={{
                click: (e) => {
                  L.DomEvent.stopPropagation(e);
                  onSelectZone(z.id);
                },
              }}
            >
              <Popup>
                <strong>{z.name}</strong>
                <div className="text-sm">{z.acres} ac</div>
                {z.detection ? <div className="text-sm">{z.detection}</div> : null}
              </Popup>
            </Polygon>
          );
        })}
        {showDronePath && phase === "live" && path.length > 1 ? (
          <Polyline
            positions={path}
            pathOptions={{
              color: "#1A73E8",
              weight: 3,
              dashArray: "10 8",
              opacity: 0.95,
            }}
          />
        ) : null}
      </MapContainer>
    </div>
  );
}
