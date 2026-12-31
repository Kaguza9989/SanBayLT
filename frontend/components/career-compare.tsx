"use client";
import { useState } from "react";
import { useApp } from "@/lib/client";
import { type Recommendation, money, number } from "@/lib/types";
import { Button } from "./ui/button";
export function CareerCompare({
  jobs,
  active,
  select,
  busy,
}: {
  jobs: Recommendation[];
  active: Recommendation;
  select: (id: string) => void;
  busy: boolean;
}) {
  const { t } = useApp();
  const [second, choose] = useState("");
  const choices = jobs.filter((j) => j.id !== active.id);
  const other = choices.find((j) => j.id === second) || choices[0];
  if (!other) return null;
  const headers = [
    t("Nghề", "Job"),
    t("Điểm / 100", "Score / 100"),
    t("Thiếu bắt buộc", "Required gaps"),
    t("Cần học", "Training"),
    t("Học phí", "Tuition"),
    t("Thời gian", "Duration"),
  ];
  return (
    <details className="panel no-print">
      <summary>{t("So sánh với nghề khác", "Compare another career")}</summary>
      <div className="stack">
        <label>
          {t("Nghề đối chiếu", "Compare with")}
          <select value={other.id} onChange={(e) => choose(e.target.value)}>
            {choices.map((j) => (
              <option key={j.id} value={j.id}>
                {j.title} · {j.area}
              </option>
            ))}
          </select>
        </label>
        <div className="table">
          <table>
            <thead>
              <tr>
                {headers.map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[active, other].map((j) => (
                <tr key={j.id}>
                  <td>
                    <b>{j.title}</b>
                    <br />
                    {j.area}
                  </td>
                  <td>
                    <div style={{ display: "grid", gap: 4, minWidth: 74 }}>
                      <strong>{number(j.score)}</strong>
                      <span
                        aria-hidden="true"
                        style={{
                          display: "block",
                          height: 6,
                          borderRadius: 4,
                          background: "var(--line)",
                          overflow: "hidden",
                        }}
                      >
                        <span
                          style={{
                            display: "block",
                            height: "100%",
                            width: Math.min(100, Math.max(0, j.score)) + "%",
                            background:
                              j.id === active.id
                                ? "var(--chart-1)"
                                : "var(--chart-2)",
                          }}
                        />
                      </span>
                    </div>
                  </td>
                  <td>
                    {[
                      ...j.missing,
                      ...j.missing_certificates.map(
                        (c) => t("Chứng chỉ · ", "Credential · ") + c,
                      ),
                      ...(j.education_met ? [] : [j.education]),
                    ].join(", ") || "—"}
                  </td>
                  <td>
                    {j.plan.feasible
                      ? j.plan.courses.map((c) => c.title).join(" → ") || "—"
                      : t("Chưa đủ khóa học", "Incomplete")}
                  </td>
                  <td>{j.plan.feasible ? money(j.plan.cost) : "—"}</td>
                  <td>
                    {j.plan.feasible
                      ? j.plan.weeks + " " + t("tuần", "weeks")
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Button
          disabled={busy}
          variant="outline"
          onClick={() => {
            choose(active.id);
            select(other.id);
          }}
        >
          {t("Xem đồ thị của", "View graph for")} {other.title}
        </Button>
      </div>
    </details>
  );
}
