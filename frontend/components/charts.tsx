"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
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
  const title =
    metric === "trained"
      ? t("Có thể đào tạo", "Training places")
      : t("Dự kiến đạt tiêu chí", "Projected skill gains");
  const rows = methods.map((m) => ({
    label:
      m.status === "FALLBACK" ? t("Dự phòng", "Fallback") : methodName(m.id, t),
    people: m[metric],
    fill: m.id === "cp_sat" ? "var(--green)" : "var(--blue)",
  }));
  return (
    <div role="group" aria-label={title} style={{ minWidth: 0, width: "100%" }}>
      <ResponsiveContainer
        width="100%"
        height={204}
        minWidth={1}
        initialDimension={{ width: 290, height: 204 }}
      >
        <BarChart
          layout="vertical"
          data={rows}
          margin={{ top: 0, left: 0, bottom: 0, right: 46 }}
          accessibilityLayer
        >
          <CartesianGrid
            horizontal={false}
            strokeDasharray="3 4"
            stroke="var(--line)"
          />
          <XAxis
            type="number"
            allowDecimals={false}
            domain={[0, (n: number) => Math.max(1, n)]}
            tickLine={false}
            axisLine={false}
            tick={{ fill: "var(--muted)", fontSize: 11 }}
            tickFormatter={number}
            minTickGap={20}
            height={23}
          />
          <YAxis
            type="category"
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tick={{ fill: "var(--ink)", fontSize: 12, fontWeight: 500 }}
            width={95}
            tickMargin={10}
          />
          <Tooltip
            cursor={{ fill: "var(--soft)" }}
            contentStyle={{
              background: "var(--paper)",
              borderColor: "var(--line)",
              borderRadius: 9,
              fontSize: 13,
            }}
            itemStyle={{ color: "var(--ink)" }}
            formatter={(value) => [number(Number(value)), title]}
          />
          <Bar
            dataKey="people"
            name={title}
            radius={[0, 5, 5, 0]}
            barSize={21}
            isAnimationActive="auto"
            animationDuration={380}
            animationEasing="ease-out"
          >
            <LabelList
              dataKey="people"
              position="right"
              offset={7}
              fill="var(--ink)"
              fontSize={13}
              fontWeight={700}
              formatter={(value: unknown) => number(Number(value))}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
