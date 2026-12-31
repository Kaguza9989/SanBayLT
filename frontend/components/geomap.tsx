"use client";
import { useEffect, useRef, useState } from "react";
import type { Map as LMap, LatLngTuple } from "leaflet";
import type { Area } from "@/lib/types";
import { useStill } from "@/lib/motion";
import { useApp } from "@/lib/client";
import motion from "./geomap.module.css";
type Point = Area & {
  value?: number;
  detail?: string;
  color?: string;
  id?: string;
};
const styles: Record<string, [string, number]> = {
  river: ["#8bcbf4", 6],
  tertiary: ["#fff", 1.5],
  secondary: ["#fff", 2.1],
  primary: ["#e8c279", 2],
  trunk: ["#efb361", 2.4],
  motorway: ["#f69d6d", 3],
  runway: ["#8296ae", 4],
  aerodrome: ["#adc6c1", 1],
};
let base: Promise<Record<string, LatLngTuple[][]>> | undefined;
function roads() {
  if (!base)
    base = fetch("/roads.json", { credentials: "omit" })
      .then((r) => r.json())
      .then((pairs: [string, LatLngTuple[]][]) => {
        const grouped: Record<string, LatLngTuple[][]> = {};
        for (const [key, coords] of pairs) (grouped[key] ??= []).push(coords);
        return grouped;
      })
      .catch((error) => {
        base = undefined;
        throw error;
      });
  return base;
}
export function GeoMap({
  points,
  heat,
  select,
  focus,
}: {
  points: Point[];
  heat?: boolean;
  select?: (v: string) => void;
  focus?: string;
}) {
  const ref = useRef<HTMLDivElement>(null),
    lastFocus = useRef<string | undefined>(undefined),
    [map, set] = useState<LMap>(),
    { t } = useApp();
  const still = useStill();
  const shown = useRef(false);
  const [error, err] = useState(false);
  useEffect(() => {
    let active = true,
      m: LMap | undefined,
      obs: ResizeObserver | undefined;
    import("leaflet").then(async (L) => {
      if (!active || !ref.current) return;
      const canCanvas =
        typeof document !== "undefined" &&
        Boolean(document.createElement("canvas").getContext?.("2d"));
      const instance = L.map(ref.current, {
        preferCanvas: canCanvas,
        // Remove the old popup immediately. CSS handles the new selection.
        fadeAnimation: false,
        zoomSnap: 0.15,
        scrollWheelZoom: false,
        minZoom: 10,
        maxZoom: 15,
        maxBounds: [
          [10.49, 106.59],
          [11.17, 107.38],
        ],
        attributionControl: false,
      }).setView([10.81, 106.99], 11);
      m = instance;
      L.control
        .attribution({ prefix: false })
        .addAttribution(
          '© <a target="_blank" rel="noreferrer" href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> · ODbL',
        )
        .addTo(m);
      obs = new ResizeObserver(() => instance.invalidateSize());
      obs.observe(ref.current);
      try {
        const grouped = await roads();
        if (!active) return;
        for (const [key, [color, weight]] of Object.entries(styles)) {
          if (grouped[key])
            L.polyline(grouped[key], {
              weight,
              color,
              opacity: 1,
              interactive: false,
            }).addTo(instance);
        }
      } catch {
        if (active) err(true);
      }
      if (active) set(instance);
    });
    return () => {
      active = false;
      obs?.disconnect();
      m?.remove();
    };
  }, []);
  useEffect(() => {
    if (!map) return;
    let active = true,
      cleanup = () => {};
    import("leaflet").then((L) => {
      if (!active) return;
      // A new selection supersedes a pan. Leaflet removes its panes on unmount,
      // so stop only here while the instance is still attached.
      map.stop();
      const renderer = L.svg({ padding: 0.35 }).addTo(map);
      const entering = !shown.current && !still;
      const group = L.layerGroup().addTo(map);
      cleanup = () => {
        group.remove();
        renderer.remove();
      };
      const max = Math.max(1, ...points.map((p) => p.value || 0));
      const bounds = L.latLngBounds([]);
      // Filters can rebuild the layer without changing the selected job.
      const highlight = focus && focus !== lastFocus.current;
      let chosen: ReturnType<typeof L.circleMarker> | undefined;
      for (const [i, p] of points.entries()) {
        const a: LatLngTuple = [p.lat, p.lng];
        bounds.extend(a);
        const fraction = (p.value || 0) / max;
        const activeMarker = !!focus && focus === p.id;
        const fillColor = heat
          ? fraction > 0.7
            ? "#dc5526"
            : fraction > 0.38
              ? "#ce8215"
              : "#028673"
          : p.color || "#1461e9";
        if (heat && p.value)
          for (const r of [1, 1.4, 1.8])
            L.circleMarker(a, {
              radius: (8 + fraction * 24) * r,
              stroke: false,
              fillColor,
              fillOpacity: 0.16,
              interactive: false,
            }).addTo(group);
        const dot = L.circleMarker(a, {
          renderer,
          className: entering ? motion.dot : "",
          radius: activeMarker ? 11 : heat ? 7 + fraction * 12 : 7,
          color: activeMarker ? "#0b2658" : "#fff",
          weight: activeMarker ? 4 : 2,
          fillColor,
          fillOpacity: 0.93,
        });
        const text = document.createElement("div"),
          name = document.createElement("b");
        name.textContent = p.name + (heat ? " · " + p.value : "");
        text.append(name, document.createElement("br"), p.detail || "");
        dot.bindPopup(text, {
          autoPan: !activeMarker,
          className: !still ? motion.arrival : "",
        });
        if (heat || p.color === "#d86a19") {
          const label = document.createElement("span");
          label.textContent = p.name;
          dot.bindTooltip(label, {
            permanent: !heat,
            direction: "bottom",
            offset: [0, 8],
          });
        }
        if (p.id) dot.on("click", () => select?.(p.id!));
        dot.addTo(group);
        if (entering)
          dot
            .getElement()
            ?.setAttribute(
              "style",
              "animation-delay:" + Math.min(i, 12) * 28 + "ms",
            );
        if (activeMarker) chosen = dot;
      }
      if (bounds.isValid() && (!chosen || !shown.current))
        map.fitBounds(bounds, {
          padding: [32, 40],
          maxZoom: 13,
          animate: false,
        });
      shown.current ||= bounds.isValid();
      lastFocus.current = chosen ? focus : undefined;
      if (chosen) {
        if (highlight) {
          L.marker(chosen.getLatLng(), {
            icon: L.divIcon({ className: motion.beacon, iconSize: [32, 32] }),
            interactive: false,
            keyboard: false,
          }).addTo(group);
        }
        chosen.bringToFront();
        const center = map.unproject(
          map.project(chosen.getLatLng()).subtract([0, 42]),
        );
        map.panTo(center, {
          animate: !still && Boolean(highlight),
          duration: 0.36,
        });
        chosen.openPopup();
      }
    });
    return () => {
      active = false;
      cleanup();
    };
  }, [map, points, select, focus, heat, still]);
  return (
    <div>
      {error && (
        <small>{t("Không đọc được bản đồ nền.", "Basemap unavailable.")}</small>
      )}
      <div
        ref={ref}
        className="geo"
        role="region"
        aria-label={t("Bản đồ Đồng Nai", "Đồng Nai map")}
      />
    </div>
  );
}
