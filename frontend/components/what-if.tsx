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
import { costChange, feasibility, resolvedIssues, shuttleOption } from "@/lib/decision";
import s from "./transition.module.css";

function clampInt(raw: string, min: number, max: number, fallback = 0) {
  const n = Number(raw);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.trunc(n))) : fallback;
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
  const minShuttle = item?.min_shuttle ?? null;
  const before = feasibility(baseline, job, baselineP, beforeCash);
  const after = feasibility(item, next ?? job, p, afterCash);
  const resolved = baseline && item ? resolvedIssues(before, after, p.weeks ? [] : ["lesson", "hours", "class"]) : [];
  const option=shuttleOption(item,p);
  const difference = afterCash.cost - beforeCash.cost;
  const payback = (r: typeof afterCash) => r.monthly === null ? "Chưa rõ thu nhập" : r.payback === null ? "Không hoàn vốn" : r.payback + " tháng sau học";
  const minGrant = minGrantForZeroGap(p, c);

  const drivers: string[] = [];
  if (p.shuttle !== baselineP.shuttle)
    drivers.push(`Giờ xe về ${p.shuttle >= 0 ? "+" : ""}${p.shuttle} phút`);
  if (p.weeks > 0 && p.delay !== baselineP.delay)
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
  for(const [key,label] of [
    ["lesson","Giờ vào lớp"],["duration","Độ dài buổi học"],["walk","Thời gian đi bộ"],["buffer","Thời gian dự phòng"],["transfer","Thời gian đổi xe"],
    ["fare","Giá vé"],["tuition","Học phí"],["bus","Sức chứa xe"],["seats","Chỗ học"],["budget","Quỹ cộng đồng"],["cap","Trần mỗi vùng"],["holiday","Lịch ngày nghỉ"],["conflict","Lịch bận"]
  ] as const) if(p[key] !== baselineP[key]) drivers.push(label);
  for(const [key,label] of [
    ["other","Phí khác"],["certCost","Chi phí chứng chỉ"],["waitMonths","Tháng chờ việc"],["living","Sinh hoạt"],["current","Thu nhập hiện tại"],["lost","Thu nhập giảm"]
  ] as const) if((c[key] ?? 0) !== (baselineC[key] ?? 0)) drivers.push(label);
  if (next)
    drivers.push(`Thử bổ sung ${job.missing.length} kỹ năng còn thiếu`);

  return (
    <div className={s.side} aria-label="Mô phỏng What If — Thử thay đổi điều kiện">
      <div className="between" style={{ gap: 10 }}>
        <div>
          <h3>What If · Thử thay đổi điều kiện mà không mất hồ sơ gốc</h3>
          <small>
            Đối chiếu với ca và ngân sách ban đầu · Mô hình {result.model}. Thử thay đổi ở đây hoặc trong mục Thu nhập và ShiftWay.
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
          Mức dời xe nhỏ nhất so với lịch gốc để đi làm và về nhà
        </strong>
        <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
          <span className="tag">
            Giờ xe về tối thiểu:{" "}
            <b>
              {minShuttle === null
                ? item ? "Chưa có phương án từ 0 đến 120 phút" : "Chưa đủ dữ liệu"
                : minShuttle === 0
                  ? "0 phút (kịp lịch gốc)"
                  : `+${minShuttle} phút`}
            </b>
          </span>
          <span className="tag">
            Hỗ trợ thêm để không hụt tiền học:{" "}
            <b>{minGrant === null ? "Riêng hỗ trợ chuyển nghề chưa đủ bù sinh hoạt" : minGrant === 0 ? "0 ₫ (đủ quỹ)" : money(minGrant)}</b>
          </span>
          {job.missing_certificates.length > 0 && (
            <span className="tag warn">
              Chứng chỉ cần xác minh: <b>{job.missing_certificates.join(", ")}</b>
            </span>
          )}
        </div>
        <div className="row" style={{ gap: 8, marginTop: 2 }}>
          {option !== null && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => onPatchP({ shuttle: option })}
            >
              {option > 0 ? `Áp dụng dời xe +${option}p` : "Trở về giờ xe gốc"} <ArrowRight size={14} />
            </Button>
          )}
          {minGrant !== null && minGrant > 0 && c.grant + minGrant <= 1000000000 && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => onChangeCash({ ...c, grant: c.grant + minGrant })}
            >
              Áp dụng hỗ trợ +{money(minGrant)} <ArrowRight size={14} />
            </Button>
          )}
          {job.missing.length > 0 && !next && (
            <Button type="button" size="sm" disabled={busy} onClick={onAddSkills}>
              <Sparkles size={14} />
              {busy ? "Đang tính…" : "Thử bổ sung kỹ năng còn thiếu"}
            </Button>
          )}
        </div>
      </div>

      <small>Thử từng 5 phút, từ 0 đến 120 phút. Chỉ xét ca làm và chuyến xe còn sức chứa, chưa xét lớp học hay phân bổ theo nhóm. Chi phí dời lịch chưa được tính.</small>
      {/* Interactive What If controls */}
      <div className={s.fields}>
        <label>
          Ngân sách sẵn có (₫)
          <input
            type="number"
            min={0}
            max={1000000000}
            step={250000}
            value={c.reserve}
            onChange={(e) =>
              onChangeCash({ ...c, reserve: clampInt(e.target.value, 0, 1000000000) })
            }
          />
        </label>
        <label>
          Hỗ trợ học phí (₫)
          <input
            type="number"
            min={0}
            max={1000000000}
            step={250000}
            value={c.grant}
            onChange={(e) =>
              onChangeCash({ ...c, grant: clampInt(e.target.value, 0, 1000000000) })
            }
          />
        </label>
        <label>
          Thu nhập kỳ vọng (₫)
          <input
            type="number"
            min={0}
            max={1000000000}
            step={500000}
            value={c.expected ?? ""}
            onChange={(e) =>
              onChangeCash({
                ...c,
                expected: e.target.value === "" ? null : clampInt(e.target.value, 0, 1000000000),
              })
            }
          />
        </label>
        <label>
          Thời gian học (tuần)
          <input
            type="number"
            min={0}
            max={1000}
            value={p.weeks}
            onChange={(e) => {
              onPatchP({ weeks: clampInt(e.target.value, 0, 1000) });
            }}
          />
        </label>
        <label>
          Dời giờ học (phút)
          <input type="number" min={-60} max={90} step={5} disabled={!p.weeks}
            value={p.delay} onChange={(e) => onPatchP({delay: clampInt(e.target.value, -60, 90)})}/>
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
                shuttle: clampInt(e.target.value, -60, 120),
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
            {!["420-900","840-1320","1320-360"].includes(`${p.start}-${p.end}`) && <option value={`${p.start}-${p.end}`}>{clock(p.start)} – {clock(p.end)}</option>}
            <option value="420-900">Ca sáng (07:00 – 15:00)</option>
            <option value="840-1320">Ca chiều (14:00 – 22:00)</option>
            <option value="1320-360">Ca đêm (22:00 – 06:00 +1)</option>
          </select>
        </label>
        <label>Đến điểm đón
          <select aria-label="Đến điểm đón" value={p.walk===0?"pickup":"walk"} onChange={e=>onPatchP({walk:e.target.value==="pickup"?0:baselineP.walk})}>
            <option value="walk">Đi bộ từ nhà</option>
            <option value="pickup">Được đón tại nhà</option>
          </select>
        </label>
        {p.walk>0 && <label>Đi bộ đến điểm đón (phút)
          <input type="number" min={1} max={60} value={p.walk} onChange={e=>onPatchP({walk:clampInt(e.target.value, 1, 60, 1)})}/>
        </label>}
        <label>Tổng tiền đi lại mỗi lượt (₫)
          <input type="number" min={0} max={100000} value={p.fare} onChange={e=>onPatchP({fare:clampInt(e.target.value, 0, 100000)})}/>
        </label>
      </div>
      <p className={s.note}>Bạn có thể tự đổi mức dự phòng, chọn kỹ năng cần học và tính lại tiền đi lại. Muốn đổi ca, lịch lớp, giờ xe hoặc xin hỗ trợ, hãy trao đổi với doanh nghiệp, trường, đơn vị vận tải hoặc địa phương. Đón tại nhà giả định 0 phút đi bộ ở đầu nhà. Nhập tổng tiền một lượt, kể cả phụ phí. Mô hình chỉ có tuyến xe chung.</p>

      <div className={s.beforeAfter}>
        <div className={s.baCard} data-state={before.ok ? "ok" : "bad"}>
          <span className={s.baTag}>TRƯỚC THAY ĐỔI (Gốc)</span>
          <strong>{job.score}/100 điểm · {before.text}</strong>
          <small>{before.reasons.join(" · ")}</small>
          <small>Chi phí sau hỗ trợ {money(beforeCash.cost)} · {payback(beforeCash)}</small>
          <small>Quỹ nhóm có thể hỗ trợ {baseline?.methods[2].both ?? "—"}/12 suất.</small>
        </div>
        <div className={s.baArrow} aria-hidden="true">→</div>
        <div className={s.baCard} data-state={after.ok ? "ok" : "bad"}>
          <span className={s.baTag}>SAU THAY ĐỔI (Đang thử)</span>
          <strong>{(next ?? job).score}/100 điểm · {after.text}</strong>
          <small>{after.reasons.join(" · ")}</small>
          <small>Chi phí sau hỗ trợ {money(afterCash.cost)} · {payback(afterCash)}</small>
          <small>Quỹ nhóm có thể hỗ trợ {item?.methods[2].both ?? "—"}/12 suất.</small>
        </div>
      </div>
      {!!resolved.length && <p className={s.resolved} role="status">Đã gỡ trong mô phỏng · {resolved.join(" · ")}</p>}
      <p>{item && !item.work.reason && p.bus > 0 && "Đã có lịch xe đi và về sau ca. "}{costChange(difference)}. Phân bổ cho nhóm là mô phỏng riêng, không đảm bảo suất cho cá nhân.</p>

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
