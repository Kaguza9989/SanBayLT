"use client";

import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import type { AreaInfo, MapPoint } from "@/lib/data/dongnai-ecosystem";
import { estimateCommute } from "@/lib/data/dongnai-ecosystem";

const LAYER_COLORS = {
  airport: "#0a56c2",
  schools: "#0a7256",
  resettlement: "#d96412",
} as const;

type RoadTuple = [string, [number, number][]];

function makePinIcon(color: string, active: boolean) {
  const size = active ? 22 : 16;
  return L.divIcon({
    className: "tw-pin",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    html: `<span style="display:block;width:${size}px;height:${size}px;border-radius:50%;background:${color};border:3px solid #ffffff;box-shadow:0 2px 8px rgba(0,0,0,0.38);"></span>`,
  });
}

function makeOriginIcon() {
  return L.divIcon({
    className: "tw-origin-pin",
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    html: `<span style="display:flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:50%;background:#111827;color:#ffffff;font-weight:800;font-size:11px;border:3px solid #f88828;box-shadow:0 2px 10px rgba(0,0,0,0.45);">★</span>`,
  });
}

function drawLocalRoads(
  map: L.Map,
  target: L.LayerGroup,
  rows: RoadTuple[],
  strongMode: boolean,
) {
  target.clearLayers();
  const canvasRenderer = L.canvas({ padding: 0.4 });
  for (const [kind, coords] of rows) {
    if (!Array.isArray(coords) || coords.length < 2) continue;
    if (kind === "aerodrome") {
      L.polygon(coords, {
        renderer: canvasRenderer,
        color: "#0a56c2",
        weight: strongMode ? 2 : 1.2,
        fillColor: "#0a56c2",
        fillOpacity: strongMode ? 0.14 : 0.06,
        interactive: false,
      }).addTo(target);
      continue;
    }
    if (kind === "runway") {
      L.polyline(coords, {
        renderer: canvasRenderer,
        color: "#0b2239",
        weight: strongMode ? 3.5 : 2,
        opacity: strongMode ? 0.85 : 0.55,
        interactive: false,
      }).addTo(target);
      continue;
    }
    if (kind === "river") {
      if (!strongMode) continue;
      L.polyline(coords, {
        renderer: canvasRenderer,
        color: "#60a5fa",
        weight: 2,
        opacity: 0.6,
        interactive: false,
      }).addTo(target);
      continue;
    }
    if (!strongMode) continue;
    if (kind === "motorway" || kind === "trunk") {
      L.polyline(coords, {
        renderer: canvasRenderer,
        color: kind === "motorway" ? "#d97706" : "#ea580c",
        weight: kind === "motorway" ? 2.4 : 1.8,
        opacity: 0.78,
        interactive: false,
      }).addTo(target);
    } else if (kind === "primary" || kind === "secondary") {
      L.polyline(coords, {
        renderer: canvasRenderer,
        color: "#475569",
        weight: kind === "primary" ? 1.4 : 1,
        opacity: kind === "primary" ? 0.55 : 0.35,
        interactive: false,
      }).addTo(target);
    }
  }
  void map;
}

export function LivelihoodMap({
  points,
  origin,
  selectedId,
  onSelect,
}: {
  points: MapPoint[];
  origin: AreaInfo;
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerGroupRef = useRef<L.LayerGroup | null>(null);
  const routeGroupRef = useRef<L.LayerGroup | null>(null);
  const [offlineFallback, setOfflineFallback] = useState(false);

  // Initialize Leaflet map once on mount with CARTO Voyager CDN tiles + local /roads.json ODbL vector fallback
  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center: [10.818, 106.985],
      zoom: 11,
      scrollWheelZoom: true,
      fadeAnimation: false,
      preferCanvas: true,
    });
    mapRef.current = map;

    const fallbackGroup = L.layerGroup().addTo(map);
    let cachedRoads: RoadTuple[] | null = null;
    let switchedOffline = false;
    let tileErrors = 0;

    // 1. Primary Esri World Topo basemap (public keyless CDN, zero OSM volunteer-server 403 block, CSP img-src enabled)
    const tileLayer = L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",
      {
        maxZoom: 18,
        attribution:
          'Tiles &copy; <a href="https://www.esri.com/" target="_blank" rel="noreferrer">Esri</a> &mdash; Esri, DeLorme, NAVTEQ, TomTom, Intermap, increment P Corp., GEBCO, USGS, FAO, NPS, NRCAN, GeoBase, IGN, Kadaster NL, Ordnance Survey, Esri Japan, METI, Esri China (Hong Kong), and the GIS User Community',
      },
    ).addTo(map);

    tileLayer.on("tileerror", () => {
      tileErrors += 1;
      if (tileErrors >= 3 && !switchedOffline) {
        switchedOffline = true;
        tileLayer.setOpacity(0);
        setOfflineFallback(true);
        if (cachedRoads && mapRef.current) {
          drawLocalRoads(mapRef.current, fallbackGroup, cachedRoads, true);
        }
      }
    });

    // 2. Local ODbL road & airport boundary overlay + full offline vector backdrop from /roads.json
    fetch("/roads.json")
      .then((r) => (r.ok ? r.json() : null))
      .then((rows) => {
        if (!Array.isArray(rows) || !mapRef.current) return;
        cachedRoads = rows as RoadTuple[];
        drawLocalRoads(mapRef.current, fallbackGroup, cachedRoads, switchedOffline);
      })
      .catch(() => {
        // Optional offline backdrop
      });

    markerGroupRef.current = L.layerGroup().addTo(map);
    routeGroupRef.current = L.layerGroup().addTo(map);

    // Guarantee non-blank canvas on layout settle & viewport resize
    const fixTimer = window.setTimeout(() => map.invalidateSize(), 180);
    const resizeObs = new ResizeObserver(() => map.invalidateSize());
    resizeObs.observe(el);

    return () => {
      window.clearTimeout(fixTimer);
      resizeObs.disconnect();
      map.remove();
      mapRef.current = null;
      markerGroupRef.current = null;
      routeGroupRef.current = null;
    };
  }, []);

  // Sync markers, origin pin, and dashed motorbike connector line
  useEffect(() => {
    const map = mapRef.current;
    const markers = markerGroupRef.current;
    const routes = routeGroupRef.current;
    if (!map || !markers || !routes) return;

    map.closePopup();
    markers.clearLayers();
    routes.clearLayers();

    // Origin marker
    L.marker([origin.lat, origin.lng], {
      icon: makeOriginIcon(),
      zIndexOffset: 900,
    })
      .bindTooltip(`Xuất phát: ${origin.shortName}`, {
        direction: "top",
        offset: [0, -12],
      })
      .addTo(markers);

    const selectedPoint = points.find((p) => p.id === selectedId);

    for (const pt of points) {
      const est = estimateCommute(origin.lat, origin.lng, pt.lat, pt.lng);
      const isSelected = pt.id === selectedId;
      const color = LAYER_COLORS[pt.layer];

      const marker = L.marker([pt.lat, pt.lng], {
        icon: makePinIcon(color, isSelected),
        zIndexOffset: isSelected ? 700 : 200,
      }).addTo(markers);

      marker.bindTooltip(
        `${pt.name} · ~${est.estimatedRoadKm} km (~${est.estimatedMotorbikeMin}p xe máy)`,
        { direction: "top", offset: [0, -8] },
      );

      marker.bindPopup(
        `<div style="min-width:215px;line-height:1.45">
          <strong style="font-size:13px">${pt.name}</strong><br/>
          <span style="color:#475569;font-size:12px">${pt.subtitle}</span><br/>
          <div style="margin-top:6px;padding:4px 8px;border-radius:6px;background:#e1f4ec;color:#0a7256;font-weight:700;font-size:12px">
            Ước tính từ ${origin.shortName}: ~${est.estimatedRoadKm} km · ~${est.estimatedMotorbikeMin} phút xe máy
          </div>
          <span style="color:#64748b;font-size:11px;display:block;margin-top:4px">Đường thẳng: ${est.straightKm} km</span>
          <p style="margin:6px 0 0;font-size:12px">${pt.detail}</p>
        </div>`,
      );

      marker.on("click", () => onSelect(pt.id));

      if (isSelected) {
        marker.openPopup();
      }
    }

    if (selectedPoint) {
      L.polyline(
        [
          [origin.lat, origin.lng],
          [selectedPoint.lat, selectedPoint.lng],
        ],
        {
          color: "#ea6c15",
          weight: 3,
          dashArray: "7 6",
          opacity: 0.9,
        },
      ).addTo(routes);
      map.panTo([selectedPoint.lat, selectedPoint.lng], { animate: true });
    }

    map.invalidateSize();
  }, [points, origin, selectedId, onSelect]);

  return (
    <div style={{ position: "relative" }}>
      <div
        ref={containerRef}
        className="geo"
        data-testid="leaflet-livelihood-map"
        aria-label="Bản đồ Sinh kế Long Thành tương tác"
      />
      {offlineFallback && (
        <span
          role="status"
          style={{
            position: "absolute",
            top: 10,
            right: 10,
            zIndex: 450,
            padding: "4px 10px",
            borderRadius: 999,
            background: "rgba(11, 34, 57, 0.88)",
            color: "#ffffff",
            fontSize: "0.75rem",
            fontWeight: 700,
          }}
        >
          Nền đường bộ cục bộ (ngoại tuyến)
        </span>
      )}
    </div>
  );
}
