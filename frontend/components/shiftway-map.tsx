"use client";

import { useEffect, useRef, useState } from "react";
import type { Map as LMap, LatLngTuple } from "leaflet";
import { clock, type Leg } from "@/lib/shiftway";

// Illustrative regional reference anchors around Long Thành (matching backend/catalog.json & OSM basemap).
// Explicitly labeled as illustrative corridor, NOT verified live bus stops.
const POINTS: Record<string, { coord: LatLngTuple; label: string; color: string }> = {
  home: { coord: [10.799, 107.024], label: "Khu TĐC Lộc An – Bình Sơn (mốc minh họa)", color: "#008773" },
  pickup: { coord: [10.792, 107.041], label: "Điểm đón nhánh (giả định)", color: "#0760df" },
  transfer: { coord: [10.785, 107.065], label: "Điểm trung chuyển 5 phút (giả định)", color: "#d96b16" },
  school: { coord: [10.822, 107.048], label: "Khu vực đào tạo (minh họa)", color: "#0d57c9" },
  work: { coord: [10.778, 107.094], label: "Cảng HKQT Long Thành / KCN (mốc minh họa)", color: "#0b2747" },
};

function interpolate(coords: LatLngTuple[], progress: number): LatLngTuple {
  const t = Math.max(0, Math.min(1, progress));
  const segs = coords.length - 1;
  const scaled = t * segs;
  const idx = Math.min(segs - 1, Math.floor(scaled));
  const local = scaled - idx;
  const [lat1, lng1] = coords[idx];
  const [lat2, lng2] = coords[idx + 1];
  return [lat1 + (lat2 - lat1) * local, lng1 + (lng2 - lng1) * local];
}

export function ShiftWayLeafletMap({
  leg,
  isSchool,
  simMinute,
  blockedCount,
}: {
  leg: Leg;
  isSchool: boolean;
  simMinute: number;
  blockedCount: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<LMap>();
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    let active = true;
    let instance: LMap | undefined;
    let obs: ResizeObserver | undefined;
    import("leaflet").then(async (L) => {
      if (!active || !ref.current) return;
      const canCanvas =
        typeof document !== "undefined" &&
        Boolean(document.createElement("canvas").getContext?.("2d"));
      instance = L.map(ref.current, {
        preferCanvas: canCanvas,
        fadeAnimation: false,
        zoomSnap: 0.25,
        scrollWheelZoom: false,
        minZoom: 11,
        maxZoom: 15,
        attributionControl: false,
      }).setView([10.795, 107.058], 12.2);
      L.control
        .attribution({ prefix: false })
        .addAttribution(
          '© <a target="_blank" rel="noreferrer" href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> ODbL · Tuyến mô phỏng',
        )
        .addTo(instance);
      obs = new ResizeObserver(() => instance?.invalidateSize());
      obs.observe(ref.current);
      try {
        const res = await fetch("/roads.json", { credentials: "omit" });
        const pairs: [string, LatLngTuple[]][] = await res.json();
        if (!active || !instance) return;
        const styleMap: Record<string, [string, number]> = {
          river: ["#8bcbf4", 5],
          primary: ["#e8c279", 2],
          trunk: ["#efb361", 2.4],
          motorway: ["#f69d6d", 3],
          runway: ["#6f86a1", 4],
          aerodrome: ["#a5c2bd", 1.2],
        };
        const grouped: Record<string, LatLngTuple[][]> = {};
        for (const [k, coords] of pairs) (grouped[k] ??= []).push(coords);
        for (const [k, [color, weight]] of Object.entries(styleMap)) {
          if (grouped[k]) {
            L.polyline(grouped[k], { color, weight, opacity: 0.9, interactive: false }).addTo(instance);
          }
        }
      } catch {
        if (active) setOffline(true);
      }
      if (active) setMap(instance);
    });
    return () => {
      active = false;
      obs?.disconnect();
      instance?.remove();
    };
  }, []);

  useEffect(() => {
    if (!map) return;
    let active = true;
    let cleanup = () => {};
    import("leaflet").then((L) => {
      if (!active) return;
      const group = L.layerGroup().addTo(map);
      cleanup = () => group.remove();

      const dest = isSchool ? POINTS.school : POINTS.work;
      const outPath: LatLngTuple[] = [
        POINTS.home.coord,
        POINTS.pickup.coord,
        POINTS.transfer.coord,
        dest.coord,
      ];
      const backPath: LatLngTuple[] = [...outPath].reverse();

      // Outbound line
      L.polyline(outPath, {
        color: leg.out ? "#0760df" : "#c8322b",
        weight: 4.5,
        dashArray: leg.out ? undefined : "8 7",
        opacity: 0.92,
      })
        .bindTooltip("Lượt đi (tuyến minh họa)")
        .addTo(group);

      // Return line (slightly offset visually via dash/color)
      L.polyline(backPath, {
        color: leg.back ? "#008773" : "#c8322b",
        weight: 3.2,
        dashArray: leg.back ? "6 4" : "3 6",
        opacity: 0.9,
      })
        .bindTooltip("Lượt về (tuyến minh họa)")
        .addTo(group);

      // Highlight lack-of-connection zone when blocked
      if (blockedCount > 0) {
        L.circle(POINTS.home.coord, {
          radius: 1350,
          color: "#c8322b",
          weight: 1.5,
          fillColor: "#c8322b",
          fillOpacity: 0.1,
          interactive: false,
        }).addTo(group);
      }

      // Static reference nodes
      for (const node of [POINTS.home, POINTS.pickup, POINTS.transfer, dest]) {
        L.circleMarker(node.coord, {
          radius: 7,
          color: "#ffffff",
          weight: 2.5,
          fillColor: node.color,
          fillOpacity: 0.95,
        })
          .bindTooltip(node.label, { direction: "top", offset: [0, -8] })
          .addTo(group);
      }

      // Moving simulated vehicle marker synced to simMinute (00:00..23:59 or overnight)
      let vehicleCoord: LatLngTuple | null = null;
      let vehicleText = "";
      const m = simMinute;
      if (leg.out && m >= leg.out[0] && m <= leg.out[5]) {
        const prog = (m - leg.out[0]) / Math.max(1, leg.out[5] - leg.out[0]);
        vehicleCoord = interpolate(outPath, prog);
        vehicleText = `Đang đi (${clock(m)})`;
      } else if (leg.back && m >= leg.back[0] && m <= leg.back[5]) {
        const prog = (m - leg.back[0]) / Math.max(1, leg.back[5] - leg.back[0]);
        vehicleCoord = interpolate(backPath, prog);
        vehicleText = `Đang về (${clock(m)})`;
      } else if (m >= leg.start && m <= leg.end) {
        vehicleCoord = dest.coord;
        vehicleText = `${isSchool ? "Đang học" : "Trong ca"} (${clock(m)})`;
      } else {
        vehicleCoord = POINTS.home.coord;
        vehicleText = `Tại nơi ở (${clock(m)})`;
      }

      if (vehicleCoord) {
        L.circleMarker(vehicleCoord, {
          radius: 9.5,
          color: "#0b2747",
          weight: 3,
          fillColor: "#f88828",
          fillOpacity: 1,
        })
          .bindTooltip(vehicleText, { permanent: true, direction: "right", offset: [8, 0] })
          .addTo(group);
      }
    });
    return () => {
      active = false;
      cleanup();
    };
  }, [map, leg, isSchool, simMinute, blockedCount]);

  return (
    <div className="stack" style={{ gap: 6 }}>
      {offline && (
        <small className="alert">
          Không tải được lớp nền /roads.json — hãy chuyển sang chế độ Sơ đồ tuyến 2D ngoại tuyến.
        </small>
      )}
      <div
        ref={ref}
        className="geo"
        style={{ height: 292, borderRadius: 12 }}
        role="region"
        aria-label="Bản đồ địa bàn Long Thành ShiftWay 24h (tuyến minh họa trên nền OpenStreetMap ODbL)"
      />
      <small>
        Nền bản đồ thực OpenStreetMap (ODbL, chạy ngoại tuyến từ /roads.json). Mốc Lộc An – Bình Sơn & tuyến đi–về là minh họa mô phỏng, KHÔNG phải lịch xe vận hành trực tiếp (không phải live tracking).
      </small>
    </div>
  );
}
