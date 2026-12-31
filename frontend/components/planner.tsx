"use client";
import { useState } from "react";
import { createPortal, flushSync } from "react-dom";
import { Button } from "./ui/button";
import {
  money,
  type Recommendation,
  type Result,
  type Profile,
} from "@/lib/types";
import {
  clock,
  income,
  type Cash,
  type Params,
  type Schedule,
  type Leg,
} from "@/lib/shiftway";
import s from "./transition.module.css";

const fields = {
  current: "Thu nhập hiện tại / tháng",
  expected: "Thu nhập mới / tháng",
  lost: "Giảm thu nhập / tháng học",
  grant: "Hỗ trợ một lần",
  other: "Phí khác một lần",
  living: "Sinh hoạt / tháng",
  reserve: "Quỹ sẵn có",
};
const adjustments = {
  tuition: "Học phí",
  weeks: "Số tuần học",
  fare: "Vé trọn một lượt",
};

function PaybackChart({ p, c }: { p: Params; c: Cash }) {
  const s90 = income(p, c, 90);
  const s100 = income(p, c, 100);
  const s110 = income(p, c, 110);
  if (c.expected === null) {
    return <p role="status">Chưa rõ thu nhập mới. Nhập số tiền để tính chênh lệch và hoàn vốn. Nhập 0 nếu chắc chắn không có thu nhập.</p>;
  }
  const months = Array.from({ length: 13 }, (_, i) => i);
  const series = [
    { key: "90", label: "Thận trọng (90%)", color: "var(--chart-3)", dash: "5 4", r: s90 },
    { key: "100", label: "Cơ sở (100%)", color: "var(--chart-1)", dash: undefined, r: s100 },
    { key: "110", label: "Thuận lợi (110%)", color: "var(--chart-2)", dash: "3 3", r: s110 },
  ];

  const values = series.flatMap(({ r }) =>
    months.map((m) => -r.cost + (r.monthly ?? 0) * m),
  );
  const rawMin = Math.min(0, ...values);
  const rawMax = Math.max(1_000_000, ...values);
  const pad = Math.max(500_000, (rawMax - rawMin) * 0.12);
  const yMin = rawMin - pad;
  const yMax = rawMax + pad;

  const W = 540,
    H = 210,
    L = 62,
    R = 18,
    T = 18,
    B = 34;
  const xPos = (m: number) => L + (m / 12) * (W - L - R);
  const yPos = (v: number) => T + ((yMax - v) / (yMax - yMin)) * (H - T - B);
  const zeroY = yPos(0);
  const fmtM = (v: number) =>
    (v >= 0 ? "" : "−") + (Math.abs(v) / 1_000_000).toFixed(1) + " tr";

  // Cost composition segments
  const totalGross = Math.max(1, s100.gross);
  const parts = [
    { name: "Học phí", val: s100.tuition, color: "var(--chart-1)" },
    { name: "Vé học", val: s100.training, color: "var(--chart-4)" },
    { name: "Giảm thu nhập", val: s100.loss, color: "var(--chart-3)" },
    { name: "Phí khác", val: c.other, color: "var(--chart-5)" },
  ].filter((x) => x.val > 0);

  return (
    <div className={s.policyCharts}>
      <div className={s.chartCard}>
        <h4>Dòng tiền tích lũy & mốc hoàn vốn sau học (12 tháng)</h4>
        <small>
          Trả lời: Sau khi đi làm nghề mới, tháng thứ mấy thu nhập tăng ròng bù đủ
          chi phí chuyển nghề? (Đơn vị: triệu đồng)
        </small>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className={s.cashSvg}
          role="img"
          aria-label="Biểu đồ dòng tiền tích lũy sau chuyển nghề 12 tháng cho ba kịch bản 90%, 100%, 110%"
        >
          {/* Horizontal grid & zero breakeven */}
          {[yMax - pad, 0, yMin + pad].map((val, idx) => {
            const y = yPos(val);
            const isZero = idx === 1;
            return (
              <g key={idx}>
                <line
                  x1={L}
                  x2={W - R}
                  y1={y}
                  y2={y}
                  stroke={isZero ? "var(--ink)" : "var(--line)"}
                  strokeWidth={isZero ? 1.4 : 1}
                  strokeDasharray={isZero ? "4 4" : undefined}
                  opacity={isZero ? 0.65 : 0.9}
                />
                <text
                  x={L - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="10.5"
                  fill={isZero ? "var(--ink)" : "var(--muted)"}
                  fontWeight={isZero ? 700 : 500}
                >
                  {isZero ? "0 tr" : fmtM(val)}
                </text>
              </g>
            );
          })}

          {/* X-axis ticks */}
          {[0, 3, 6, 9, 12].map((m) => (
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

          {/* Curves */}
          {series.map(({ key, color, dash, r }) => {
            const d = months
              .map(
                (m, i) =>
                  `${i === 0 ? "M" : "L"}${xPos(m).toFixed(1)},${yPos(-r.cost + (r.monthly ?? 0) * m).toFixed(1)}`,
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

          {/* Highlight breakeven point for baseline 100% */}
          {s100.payback !== null && s100.payback <= 12 && (
            <g>
              <circle
                cx={xPos(s100.payback)}
                cy={zeroY}
                r="5.5"
                fill="var(--chart-2)"
                stroke="var(--paper)"
                strokeWidth="2"
              />
              <g
                transform={`translate(${Math.min(W - 108, Math.max(L + 4, xPos(s100.payback) + 6))}, ${Math.min(H - 52, zeroY + 6)})`}
              >
                <rect
                  width="92"
                  height="20"
                  rx="6"
                  fill="var(--paper)"
                  stroke="var(--chart-2)"
                  strokeWidth="1.2"
                />
                <text
                  x="46"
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
          {series.map((item) => (
            <span key={item.key}>
              <i style={{ background: item.color }} />
              {item.label}:{" "}
              <b>
                {item.r.payback === null
                  ? "chưa dương"
                  : `${item.r.payback} tháng`}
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
        {(Object.keys(fields) as (keyof Cash)[]).map((k) => (
          <label key={k}>
            {fields[k]}
            <input
              type="number"
              min={0}
              max={1000000000}
              value={c[k] ?? ""}
              onFocus={(e) => e.target.select()}
              onChange={(e) =>
                setCash({
                  ...c,
                  [k]: k === "expected" && e.target.value === "" ? null : Math.min(
                    1000000000,
                    Math.max(0, Math.trunc(+e.target.value)),
                  ),
                })
              }
            />
          </label>
        ))}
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
                value={p[k]}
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
        Khi chọn 0 tuần, học phí và vé học bằng 0. Nhập lại học phí khi thêm tuần.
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
          Học 3 buổi/tuần, đi làm 22 ca/tháng. Chi phí = học phí + phí khác + vé
          học hai chiều ({money(base.training)}) + thu nhập giảm (
          {money(base.loss)}, tối đa bằng thu nhập hiện tại trong {p.weeks} ×
          12/52 tháng). Trừ hỗ trợ một lần, tối thiểu 0.
        </p>
        <p>
          Chênh lệch = thu nhập mới × hệ số − thu nhập hiện tại − 44 vé (
          {money(base.travel)} mỗi tháng). Hoàn vốn là chi phí sau hỗ trợ chia
          chênh lệch dương, làm tròn lên. Nếu chênh lệch không dương thì không có tháng tăng thu nhập để bù chi phí. Mức hiện tại giả định đã trừ chi phí đi làm cũ.
        </p>
        <p>
          Giả định nhận hỗ trợ trước, trả trước học phí, phí khác và vé học.
          Kiểm tra thiếu quỹ ngay sau trả và cuối kỳ với dòng tiền đều. Sinh
          hoạt chỉ dùng để xét khả năng duy trì. Chưa xét lãi vay, chờ việc hoặc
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
  job,
  result,
  profile,
  item,
  p,
  c,
}: {
  job: Recommendation;
  result: Result;
  profile: Profile;
  item: Schedule;
  p: Params;
  c: Cash;
}) {
  const [printing, print] = useState(false);
  const r = income(p, c, 100);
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
      <h3>Hồ sơ chuyển nghề cá nhân</h3>
      <p>
        {job.title} · {profile.area || "Chưa chọn khu vực"} · Kịch bản{" "}
        {item.key}
      </p>
      <p>{barriers(job, item, p, c)}</p>
      <p>
        Hỏi trường về lịch và học phí, kiểm tra yêu cầu với đơn vị tuyển dụng
        rồi xác nhận cả hai lượt xe.
      </p>
      <div>
        <Button
          onClick={() => {
            flushSync(() => print(true));
            window.print();
            print(false);
          }}
        >
          In / Lưu TerraWing Passport
        </Button>
      </div>
      {printing &&
        createPortal(
          <article className={s.passport}>
            <div className={s.mast}>
              TerraWing Đồng Nai　/　DNTU SKYROOTS　·　MÔ PHỎNG
            </div>
            <h1>Hồ sơ chuyển nghề cá nhân</h1>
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
              Giả định {p.weeks} tuần · học phí {money(p.tuition)} · vé học{" "}
              {money(r.training)} · giảm thu nhập {money(r.loss)} · khác{" "}
              {money(c.other)}. Tổng {money(r.gross)}. Hỗ trợ tính vào chi phí {money(r.grant)}.
              Còn {money(r.cost)}.
            </p>
            <p>
              Thu nhập {money(c.current)} → {r.salary === null ? "chưa rõ" : money(r.salary)} · trừ{" "}
              {money(r.travel)} vé/tháng. Chênh {r.monthly === null ? "chưa rõ" : money(r.monthly)}/tháng.{" "}
              {r.monthly === null ? "Chưa thể tính hoàn vốn" : r.payback === null
                ? "Không hoàn vốn"
                : "Hoàn vốn dự tính sau " + r.payback + " tháng đi làm"}
              .
            </p>
            <h2>
              03　ShiftWay · {item.key} · {profile.area || "Chưa chọn khu vực"}
            </h2>
            <p>Lớp · {p.weeks ? trip(item.lesson) : "Không mô phỏng đi học"}</p>
            <p>Ca · {trip(item.work)}. (+1) là ngày kế tiếp.</p>
            <h2>04　Rào cản và việc cần làm</h2>
            <p>{barriers(job, item, p, c)}</p>
            <p>
              1. Xác minh khóa, chứng chỉ và học phí.　2. Kiểm tra thu nhập, ca
              và chỗ xe với nơi tuyển.　3. Xác nhận hỗ trợ trước khi đóng phí.
            </p>
            <div className={s.note}>
              Nguồn · Hồ sơ tự khai và danh mục TerraWing {job.id}. Giả định{" "}
              {money(p.fare)}/lượt, 3 buổi/tuần, 22 ca/tháng, lịch chung minh
              họa. Xem /sources. Bản tham khảo, không có giá trị chứng nhận,
              giới thiệu hay cam kết tuyển dụng.
            </div>
          </article>,
          document.body,
        )}
    </section>
  );
}
