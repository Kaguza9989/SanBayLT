"use client";
import { useMemo, useState } from "react";
import { createPortal, flushSync } from "react-dom";
import * as Dialog from "@radix-ui/react-dialog";
import { QrCode, X } from "lucide-react";
import { Button } from "./ui/button";
import { SurveyInvitation } from "./survey";
import {
  money,
  type Recommendation,
  type Result,
  type Profile,
} from "@/lib/types";
import {
  clock,
  income,
  cashflowComparison,
  type Cash,
  type Params,
  type Schedule,
  type Leg,
} from "@/lib/shiftway";
import { encodeQrMatrix } from "@/lib/qr";
import s from "./transition.module.css";

const fields: Record<keyof Cash, string> = {
  current: "Thu nhập hiện tại / tháng",
  expected: "Thu nhập mới / tháng",
  lost: "Giảm thu nhập / tháng học hoặc chờ việc",
  grant: "Hỗ trợ một lần",
  other: "Phí khác một lần",
  certCost: "Chi phí chứng chỉ",
  waitMonths: "Tháng chờ có việc",
  living: "Sinh hoạt / tháng",
  reserve: "Quỹ sẵn có",
};
const adjustments = {
  tuition: "Học phí",
  weeks: "Số tuần học",
  fare: "Vé trọn một lượt",
};

export function QrSvg({
  value,
  size = 148,
  label = "Mã QR mở bản mẫu TerraWing (không chứa dữ liệu cá nhân)",
}: {
  value: string;
  size?: number;
  label?: string;
}) {
  const matrix = useMemo(() => encodeQrMatrix(value), [value]);
  const n = matrix.length;
  const pad = 4;
  const dim = n + pad * 2;
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${dim} ${dim}`}
      role="img"
      aria-label={label}
      style={{
        background: "#ffffff",
        borderRadius: 8,
        border: "1px solid var(--line)",
        display: "block",
        maxWidth:"100%",height:"auto",aspectRatio:"1",
        shapeRendering: "crispEdges",
      }}
    >
      <rect width={dim} height={dim} fill="#ffffff" />
      {matrix.map((row, r) =>
        row.map((dark, c) =>
          dark ? (
            <rect key={`${r}-${c}`} x={c + pad} y={r + pad} width={1} height={1} fill="#0b2747" />
          ) : null,
        ),
      )}
    </svg>
  );
}

function PaybackChart({ p, c }: { p: Params; c: Cash }) {
  const [horizon, setHorizon] = useState<12 | 24>(12);
  const s90 = income(p, c, 90);
  const s100 = income(p, c, 100);
  const s110 = income(p, c, 110);
  if (c.expected === null) {
    return <p role="status">Chưa rõ thu nhập mới. Nhập số tiền để tính chênh lệch và hoàn vốn. Nhập 0 nếu chắc chắn không có thu nhập.</p>;
  }
  const cmp90 = cashflowComparison(p, c, 90, horizon);
  const cmp100 = cashflowComparison(p, c, 100, horizon);
  const cmp110 = cashflowComparison(p, c, 110, horizon);
  const series = [
    { key: "90", label: "Thận trọng (90%)", color: "var(--chart-3)", dash: "5 4", r: s90, pts: cmp90.points },
    { key: "100", label: "Cơ sở (100%)", color: "var(--chart-1)", dash: undefined, r: s100, pts: cmp100.points },
    { key: "110", label: "Thuận lợi (110%)", color: "var(--chart-2)", dash: "3 3", r: s110, pts: cmp110.points },
  ];

  // Compare cumulative income: Stay at current job vs Switch career (100%)
  const allCum = [
    ...cmp100.points.map((pt) => pt.stay),
    ...series.flatMap((x) => x.pts.map((pt) => pt.switchNet)),
  ];
  const rawMin = Math.min(0, ...allCum);
  const rawMax = Math.max(10_000_000, ...allCum);
  const pad = Math.max(1_000_000, (rawMax - rawMin) * 0.1);
  const yMin = rawMin - pad;
  const yMax = rawMax + pad;

  const W = 540,
    H = 220,
    L = 66,
    R = 18,
    T = 18,
    B = 34;
  const xPos = (m: number) => L + (m / horizon) * (W - L - R);
  const yPos = (v: number) => T + ((yMax - v) / (yMax - yMin)) * (H - T - B);
  const fmtM = (v: number) =>
    (v >= 0 ? "" : "−") + (Math.abs(v) / 1_000_000).toFixed(0) + " tr";

  const stayPath = cmp100.points
    .map((pt, i) => `${i === 0 ? "M" : "L"}${xPos(pt.month).toFixed(1)},${yPos(pt.stay).toFixed(1)}`)
    .join(" ");

  // Cost composition segments
  const totalGross = Math.max(1, s100.gross);
  const parts = [
    { name: "Học phí", val: s100.tuition, color: "var(--chart-1)" },
    { name: "Chứng chỉ", val: s100.certCost, color: "var(--signal)" },
    { name: "Vé học", val: s100.training, color: "var(--chart-4)" },
    { name: "Giảm thu nhập lúc học", val: s100.loss, color: "var(--chart-3)" },
    { name: "Thu nhập mất lúc chờ việc", val: s100.waitLoss, color: "var(--red)" },
    { name: "Phí khác", val: c.other, color: "var(--chart-5)" },
  ].filter((x) => x.val > 0);

  const ticks = horizon === 12 ? [0, 3, 6, 9, 12] : [0, 6, 12, 18, 24];

  return (
    <div className={s.policyCharts}>
      <div className={s.chartCard}>
        <div className="between" style={{ gap: 8 }}>
          <h4>So sánh thu nhập tích lũy: Giữ nghề cũ vs Chuyển nghề ({horizon} tháng)</h4>
          <div className="row" style={{ gap: 4 }}>
            <button
              type="button"
              className={s.compareToggle}
              aria-pressed={horizon === 12}
              onClick={() => setHorizon(12)}
            >
              12 tháng
            </button>
            <button
              type="button"
              className={s.compareToggle}
              aria-pressed={horizon === 24}
              onClick={() => setHorizon(24)}
            >
              24 tháng
            </button>
          </div>
        </div>
        <small>
          Tháng 0 là lúc học xong. Đường xám là thu nhập nếu giữ nghề cũ. Đường màu trừ chi phí học, khoản giảm thu nhập khi chờ việc và vé đi làm. Đơn vị triệu đồng.
        </small>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className={s.cashSvg}
          role="img"
          aria-label={`Biểu đồ dòng tiền tích lũy sau chuyển nghề ${horizon} tháng so với tiếp tục công việc hiện tại cho ba kịch bản 90%, 100%, 110%`}
        >
          {[yMax - pad, (yMax + yMin) / 2, 0].map((val, idx) => {
            const y = yPos(val);
            const isZero = idx === 2;
            return (
              <g key={idx}>
                <line
                  x1={L}
                  x2={W - R}
                  y1={y}
                  y2={y}
                  stroke={isZero ? "var(--ink)" : "var(--line)"}
                  strokeWidth={isZero ? 1.2 : 1}
                  strokeDasharray={isZero ? "4 4" : undefined}
                  opacity={isZero ? 0.6 : 0.9}
                />
                <text
                  x={L - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="10.5"
                  fill={isZero ? "var(--ink)" : "var(--muted)"}
                >
                  {fmtM(val)}
                </text>
              </g>
            );
          })}

          {ticks.map((m) => (
            <text
              key={m}
              x={xPos(m)}
              y={H - 10}
              textAnchor="middle"
              fontSize="10.5"
              fill="var(--muted)"
            >
              Th.{m}
            </text>
          ))}

          {/* Baseline: Keep current job */}
          <path
            d={stayPath}
            fill="none"
            stroke="var(--muted)"
            strokeWidth="2.2"
            strokeDasharray="6 5"
          />

          {/* Transition curves */}
          {series.map(({ key, color, dash, pts }) => {
            const d = pts
              .map(
                (pt, i) =>
                  `${i === 0 ? "M" : "L"}${xPos(pt.month).toFixed(1)},${yPos(pt.switchNet).toFixed(1)}`,
              )
              .join(" ");
            return (
              <path
                key={key}
                d={d}
                fill="none"
                stroke={color}
                strokeWidth={key === "100" ? 3 : 2}
                strokeDasharray={dash}
                strokeLinecap="round"
              />
            );
          })}

          {/* Highlight breakeven point where switchNet crosses stay */}
          {s100.payback !== null && s100.payback <= horizon && (
            <g>
              <circle
                cx={xPos(s100.payback)}
                cy={yPos(cmp100.points[s100.payback]?.switchNet ?? 0)}
                r="5.5"
                fill="var(--chart-2)"
                stroke="var(--paper)"
                strokeWidth="2"
              />
              <g
                transform={`translate(${Math.min(W - 106, Math.max(L + 4, xPos(s100.payback) + 6))}, ${Math.max(T + 4, yPos(cmp100.points[s100.payback]?.switchNet ?? 0) - 24)})`}
              >
                <rect
                  width="94"
                  height="20"
                  rx="6"
                  fill="var(--paper)"
                  stroke="var(--chart-2)"
                  strokeWidth="1.2"
                />
                <text
                  x="47"
                  y="14"
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight="700"
                  fill="var(--green)"
                >
                  Hòa vốn Th.{s100.payback}
                </text>
              </g>
            </g>
          )}
        </svg>
        <div className={s.chartLegend}>
          <span>
            <i style={{ background: "var(--muted)" }} />
            Tiếp tục nghề cũ: <b>{money(c.current * horizon)}</b>
          </span>
          {series.map((item) => (
            <span key={item.key}>
              <i style={{ background: item.color }} />
              {item.label}:{" "}
              <b>
                {item.r.payback === null
                  ? "chưa hòa vốn"
                  : item.r.payback > horizon
                    ? `>${horizon} tháng (${item.r.payback} th.)`
                    : `hòa vốn Th.${item.r.payback}`}
              </b>
            </span>
          ))}
        </div>
      </div>

      <div className={s.chartCard}>
        <h4>Cơ cấu tổng chi phí chuyển nghề ({money(s100.gross)})</h4>
        <small>
          Gồm học phí, vé đi học hai chiều ({p.weeks} tuần × 3 buổi) và thu nhập
          giảm trong thời gian học.
        </small>
        <div className={s.stackedBar} role="img" aria-label="Tỷ trọng các khoản chi phí chuyển nghề">
          {parts.map((part) => (
            <div
              key={part.name}
              style={{
                width: `${(part.val / totalGross) * 100}%`,
                background: part.color,
              }}
              title={`${part.name}: ${money(part.val)}`}
            />
          ))}
        </div>
        <div className={s.miniBars}>
          {parts.map((part) => (
            <div key={part.name} className="between" style={{ fontSize: "0.84rem" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                <i
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 3,
                    background: part.color,
                    display: "inline-block",
                  }}
                />
                {part.name}
              </span>
              <strong>
                {money(part.val)} ({Math.round((part.val / totalGross) * 100)}%)
              </strong>
            </div>
          ))}
          {c.grant > 0 && (
            <div className="between" style={{ fontSize: "0.84rem", color: "var(--green)" }}>
              <span>Trừ hỗ trợ một lần</span>
              <strong>−{money(Math.min(c.grant, s100.gross))}</strong>
            </div>
          )}
        </div>
        <small>
          Nguồn: công thức dòng tiền trong trình duyệt · Không tính thuế hoặc
          lãi vay.
        </small>
      </div>
    </div>
  );
}

export function Planner({
  p,
  c,
  setCash,
  change,
}: {
  p: Params;
  c: Cash;
  setCash: (next: Cash) => void;
  change: (k: keyof typeof adjustments, x: number) => void;
}) {
  const base = income(p, c, 100);
  return (
    <div className={s.side}>
      <div className={s.fields}>
        {(Object.keys(fields) as (keyof Cash)[]).map((k) => {
          const maxVal = k === "waitMonths" ? 12 : 1000000000;
          return (
            <label key={k}>
              {fields[k]}
              <input
                type="number"
                min={0}
                max={maxVal}
                value={c[k] ?? ""}
                onFocus={(e) => e.target.select()}
                onChange={(e) =>
                  setCash({
                    ...c,
                    [k]:
                      k === "expected" && e.target.value === ""
                        ? null
                        : Math.min(
                            maxVal,
                            Math.max(0, Math.trunc(+e.target.value)),
                          ),
                  })
                }
              />
            </label>
          );
        })}
        {(Object.keys(adjustments) as (keyof typeof adjustments)[]).map((k) => {
          const limit = { weeks: 1000, tuition: 1000000000, fare: 100000 }[k];
          return (
            <label key={k}>
              {adjustments[k]}
              <input
                type="number"
                min={0}
                max={limit}
                disabled={k === "tuition" && !p.weeks}
                value={k === "tuition" ? base.tuition : p[k]}
                onFocus={(e) => e.target.select()}
                onChange={(e) =>
                  change(
                    k,
                    Math.min(limit, Math.max(0, Math.trunc(+e.target.value))),
                  )
                }
              />
            </label>
          );
        })}
      </div>
      <small>
        Đơn vị đồng. Mức mới, học phí và số tuần lấy từ phương án đã chọn, có
        thể sửa. Quỹ gợi ý từ ngân sách hồ sơ. Phí khác chỉ gồm khoản chưa kê.
        Tiền cá nhân giữ trong trình duyệt. Xóa thu nhập mới khi chưa rõ.
        Khi chọn 0 tuần, học phí và vé học bằng 0. Khi thêm tuần, mức học phí vừa nhập được dùng lại.
        Hỗ trợ tính tối đa bằng tổng chi phí. Mức giảm thu nhập tối đa bằng thu nhập cũ.
      </small>
      <div className={s.summary}>
        <div>
          Tổng chuyển nghề<b>{money(base.gross)}</b>
        </div>
        <div>
          Sau hỗ trợ<b>{money(base.cost)}</b>
        </div>
        <div>
          Thiếu khi học
          <b className={base.gap ? s.warn : s.good}>{money(base.gap)}</b>
        </div>
      </div>

      {base.grant < c.grant && <small>Chỉ tính {money(base.grant)} hỗ trợ. Phần vượt chi phí không cộng vào quỹ.</small>}
      {base.afterLiving !== null && <p>Thu nhập mới sau vé và sinh hoạt ở mức cơ sở mỗi tháng còn <b>{money(base.afterLiving)}</b>.</p>}
      <PaybackChart p={p} c={c} />

      <div className={s.table}>
        <table>
          <caption>Dự tính khi có thể đi làm · MÔ PHỎNG</caption>
          <thead>
            <tr>
              <th>Kịch bản</th>
              <th>Thu nhập mới</th>
              <th>Chênh ròng / tháng</th>
              <th>Hoàn vốn sau học</th>
            </tr>
          </thead>
          <tbody>
            {[90, 100, 110].map((n, i) => {
              const r = income(p, c, n);
              return (
                <tr key={n}>
                  <th>
                    {["Thận trọng", "Cơ sở", "Thuận lợi"][i]} · {n}%
                  </th>
                  <td>{r.salary === null ? "Chưa rõ" : money(r.salary)}</td>
                  <td>{r.monthly === null ? "—" : money(r.monthly)}</td>
                  <td>
                    {r.monthly === null ? "Chưa rõ" : r.payback === null
                      ? "Không hoàn vốn"
                      : r.payback + " tháng"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <details>
        <summary>Công thức và giả định</summary>
        <p>
          Học 3 buổi/tuần, đi làm 22 ca/tháng. Chi phí = học phí + chứng chỉ ({money(base.certCost)}) + phí khác + vé
          học hai chiều ({money(base.training)}) + thu nhập giảm (
          {money(base.loss)}, tối đa bằng thu nhập hiện tại trong {p.weeks} ×
          12/52 tháng) + thu nhập giảm trong {base.waitMonths} tháng chờ việc ({money(base.waitLoss)}). Trừ hỗ trợ một lần, tối thiểu 0.
        </p>
        <p>
          Chênh lệch = thu nhập mới × hệ số − thu nhập hiện tại − 44 vé (
          {money(base.travel)} mỗi tháng). Hoàn vốn là chi phí sau hỗ trợ chia
          chênh lệch dương, làm tròn lên rồi cộng số tháng chờ việc. Nếu chênh lệch không dương thì không có tháng tăng thu nhập để bù chi phí. Mức hiện tại giả định đã trừ chi phí đi làm cũ.
        </p>
        <p>
          Giả định nhận hỗ trợ trước, trả trước học phí, phí khác và vé học.
          Kiểm tra thiếu quỹ ngay sau trả và cuối kỳ với dòng tiền đều. Sinh
          hoạt chỉ dùng để xét khả năng duy trì. Chưa xét lãi vay hoặc
          thuế.
        </p>
      </details>
    </div>
  );
}

export function barriers(
  job: Recommendation,
  item: Schedule,
  p: Params,
  c: Cash,
) {
  const r = income(p, c, 100);
  return (
    [
      !job.education_met && "Chưa đạt học vấn",
      job.missing.length > 0 && "Cần bổ sung " + job.missing.join(", "),
      !job.plan.feasible && "Lộ trình chưa đủ",
      job.schedule_conflicts.length > 0 && "Xung đột lịch khóa học gốc",
      job.missing_certificates.length > 0 && "Cần xác nhận chứng chỉ",
      p.weeks > 0 && item.lesson.reason && "Lớp · " + item.lesson.reason,
      item.work.reason && "Ca · " + item.work.reason,
      r.gap > 0 && "Thiếu " + money(r.gap),
      r.monthly === null ? "Chưa rõ thu nhập mới" : r.monthly <= 0 && "Thu nhập ròng chưa tăng",
      r.afterLiving !== null && r.afterLiving < 0 && "Thu nhập mới không đủ vé và sinh hoạt",
      p.weeks === 0 && job.plan.weeks > 0 && "Đang bỏ qua đào tạo trong mô phỏng, cần xác minh kỹ năng",
      (!p.bus || (p.weeks > 0 && !p.seats) || !p.cap) && "Nguồn lực bằng 0",
    ]
      .filter(Boolean)
      .join(" • ") ||
    "Chưa thấy trở ngại trong các điều kiện đã thử. Cần xác minh chỗ trống."
  );
}

export function Passport({
  hypothetical = false,
  job,
  result,
  profile,
  item,
  p,
  c,
}: {
  hypothetical?: boolean;
  job: Recommendation;
  result: Result;
  profile: Profile;
  item: Schedule;
  p: Params;
  c: Cash;
}) {
  const [printing, print] = useState(false);
  const r = income(p, c, 100);
  // Safe, versioned sample URL — NEVER puts personal name, phone, address, or income in URL.
  const ref = /^J\d{2}$/.test(job.id) && /^[A-D]$/.test(item.key) ? "?ref=" + job.id + "-" + item.key : "";
  const qrUrl = "https://aerolink-dntu.vercel.app/demo" + ref;
  const roadmap306090 = [
    {
      phase: "Ngày 1–30",
      title: "Xác minh & đăng ký khóa đầu tiên",
      detail: `Xác nhận học phí thực tế (${money(r.tuition)}), điều kiện đầu vào (${job.education || "kiểm tra nơi tuyển"}) và chuyến xe hai chiều tại điểm đón.`,
    },
    {
      phase: "Ngày 31–60",
      title: "Học kỹ năng trọng yếu & giữ dòng tiền",
      detail: `Hoàn thành nhóm kỹ năng còn thiếu (${job.missing.slice(0, 2).join(", ") || "ôn tập thực hành"}), theo dõi quỹ đệm (hiện thiếu kỳ học: ${money(r.gap)}).`,
    },
    {
      phase: "Ngày 61–90",
      title: "Hoàn tất chứng chỉ & kiểm tra ca làm",
      detail: `Đối chiếu chứng chỉ (${job.missing_certificates.join(", ") || "xác minh trực tiếp"}), thử lịch ca ${clock(item.work.start)}–${clock(item.work.end)} và ứng tuyển kênh chính thức.`,
    },
  ];
  function trip(l: Leg) {
    return (
      clock(l.start) +
      " – " +
      clock(l.end) +
      " · " +
      (l.out
        ? "đi " + clock(l.out[0]) + ", đến " + clock(l.out[5])
        : "thiếu lượt đi") +
      " · " +
      (l.back
        ? "xe về " + clock(l.back[1]) + ", đến " + clock(l.back[5])
        : "thiếu lượt về")
    );
  }
  return (
    <section className={s.side}>
      <div className="between" style={{ gap: 16, alignItems: "flex-start", flexWrap: "wrap" }}>
        <div className="stack" style={{ flex: 1, minWidth: 240, gap: 8 }}>
          <h3>TerraWing Passport · Hồ sơ chuyển nghề cá nhân</h3>
          {hypothetical && <p className="alert">Đang xem giả định đã bổ sung kỹ năng. Đây chưa phải kỹ năng được xác nhận.</p>}
          <p>
            <strong>{job.title}</strong> · {profile.area || "Chưa chọn khu vực"} · Kịch bản{" "}
            <b>{item.key}</b> · {job.score}/100 điểm phù hợp (không phải xác suất tuyển)
          </p>
          <p>
            <b>Rào cản còn lại:</b> {barriers(job, item, p, c)}
          </p>
          <p>
            <b>Lượt đi & về:</b> Ca {trip(item.work)} · Chi phí sau hỗ trợ {money(r.cost)} ·{" "}
            {r.payback === null ? "Chưa xác định mốc hòa vốn" : `Dự tính hòa vốn Th.${r.payback}`}
          </p>
          <div className="row" style={{ gap: 8 }}>
            <Button
              onClick={() => {
                flushSync(() => print(true));
                window.print();
                print(false);
              }}
            >
              In / Lưu TerraWing Passport
            </Button>
            <Dialog.Root>
              <Dialog.Trigger asChild>
                <Button type="button" variant="outline"><QrCode size={16} /> Phóng to QR trình chiếu</Button>
              </Dialog.Trigger>
              <Dialog.Portal>
                <Dialog.Overlay className="overlay" />
                <Dialog.Content className="modal panel stack">
                  <div className="between">
                    <Dialog.Title>Phóng to mã QR TerraWing</Dialog.Title>
                    <Dialog.Close asChild>
                      <Button size="icon" variant="ghost" aria-label="Đóng mã QR"><X size={18} /></Button>
                    </Dialog.Close>
                  </div>
                  <div style={{display:"grid",justifyItems:"center",gap:14,overflowWrap:"anywhere"}}>
                    <QrSvg value={qrUrl} size={260}/>
                    <a className="link" target="_blank" rel="noopener noreferrer" href={qrUrl}>{qrUrl}</a>
                  </div>
                  <Dialog.Description>Liên kết mở bản mẫu công khai. Mã QR không chứa thông tin cá nhân và không lưu các con số bạn vừa nhập.</Dialog.Description>
                </Dialog.Content>
              </Dialog.Portal>
            </Dialog.Root>
          </div>
        </div>
        <div
          className="panel"
          style={{ padding: 12, textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}
        >
          <QrSvg value={qrUrl} size={136} />
          <small style={{ maxWidth: 164 }}>
            Mã QR bản mẫu ({job.id}-{item.key}) · Không chứa dữ liệu cá nhân trong URL.
          </small>
        </div>
      </div>

      <div className="grid3" aria-label="Lộ trình hành động 30 60 90 ngày">
        {roadmap306090.map((step) => (
          <div key={step.phase} className="note">
            <strong>
              {step.phase} · {step.title}
            </strong>
            <p style={{ marginTop: 4 }}>{step.detail}</p>
          </div>
        ))}
      </div>

      <SurveyInvitation />
      {printing &&
        createPortal(
          <article className={s.passport}>
            <div className={s.mast}>
              TerraWing Đồng Nai　/　DNTU SKYROOTS　·　MÔ PHỎNG
            </div>
            <h1>Hồ sơ chuyển nghề cá nhân</h1>
            {hypothetical && <b>Giả định đã bổ sung kỹ năng. Chưa xác nhận đã hoàn thành khóa học.</b>}
            <p>
              {job.title} · {job.area} · {result.model} · {job.score}/100 điểm
              phù hợp, không phải xác suất tuyển.
            </p>
            <h2>01　Nền tảng và điều kiện</h2>
            <p>Đã có · {result.skills.join(", ") || "Chưa xác nhận"}</p>
            <p>
              Cần bổ sung ·{" "}
              {[...job.missing, ...job.missing_certificates].join(", ") ||
                "Đối chiếu lại với nơi tuyển"}
              . Học vấn yêu cầu · {job.education || "Chưa rõ"}.
            </p>
            <h2>02　Lộ trình học và sinh kế</h2>
            <p>
              {job.plan.courses
                .map((x) => x.title + " (" + x.weeks + " tuần)")
                .join(" → ") || "Chưa có khóa đề xuất"}
            </p>
            <p>
              Giả định {p.weeks} tuần · học phí {money(r.tuition)} · chứng chỉ {money(r.certCost)} · vé học{" "}
              {money(r.training)} · giảm thu nhập {money(r.loss)} · chờ việc {r.waitMonths} tháng ({money(r.waitLoss)}) · khác{" "}
              {money(c.other)}. Tổng {money(r.gross)}. Hỗ trợ tính vào chi phí {money(r.grant)}.
              Còn {money(r.cost)}.
            </p>
            <p>
              Thu nhập {money(c.current)} → {r.salary === null ? "chưa rõ" : money(r.salary)} · trừ{" "}
              {money(r.travel)} vé/tháng. Chênh {r.monthly === null ? "chưa rõ" : money(r.monthly)}/tháng.{" "}
              {r.monthly === null ? "Chưa thể tính hoàn vốn" : r.payback === null
                ? "Không hoàn vốn"
                : "Hoàn vốn dự tính sau " + r.payback + " tháng sau học, gồm thời gian chờ"}
              .
            </p>
            <h2>
              03　ShiftWay · {item.key} · {profile.area || "Chưa chọn khu vực"}
            </h2>
            <p>Lớp · {p.weeks ? trip(item.lesson) : "Không mô phỏng đi học"}</p>
            <p>Ca · {trip(item.work)}. (+1) là ngày kế tiếp.</p>
            <h2>04　Lộ trình 30 – 60 – 90 ngày & Rào cản</h2>
            <p>{barriers(job, item, p, c)}</p>
            {roadmap306090.map((step) => (
              <p key={step.phase}>
                <b>{step.phase} ({step.title}):</b> {step.detail}
              </p>
            ))}
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 10 }}>
              <QrSvg value={qrUrl} size={96} />
              <div className={s.note} style={{ margin: 0 }}>
                Nguồn · Hồ sơ tự khai và danh mục TerraWing {job.id}. Giả định{" "}
                {money(p.fare)}/lượt, 3 buổi/tuần, 22 ca/tháng, lịch chung minh
                họa. Xem Trung tâm minh chứng. Bản tham khảo, không có giá trị chứng nhận,
                giới thiệu hay cam kết tuyển dụng.
              </div>
            </div>
          </article>,
          document.body,
        )}
    </section>
  );
}
