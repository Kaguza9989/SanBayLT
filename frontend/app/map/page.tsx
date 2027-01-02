"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  Bike,
  ExternalLink,
  Layers,
  MapPin,
  Navigation,
} from "lucide-react";
import { Heading, Select } from "@/components/common";
import { Button } from "@/components/ui/button";
import { useApp } from "@/lib/client";
import {
  AREA_MAP,
  AREAS,
  MAP_POINTS,
  estimateCommute,
  type AreaId,
  type MapLayerId,
  type MapPoint,
} from "@/lib/data/dongnai-ecosystem";
import { useTerraWingStore } from "@/lib/store";

const DynamicLivelihoodMap = dynamic(
  () =>
    import("@/components/livelihood-map").then((mod) => ({
      default: mod.LivelihoodMap,
    })),
  {
    ssr: false,
    loading: () => (
      <div
        className="geo"
        style={{
          display: "grid",
          placeItems: "center",
          fontWeight: 600,
          color: "var(--muted)",
        }}
      >
        Đang tải bản đồ khu vực Long Thành…
      </div>
    ),
  },
);

export default function MapPage() {
  const { t } = useApp();
  const { state } = useTerraWingStore();

  const [originId, setOriginId] = useState<AreaId>(state.areaId);
  const [layers, setLayers] = useState<Record<MapLayerId, boolean>>({
    airport: true,
    schools: true,
    resettlement: true,
  });
  const [selectedId, setSelectedId] = useState<string>("pt-ltia");

  const origin = AREA_MAP[originId] ?? AREA_MAP["loc-an-binh-son"];

  const allPoints = useMemo<MapPoint[]>(() => {
    const partnerJobPoints: MapPoint[] = state.jobs
      .filter((j) => j.partnerPosted)
      .map((j) => ({
        id: `pt-job-${j.id}`,
        name: `[Mới đăng] ${j.title}`,
        layer: "resettlement" as const,
        lat: j.lat,
        lng: j.lng,
        areaId: j.areaId,
        subtitle: `${j.company} · ${j.salaryText}`,
        detail: j.address,
        href: "/jobs",
        dataType: j.provenance.dataType,
      }));
    return [...MAP_POINTS, ...partnerJobPoints];
  }, [state.jobs]);

  const visiblePoints = useMemo(
    () => allPoints.filter((pt) => layers[pt.layer]),
    [allPoints, layers],
  );

  const selectedPoint =
    visiblePoints.find((p) => p.id === selectedId) ?? visiblePoints[0];

  const toggleLayer = (layer: MapLayerId) => {
    setLayers((prev) => ({ ...prev, [layer]: !prev[layer] }));
  };

  const directionsUrl = (pt: MapPoint) =>
    `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${origin.lat}%2C${origin.lng}%3B${pt.lat}%2C${pt.lng}`;

  return (
    <div className="stack">
      <Heading
        badge={t("Bản đồ sinh kế Long Thành", "Long Thanh Livelihood Map")}
        title={t(
          "Bản đồ trường nghề, KCN & khu tái định cư quanh sân bay Long Thành",
          "Vocational Schools, Industrial Parks & Resettlement Map",
        )}
        lead={t(
          "Tách bạch khoảng cách đường thẳng và ước tính đường bộ (khi chưa dùng API định tuyến thời gian thực), kèm liên kết chỉ đường trực tiếp và danh sách dự phòng khi mạng yếu.",
          "Separates straight-line distance from estimated road distance with external turn-by-turn links and an offline-ready directory.",
        )}
      />

      <section className="panel stack">
        <div className="between">
          <div style={{ minWidth: 260, flex: "0 1 360px" }}>
            <Select
              label={t("Điểm xuất phát của bạn (★ trên bản đồ)", "Your starting point (★)")}
              value={originId}
              options={AREAS.map((a) => ({ value: a.id, label: a.name }))}
              change={(v) => setOriginId(v as AreaId)}
            />
          </div>

          <div className="row" role="group" aria-label="Bật tắt 3 lớp bản đồ">
            <span className="row" style={{ gap: 6, fontSize: "0.84rem", fontWeight: 700 }}>
              <Layers size={16} />
              {t("Lớp hiển thị:", "Layers:")}
            </span>
            <Button
              size="sm"
              variant="outline"
              aria-pressed={layers.airport}
              onClick={() => toggleLayer("airport")}
            >
              <span className="layer-dot" style={{ background: "#0a56c2" }} />
              {t("Sân bay & KCN vệ tinh", "Airport & Industrial Parks")}
            </Button>
            <Button
              size="sm"
              variant="outline"
              aria-pressed={layers.schools}
              onClick={() => toggleLayer("schools")}
            >
              <span className="layer-dot" style={{ background: "#0a7256" }} />
              {t("Trường đào tạo nghề", "Vocational Schools")}
            </Button>
            <Button
              size="sm"
              variant="outline"
              aria-pressed={layers.resettlement}
              onClick={() => toggleLayer("resettlement")}
            >
              <span className="layer-dot" style={{ background: "#d96412" }} />
              {t("Khu TĐC & Cụm tuyển dụng", "Resettlement & Hiring")}
            </Button>
          </div>
        </div>
      </section>

      <div className="map-layout">
        <div className="panel stack" style={{ padding: 14 }}>
          <DynamicLivelihoodMap
            points={visiblePoints}
            origin={origin}
            selectedId={selectedPoint?.id ?? ""}
            onSelect={setSelectedId}
          />
          <small>
            {t(
              "Bản đồ nền Esri World Topo kết hợp ranh giới & mạng đường bộ cục bộ từ OpenStreetMap ODbL (/roads.json) làm nền dự phòng khi mất mạng. Khoảng cách đường bộ và thời gian đi xe máy chỉ là ước tính tham khảo (hệ số 1,28 × đường thẳng, ~34 km/h) — bấm 'Chỉ đường' để xem tuyến đường thực tế.",
              "Esri World Topo basemap with local OpenStreetMap ODbL vector fallback (/roads.json) when offline. Road km & motorbike minutes are estimates only; click Directions for live routing.",
            )}
          </small>
        </div>

        <aside className="panel stack">
          <div className="between">
            <h3>
              <MapPin size={18} style={{ display: "inline", marginRight: 6 }} />
              {t("Danh sách địa điểm (dùng được khi ngoại tuyến)", "Location Directory (Offline-ready)")} ({visiblePoints.length})
            </h3>
            <span className="tag">Từ: {origin.shortName}</span>
          </div>

          <div className="map-list">
            {visiblePoints.map((pt) => {
              const est = estimateCommute(origin.lat, origin.lng, pt.lat, pt.lng);
              const active = selectedPoint?.id === pt.id;
              const dotColor =
                pt.layer === "airport"
                  ? "#0a56c2"
                  : pt.layer === "schools"
                    ? "#0a7256"
                    : "#d96412";
              return (
                <div
                  key={pt.id}
                  className={`map-item${active ? " active" : ""}`}
                  style={{ cursor: "pointer" }}
                  onClick={() => setSelectedId(pt.id)}
                >
                  <span className="row" style={{ gap: 7, flexWrap: "nowrap" }}>
                    <span className="layer-dot" style={{ background: dotColor }} />
                    <strong style={{ fontSize: "0.9rem" }}>{pt.name}</strong>
                  </span>
                  <small>{pt.subtitle}</small>
                  <small>
                    Đường thẳng: <b>{est.straightKm} km</b> · Ước tính đường bộ:{" "}
                    <b>~{est.estimatedRoadKm} km</b> (~{est.estimatedMotorbikeMin} phút xe máy)
                  </small>
                  <div className="between" style={{ width: "100%", marginTop: 4 }}>
                    <a
                      href={directionsUrl(pt)}
                      target="_blank"
                      rel="noreferrer"
                      className="link"
                      style={{ fontSize: "0.8rem" }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Navigation size={13} /> {t("Chỉ đường", "Directions")} <ExternalLink size={12} />
                    </a>
                    {pt.href && (
                      <Link
                        prefetch={false}
                        href={pt.href}
                        className="link"
                        style={{ fontSize: "0.8rem" }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Bike size={13} /> {t("Chi tiết", "Details")} <ArrowRight size={12} />
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}
