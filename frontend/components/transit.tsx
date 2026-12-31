"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Play, Pause, RotateCcw, Maximize, Sun, Moon, Map as MapIcon, Route } from "lucide-react";
import { clock, type Leg, type Params, type Schedule } from "@/lib/shiftway";
import { money } from "@/lib/types";
import s from "./transition.module.css";

const ShiftWayLeafletMap = dynamic(
  () => import("./shiftway-map").then((m) => m.ShiftWayLeafletMap),
  { ssr: false },
);

type Num = Exclude<keyof Params, "service" | "holiday" | "conflict">;
type Controls = {
  p: Params;
  update: (k: Num, x: number) => void;
  patch?: (next: Partial<Params>) => void;
};

function Range({
  p,
  update,
  k,
  label,
  min,
  max,
  step = 5,
  unit = " phút",
}: Controls & {
  k: Num;
  label: string;
  min: number;
  max: number;
  step?: number;
  unit?: string;
}) {
  const show = ["lesson", "start", "end"].includes(k)
    ? clock(p[k])
    : k === "budget"
      ? money(p[k])
      : p[k] + unit;
  const pct = max > min ? ((p[k] - min) / (max - min)) * 100 : 0;
  return (
    <label className={s.range}>
      <span className={s.rangeHead}>
        <span className={s.rangeTitle}>{label}</span>
        <strong>{show}</strong>
      </span>
      <input
        type="range"
        aria-label={label}
        aria-valuetext={show}
        min={min}
        max={max}
        step={step}
        value={p[k]}
        style={{ "--pct": `${Math.max(0, Math.min(100, pct))}%` } as React.CSSProperties}
        onChange={(e) => update(k, Number(e.target.value))}
      />
    </label>
  );
}

export function Sliders({
  group = false,
  ...c
}: Controls & { group?: boolean }) {
  return (
    <div className={s.controls}>
      {group ? (
        <>
          <Range
            {...c}
            k="budget"
            min={0}
            max={40000000}
            step={500000}
            label="Quỹ hỗ trợ"
          />
          <Range
            {...c}
            k="seats"
            min={0}
            max={12}
            step={1}
            label="Chỗ học"
            unit=" chỗ"
          />
          <Range
            {...c}
            k="bus"
            min={0}
            max={12}
            step={1}
            label="Ghế mỗi chuyến"
            unit=" ghế"
          />
          <Range
            {...c}
            k="cap"
            min={0}
            max={12}
            step={1}
            label="Trần mỗi vùng"
            unit=" người"
          />
        </>
      ) : (
        <>
          <Range {...c} k="delay" min={-60} max={90} label="Dời giờ học" />
          <Range
            {...c}
            k="shuttle"
            min={-60}
            max={120}
            label="Dời xe về sau ca"
          />
        </>
      )}
    </div>
  );
}

function ShiftBar({ leg, isSchool }: { leg: Leg; isSchool: boolean }) {
  const outDur = leg.out ? Math.max(10, leg.start - leg.out[0]) : 55;
  const mainDur = Math.max(60, leg.end - leg.start);
  const backDur = leg.back ? Math.max(15, leg.back[5] - leg.end) : 65;
  const total = outDur + mainDur + backDur;
  const outPct = Math.max(16, Math.round((outDur / total) * 100));
  const backPct = Math.max(18, Math.round((backDur / total) * 100));
  const mainPct = Math.max(30, 100 - outPct - backPct);

  return (
    <div className={s.shiftStrip} aria-label="Biểu đồ dòng thời gian ca và hành trình">
      <div className={s.stripHead}>
        <span>
          {leg.out ? `Rời nhà ${clock(leg.out[0])}` : "Thiếu lượt đi"}
        </span>
        <span>
          {isSchool ? "Buổi học" : "Ca làm"} {clock(leg.start)} – {clock(leg.end)}
        </span>
        <span>
          {leg.back ? `Về nhà ${clock(leg.back[5])}` : "Thiếu lượt về"}
        </span>
      </div>
      <div className={s.stripTrack}>
        <div
          className={leg.out ? s.segOut : s.segMissing}
          style={{ width: `${outPct}%` }}
          title={
            leg.out
              ? `Lượt đi ${clock(leg.out[0])} – ${clock(leg.out[5])}`
              : "Khoảng thời gian bị thiếu ở lượt đi"
          }
        >
          <span>{leg.out ? `${outDur}p` : "Thiếu"}</span>
        </div>
        <div
          className={s.segMain}
          style={{ width: `${mainPct}%` }}
          title={`${isSchool ? "Học" : "Ca"} ${clock(leg.start)} – ${clock(leg.end)} (${mainDur} phút)`}
        >
          <span>
            {isSchool ? "Học" : "Ca"} · {Math.round(mainDur / 60 * 10) / 10}g
          </span>
        </div>
        <div
          className={leg.back ? s.segBack : s.segMissing}
          style={{ width: `${backPct}%` }}
          title={
            leg.back
              ? `Chờ ${leg.back[0] - leg.end}p · Về ${clock(leg.back[1])} – ${clock(leg.back[5])}`
              : "Khoảng thời gian bị thiếu · Không có chuyến về phù hợp"
          }
        >
          <span>
            {leg.back ? `Chờ ${leg.back[0] - leg.end}p` : "Khoảng thiếu"}
          </span>
        </div>
      </div>
    </div>
  );
}

function Timeline({ leg }: { leg: Leg }) {
  const advice: Record<string, string> = {
    "Thiếu lịch": "Kiểm tra dữ liệu chuyến và giờ bắt đầu, kết thúc khác nhau.",
    "Ngày nghỉ không có xe": "Thử ngày có dịch vụ hoặc xác minh xe thay thế.",
    "Không đủ thời gian đổi xe": "Hai xe chỉ cách nhau 5 phút. Cần kết nối dài hơn hoặc tuyến thẳng.",
    "Trùng lớp 18:00–18:30": "Dời buổi học ra ngoài khoảng 18:00–18:30 rồi kiểm lại xe.",
  };
  return (
    <div className={s.timeline}>
      {(["out", "back"] as const).map((d, i) => {
        const a = leg[d];
        return (
          <div key={d} data-ok={Boolean(a)}>
            <b>{i ? "Hành trình về" : "Hành trình đi"}</b>
            {a ? (
              <div>
                <strong>
                  {clock(a[0])} → {clock(a[5])}
                </strong>
                <p>
                  {i
                    ? "Xe về " +
                      clock(a[1]) +
                      " · chờ " +
                      (a[0] - leg.end) +
                      " phút"
                    : "Đón " +
                      clock(a[1]) +
                      " · đến sớm " +
                      (leg.start - a[5]) +
                      " phút"}
                </p>
                <small>
                  Đổi xe {clock(a[2])} – {clock(a[3])}
                </small>
              </div>
            ) : (
              <div>
                <strong className={s.warn}>
                  {leg.reason === "Thiếu lịch"
                    ? "Thiếu lịch"
                    : i
                      ? "Không có chuyến về phù hợp"
                      : "Không đến kịp"}
                </strong>
                <small>
                  {advice[leg.reason] ?? (i
                      ? `Cần chuyến từ ${clock(leg.end + 5)} đến ${clock(leg.end + 95)}. Thử đổi giờ về hoặc giờ kết thúc.`
                      : `Cần đến sớm đúng mức dự phòng và không quá 90 phút trước ${clock(leg.start)}. Thử đổi giờ bắt đầu.`)}
                </small>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function Transit({
  item,
  baseline,
  p,
  update,
  patch,
  area,
  workArea,
  schoolArea,
  compact = false,
}: Controls & {
  item: Schedule;
  baseline?: Schedule;
  area: string;
  schoolArea: string;
  workArea: string;
  compact?: boolean;
}) {
  const [school, select] = useState(false),
    [back, reverse] = useState(compact),
    [showCompare, setShowCompare] = useState(!compact),
    [useLeaflet, setUseLeaflet] = useState(false),
    [simMinute, setSimMinute] = useState(1320),
    [simPlaying, setSimPlaying] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const isSchool = school && !!p.weeks;
  const leg = isSchool ? item.lesson : item.work,
    route = back ? leg.back : leg.out;
  const maxMinute = leg.end > 1440 ? Math.min(2040, Math.max(1860, (leg.back?.[5] ?? leg.end) + 30)) : 1439;

  useEffect(() => {
    if (!simPlaying) return;
    const id = setInterval(() => {
      setSimMinute((m) => (m + 10 > maxMinute ? 0 : m + 10));
    }, 180);
    return () => clearInterval(id);
  }, [simPlaying, maxMinute]);

  const modMinute = ((simMinute % 1440) + 1440) % 1440;
  const isNight = modMinute < 360 || modMinute >= 1080;
  const clockState = (() => {
    if (leg.out && simMinute >= leg.out[0] && simMinute <= leg.out[5])
      return { ok: true, label: `Đang đi (${clock(leg.out[0])}→${clock(leg.out[5])})` };
    if (simMinute >= leg.start && simMinute <= leg.end)
      return { ok: true, label: isSchool ? "Đang học nghề" : "Đang trong ca làm" };
    if (leg.back && simMinute >= leg.back[0] && simMinute <= leg.back[5])
      return { ok: true, label: `Đang trên chuyến về (${clock(leg.back[1])}→${clock(leg.back[5])})` };
    if (!leg.back && simMinute >= leg.end && simMinute <= leg.end + 95)
      return { ok: false, label: `⚠ Tan ca ${clock(leg.end)} — không còn chuyến xe về` };
    if (!leg.out && simMinute >= leg.start - 90 && simMinute < leg.start)
      return { ok: false, label: `⚠ Không có chuyến kịp vào ${clock(leg.start)}` };
    return { ok: true, label: "Tại khu vực sinh sống" };
  })();

  const schoolLine = "M56 140 Q94 164 138 156 L206 112 Q222 102 246 102 L374 52";
  const workLine = "M56 140 Q94 164 138 156 L206 112 Q222 102 246 102 Q284 114 304 162 L392 188";
  const line = isSchool ? schoolLine : workLine;
  const altLine = isSchool ? workLine : schoolLine;

  const baseLeg = baseline ? (isSchool ? baseline.lesson : baseline.work) : undefined;
  const deltaSeats = baseline
    ? item.methods[2].both - baseline.methods[2].both
    : 0;
  const baseBlocked = baseline ? baseline.blocked[0] + baseline.blocked[1] : 0;
  const curBlocked = item.blocked[0] + item.blocked[1];

  const stopTimes = route
    ? back
      ? {
          home: clock(route[5]),
          pickup: clock(route[4]),
          transfer: `${clock(route[2])}–${clock(route[3])}`,
          dest: clock(route[1]),
        }
      : {
          home: clock(route[0]),
          pickup: clock(route[1]),
          transfer: `${clock(route[2])}–${clock(route[3])}`,
          dest: clock(route[5]),
        }
    : null;

  return (
    <div ref={wrapRef} className={s.transitWrap}>
      {/* ShiftWay 24h Time Scrubber Bar (00:00 -> 23:59 / +1 overnight) */}
      <div
        className="panel"
        style={{
          padding: "12px 16px",
          display: "flex",
          flexDirection: "column",
          gap: 8,
          background: isNight
            ? "color-mix(in srgb, var(--navy, #0b2747) 10%, var(--paper))"
            : "color-mix(in srgb, var(--surface) 72%, var(--paper))",
        }}
        aria-label="Thanh thời gian mô phỏng ShiftWay 24 giờ"
      >
        <div className="between" style={{ gap: 8, flexWrap: "wrap" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <button
              type="button"
              className={s.compareToggle}
              aria-pressed={simPlaying}
              onClick={() => setSimPlaying((v) => !v)}
            >
              {simPlaying ? <Pause size={14} /> : <Play size={14} />}{" "}
              {simPlaying ? "Tạm dừng" : "Chạy 24h"}
            </button>
            <strong style={{ fontVariantNumeric: "tabular-nums", fontSize: "1.05rem" }}>
              {clock(simMinute)}
            </strong>
            <span className={clockState.ok ? "tag ok" : "tag warn"} style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
              {isNight ? <Moon size={13} aria-hidden="true" /> : <Sun size={13} aria-hidden="true" />}
              {isNight ? "Ban đêm" : "Ban ngày"} · {clockState.label}
            </span>
          </div>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
            <button
              type="button"
              className={s.compareToggle}
              aria-pressed={!useLeaflet}
              onClick={() => setUseLeaflet(false)}
            >
              <Route size={14} /> Sơ đồ 2D
            </button>
            <button
              type="button"
              className={s.compareToggle}
              aria-pressed={useLeaflet}
              onClick={() => setUseLeaflet(true)}
            >
              <MapIcon size={14} /> Bản đồ Long Thành
            </button>
            {!compact && (
              <>
                <button
                  type="button"
                  className={s.compareToggle}
                  title="Đặt lại đồng hồ về giờ tan ca"
                  onClick={() => {
                    setSimPlaying(false);
                    setSimMinute(leg.end);
                    patch?.({ start: 840, end: 1320, delay: 30, shuttle: 30, service: true, holiday: false, conflict: false });
                  }}
                >
                  <RotateCcw size={14} /> Đặt lại
                </button>
                <button
                  type="button"
                  className={s.compareToggle}
                  title="Toàn màn hình mô phỏng ShiftWay"
                  onClick={() => {
                    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
                    else void wrapRef.current?.requestFullscreen?.().catch(() => {});
                  }}
                >
                  <Maximize size={14} />
                </button>
              </>
            )}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <small style={{ fontVariantNumeric: "tabular-nums" }}>00:00</small>
          <input
            type="range"
            aria-label="Kéo mốc thời gian trong ngày 24 giờ"
            aria-valuetext={clock(simMinute)}
            min={0}
            max={maxMinute}
            step={5}
            value={Math.min(maxMinute, simMinute)}
            style={{ flex: 1 }}
            onChange={(e) => {
              setSimPlaying(false);
              setSimMinute(Number(e.target.value));
            }}
          />
          <small style={{ fontVariantNumeric: "tabular-nums" }}>{clock(maxMinute)}</small>
        </div>
      </div>

      <div className={s.transit}>
        <div className={s.mapCol}>
          <div className="between" style={{ gap: 8 }}>
            <div className={s.choices} style={{ borderBottom: 0, paddingBottom: 0 }}>
              <button
                type="button"
                disabled={!p.weeks}
                aria-pressed={isSchool}
                onClick={() => select(true)}
              >
                Học nghề
              </button>
              <button
                type="button"
                aria-pressed={!isSchool}
                onClick={() => select(false)}
              >
                Đi làm
              </button>
              <button
                type="button"
                aria-pressed={!back}
                onClick={() => reverse(false)}
              >
                Lượt đi
              </button>
              <button
                type="button"
                aria-pressed={back}
                onClick={() => reverse(true)}
              >
                Lượt về
              </button>
            </div>
            {baseline && !compact && (
              <button
                type="button"
                className={s.compareToggle}
                aria-pressed={showCompare}
                onClick={() => setShowCompare((v) => !v)}
              >
                So sánh A ↔ {item.key}
              </button>
            )}
          </div>

          {useLeaflet ? (
            <ShiftWayLeafletMap
              leg={leg}
              isSchool={isSchool}
              simMinute={simMinute}
              blockedCount={curBlocked}
            />
          ) : (
          <figure className={s.map}>
            <svg
              viewBox="0 0 468 264"
              role="img"
              aria-label={
                "Sơ đồ " +
                (isSchool ? "lớp học" : "nơi làm") +
                " · " +
                (route ? "có xe" : "thiếu chuyến")
              }
            >
              <defs>
                <pattern
                  id="sw-grid"
                  width="24"
                  height="24"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M24 0H0V24"
                    fill="none"
                    stroke="var(--sw-grid)"
                    strokeWidth="0.7"
                  />
                </pattern>
                <linearGradient id="sw-active" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="var(--green)" />
                  <stop offset="55%" stopColor="var(--blue)" />
                  <stop offset="100%" stopColor="var(--cyan)" />
                </linearGradient>
              </defs>

              <rect width="468" height="264" fill="var(--sw-bg)" />
              <rect width="468" height="264" fill="url(#sw-grid)" />

              {/* Terraced fields (Lộc An – Bình Sơn) & green belt */}
              <path
                d="M0 16 L112 0 L186 94 L56 232 L0 198 Z"
                fill="var(--sw-field)"
              />
              <path
                d="M14 58 L98 34 M8 92 L120 62 M18 128 L138 96"
                stroke="var(--sw-furrow)"
                strokeWidth="1.4"
                strokeDasharray="6 5"
              />
              <path
                d="M180 264 L274 162 L366 264 Z"
                fill="var(--sw-field)"
                opacity="0.75"
              />

              {/* Rivers & canals */}
              <path
                d="M-12 206 Q52 192 126 264 M-12 22 Q90 42 184 0 M84 264 Q162 120 92 0"
                stroke="var(--sw-water)"
                strokeWidth="10"
                fill="none"
                strokeLinecap="round"
              />

              {/* Road network */}
              <g fill="none" strokeWidth="5" stroke="var(--sw-road)" strokeLinecap="round">
                <path d="M0 104 L138 156 L290 264 M54 0 L132 122 L246 102 L456 0 M176 0 L246 102 L392 188 L472 226 M0 162 L56 140 L146 28 L254 8 M252 264 L374 52 L476 82" />
              </g>

              {/* Long Thành Airport dual runway emblem */}
              <g transform="translate(218 214) rotate(-27)">
                <rect width="104" height="14" rx="4" fill="var(--sw-runway)" />
                <path
                  d="M8 7h88"
                  stroke="#ffffff"
                  strokeWidth="1.6"
                  strokeDasharray="7 5"
                />
                <rect
                  x="12"
                  y="19"
                  width="76"
                  height="7"
                  rx="2.5"
                  fill="var(--sw-runway)"
                  opacity="0.65"
                />
              </g>

              {/* Inactive alternate branch */}
              <path
                d={altLine}
                fill="none"
                stroke="var(--line)"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray="4 6"
                opacity="0.85"
              />

              {/* Active route halo & stroke */}
              <path
                d={line}
                fill="none"
                stroke="var(--paper)"
                strokeWidth="11"
                strokeLinecap="round"
                opacity="0.85"
              />
              <path
                d={line}
                fill="none"
                stroke={route ? "url(#sw-active)" : "var(--red)"}
                strokeWidth="5.2"
                strokeLinecap="round"
                strokeDasharray={route ? undefined : "8 7"}
              />

              {/* Nodes */}
              {[
                { x: 56, y: 140, active: true, kind: "home" },
                { x: 138, y: 156, active: true, kind: "pickup" },
                { x: 246, y: 102, active: true, kind: "transfer" },
                { x: 374, y: 52, active: isSchool, kind: "school" },
                { x: 392, y: 188, active: !isSchool, kind: "work" },
              ].map((pt) => (
                <g key={pt.kind}>
                  {pt.active && (
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="12"
                      fill={route ? "var(--blue)" : "var(--red)"}
                      opacity="0.16"
                    />
                  )}
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={pt.active ? 7 : 5.5}
                    fill={
                      !pt.active
                        ? "var(--muted)"
                        : pt.kind === "home"
                          ? "var(--green)"
                          : pt.kind === "transfer"
                            ? "var(--signal)"
                            : "var(--sw-node)"
                    }
                    stroke="var(--paper)"
                    strokeWidth="2.6"
                  />
                </g>
              ))}

              {/* Crisp high-contrast label pills */}
              <g className={s.mapLabels}>
                <g transform="translate(8 96)">
                  <rect width="78" height="28" rx="6" className={s.mapPill} />
                  <text x="8" y="13" className={s.mapName}>Nơi ở</text>
                  <text x="8" y="24" className={s.mapSub}>
                    {stopTimes ? stopTimes.home : `Đi bộ ${p.walk}p`}
                  </text>
                </g>
                <g transform="translate(94 172)">
                  <rect width="84" height="28" rx="6" className={s.mapPill} />
                  <text x="8" y="13" className={s.mapName}>Điểm đón</text>
                  <text x="8" y="24" className={s.mapSub}>
                    {stopTimes ? stopTimes.pickup : "Trạm nhánh"}
                  </text>
                </g>
                <g transform="translate(182 54)">
                  <rect width="98" height="28" rx="6" className={s.mapPill} />
                  <text x="8" y="13" className={s.mapName}>Đổi xe · 5p</text>
                  <text x="8" y="24" className={s.mapSub}>
                    {stopTimes ? stopTimes.transfer : "Trung chuyển"}
                  </text>
                </g>
                <g transform="translate(302 10)" opacity={isSchool ? 1 : 0.65}>
                  <rect width="128" height="28" rx="6" className={s.mapPill} />
                  <text x="8" y="13" className={s.mapName}>Lớp nghề</text>
                  <text x="8" y="24" className={s.mapSub}>
                    {isSchool && stopTimes
                      ? stopTimes.dest
                      : (schoolArea || "Cơ sở đào tạo").split(",")[0].slice(0, 18)}
                  </text>
                </g>
                <g transform="translate(324 138)" opacity={!isSchool ? 1 : 0.65}>
                  <rect width="128" height="28" rx="6" className={s.mapPill} />
                  <text x="8" y="13" className={s.mapName}>Nơi làm việc</text>
                  <text x="8" y="24" className={s.mapSub}>
                    {!isSchool && stopTimes
                      ? stopTimes.dest
                      : (workArea || "Khu sân bay").split(",")[0].slice(0, 18)}
                  </text>
                </g>
                <text x="196" y="254" className={s.airportCaption}>
                  Sân bay Quốc tế Long Thành
                </text>
              </g>

              {/* Barrier warning badge directly on map when route fails */}
              {!route && (
                <g transform="translate(148 116)">
                  <rect
                    width="172"
                    height="26"
                    rx="13"
                    fill="var(--red)"
                  />
                  <text
                    x="86"
                    y="17"
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="11.5"
                    fontWeight="700"
                  >
                    {leg.reason === "Thiếu lịch"
                      ? "⚠ Không có dữ liệu chuyến"
                      : back
                        ? `⚠ Thiếu xe về sau ${clock(leg.end)}`
                        : `⚠ Không đến kịp ${clock(leg.start)}`}
                  </text>
                </g>
              )}

              {/* Moving shuttle beacon along active corridor */}
              {route && (
                <circle
                  key={route.join() + line + String(back)}
                  r="6.5"
                  fill="var(--signal)"
                  stroke="var(--paper)"
                  strokeWidth="2.5"
                  className={s.bus}
                  style={{
                    offsetPath: 'path("' + line + '")',
                    animationDirection: back ? "reverse" : "normal",
                    offsetDistance: back ? "100%" : "0%",
                  }}
                />
              )}
            </svg>
            <figcaption>
              <span>
                {area || "Chưa chọn khu vực"} ↔{" "}
                {isSchool ? "Lớp tại " + schoolArea : "Nơi làm tại " + workArea}
              </span>
              <strong>
                {route
                  ? (back ? "Xe về " : "Lên xe ") + clock(route[1])
                  : "Trạng thái: " + leg.reason}
              </strong>
            </figcaption>
          </figure>
          )}

          <small>
            Sơ đồ giả lập, không theo tỷ lệ. Mốc địa danh thật, điểm đón và tuyến
            giả định. Vùng tham chiếu Lộc An – Bình Sơn.
            <br />
            Thiếu hành trình hai chiều · Vùng gần {item.blocked[0]}/6 · Vùng xa{" "}
            {item.blocked[1]}/6.
          </small>
        </div>

        <div className={s.side}>
          <div className={s.statusBanner} data-ok={!leg.reason && p.bus > 0}>
            <small>
              {isSchool ? "Lớp học nghề" : "Ca làm việc"} · {clock(leg.start)} –{" "}
              {clock(leg.end)} · Kịch bản {item.key}
            </small>
            <h3 className={leg.reason || !p.bus ? s.warn : s.good}>
              {!leg.reason ? (p.bus ? "Có cả lượt đi và về" : "Có lịch nhưng hết ghế") : leg.reason}
            </h3>
          </div>

          {!p.bus && <p className={s.warn}>Không có ghế xe. Lịch chỉ để tham khảo, cần bổ sung sức chứa.</p>}
          <ShiftBar leg={leg} isSchool={isSchool} />
          <Timeline leg={leg} />

          {!compact && patch && (
            <div className={s.presets} role="group" aria-label="Tình huống thử nhanh cho giám khảo">
              <small>Thử nhanh:</small>
              <button
                type="button"
                onClick={() =>
                  patch({ start: 840, end: 1320, delay: 0, shuttle: 0 })
                }
              >
                Ca chiều · Giờ gốc
              </button>
              <button
                type="button"
                onClick={() =>
                  patch({ start: 840, end: 1320, delay: 30, shuttle: 30 })
                }
              >
                Ca chiều · Dời +30p
              </button>
              <button
                type="button"
                onClick={() =>
                  patch({ start: 1320, end: 360, delay: 30, shuttle: 30 })
                }
              >
                Ca đêm 22:00–06:00
              </button>
            </div>
          )}

          {compact && item.key === "A" ? (
            <p className={s.note}>
              Lịch gốc (Kịch bản A) · Chưa dời lớp hay xe. Chuyển sang bước 5 để
              kéo thanh trượt thử dời giờ xe.
            </p>
          ) : (
            <>
              <div className={s.presets} role="group" aria-label="Dời nhanh giờ xe về cho giám khảo">
                <small>Dời xe về nhanh:</small>
                {[0, 5, 10, 15, 30].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    aria-pressed={p.shuttle === mins}
                    onClick={() => {
                      update("shuttle", mins);
                      setSimMinute(leg.end);
                    }}
                  >
                    {mins === 0 ? "Gốc 0p" : `+${mins}p`}
                  </button>
                ))}
              </div>
              <Sliders p={p} update={update} />
            </>
          )}

          {!compact && (
            <details className={s.advDetails}>
              <summary>Giờ gốc, đi bộ và dự phòng</summary>
              <div className={s.controls}>
                <Range
                  p={p}
                  update={update}
                  k="lesson"
                  min={0}
                  max={1435}
                  label="Bắt đầu học"
                />
                <Range
                  p={p}
                  update={update}
                  k="duration"
                  min={30}
                  max={480}
                  label="Độ dài buổi học"
                />
                <Range
                  p={p}
                  update={update}
                  k="start"
                  min={0}
                  max={1435}
                  label="Vào ca"
                />
                <Range
                  p={p}
                  update={update}
                  k="end"
                  min={0}
                  max={1435}
                  label="Tan ca"
                />
                <Range
                  p={p}
                  update={update}
                  k="walk"
                  min={0}
                  max={60}
                  step={1}
                  label="Đi bộ đến điểm đón"
                />
                <Range
                  p={p}
                  update={update}
                  k="transfer"
                  min={0}
                  max={30}
                  step={1}
                  label="Thời gian tối thiểu để đổi xe"
                />
                <Range
                  p={p}
                  update={update}
                  k="buffer"
                  min={0}
                  max={45}
                  label="Dự phòng trước giờ"
                />
              </div>
            </details>
          )}
          <small>
            Đi bộ {p.walk} phút · xe 10 phút · đổi xe 5 phút · xe 20 phút · đi bộ
            5 phút. Chiều về theo thứ tự ngược. Chấp nhận đến sớm hoặc chờ xe về
            tối đa 90 phút. (+1) là hôm sau.
          </small>
        </div>
      </div>

      {/* Before vs After Comparison Strip (Scenario A vs Current Scenario) */}
      {baseline && showCompare && !compact && (
        <div
          className={s.beforeAfter}
          aria-label="So sánh trước và sau điều chỉnh lịch"
        >
          <div className={s.baCard} data-state={baseLeg?.reason ? "bad" : "ok"}>
            <span className={s.baTag}>TRƯỚC · Kịch bản A (Giờ gốc)</span>
            <strong>
              {baseLeg?.reason
                ? `Gián đoạn (${baseLeg.reason.toLowerCase()})`
                : "Khả thi hai chiều"}
            </strong>
            <div className={s.baStats}>
              <span>
                Bị chặn 2 vùng: <b>{baseBlocked}/12</b>
              </span>
              <span>
                CP-SAT hỗ trợ: <b>{baseline.methods[2].both}/12</b>
              </span>
            </div>
          </div>
          <div className={s.baArrow} aria-hidden="true">
            →
          </div>
          <div className={s.baCard} data-state={leg.reason ? "bad" : "ok"}>
            <span className={s.baTag}>
              SAU · Kịch bản {item.key} (Học {p.delay >= 0 ? "+" : ""}
              {p.delay}p · Xe {p.shuttle >= 0 ? "+" : ""}
              {p.shuttle}p)
            </span>
            <strong>
              {leg.reason
                ? `Gián đoạn (${leg.reason.toLowerCase()})`
                : "Khả thi hai chiều"}
            </strong>
            <div className={s.baStats}>
              <span>
                Bị chặn 2 vùng:{" "}
                <b>
                  {curBlocked}/12 (
                  {curBlocked - baseBlocked <= 0 ? "" : "+"}
                  {curBlocked - baseBlocked})
                </b>
              </span>
              <span>
                CP-SAT hỗ trợ:{" "}
                <b className={deltaSeats > 0 ? s.good : undefined}>
                  {item.methods[2].both}/12 ({deltaSeats >= 0 ? "+" : ""}
                  {deltaSeats})
                </b>
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function Policy({
  cases,
  current,
  choose,
  p,
  update,
  compact = false,
}: Controls & {
  cases: Schedule[];
  current: number;
  choose: (i: number) => void;
  compact?: boolean;
}) {
  const item = cases[current],
    opt = item.methods[2],
    baseBoth = cases[0].methods[2].both;
  const reasons = Object.entries(opt.excluded).sort((a, b) => b[1] - a[1]);
  const maxReason = Math.max(1, ...reasons.map(([, n]) => n));
  const methodLabels = ["Theo thứ tự", "Chi phí thấp", "CP-SAT"];

  return (
    <div className={s.side}>
      <div className={s.chartBlock}>
        <div className="between">
          <h3>Cùng quỹ {money(p.budget)}, phối hợp lịch giúp thêm bao nhiêu suất?</h3>
          <small>Đơn vị: phương án hỗ trợ / 12 hồ sơ mô phỏng</small>
        </div>
        <div className={s.bars}>
          {cases.map(({ methods, key }, i) => {
            const diff = methods[2].both - baseBoth;
            return (
              <button
                type="button"
                key={key}
                onClick={() => choose(i)}
                aria-pressed={current === i}
              >
                <span>
                  {key} · {["Giờ gốc", "Dời lớp", "Dời xe", "Phối hợp"][i]}
                </span>
                <span className={s.track}>
                  <span
                    style={{ transform: "scaleX(" + methods[2].both / 12 + ")" }}
                  />
                </span>
                <strong>
                  {methods[2].both} / 12
                  {i > 0 && diff !== 0 && (
                    <em className={diff > 0 ? s.good : s.warn}>
                      {" "}
                      ({diff > 0 ? "+" : ""}
                      {diff})
                    </em>
                  )}
                </strong>
              </button>
            );
          })}
        </div>
      </div>

      <p>
        CP-SAT · {item.key} so với A thay đổi{" "}
        <b>{opt.both - baseBoth} phương án</b> trong quỹ {money(p.budget)}. Hai
        vùng mô phỏng, 12 hồ sơ độc lập. Đây là số phương án có thể hỗ trợ, chưa
        phải số người có việc. Khi số suất bằng nhau, CP-SAT ưu tiên tổng chi
        thấp hơn. Người cần mức hỗ trợ cao có thể bị bỏ lại. Cần xét lại tiêu chí
        công bằng trước khi áp dụng.
      </p>

      {!compact && (
        <>
          <Sliders group p={p} update={update} />

          {/* Visual Algorithm & Barrier Charts */}
          <div className={s.policyCharts}>
            <div className={s.chartCard}>
              <h4>So sánh 3 thuật toán · Kịch bản {item.key}</h4>
              <small>Số hồ sơ được phân bổ đủ đào tạo & xe (thang 0–12)</small>
              <div className={s.miniBars}>
                {item.methods.map((m, i) => (
                  <div key={m.method} className={s.miniRow}>
                    <div className="between">
                      <span>{methodLabels[i]}</span>
                      <strong>
                        {m.both}/12 · còn {money(m.remaining)}
                      </strong>
                    </div>
                    <span className={s.track}>
                      <span
                        style={{
                          transform: `scaleX(${m.both / 12})`,
                          background:
                            i === 2
                              ? "var(--chart-2)"
                              : i === 1
                                ? "var(--chart-1)"
                                : "var(--chart-5)",
                        }}
                      />
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className={s.chartCard}>
              <h4>Nguyên nhân chưa tiếp cận được (CP-SAT · {item.key})</h4>
              <small>Phân rã {12 - opt.both} hồ sơ chưa được bố trí trong nhóm 12 người</small>
              {reasons.length === 0 ? (
                <p className={s.good} style={{ fontWeight: 600 }}>
                  Đủ cả 12/12 hồ sơ trong điều kiện hiện tại.
                </p>
              ) : (
                <div className={s.miniBars}>
                  {reasons.map(([reason, count]) => (
                    <div key={reason} className={s.miniRow}>
                      <div className="between">
                        <span>{reason}</span>
                        <strong>{count} hồ sơ</strong>
                      </div>
                      <span className={s.track}>
                        <span
                          style={{
                            transform: `scaleX(${count / maxReason})`,
                            background: reason.includes("Lỡ")
                              ? "var(--chart-6)"
                              : "var(--chart-3)",
                          }}
                        />
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className={s.table}>
            <table>
              <caption>Đối chiếu phương pháp · phương án {item.key}</caption>
              <thead>
                <tr>
                  {[
                    "Cách",
                    "Đào tạo",
                    "Có xe¹",
                    "Đủ cả",
                    "Trung bình",
                    "Quỹ còn",
                    "Thời gian",
                    "Trạng thái",
                  ].map((v) => (
                    <th key={v}>{v}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {item.methods.map((m, i) => (
                  <tr key={m.method}>
                    <th>{methodLabels[i]}</th>
                    <td>{m.trained}</td>
                    <td>{m.reachable}</td>
                    <td>{m.both}</td>
                    <td>{m.average === null ? "—" : money(m.average)}</td>
                    <td>{money(m.remaining)}</td>
                    <td>{m.ms} ms</td>
                    <td>{m.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <small>
            ¹ Đếm lịch đi và về khả thi trước phân bổ. Mỗi hồ sơ có một phương án. Chi trả cá nhân được xem riêng ở mục Thu nhập.{" "}
            {p.weeks
              ? "Chỉ cấp suất nếu đạt đầu vào, giờ và ghế nên số đào tạo bằng số đủ cả."
              : "Không học. Chỉ điều phối ghế đi làm, số đào tạo và hỗ trợ học bằng 0."} Trần mỗi vùng hạn chế
            tập trung vào một nơi, có thể bỏ trống chỗ. Hỗ trợ 25–100% học phí
            và vé học. Chi phí dời giờ giả định bằng 0. Thời gian đo riêng từng
            thuật toán.
          </small>
          {item.methods.map((m, i) => (
            <p key={m.method}>
              <b>{["Thứ tự", "Chi phí thấp", "CP-SAT"][i]}</b> ·{" "}
              {Object.entries(m.excluded)
                .map(([r, n]) => r + " (" + n + ")")
                .join(" · ") || "Đủ cả nhóm"}
            </p>
          ))}
        </>
      )}
    </div>
  );
}
