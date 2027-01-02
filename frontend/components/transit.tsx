"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Play, Pause, RotateCcw, Maximize, Sun, Moon, Map as MapIcon, Route } from "lucide-react";
import { clock, type Leg, type Params, type Schedule } from "@/lib/shiftway";
import { travelAt, schematicPoint } from "@/lib/travel";
import { ShiftBar } from "./day-strip";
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
  pending?: boolean;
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
  disabled = false,
}: Controls & {
  k: Num;
  label: string;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  disabled?: boolean;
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
        disabled={disabled}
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
            k="lesson"
            min={0}
            max={1435}
            label="Bắt đầu lớp gốc"
            disabled={!c.p.weeks}
          />
          <Range
            {...c}
            k="delay"
            min={-60}
            max={90}
            label="Dời lớp cho B và D"
            disabled={!c.p.weeks}
          />
          <Range
            {...c}
            k="shuttle"
            min={-60}
            max={120}
            label="Dời xe về cho C và D"
          />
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
            disabled={!c.p.weeks}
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
          <Range
            {...c}
            k="delay"
            min={-60}
            max={90}
            label="Dời giờ học"
            disabled={!c.p.weeks}
          />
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
  item: live,
  baseline,
  baselineP,
  p: settings,
  update: change,
  patch: apply,
  area,
  workArea,
  schoolArea,
  pending = false,
  compact = false,
}: Controls & {
  item: Schedule;
  baseline?: Schedule;
  baselineP: Params;
  area: string;
  schoolArea: string;
  workArea: string;
  compact?: boolean;
}) {
  const [school, select] = useState(false),
    [screenError, setScreenError] = useState(false),
    [showCompare, setShowCompare] = useState(!compact),
    [useLeaflet, setUseLeaflet] = useState(false),
    [simMinute, setSimMinute] = useState(1320),
    [simPlaying, setSimPlaying] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [original,inspect]=useState(false);
  const item=original && baseline ? baseline : live;
  const p=original ? baselineP : settings;
  const update: Controls["update"]=(k,value)=>{
    inspect(false);
    change(k,value);
  };
  const patch=apply ? (values:Partial<Params>)=>{inspect(false);apply(values)} : undefined;
  const isSchool = school && !!p.weeks;
  const leg = isSchool ? item.lesson : item.work;
  const unavailable=!p.bus?"Hết ghế xe":isSchool && !p.seats?"Hết chỗ học":"";
  const first = Math.min(0,leg.out?.[0] ?? leg.start);
  const last = leg.back?.[5] ?? leg.end;
  const maxMinute = last >= 1440 ? last + 30 : 1439;
  const shownMinute = Math.max(first,Math.min(simMinute, maxMinute));
  const back=shownMinute>=leg.end;
  const route=back?leg.back:leg.out;

  function seek(minute:number) {
    setSimPlaying(false);
    setSimMinute(minute);
  }

  useEffect(() => {
    if (!simPlaying || pending) return;
    let id: number | undefined;
    let visible = true;
    const sync = () => {
      window.clearInterval(id);
      if (visible && !document.hidden) id = window.setInterval(() => {
        setSimMinute((m) => (m >= maxMinute ? first : Math.min(maxMinute,Math.max(m,first)+5)));
      }, 160);
    };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    if (wrapRef.current) observer.observe(wrapRef.current);
    document.addEventListener("visibilitychange",sync);
    return () => { window.clearInterval(id); observer.disconnect(); document.removeEventListener("visibilitychange",sync); };
  }, [simPlaying, first, maxMinute, pending]);

  const modMinute = ((shownMinute % 1440) + 1440) % 1440;
  const isNight = modMinute < 360 || modMinute >= 1080;
  const clockState = travelAt(leg,shownMinute,isSchool);
  const [pinX,pinY]=schematicPoint(clockState.point,isSchool);

  const schoolLine = "M56 140 Q94 164 138 156 L206 112 Q222 102 246 102 L374 52";
  const workLine = "M56 140 Q94 164 138 156 L206 112 Q222 102 246 102 Q284 114 304 162 L392 188";
  const line = isSchool ? schoolLine : workLine;
  const altLine = isSchool ? workLine : schoolLine;

  const baseLeg = baseline ? (isSchool ? baseline.lesson : baseline.work) : undefined;
  const deltaSeats = baseline
    ? live.methods[2].both - baseline.methods[2].both
    : 0;
  const baseBlocked = baseline ? baseline.blocked[0] + baseline.blocked[1] : 0;
  const curBlocked = live.blocked[0] + live.blocked[1];
  const liveLeg = isSchool ? live.lesson : live.work;

  const stopTimes = !pending && route
    ? back
      ? {
          home: clock(route[5]),
          pickup: clock(route[4]),
          transfer: `${clock(route[2])}–${clock(route[3])}`,
          dest: clock(route[0]),
        }
      : {
          home: clock(route[0]),
          pickup: clock(route[1]),
          transfer: `${clock(route[2])}–${clock(route[3])}`,
          dest: clock(route[5]),
        }
    : null;

  return (
    <div ref={wrapRef} className={s.transitWrap} aria-busy={pending}>
      {compact && baseline && <div className={s.policyReadout}>
        <b>Lịch gốc · {baseline.work.reason || "Có cả hai chiều"}</b>
        <p>
          {baseline.min_shuttle !== null && baseline.work.reason
            ? `Tối thiểu cần dời xe +${baseline.min_shuttle} phút để kịp về nhà · `
            : ""}
          Thử dời xe về {p.shuttle > 0 ? "+" : ""}{p.shuttle} phút · {pending ? "Đang tính lại…" : item.work.reason || "Kịp cả hai chiều"}.
        </p>
        <Sliders p={p} update={update}/>
      </div>}
      {baseline && !compact && <div className={s.inspect}>
        <div role="group" aria-label="Chuyển lịch để quan sát">
          <button type="button" aria-pressed={original} onClick={()=>{setSimPlaying(false);inspect(true)}}>Xem lịch gốc</button>
          <button type="button" aria-pressed={!original} onClick={()=>{setSimPlaying(false);inspect(false)}}>Lịch đang thử</button>
        </div>
        <small>{original?"Đang xem lịch gốc. Điều chỉnh bên dưới sẽ quay lại lịch đang thử.":"Tua theo giờ để xem từng chặng. Lịch học và ca làm ở hai giai đoạn riêng."}</small>
      </div>}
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
              {clock(shownMinute)}
            </strong>
            <span className={!pending && p.bus && (!isSchool || p.seats) && clockState.ok ? "tag ok" : "tag warn"} style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
              {isNight ? <Moon size={13} aria-hidden="true" /> : <Sun size={13} aria-hidden="true" />}
              {isNight ? "Ban đêm" : "Ban ngày"} · {pending?"Đang đối chiếu lịch…":!p.bus?"Hết ghế xe":isSchool&&!p.seats?"Hết chỗ học":clockState.label}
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
                  }}
                >
                  <RotateCcw size={14} /> Đặt lại giờ
                </button>
                <button
                  type="button"
                  className={s.compareToggle}
                  title="Toàn màn hình mô phỏng ShiftWay"
                  aria-label="Toàn màn hình mô phỏng ShiftWay"
                  onClick={async () => {
                    setScreenError(false);
                    try{
                      if (document.fullscreenElement) await document.exitFullscreen();
                      else await wrapRef.current?.requestFullscreen();
                    }catch{setScreenError(true)}
                  }}
                >
                  <Maximize size={14} />
                </button>
                {screenError&& <small role="status">Trình duyệt hiện tại không hỗ trợ toàn màn hình. Bạn vẫn có thể kéo thanh giờ ở đây.</small>}
              </>
            )}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <small style={{ fontVariantNumeric: "tabular-nums" }}>{clock(first)}</small>
          <input
            type="range"
            aria-label="Kéo mốc thời gian trong ngày 24 giờ"
            aria-valuetext={clock(shownMinute)}
            min={first}
            max={maxMinute}
            step={1}
            value={shownMinute}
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
                onClick={() => {select(true);seek(item.lesson.out?.[0]??item.lesson.start)}}
              >
                Học nghề
              </button>
              <button
                type="button"
                aria-pressed={!isSchool}
                onClick={() => {select(false);seek(item.work.out?.[0]??item.work.start)}}
              >
                Đi làm
              </button>
              <button
                type="button"
                aria-pressed={!back}
                onClick={() => seek(leg.out?.[0]??leg.start)}
              >
                Lượt đi
              </button>
              <button
                type="button"
                aria-pressed={back}
                onClick={() => seek(leg.back?.[0]??leg.end)}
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
                So sánh A ↔ {live.key}
              </button>
            )}
          </div>

          {useLeaflet ? (
            <ShiftWayLeafletMap
              leg={leg}
              isSchool={isSchool}
              simMinute={shownMinute}
              blockedCount={item.blocked[0]+item.blocked[1]}
              available={!pending && !!p.bus && (!isSchool || !!p.seats)}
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
                      ? "Không có dữ liệu chuyến"
                      : back
                        ? `Thiếu xe về sau ${clock(leg.end)}`
                        : `Không đến kịp ${clock(leg.start)}`}
                  </text>
                </g>
              )}

              {!pending && !!p.bus && (!isSchool || !!p.seats) && (
                <circle data-traveller="" cx={pinX} cy={pinY} r="7"
                  fill="#f88828" stroke="#0b2747" strokeWidth="2.5"
                  className={simPlaying?s.bus:undefined} />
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
            Chấm cam chỉ vị trí trong mô phỏng. Sơ đồ không theo tỷ lệ. Điểm đón và tuyến
            giả định. Vùng tham chiếu Lộc An – Bình Sơn.
            <br />
            {!pending && <>Thiếu hành trình hai chiều · Vùng gần {item.blocked[0]}/6 · Vùng xa {item.blocked[1]}/6.</>}
          </small>
        </div>

        <div className={s.side}>
          <div className={s.statusBanner} data-ok={!pending && !leg.reason && p.bus > 0 && (!isSchool || !!p.seats)}>
            <small>
              {isSchool ? "Lớp học nghề" : "Ca làm việc"} · {clock(leg.start)} –{" "}
              {clock(leg.end)} · Kịch bản {item.key}
            </small>
            <h3 className={pending || leg.reason || !p.bus || (isSchool && !p.seats) ? s.warn : s.good}>
              {pending ? "Đang đối chiếu lịch…" : isSchool && !p.seats ? "Hết chỗ học" : !leg.reason ? (p.bus ? "Có cả lượt đi và về" : "Có lịch nhưng hết ghế") : leg.reason}
            </h3>
          </div>

          {!p.bus && <p className={s.warn}>Không có ghế xe. Lịch chỉ để tham khảo, cần bổ sung sức chứa.</p>}
          <ShiftBar leg={leg} isSchool={isSchool} minute={shownMinute} unavailable={unavailable} playing={simPlaying} pending={pending}/>
          {!pending && <Timeline leg={leg}/>}
          {original && <small>Thông số điều chỉnh bên dưới thuộc lịch đang thử.</small>}

          {patch && (
            <div className={s.presets} role="group" aria-label="Tình huống thử nhanh">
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


          <>
              <div className={s.presets} role="group" aria-label="Dời nhanh giờ xe về">
                <small>Dời xe về nhanh:</small>
                {[0, 5, 10, 15, 30].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    aria-pressed={settings.shuttle === mins}
                    onClick={() => {
                      update("shuttle", mins);
                      setSimMinute(leg.end);
                    }}
                  >
                    {mins === 0 ? "Gốc 0p" : `+${mins}p`}
                  </button>
                ))}
              </div>
              {!compact && <Sliders p={settings} update={update} />}
            </>

          {!compact && (
            <details className={s.advDetails}>
              <summary>Giờ gốc, đi bộ và dự phòng</summary>
              <div className={s.controls}>
                <Range
                  p={settings}
                  update={update}
                  k="lesson"
                  min={0}
                  max={1435}
                  label="Bắt đầu học"
                />
                <Range
                  p={settings}
                  update={update}
                  k="duration"
                  min={30}
                  max={480}
                  label="Độ dài buổi học"
                />
                <Range
                  p={settings}
                  update={update}
                  k="start"
                  min={0}
                  max={1435}
                  label="Vào ca"
                />
                <Range
                  p={settings}
                  update={update}
                  k="end"
                  min={0}
                  max={1435}
                  label="Tan ca"
                />
                <Range
                  p={settings}
                  update={update}
                  k="walk"
                  min={0}
                  max={60}
                  step={1}
                  label="Đi bộ đến điểm đón"
                />
                <Range
                  p={settings}
                  update={update}
                  k="transfer"
                  min={0}
                  max={30}
                  step={1}
                  label="Thời gian tối thiểu để đổi xe"
                />
                <Range
                  p={settings}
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
            Đi bộ {settings.walk} phút · xe 10 phút · đổi xe 5 phút · xe 20 phút · đi bộ
            5 phút. Chiều về theo thứ tự ngược. Chấp nhận đến sớm hoặc chờ xe về
            tối đa 90 phút. (+1) là hôm sau.
          </small>
        </div>
      </div>

      {/* Before vs After Comparison Strip (Scenario A vs Current Scenario) */}
      {baseline && showCompare && !compact && !pending && (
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
                Thiếu lượt xe: <b>{baseBlocked}/12</b>
              </span>
              <span>
                Có thể hỗ trợ: <b>{baseline.methods[2].both}/12</b>
              </span>
            </div>
          </div>
          <div className={s.baArrow} aria-hidden="true">
            →
          </div>
          <div className={s.baCard} data-state={liveLeg.reason || !settings.bus || (isSchool && !settings.seats) ? "bad" : "ok"}>
            <span className={s.baTag}>
              SAU · Kịch bản {live.key} (
              {settings.weeks
                ? `Học ${settings.delay >= 0 ? "+" : ""}${settings.delay}p`
                : "Không học"}{" "}
              · Xe {settings.shuttle >= 0 ? "+" : ""}
              {settings.shuttle}p)
            </span>
            <strong>
              {liveLeg.reason
                ? `Gián đoạn (${liveLeg.reason.toLowerCase()})`
                : !settings.bus ? "Hết ghế xe" : isSchool && !settings.seats ? "Hết chỗ học" : "Khả thi hai chiều"}
            </strong>
            <div className={s.baStats}>
              <span>
                Thiếu lượt xe:{" "}
                <b>
                  {curBlocked}/12 (
                  {curBlocked - baseBlocked <= 0 ? "" : "+"}
                  {curBlocked - baseBlocked})
                </b>
              </span>
              <span>
                Có thể hỗ trợ:{" "}
                <b className={deltaSeats > 0 ? s.good : undefined}>
                  {live.methods[2].both}/12 ({deltaSeats >= 0 ? "+" : ""}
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
  pending = false,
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
  const methodLabels = ["Theo thứ tự", "Ưu tiên chi phí thấp", "Tối đa số suất"];
  const labels = ["Giờ gốc", "Dời lớp", "Dời xe", "Phối hợp"];
  // Compare the selected option with its nearest tie, preferring the
  // joint schedule for C and the shuttle schedule for D.
  const tie =
    opt.both > 0
      ? [3, 2, 1, 0].find(
          (i) => i !== current && cases[i].methods[2].both === opt.both,
        )
      : undefined;
  const other = tie === undefined ? null : cases[tie];
  const peer = other?.methods[2];
  const changes = opt.support_groups?.flatMap(g => {
    const shared = peer?.support_groups?.find(x => x.share === g.share);
    return shared && shared.selected !== g.selected ? [`Nhóm cần ${g.share}% hỗ trợ chuyển từ ${shared.selected} xuống ${g.selected} suất.`.replace(" xuống ",shared.selected < g.selected ? " lên " : " xuống ")] : [];
  }) ?? [];
  const adjustment = (i:number) => [
    p.weeks && (i === 1 || i === 3) && p.delay ? "học " + (p.delay > 0 ? "+" : "") + p.delay + " phút" : "",
    (i === 2 || i === 3) && p.shuttle ? "xe " + (p.shuttle > 0 ? "+" : "") + p.shuttle + " phút" : ""
  ].filter(Boolean).join(", ") || "Giữ nguyên";

  return (
    <div className={s.side} aria-busy={pending}>
      <div className={s.chartBlock}>
        <div className="between">
          <h3>Với {money(p.budget)}, có thể hỗ trợ bao nhiêu suất?</h3>
          <small>Cùng 12 hồ sơ mô phỏng · Chọn một lịch để so sánh</small>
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
                  {key} · {labels[i]}
                </span>
                <span className={s.track}>
                  <span
                    style={{
                      transform:
                        "scaleX(" + (pending ? 0 : methods[2].both / 12) + ")",
                    }}
                  />
                </span>
                <strong>
                  {pending ? (
                    "Đang tính…"
                  ) : (
                    <>
                      {methods[2].both} / 12
                      {i > 0 && diff !== 0 && (
                        <em className={diff > 0 ? s.good : s.warn}>
                          {" "}
                          ({diff > 0 ? "+" : ""}
                          {diff})
                        </em>
                      )}
                    </>
                  )}
                </strong>
              </button>
            );
          })}
        </div>
      </div>

      {!compact && <Sliders group p={p} update={update} />}
      {!compact && !p.weeks && (
        <small>
          Đang ở chế độ 0 tuần học (đi làm thẳng): các thanh giờ lớp và chỗ học
          tạm khóa, chỉ điều phối giờ xe, ghế xe và trần vùng.
        </small>
      )}
      {!pending && (
        <div
          className={s.policyReadout}
          role="region"
          aria-label="Kết quả bố trí nguồn lực"
          aria-live="polite"
        >
          <p>
            <b>
              {item.key} · {opt.both}/{opt.total} suất
            </b>{" "}
            ({opt.eligible} đủ điều kiện · {opt.total - opt.both} chưa được bố
            trí). Chi {money(opt.spent ?? p.budget - opt.remaining)}, còn{" "}
            {money(opt.remaining)}.
          </p>
          {peer && other && (
            <p>
              {other.key} ({peer.eligible} đủ điều kiện) và {item.key} cùng{" "}
              {opt.both} suất.{" "}
              {peer.spent === opt.spent ? (
                "Tổng chi bằng nhau."
              ) : (
                <>
                  {item.key} chi {peer.spent > opt.spent ? "ít" : "nhiều"} hơn{" "}
                  {other.key}{" "}
                  <b>{money(Math.abs(peer.spent - opt.spent))}</b>.
                </>
              )}{" "}
              {changes.join(" ")}
            </p>
          )}
          <small>
            Chưa tính chi phí vận hành khi đổi giờ học hoặc giờ xe. Ưu tiên số
            suất rồi giảm chi có thể bất lợi cho người cần hỗ trợ cao. Suất mô
            phỏng cho 12 hồ sơ riêng, không xác nhận có việc làm
            {!compact && (
              <>
                {" "}
                ·{" "}
                <a className="link" href="/simulation">
                  So sánh với mô phỏng 100–10.000 người →
                </a>
              </>
            )}
            .
          </small>
        </div>
      )}
      {!compact && !pending && (
        <>
          <div className={s.table} tabIndex={0} role="region" aria-label="Các kịch bản hỗ trợ">
            <table>
              <caption>Chi phí và khả năng tiếp cận của 4 lịch</caption>
              <thead><tr><th>Lịch</th><th>Điều chỉnh</th><th>Đủ điều kiện</th><th>Có thể hỗ trợ</th><th>Cần dùng</th><th>Còn lại</th></tr></thead>
              <tbody>{cases.map(({key,methods}, i) => {
                const m=methods[2];
                return <tr key={key} data-selected={current===i}>
                  <th scope="row">{key} · {labels[i]}</th><td>{adjustment(i)}</td><td>{m.eligible}</td><td>{m.both} / {m.total}</td>
                  <td>{money(m.spent ?? p.budget - m.remaining)}</td><td>{money(m.remaining)}</td>
                </tr>;
              })}</tbody>
            </table>
          </div>
          <div className={s.policyCharts}>
            <div className={s.miniBars}>
              <h4>Ai tiếp cận được theo lịch {item.key}?</h4>
              {opt.support_groups?.length ? opt.support_groups.map(g => (
                <div key={g.share} className={s.miniRow}>
                  <div className="between"><b>Cần hỗ trợ {g.share}%</b><span>{g.selected}/{g.total} suất · {g.eligible} đủ điều kiện</span></div>
                  <span className={s.track}><span style={{transform: "scaleX(" + g.selected/g.total + ")"}} /></span>
                </div>
              )) : <p>Không có chi phí đào tạo cần tài trợ. Chỉ xét lịch và sức chứa.</p>}
              {opt.zones?.map(g => <small key={g.zone}>Vùng {g.zone ? "xa" : "gần"} · {g.selected}/{g.total} được bố trí, còn {g.total - g.selected} hồ sơ.</small>)}
            </div>
            <div className={s.chartCard}>
              <h4>Nguyên nhân chưa tiếp cận được · {item.key}</h4>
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

          <details className={s.advDetails}>
            <summary>So sánh 3 thuật toán và cách tính</summary>
            <p>CP-SAT tìm cách xếp nhiều suất nhất trong quỹ, số ghế, chỗ học và trần theo vùng. Nếu cùng số suất, mô hình ưu tiên tổng chi thấp. Trạng thái OPTIMAL chỉ có ý nghĩa trong các ràng buộc này. FEASIBLE là phương án chưa chứng minh tối ưu.</p>
            <div className={s.miniBars}>
              {item.methods.map((m,i) => <div className={s.miniRow} key={m.method}>
                <div className="between"><span>{methodLabels[i]}</span><strong>{m.both}/{m.total} · còn {money(m.remaining)}</strong></div>
                <span className={s.track}><span style={{transform:"scaleX("+m.both/m.total+")"}} /></span>
              </div>)}
            </div>
          <div className={s.table} tabIndex={0} role="region" aria-label="Kết quả ba phương pháp">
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
            và vé học. Chưa tính chi phí dời giờ. Thời gian đo riêng từng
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
          </details>
        </>
      )}
    </div>
  );
}
