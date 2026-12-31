"use client";

import { useState } from "react";
import s from "./charts.module.css";
import { useApp, type Translate } from "@/lib/client";
import { number, type Sim } from "@/lib/types";

export function methodName(id: string, t: Translate) {
  if (id === "random") return t("Ngẫu nhiên", "Random");
  if (id === "equal") return t("Đồng đều", "Equal shares");
  if (id === "greedy") return t("Tham lam", "Greedy");
  return "CP-SAT";
}

export function AllocationChart({
  methods,
  metric,
}: {
  methods: Sim["methods"];
  metric: "expected" | "trained";
}) {
  const { t } = useApp();
  const [selected, select] = useState("");
  const [hover, setHover] = useState("");
  const title =
    metric === "trained"
      ? t("Có thể đào tạo", "Training places")
      : t("Dự kiến đạt tiêu chí", "Projected skill gains");
  const rows = methods.map((m) => ({
    id: m.id,
    spent: m.spent,
    label:
      m.status === "FALLBACK" ? t("Dự phòng", "Fallback") : methodName(m.id, t),
    people: m[metric],
    fill: m.id === "cp_sat" ? "var(--green)" : "var(--blue)",
  }));
  const max = Math.max(1, ...rows.map((row) => row.people));
  return (
    <div role="group" aria-label={title} className={s.chart}>
      {rows.map((row) => (
        <button
          type="button"
          key={row.id}
          aria-pressed={selected === row.id}
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse") setHover(row.id);
          }}
          onPointerLeave={() => setHover("")}
          onFocus={() => setHover(row.id)}
          data-tip={(hover || selected) === row.id}
          onClick={() => {
            setHover("");
            select(selected === row.id ? "" : row.id);
          }}
          onBlur={() => {
            select("");
            setHover("");
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              select("");
              setHover("");
            }
          }}
        >
          <span>{row.label}</span>
          <span className={s.track}>
            <span
              style={{
                background: row.fill,
                transform: "scaleX(" + row.people / max + ")",
              }}
            />
          </span>
          <b className="readout" key={row.people}>
            {number(row.people)}
          </b>
          <span className="sr-only">
            {title} · {t("Tổng chi", "Spent")} {number(row.spent)} ₫
          </span>
          <span className={s.tip} aria-hidden="true">
            <strong>{row.label}</strong>
            {title} · {number(row.people)}
            <br />
            {t("Tổng chi", "Spent")} · {number(row.spent)} ₫
          </span>
        </button>
      ))}
      <small>
        {t("Cùng thang đo từ 0 đến ", "Shared scale from 0 to ")}
        {number(max)} · {title}
      </small>
    </div>
  );
}
