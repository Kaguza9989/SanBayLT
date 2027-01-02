"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BookmarkCheck,
  CheckCircle2,
  ClipboardCheck,
  GripVertical,
  Info,
  RotateCcw,
  Sparkles,
  XCircle,
} from "lucide-react";
import { Heading } from "@/components/common";
import { Button } from "@/components/ui/button";
import { useApp } from "@/lib/client";
import {
  SKILL_LABEL_MAP,
  type SkillId,
} from "@/lib/data/dongnai-ecosystem";
import {
  CABIN_VARIANTS,
  CATERING_VARIANTS,
  DISPATCH_VARIANTS,
  LANDSCAPE_VARIANTS,
  PASSENGER_VARIANTS,
  PRACTICE_TRACKS,
  WAREHOUSE_VARIANTS,
  type PracticeTrackId,
} from "@/lib/data/practice-scenarios";
import { useTerraWingStore } from "@/lib/store";
import { money } from "@/lib/types";

type EvalSummary = {
  score: number;
  maxScore: number;
  percent: number;
  demonstratedSkills: SkillId[];
  skillsToPractice: string[];
  explanations: Array<{ ok: boolean; text: string }>;
};

export default function PracticePage() {
  const { t, notice } = useApp();
  const { state, savePracticeResult } = useTerraWingStore();

  const [trackId, setTrackId] = useState<PracticeTrackId>("warehouse");
  const [variant, setVariant] = useState<number>(0);
  const [result, setResult] = useState<EvalSummary | null>(null);

  // Interactive states per track
  const [whSelected, setWhSelected] = useState<string[]>([]);
  const [paxAnswers, setPaxAnswers] = useState<Record<string, string>>({});
  const [catSelected, setCatSelected] = useState<string[]>([]);
  const [cabinOrder, setCabinOrder] = useState<string[]>(
    CABIN_VARIANTS[0].initialOrder,
  );
  const [cabinMissed, setCabinMissed] = useState<string[]>([]);
  const [landSelected, setLandSelected] = useState<string[]>([]);
  const [dispatchOrder, setDispatchOrder] = useState<string[]>(
    DISPATCH_VARIANTS[0].map((d) => d.id),
  );
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  const reorderByDrop = (
    list: string[],
    sourceId: string,
    targetId: string,
    setter: (v: string[]) => void,
  ) => {
    const fromIdx = list.indexOf(sourceId);
    const toIdx = list.indexOf(targetId);
    if (fromIdx < 0 || toIdx < 0 || fromIdx === toIdx) return;
    const copy = [...list];
    const [moved] = copy.splice(fromIdx, 1);
    copy.splice(toIdx, 0, moved);
    setter(copy);
  };

  // Read optional ?track=... query parameter
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("track");
    if (
      q &&
      PRACTICE_TRACKS.some((tr) => tr.id === q)
    ) {
      const raf = window.requestAnimationFrame(() =>
        setTrackId(q as PracticeTrackId),
      );
      return () => window.cancelAnimationFrame(raf);
    }
  }, []);

  const activeTrack =
    PRACTICE_TRACKS.find((tr) => tr.id === trackId) ?? PRACTICE_TRACKS[0];

  const resetInteraction = (nextTrack: PracticeTrackId, nextVariant: number) => {
    setResult(null);
    setWhSelected([]);
    setPaxAnswers({});
    setCatSelected([]);
    const cab = CABIN_VARIANTS[nextVariant % CABIN_VARIANTS.length];
    setCabinOrder([...cab.initialOrder]);
    setCabinMissed([]);
    setLandSelected([]);
    const disp = DISPATCH_VARIANTS[nextVariant % DISPATCH_VARIANTS.length];
    setDispatchOrder(disp.map((d) => d.id));
    setTrackId(nextTrack);
    setVariant(nextVariant);
  };

  const toggleItem = (list: string[], id: string, setter: (v: string[]) => void) => {
    setter(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  };

  const moveItem = (
    list: string[],
    idx: number,
    delta: -1 | 1,
    setter: (v: string[]) => void,
  ) => {
    const nextIdx = idx + delta;
    if (nextIdx < 0 || nextIdx >= list.length) return;
    const copy = [...list];
    const [item] = copy.splice(idx, 1);
    copy.splice(nextIdx, 0, item);
    setter(copy);
  };

  const evaluateCurrent = () => {
    let score = 0;
    let maxScore = 0;
    const explanations: Array<{ ok: boolean; text: string }> = [];

    if (trackId === "warehouse") {
      const rows = WAREHOUSE_VARIANTS[variant % WAREHOUSE_VARIANTS.length];
      maxScore = rows.length;
      for (const row of rows) {
        const picked = whSelected.includes(row.id);
        const ok = picked === row.isError;
        if (ok) score++;
        explanations.push({
          ok,
          text: `${row.itemName} (${row.slipCode}): ${row.reason}`,
        });
      }
    } else if (trackId === "passenger") {
      const steps = PASSENGER_VARIANTS[variant % PASSENGER_VARIANTS.length];
      maxScore = steps.length;
      for (const st of steps) {
        const chosenId = paxAnswers[st.id];
        const chosen = st.options.find((o) => o.id === chosenId);
        const correctOpt = st.options.find((o) => o.correct);
        const ok = Boolean(chosen?.correct);
        if (ok) score++;
        explanations.push({
          ok,
          text: chosen
            ? `${chosen.feedback}`
            : `Chưa chọn phương án. Gợi ý phù hợp: "${correctOpt?.text}"`,
        });
      }
    } else if (trackId === "catering") {
      const trays = CATERING_VARIANTS[variant % CATERING_VARIANTS.length];
      maxScore = trays.length;
      for (const tr of trays) {
        const picked = catSelected.includes(tr.id);
        const ok = picked === tr.isDefect;
        if (ok) score++;
        explanations.push({
          ok,
          text: `${tr.seat} (${tr.orderSpec}): ${tr.reason}`,
        });
      }
    } else if (trackId === "cabin") {
      const data = CABIN_VARIANTS[variant % CABIN_VARIANTS.length];
      maxScore = data.correctOrder.length + data.zones.length;
      data.correctOrder.forEach((step, idx) => {
        const ok = cabinOrder[idx] === step.id;
        if (ok) score++;
        explanations.push({
          ok,
          text: `Bước ${idx + 1} chuẩn: ${step.label}`,
        });
      });
      for (const z of data.zones) {
        const picked = cabinMissed.includes(z.id);
        const ok = picked === z.isMissed;
        if (ok) score++;
        explanations.push({
          ok,
          text: `${z.label}: ${z.reason}`,
        });
      }
    } else if (trackId === "landscape") {
      const data = LANDSCAPE_VARIANTS[variant % LANDSCAPE_VARIANTS.length];
      const chosenTasks = data.tasks.filter((tk) => landSelected.includes(tk.id));
      const totalCost = chosenTasks.reduce((s, tk) => s + tk.costK, 0);
      const totalHrs = chosenTasks.reduce((s, tk) => s + tk.hours, 0);
      const withinBudget = totalCost <= data.budgetK && totalHrs <= data.maxHours;
      maxScore = data.tasks.length + 1;
      if (withinBudget) score++;
      explanations.push({
        ok: withinBudget,
        text: withinBudget
          ? `Kế hoạch nằm gọn trong giới hạn (${totalCost}/${data.budgetK} nghìn ₫ và ${totalHrs}/${data.maxHours} giờ công).`
          : `Vượt định mức (${totalCost}/${data.budgetK} nghìn ₫, ${totalHrs}/${data.maxHours} giờ công) — cần bỏ hạng mục chưa khẩn cấp.`,
      });
      for (const tk of data.tasks) {
        const picked = landSelected.includes(tk.id);
        const ok = picked === tk.mandatory;
        if (ok) score++;
        explanations.push({
          ok,
          text: `${tk.zone} (${tk.costK}k, ${tk.hours}g): ${tk.reason}`,
        });
      }
    } else if (trackId === "dispatch") {
      const orders = DISPATCH_VARIANTS[variant % DISPATCH_VARIANTS.length];
      maxScore = orders.length;
      const byId = Object.fromEntries(orders.map((o) => [o.id, o]));
      dispatchOrder.forEach((id, idx) => {
        const ord = byId[id];
        if (!ord) return;
        const ok = ord.idealRank === idx + 1;
        if (ok) score++;
        explanations.push({
          ok,
          text: `Vị trí #${idx + 1} (${ord.code} · cut-off ${ord.cutoff}): ${ord.reason}`,
        });
      });
    }

    const percent = Math.round((score / Math.max(1, maxScore)) * 100);
    const demonstratedSkills: SkillId[] =
      percent >= 65 ? activeTrack.skillsTested : activeTrack.skillsTested.slice(0, 1);
    const skillsToPractice =
      percent >= 90
        ? ["Thực hành thêm trên thiết bị/hồ sơ thực tế tại cơ sở đào tạo nghề"]
        : activeTrack.skillsToPracticeFallback;

    setResult({
      score,
      maxScore,
      percent,
      demonstratedSkills,
      skillsToPractice,
      explanations,
    });
  };

  const handleSaveToProfile = () => {
    if (!result) return;
    savePracticeResult({
      trackId: activeTrack.id,
      trackTitle: activeTrack.shortTitle,
      variantIndex: variant,
      score: result.score,
      maxScore: result.maxScore,
      percent: result.percent,
      demonstratedSkills: result.demonstratedSkills,
      skillsToPractice: result.skillsToPractice,
      completedAt: new Date().toLocaleDateString("vi-VN"),
    });
    notice(
      t(
        `Đã lưu kết quả thử nghề "${activeTrack.shortTitle}" (${result.percent}%) vào Hồ sơ cá nhân!`,
        `Saved practice trial "${activeTrack.shortTitle}" (${result.percent}%) to your profile!`,
      ),
    );
  };

  const whRows = WAREHOUSE_VARIANTS[variant % WAREHOUSE_VARIANTS.length];
  const paxSteps = PASSENGER_VARIANTS[variant % PASSENGER_VARIANTS.length];
  const catTrays = CATERING_VARIANTS[variant % CATERING_VARIANTS.length];
  const cabData = CABIN_VARIANTS[variant % CABIN_VARIANTS.length];
  const landData = LANDSCAPE_VARIANTS[variant % LANDSCAPE_VARIANTS.length];
  const dispOrders = DISPATCH_VARIANTS[variant % DISPATCH_VARIANTS.length];
  const dispById = Object.fromEntries(dispOrders.map((o) => [o.id, o]));
  const cabStepById = Object.fromEntries(cabData.correctOrder.map((s) => [s.id, s]));

  const landCost = landData.tasks
    .filter((tk) => landSelected.includes(tk.id))
    .reduce((s, tk) => s + tk.costK, 0);
  const landHrs = landData.tasks
    .filter((tk) => landSelected.includes(tk.id))
    .reduce((s, tk) => s + tk.hours, 0);

  const relatedCourses = state.courses.filter((c) =>
    activeTrack.relatedCourseIds.includes(c.id),
  );

  return (
    <div className="stack">
      <Heading
        badge={t("Trải nghiệm trước khi học", "Try Before You Train")}
        title={t(
          "Thử nghề thực tế 60–120 giây trước khi đăng ký học",
          "Try 60–120s Real Work Tasks Before Enrolling",
        )}
        lead={t(
          "Chọn 1 trong 6 công việc phổ biến quanh sân bay Long Thành để tự tay làm thử thao tác thực tế, biết mình hợp phần nào và cần luyện thêm gì trước khi bỏ tiền học nghề.",
          "Try hands-on mini-tasks across 6 airport-area tracks using keyboard or touch before committing to tuition.",
        )}
      >
        <Button size="sm" variant="outline" asChild>
          <Link prefetch={false} href="/profile">
            {t("Xem Hồ sơ & Kế hoạch cá nhân", "View My Profile")} ({state.practiceResults.length}/6)
          </Link>
        </Button>
      </Heading>

      {/* 6 Track Selector */}
      <div
        className="persona-grid"
        style={{ gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", marginTop: 0 }}
        role="tablist"
        aria-label={t("Chọn 1 trong 6 nhóm thử nghề", "Select 1 of 6 practice tracks")}
      >
        {PRACTICE_TRACKS.map((tr) => {
          const saved = state.practiceResults.find((r) => r.trackId === tr.id);
          return (
            <button
              key={tr.id}
              type="button"
              role="tab"
              aria-selected={trackId === tr.id}
              className="persona-card"
              onClick={() => resetInteraction(tr.id, 0)}
            >
              <div className="between" style={{ width: "100%" }}>
                <strong>{tr.shortTitle}</strong>
                {saved ? (
                  <span className="tag ok">{saved.percent}%</span>
                ) : (
                  <span className="tag">{tr.durationLabel}</span>
                )}
              </div>
              <small>{tr.summary}</small>
            </button>
          );
        })}
      </div>

      {/* Active Interactive Simulator Panel */}
      <section className="panel stack">
        <div className="between">
          <div>
            <h2>{activeTrack.title}</h2>
            <p>{activeTrack.summary}</p>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => resetInteraction(trackId, variant + 1)}
          >
            <RotateCcw size={15} />
            {t("Đổi bộ dữ liệu khác", "Try Another Dataset")} (#{(variant % 2) + 1})
          </Button>
        </div>

        {/* TRACK 1: WAREHOUSE DISCREPANCY TABLE */}
        {trackId === "warehouse" && (
          <div className="stack">
            <p style={{ fontWeight: 600 }}>
              {t(
                "Hướng dẫn: Đối chiếu cột Phiếu nhập kho và Hàng thực tế. Bấm chọn (hoặc Space/Enter) vào những dòng bị SAI MÃ hoặc THIẾU SỐ LƯỢNG:",
                "Click or press Enter on rows with SKU mismatches or quantity shortages:",
              )}
            </p>
            <div className="table">
              <table>
                <thead>
                  <tr>
                    <th>{t("Đánh dấu lỗi", "Flag")}</th>
                    <th>{t("Tên hàng hóa", "Item")}</th>
                    <th>{t("Mã trên phiếu", "Slip SKU")}</th>
                    <th>{t("Mã quét thực tế", "Scanned SKU")}</th>
                    <th>{t("SL phiếu", "Slip Qty")}</th>
                    <th>{t("SL thực nhận", "Actual Qty")}</th>
                  </tr>
                </thead>
                <tbody>
                  {whRows.map((row) => {
                    const checked = whSelected.includes(row.id);
                    return (
                      <tr
                        key={row.id}
                        style={{
                          background: checked ? "var(--peach)" : undefined,
                          cursor: "pointer",
                        }}
                        onClick={() => toggleItem(whSelected, row.id, setWhSelected)}
                      >
                        <td>
                          <input
                            type="checkbox"
                            checked={checked}
                            aria-label={`Đánh dấu lỗi dòng ${row.itemName}`}
                            onChange={() =>
                              toggleItem(whSelected, row.id, setWhSelected)
                            }
                            onClick={(e) => e.stopPropagation()}
                          />
                        </td>
                        <td><strong>{row.itemName}</strong></td>
                        <td><code>{row.slipCode}</code></td>
                        <td><code>{row.actualCode}</code></td>
                        <td>{row.slipQty}</td>
                        <td><strong>{row.actualQty}</strong></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TRACK 2: PASSENGER SERVICE SCENARIOS */}
        {trackId === "passenger" && (
          <div className="stack">
            {paxSteps.map((step, i) => (
              <div key={step.id} className="callout">
                <strong>
                  {t("Tình huống", "Situation")} {i + 1}: {step.situation}
                </strong>
                <div className="stack" style={{ gap: 8, marginTop: 6 }}>
                  {step.options.map((opt) => {
                    const active = paxAnswers[step.id] === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={active}
                        className="skill-chip"
                        onClick={() =>
                          setPaxAnswers((prev) => ({ ...prev, [step.id]: opt.id }))
                        }
                      >
                        <span>
                          {active ? "✓ " : ""}
                          {opt.text}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TRACK 3: IN-FLIGHT CATERING TRAY INSPECTION */}
        {trackId === "catering" && (
          <div className="stack">
            <p style={{ fontWeight: 600 }}>
              {t(
                "Hướng dẫn: Bấm chọn trực tiếp các khay KHÔNG ĐẠT chuẩn (sai nhãn dị ứng, rách tem/nhiệt độ cao hoặc thiếu suất):",
                "Click every meal tray that FAILS allergen, seal/temp, or quantity rules:",
              )}
            </p>
            <div className="grid2">
              {catTrays.map((tr) => {
                const picked = catSelected.includes(tr.id);
                return (
                  <button
                    key={tr.id}
                    type="button"
                    aria-pressed={picked}
                    className="skill-chip"
                    style={{
                      borderColor: picked ? "var(--orange)" : undefined,
                      background: picked ? "var(--peach)" : undefined,
                    }}
                    onClick={() => toggleItem(catSelected, tr.id, setCatSelected)}
                  >
                    <div className="between" style={{ width: "100%" }}>
                      <strong>{tr.seat}</strong>
                      <span className="tag">{picked ? "Đã đánh dấu LỖI" : "Bấm nếu lỗi"}</span>
                    </div>
                    <small><b>Đơn yêu cầu:</b> {tr.orderSpec}</small>
                    <small><b>Nhãn trên khay:</b> {tr.trayLabel}</small>
                    <small><b>Số lượng:</b> {tr.qty} · <b>Bảo quản:</b> {tr.tempAndSeal}</small>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* TRACK 4: CABIN TURNAROUND ORDER + FOD ZONE GRID */}
        {trackId === "cabin" && (
          <div className="grid2">
            <div className="callout">
              <h3>{t("Phần A: Sắp xếp đúng thứ tự 4 bước chuẩn bị khoang", "Part A: Order the 4 Cabin Turnaround Steps")}</h3>
              <small>{t("Kéo thả từng bước hoặc dùng nút Lên / Xuống (hỗ trợ chuột, cảm ứng và bàn phím).", "Drag & drop or use Up / Down buttons (mouse, touch & keyboard).")}</small>
              <div className="stack" style={{ gap: 8, marginTop: 6 }}>
                {cabinOrder.map((id, idx) => (
                  <div
                    key={id}
                    draggable
                    onDragStart={(e) => {
                      setDraggingId(id);
                      e.dataTransfer.effectAllowed = "move";
                      e.dataTransfer.setData("text/plain", id);
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      if (dragOverId !== id) setDragOverId(id);
                    }}
                    onDragLeave={() => {
                      if (dragOverId === id) setDragOverId(null);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      const src = draggingId || e.dataTransfer.getData("text/plain");
                      if (src) reorderByDrop(cabinOrder, src, id, setCabinOrder);
                      setDraggingId(null);
                      setDragOverId(null);
                    }}
                    onDragEnd={() => {
                      setDraggingId(null);
                      setDragOverId(null);
                    }}
                    className="between"
                    style={{
                      padding: "10px 12px",
                      borderRadius: 9,
                      background: dragOverId === id ? "var(--mint)" : "var(--paper)",
                      border:
                        dragOverId === id
                          ? "1.5px dashed var(--green)"
                          : "1px solid var(--line)",
                      opacity: draggingId === id ? 0.6 : 1,
                      cursor: "grab",
                      flexWrap: "nowrap",
                    }}
                  >
                    <span className="row" style={{ gap: 6, flexWrap: "nowrap" }}>
                      <GripVertical size={15} aria-hidden="true" style={{ color: "var(--muted)", flexShrink: 0 }} />
                      <span>
                        <b>#{idx + 1}.</b> {cabStepById[id]?.label}
                      </span>
                    </span>
                    <div className="row" style={{ gap: 4, flexWrap: "nowrap" }}>
                      <Button
                        type="button"
                        size="icon"
                        variant="outline"
                        disabled={idx === 0}
                        aria-label={`Đưa bước ${idx + 1} lên trên`}
                        onClick={() => moveItem(cabinOrder, idx, -1, setCabinOrder)}
                      >
                        <ArrowUp size={15} />
                      </Button>
                      <Button
                        type="button"
                        size="icon"
                        variant="outline"
                        disabled={idx === cabinOrder.length - 1}
                        aria-label={`Đưa bước ${idx + 1} xuống dưới`}
                        onClick={() => moveItem(cabinOrder, idx, 1, setCabinOrder)}
                      >
                        <ArrowDown size={15} />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="callout">
              <h3>{t("Phần B: Bấm chọn các vị trí còn sót FOD / chưa xong", "Part B: Flag Incomplete Cabin Zones")}</h3>
              <div className="stack" style={{ gap: 8, marginTop: 6 }}>
                {cabData.zones.map((z) => {
                  const picked = cabinMissed.includes(z.id);
                  return (
                    <button
                      key={z.id}
                      type="button"
                      aria-pressed={picked}
                      className="skill-chip"
                      style={{
                        borderColor: picked ? "var(--orange)" : undefined,
                        background: picked ? "var(--peach)" : undefined,
                      }}
                      onClick={() => toggleItem(cabinMissed, z.id, setCabinMissed)}
                    >
                      <strong>
                        {picked ? "⚠ " : ""}
                        {z.label}
                      </strong>
                      <small>{z.note}</small>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TRACK 5: AEROTROPOLIS LANDSCAPE RESOURCE & BUDGET PLANNER */}
        {trackId === "landscape" && (
          <div className="stack">
            <div className="metrics" style={{ boxShadow: "none" }}>
              <div className={`metric ${landCost > landData.budgetK ? "metric-orange" : "metric-green"}`}>
                <span>{t("Ngân sách đã dùng / Giới hạn", "Budget Used / Cap")}</span>
                <strong>{landCost}k / {landData.budgetK}k ₫</strong>
                <small>{landCost > landData.budgetK ? "Đang vượt ngân sách!" : "Trong giới hạn an toàn"}</small>
              </div>
              <div className={`metric ${landHrs > landData.maxHours ? "metric-orange" : "metric-blue"}`}>
                <span>{t("Giờ công đã phân bổ / Quỹ giờ", "Crew Hours Used / Cap")}</span>
                <strong>{landHrs} / {landData.maxHours} giờ</strong>
                <small>{landHrs > landData.maxHours ? "Vượt quỹ giờ ca làm!" : "Đủ thời gian thực hiện"}</small>
              </div>
            </div>

            <div className="grid2">
              {landData.tasks.map((tk) => {
                const picked = landSelected.includes(tk.id);
                return (
                  <button
                    key={tk.id}
                    type="button"
                    aria-pressed={picked}
                    className="skill-chip"
                    onClick={() => toggleItem(landSelected, tk.id, setLandSelected)}
                  >
                    <div className="between" style={{ width: "100%" }}>
                      <strong>{picked ? "✓ " : ""}{tk.zone}</strong>
                      <span className="tag">{tk.costK}k ₫ · {tk.hours}g</span>
                    </div>
                    <small>{tk.action}</small>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* TRACK 6: CARGO DISPATCH PRIORITY QUEUE */}
        {trackId === "dispatch" && (
          <div className="stack">
            <p style={{ fontWeight: 600 }}>
              {t(
                "Hướng dẫn: Kéo thả hoặc bấm nút Lên / Xuống để sắp xếp 4 đơn hàng từ #1 (giao trước nhất) đến #4 theo giờ đóng cửa (cut-off) và tính chất khẩn cấp/chuỗi lạnh:",
                "Drag & drop or use Up / Down buttons to order the 4 cargo dispatches from #1 (most urgent) to #4:",
              )}
            </p>
            <div className="stack" style={{ gap: 8 }}>
              {dispatchOrder.map((id, idx) => {
                const ord = dispById[id];
                if (!ord) return null;
                return (
                  <div
                    key={id}
                    draggable
                    onDragStart={(e) => {
                      setDraggingId(id);
                      e.dataTransfer.effectAllowed = "move";
                      e.dataTransfer.setData("text/plain", id);
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      if (dragOverId !== id) setDragOverId(id);
                    }}
                    onDragLeave={() => {
                      if (dragOverId === id) setDragOverId(null);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      const src = draggingId || e.dataTransfer.getData("text/plain");
                      if (src) reorderByDrop(dispatchOrder, src, id, setDispatchOrder);
                      setDraggingId(null);
                      setDragOverId(null);
                    }}
                    onDragEnd={() => {
                      setDraggingId(null);
                      setDragOverId(null);
                    }}
                    className="between callout"
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      flexWrap: "nowrap",
                      cursor: "grab",
                      background: dragOverId === id ? "var(--mint)" : undefined,
                      borderColor: dragOverId === id ? "var(--green)" : undefined,
                      opacity: draggingId === id ? 0.6 : 1,
                    }}
                  >
                    <div className="row" style={{ gap: 8, flexWrap: "nowrap", alignItems: "flex-start" }}>
                      <GripVertical size={16} aria-hidden="true" style={{ color: "var(--muted)", marginTop: 3, flexShrink: 0 }} />
                      <div>
                        <span className="tag" style={{ marginRight: 8 }}>
                          Ưu tiên #{idx + 1}
                        </span>
                        <strong>
                          {ord.code} — {ord.cargo}
                        </strong>
                        <small style={{ display: "block", marginTop: 3 }}>
                          Giờ cut-off: <b>{ord.cutoff}</b> · {ord.priorityNote}
                        </small>
                      </div>
                    </div>
                    <div className="row" style={{ gap: 4, flexWrap: "nowrap" }}>
                      <Button
                        type="button"
                        size="icon"
                        variant="outline"
                        disabled={idx === 0}
                        aria-label={`Ưu tiên đơn ${ord.code} lên trên`}
                        onClick={() => moveItem(dispatchOrder, idx, -1, setDispatchOrder)}
                      >
                        <ArrowUp size={15} />
                      </Button>
                      <Button
                        type="button"
                        size="icon"
                        variant="outline"
                        disabled={idx === dispatchOrder.length - 1}
                        aria-label={`Đưa đơn ${ord.code} xuống dưới`}
                        onClick={() => moveItem(dispatchOrder, idx, 1, setDispatchOrder)}
                      >
                        <ArrowDown size={15} />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="between">
          <small>
            <Info size={14} style={{ display: "inline", marginRight: 5 }} />
            {t(
              "Bài thử 60–120 giây giúp bạn trải nghiệm thao tác mẫu — không phải bài thi tuyển và không thay thế chứng chỉ nghề chính thức.",
              "Short experiential preview only — not an official competency exam or vocational certificate.",
            )}
          </small>
          <Button className="big" onClick={evaluateCurrent}>
            <ClipboardCheck size={18} />
            {t("Xem kết quả & Giải thích chi tiết", "Check Results & Explanations")}
          </Button>
        </div>
      </section>

      {/* Evaluation Feedback & Save to Profile */}
      {result && (
        <section className="panel stack" data-testid="practice-result">
          <div className="between">
            <div>
              <span className="eyebrow" style={{ marginBottom: 6 }}>
                <Sparkles size={13} />
                {t("Kết quả bài thử nghề", "Practice Trial Feedback")}
              </span>
              <h2>
                {t("Hoàn thành:", "Score:")} {result.score}/{result.maxScore} ({result.percent}%)
              </h2>
            </div>
            <div className="row">
              <Button onClick={handleSaveToProfile}>
                <BookmarkCheck size={16} />
                {t("Lưu kết quả vào hồ sơ", "Save Result to Profile")}
              </Button>
              <Button
                variant="outline"
                onClick={() => resetInteraction(trackId, variant + 1)}
              >
                <RotateCcw size={15} />
                {t("Thử lại với dữ liệu khác", "Retry with New Data")}
              </Button>
            </div>
          </div>

          <div className="grid2">
            <div className="callout">
              <h3>{t("Kỹ năng bạn vừa thể hiện trong tình huống mẫu", "Skills Demonstrated")}</h3>
              <div className="row" style={{ gap: 6 }}>
                {result.demonstratedSkills.map((sk) => (
                  <span key={sk} className="tag ok">
                    ✓ {SKILL_LABEL_MAP[sk]}
                  </span>
                ))}
              </div>
              <h3 style={{ marginTop: 10 }}>{t("Kỹ năng nên luyện thêm", "Skills to Practice Further")}</h3>
              <ul className="plain-list">
                {result.skillsToPractice.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="callout">
              <h3>{t("Khóa học ngắn hạn liên quan tại Đồng Nai", "Related Short Courses")}</h3>
              {relatedCourses.map((c) => (
                <div key={c.id} style={{ fontSize: "0.87rem" }}>
                  <strong>{c.title}</strong>
                  <small style={{ display: "block" }}>
                    {c.providerName} · ~{c.weeks} tuần · Ước tính {money(c.costVnd)}
                  </small>
                </div>
              ))}
              <div className="row" style={{ marginTop: 8 }}>
                <Button size="sm" variant="outline" asChild>
                  <Link prefetch={false} href="/career">
                    {t("Về Định hướng nghề", "Back to Career Match")}
                  </Link>
                </Button>
                <Button size="sm" asChild>
                  <Link prefetch={false} href="/profile">
                    {t("Mở Kế hoạch chuyển nghề cá nhân", "Open My Action Plan")}{" "}
                    <ArrowRight size={14} />
                  </Link>
                </Button>
              </div>
            </div>
          </div>

          <div className="callout">
            <h3>{t("Giải thích chi tiết từng mục", "Item-by-Item Explanation")}</h3>
            <div className="stack" style={{ gap: 6 }}>
              {result.explanations.map((ex, i) => (
                <div key={i} className="row" style={{ gap: 8, alignItems: "flex-start" }}>
                  {ex.ok ? (
                    <CheckCircle2 size={17} style={{ color: "var(--green)", marginTop: 2 }} />
                  ) : (
                    <XCircle size={17} style={{ color: "var(--red)", marginTop: 2 }} />
                  )}
                  <span style={{ fontSize: "0.88rem" }}>{ex.text}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="note">
            {t(
              "Lưu ý minh bạch: Kết quả một bài thử ngắn không kết luận bạn đủ hay không đủ năng lực làm nghề và không có giá trị thay thế chứng chỉ đào tạo nghề nghiệp chính thức.",
              "Disclaimer: A short practice exercise previews daily tasks only and does not represent formal certification or hiring eligibility.",
            )}
          </div>
        </section>
      )}
    </div>
  );
}
