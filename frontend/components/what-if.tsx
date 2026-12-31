"use client";

import { RotateCcw, Undo2, Sparkles, SlidersHorizontal, ArrowRight } from "lucide-react";
import { Button } from "./ui/button";
import {
  clock,
  income,
  minGrantForZeroGap,
  type Cash,
  type Params,
  type Schedule,
} from "@/lib/shiftway";
import { money, type Recommendation, type Result } from "@/lib/types";
import s from "./transition.module.css";

// Known simulated work return departures from backend/shiftway.py TIMES["work"][1]
const WORK_RETURNS = [370, 450, 905, 1050, 1315];

function minShuttleShiftInGrid(p: Params): number | null {
  if (!p.service || p.holiday || p.start === p.end || p.transfer > 5) return null;
  const end = p.end < p.start ? p.end + 1440 : p.end;
  for (let shift = 0; shift <= 120; shift += 5) {
    const feasible = WORK_RETURNS.some((m) =>
      [0, 1, 2, -1].some((day) => {
        const dep = m + shift + day * 1440;
        const wait = dep - (end + 5);
        return wait >= 0 && wait <= 90;
      }),
    );
    if (feasible) return shift;
  }
  return null;
}

export function WhatIfPanel({
  job,
  result,
  p,
  c,
  baselineP,
  baselineC,
  item,
  baseline,
  next,
  busy,
  matchError,
  canUndo,
  onPatchP,
  onChangeCash,
  onAddSkills,
  onUndo,
  onReset,
}: {
  job: Recommendation;
  result: Result;
  p: Params;
  c: Cash;
  baselineP: Params;
  baselineC: Cash;
  item?: Schedule;
  baseline?: Schedule;
  next?: Recommendation;
  busy: boolean;
  matchError: string;
  canUndo: boolean;
  onPatchP: (patch: Partial<Params>) => void;
  onChangeCash: (nextCash: Cash) => void;
  onAddSkills: () => void;
  onUndo: () => void;
  onReset: () => void;
}) {
  const beforeCash = income(baselineP, baselineC, 100);
  const afterCash = income(p, c, 100);
  const minShuttle = minShuttleShiftInGrid(p);
  const minGrant = minGrantForZeroGap(p, c);

  const drivers: string[] = [];
  if (p.shuttle !== baselineP.shuttle)
    drivers.push(`Giờ xe về ${p.shuttle >= 0 ? "+" : ""}${p.shuttle} phút`);
  if (p.delay !== baselineP.delay)
    drivers.push(`Giờ học ${p.delay >= 0 ? "+" : ""}${p.delay} phút`);
  if (p.start !== baselineP.start || p.end !== baselineP.end)
    drivers.push(`Đổi ca sang ${clock(p.start)}–${clock(p.end < p.start ? p.end + 1440 : p.end)}`);
  if (c.grant !== baselineC.grant)
    drivers.push(`Hỗ trợ học phí ${money(c.grant)}`);
  if (c.reserve !== baselineC.reserve)
    drivers.push(`Ngân sách sẵn có ${money(c.reserve)}`);
  if (c.expected !== baselineC.expected)
    drivers.push(`Thu nhập kỳ vọng ${c.expected === null ? "chưa rõ" : money(c.expected)}`);
  if (p.weeks !== baselineP.weeks)
    drivers.push(`Thời gian học ${p.weeks} tuần`);
  if (p.service !== baselineP.service)
    drivers.push(p.service ? "Có dịch vụ xe" : "Tắt dịch vụ xe");
  if (next)
    drivers.push(`Thử bổ sung ${job.missing.length} kỹ năng còn thiếu`);

  return (
    <div className={s.side} aria-label="Mô phỏng What If — Thử thay đổi điều kiện">
      <div className="between" style={{ gap: 10 }}>
        <div>
          <h3>What If · Thử thay đổi điều kiện mà không mất hồ sơ gốc</h3>
          <small>
            Mọi thay đổi đều tính lại thực từ công thức tài chính, ShiftWay và AI matching.
          </small>
        </div>
        <div className="row">
          <Button type="button" size="sm" variant="outline" disabled={!canUndo} onClick={onUndo}>
            <Undo2 size={15} /> Hoàn tác
          </Button>
          <Button type="button" size="sm" variant="outline" onClick={onReset}>
            <RotateCcw size={15} /> Đặt lại gốc
          </Button>
        </div>
      </div>

      {/* Minimum feasible adjustment advisor */}
      <div className="note stack" style={{ gap: 6 }}>
        <strong style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <SlidersHorizontal size={15} aria-hidden="true" />
          Gợi ý mức thay đổi nhỏ nhất (trong tập kịch bản hữu hạn đã kiểm — không phải tối ưu toàn cục)
        </strong>
        <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
          <span className="tag">
            Giờ xe về tối thiểu:{" "}
            <b>
              {minShuttle === null
                ? "Chưa khả thi trong lưới 0..120p"
                : minShuttle === 0
                  ? "0 phút (đã kịp)"
                  : `+${minShuttle} phút`}
            </b>
          </span>
          <span className="tag">
            Hỗ trợ thêm để không hụt tiền học:{" "}
            <b>{minGrant === 0 ? "0 ₫ (đủ quỹ)" : money(minGrant)}</b>
          </span>
          {job.missing_certificates.length > 0 && (
            <span className="tag warn">
              Chứng chỉ mở khóa nghề: <b>{job.missing_certificates.join(", ")}</b>
            </span>
          )}
        </div>
        <div className="row" style={{ gap: 8, marginTop: 2 }}>
          {minShuttle !== null && minShuttle > 0 && p.shuttle < minShuttle && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => onPatchP({ shuttle: minShuttle })}
            >
              Áp dụng dời xe +{minShuttle}p <ArrowRight size={14} />
            </Button>
          )}
          {minGrant > 0 && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => onChangeCash({ ...c, grant: c.grant + minGrant })}
            >
              Áp dụng hỗ trợ +{money(minGrant)} <ArrowRight size={14} />
            </Button>
          )}
          {job.missing.length > 0 && (
            <Button type="button" size="sm" disabled={busy} onClick={onAddSkills}>
              <Sparkles size={14} />
              {busy ? "Đang tính…" : "Thử bổ sung kỹ năng còn thiếu"}
            </Button>
          )}
        </div>
      </div>

      {/* Interactive What If controls */}
      <div className={s.fields}>
        <label>
          Ngân sách sẵn có (₫)
          <input
            type="number"
            min={0}
            max={100000000}
            step={250000}
            value={c.reserve}
            onChange={(e) =>
              onChangeCash({ ...c, reserve: Math.max(0, Math.trunc(+e.target.value)) })
            }
          />
        </label>
        <label>
          Hỗ trợ học phí (₫)
          <input
            type="number"
            min={0}
            max={100000000}
            step={250000}
            value={c.grant}
            onChange={(e) =>
              onChangeCash({ ...c, grant: Math.max(0, Math.trunc(+e.target.value)) })
            }
          />
        </label>
        <label>
          Thu nhập kỳ vọng (₫)
          <input
            type="number"
            min={0}
            max={100000000}
            step={500000}
            value={c.expected ?? ""}
            onChange={(e) =>
              onChangeCash({
                ...c,
                expected: e.target.value === "" ? null : Math.max(0, Math.trunc(+e.target.value)),
              })
            }
          />
        </label>
        <label>
          Thời gian học (tuần)
          <input
            type="number"
            min={0}
            max={52}
            value={p.weeks}
            onChange={(e) => {
              const weeks = Math.min(52, Math.max(0, Math.trunc(+e.target.value)));
              onPatchP({ weeks, ...(weeks === 0 ? { tuition: 0 } : {}) });
            }}
          />
        </label>
        <label>
          Dời giờ xe về (phút)
          <input
            type="number"
            min={-60}
            max={120}
            step={5}
            value={p.shuttle}
            onChange={(e) =>
              onPatchP({
                shuttle: Math.min(120, Math.max(-60, Math.trunc(+e.target.value))),
              })
            }
          />
        </label>
        <label>
          Ca làm nhanh
          <select
            value={`${p.start}-${p.end}`}
            onChange={(e) => {
              const [st, en] = e.target.value.split("-").map(Number);
              if (Number.isFinite(st) && Number.isFinite(en)) onPatchP({ start: st, end: en });
            }}
          >
            <option value="420-900">Ca sáng (07:00 – 15:00)</option>
            <option value="840-1320">Ca chiều (14:00 – 22:00)</option>
            <option value="1320-360">Ca đêm (22:00 – 06:00 +1)</option>
          </select>
        </label>
      </div>

      {/* Parallel Before vs After comparison */}
      <div className={s.beforeAfter}>
        <div
          className={s.baCard}
          data-state={baseline?.work.reason || beforeCash.gap > 0 ? "bad" : "ok"}
        >
          <span className={s.baTag}>TRƯỚC THAY ĐỔI (Gốc)</span>
          <strong>
            {job.score}/100 điểm · {baseline?.work.reason || "Đi–về khả thi"}
          </strong>
          <small>
            Chi phí sau hỗ trợ: {money(beforeCash.cost)} · Thiếu kỳ học: {money(beforeCash.gap)}
          </small>
          <small>
            Hoàn vốn: {beforeCash.payback === null ? "Không hoàn vốn" : `${beforeCash.payback} tháng`} ·
            CP-SAT: {baseline?.methods[2].both ?? "—"}/12 suất
          </small>
        </div>
        <div className={s.baArrow} aria-hidden="true">
          →
        </div>
        <div
          className={s.baCard}
          data-state={item?.work.reason || afterCash.gap > 0 ? "bad" : "ok"}
        >
          <span className={s.baTag}>SAU THAY ĐỔI (Đang thử)</span>
          <strong>
            {(next?.score ?? job.score)}/100 điểm · {item?.work.reason || "Đi–về khả thi"}
          </strong>
          <small>
            Chi phí sau hỗ trợ: {money(afterCash.cost)} · Thiếu kỳ học: {money(afterCash.gap)}
          </small>
          <small>
            Hoàn vốn: {afterCash.payback === null ? "Không hoàn vốn" : `${afterCash.payback} tháng`} ·
            CP-SAT: {item?.methods[2].both ?? "—"}/12 suất
          </small>
        </div>
      </div>

      <p role="status" className={s.note}>
        <b>Yếu tố tạo ra khác biệt:</b>{" "}
        {drivers.length > 0
          ? drivers.join(" • ")
          : "Chưa có thay đổi nào so với kịch bản gốc. Hãy điều chỉnh thông số ở trên."}
      </p>

      {matchError && <p role="alert">{matchError}</p>}
      {next && (
        <p role="status">
          Điểm trước và sau · {job.score} → {next.score}/100 · học phí{" "}
          {money(job.plan.cost)} → {money(next.plan.cost)} · {job.plan.weeks} →{" "}
          {next.plan.weeks} tuần. ({result.model} · Chỉ thử kỹ năng, chưa cấp chứng chỉ hay thay đổi hồ sơ gốc.)
        </p>
      )}
    </div>
  );
}
