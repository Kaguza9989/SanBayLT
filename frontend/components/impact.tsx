"use client";

import { useApp } from "@/lib/client";
import { money, number, type Sim } from "@/lib/types";
import s from "./impact.module.css";

function signed(value: number, format = number) {
  return (value > 0 ? "+" : "") + format(value);
}

export function Impact({ data }: { data: Sim }) {
  const { t } = useApp();
  const greedy = data.methods.find((m) => m.id === "greedy");
  const plan = data.methods.find((m) => m.id === "cp_sat");
  if (!greedy || !plan) return null;
  const diff = data.vs_greedy;
  const cost = (m: typeof greedy) => (m.trained ? money(m.avg_cost) : "—");
  const fit = (m: typeof greedy) =>
    m.skill_fit_pct == null ? "—" : number(m.skill_fit_pct) + "%";
  const rows = [
    [
      t("Suất học (người)", "Learners"),
      number(greedy.trained),
      number(plan.trained),
      signed(diff.trained),
    ],
    [
      t("Vị trí dự kiến đáp ứng", "Projected openings covered"),
      number(greedy.expected),
      number(plan.expected),
      signed(diff.expected),
    ],
    [
      t("Kỹ năng đã có trước học", "Prior skill fit"),
      fit(greedy),
      fit(plan),
      diff.skill_fit_pct == null
        ? "—"
        : signed(diff.skill_fit_pct) + t(" đpt", " pp"),
    ],
    [
      t("Chi phí / người", "Cost per person"),
      cost(greedy),
      cost(plan),
      diff.avg_cost == null ? "—" : signed(diff.avg_cost, money),
    ],
    [
      t("Tổng chi", "Total spent"),
      money(greedy.spent),
      money(plan.spent),
      signed(diff.spent, money),
    ],
  ];
  const alternative =
    data.status === "FALLBACK" ? t("Dự phòng", "Fallback") : "CP-SAT";
  return (
    <section
      id="impact"
      tabIndex={-1}
      className={s.impact}
      aria-labelledby="impact-title"
    >
      <div className={s.heading}>
        <h3 id="impact-title">
          {t("Cùng ngân sách", "Same budget")} · {money(data.budget)}
        </h3>
        <span>
          {number(data.population)} {t("hồ sơ giả lập", "synthetic profiles")} ·{" "}
          {number(data.demand)} {t("vị trí", "openings")}
        </span>
      </div>
      <div
        className={s.delta}
        role="group"
        aria-label={t("Số suất học", "Training places")}
      >
        <div>
          <span>{t("Tham lam", "Greedy")}</span>
          <b className="readout" key={greedy.trained}>
            {number(greedy.trained)}
          </b>
        </div>
        <div>
          <span>{alternative}</span>
          <b className="readout" key={plan.trained}>
            {number(plan.trained)}
          </b>
        </div>
        <div>
          <span>{t("Chênh lệch", "Difference")}</span>
          <b className="readout" key={diff.trained}>
            {signed(diff.trained)}
          </b>
        </div>
      </div>
      <p className={s.conclusion}>
        {alternative}{" "}
        {diff.trained === 0
          ? t(
              "và cách ưu tiên chi phí thấp bố trí cùng số suất học.",
              "ties the low-cost-first method for training places.",
            )
          : t(
              "bố trí " +
                (diff.trained > 0 ? "thêm " : "ít hơn ") +
                number(Math.abs(diff.trained)) +
                " suất học so với cách ưu tiên chi phí thấp.",
              "allocates " +
                number(Math.abs(diff.trained)) +
                (diff.trained > 0 ? " more" : " fewer") +
                " places than low-cost-first.",
            )}
      </p>
      <table className={s.pair}>
        <thead>
          <tr>
            <th scope="col">{t("Chỉ số", "Metric")}</th>
            <th scope="col">{t("Tham lam", "Greedy")}</th>
            <th scope="col">{alternative}</th>
            <th scope="col">{t("Chênh lệch", "Difference")}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, a, b, d]) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              <td>{a}</td>
              <td>{b}</td>
              <td>{d}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <small>
        {t("Giả định hoàn thành", "Assumed completion")} {data.completion_pct}%.{" "}
        {t(
          "Số vị trí chỉ xét kỹ năng. Chưa có dữ liệu tuyển dụng thực tế. Tỷ lệ kỹ năng bắt buộc đã có là trung bình của nhóm được chọn. Đpt là điểm phần trăm.",
          "Coverage only considers skills, not employment. Prior fit is the mean share of required skills already held by selected learners. pp means percentage points.",
        )}
      </small>
      <details>
        <summary>
          {t("Cách đối chiếu và giới hạn", "Comparison and limits")}
        </summary>
        <p>
          {t(
            "Cả hai cùng dùng các hồ sơ, lớp, lịch học, nhu cầu và trần chi. Thuật toán tham lam xếp lộ trình theo học phí rồi thời lượng. CP-SAT xét đồng thời các phương án để tăng số người được học. Lấy kết quả phương án đề xuất trừ kết quả tham lam để tính chênh lệch. Hai cách có thể chọn các nhóm khác nhau.",
            "The same profiles, courses, schedules, openings and budget apply. Greedy takes cheaper then shorter plans first. CP-SAT jointly allocates places. Differences subtract greedy from the second method. Selected groups may differ.",
          )}
        </p>
        <p>
          {t("Hạt giống", "Seed")} {data.seed} · {data.status} ·{" "}
          {data.count_proven
            ? t(
                "Đã chứng minh tối đa số người trong mô hình.",
                "Maximum headcount proven.",
              )
            : t(
                "Chưa chứng minh tối đa số người.",
                "Maximum headcount unproven.",
              )}
        </p>
      </details>
    </section>
  );
}
