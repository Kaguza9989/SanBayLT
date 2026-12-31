"use client";
import { useStill } from "@/lib/motion";
import { useState } from "react";
import Link from "next/link";
import {
  Download,
  Building2,
  SlidersHorizontal,
  ArrowRight,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  Tooltip,
  CartesianGrid,
  XAxis,
  YAxis,
  BarChart,
  Bar,
} from "recharts";
import { useApp, useCatalog, useData } from "@/lib/client";
import {
  education,
  personal,
  type Stat,
  money,
  number,
  type Catalog,
} from "@/lib/types";
import dynamic from "next/dynamic";
import { Heading, Gate, Loading, Metric, Select } from "@/components/common";
import { Button } from "@/components/ui/button";
const GeoMap = dynamic(
  () => import("@/components/geomap").then((m) => m.GeoMap),
  { ssr: false, loading: () => <Loading /> },
);

export default function Dashboard() {
  const { user, t } = useApp(),
    { data, error } = useCatalog();
  if (!user || personal(user.role) || !user.verified)
    return (
      <>
        <Heading
          title={t("Phân tích nhân lực (nội bộ)", "Workforce insights (local)")}
          lead={t(
            "Khu vực phân quyền dành cho tổ chức và quản trị cục bộ.",
            "Role-gated area for local organization and admin accounts.",
          )}
        />
        <Gate />
      </>
    );
  return data ? (
    <Board key={user.id} data={data} />
  ) : (
    <>
      <Heading title={t("Nhân lực đô thị", "Urban workforce")} lead="" />
      <Loading error={error} />
    </>
  );
}
const defaults = {
  area: "",
  sector: "",
  education: "",
  title: "",
  start: "",
  end: "",
};
function Board({ data }: { data: Catalog }) {
  const { t } = useApp(),
    [filters, filter] = useState(defaults),
    [form, set] = useState(defaults);
  const params = new URLSearchParams(filters).toString();
  const {
    data: stat,
    error,
    pending,
  } = useData<Stat>("dashboard?" + params, 0, true);
  const all = t("Tất cả", "All");
  return (
    <>
      <Heading
        title={t("Tổng quan nhân lực", "Workforce intelligence")}
        lead={t(
          "Long Thành · Phân tích tổng hợp trên dữ liệu mô phỏng và bản ghi thử nghiệm.",
          "Long Thành · Aggregates from simulated and test records.",
        )}
      >
        <div className="row">
          <Button asChild variant="outline">
            <Link prefetch={false} href="/workspace">
              <Building2 />
              {t("Quản lý", "Workspace")}
            </Link>
          </Button>
          <Button asChild>
            <Link prefetch={false} href="/simulation">
              {t("Tối ưu đào tạo", "Optimize training")}
              <ArrowRight />
            </Link>
          </Button>
        </div>
      </Heading>
      <div className="stack">
        <details className="panel">
          <summary>
            <SlidersHorizontal className="inline mr-2" size={18} />
            {t("Bộ lọc báo cáo", "Report filters")} ·{" "}
            {Object.values(filters).filter(Boolean).join(" / ") || all}
          </summary>
          <form
            className="fields"
            onSubmit={(e) => {
              e.preventDefault();
              filter(form);
            }}
          >
            <Select
              label={t("Địa phương", "Area")}
              value={form.area}
              all={all}
              change={(area) => set({ ...form, area })}
              options={data.areas.map((a) => a.name)}
            />
            <Select
              label={t("Lĩnh vực", "Sector")}
              value={form.sector}
              all={all}
              change={(sector) => set({ ...form, sector })}
              options={data.sectors}
            />
            <Select
              label={t("Trình độ", "Education")}
              value={form.education}
              all={all}
              change={(education) => set({ ...form, education })}
              options={education}
            />
            <label>
              {t("Tên nghề", "Occupation")}
              <input
                maxLength={120}
                value={form.title}
                onChange={(e) => set({ ...form, title: e.target.value })}
              />
            </label>
            <label>
              {t("Đăng từ ngày", "Posted from")}
              <input
                type="date"
                value={form.start}
                max={form.end}
                onChange={(e) => set({ ...form, start: e.target.value })}
              />
            </label>
            <label>
              {t("Đến ngày", "Until")}
              <input
                type="date"
                value={form.end}
                min={form.start}
                onChange={(e) => set({ ...form, end: e.target.value })}
              />
            </label>
            <Button className="self-end">{t("Áp dụng", "Apply")}</Button>
            <Button
              type="button"
              className="self-end"
              variant="outline"
              onClick={() => {
                set(defaults);
                filter(defaults);
              }}
            >
              {t("Đặt lại", "Reset")}
            </Button>
          </form>
        </details>
        {pending && stat && (
          <p role="status" className="toast">
            {t(
              "Đang cập nhật bộ lọc. Số liệu thuộc lần trước.",
              "Updating filters. Previous results shown.",
            )}
          </p>
        )}
        {stat ? (
          <>
            <section className="metrics">
              <Metric
                label={t("Người lao động", "Workers")}
                value={number(stat.workers)}
                hint={t("Hồ sơ giả lập", "Synthetic profiles")}
              />
              <Metric
                label={t("Cần tuyển", "Openings")}
                value={number(stat.demand)}
                hint={stat.jobs + " " + t("tin trong kỳ", "listings")}
              />
              <Metric
                label={t("Chuyển nghề", "Career changes")}
                value={number(stat.transitions)}
                hint={t("Giả định mô phỏng", "Modeled")}
              />
              <Metric
                label={t("Tốt nghiệp", "Graduates")}
                value={number(stat.graduates)}
                hint={stat.courses + " " + t("khóa học", "courses")}
              />
              <Metric
                label={t("Có việc sau học", "Employed after training")}
                value={number(stat.employed)}
                hint={t("Theo báo cáo lớp", "Reported by program")}
              />
            </section>
            {stat.jobs === 0 && (
              <div className="alert">
                {t(
                  "Không tìm thấy tin theo bộ lọc.",
                  "No listings match these filters.",
                )}
              </div>
            )}
            {stat.jobs > 0 && <Insights data={stat} />}
            <section className="panel stack">
              <div className="between">
                <h2>{t("Hiệu quả chương trình", "Program outcomes")}</h2>
                <div className="row">
                  {["pdf", "xlsx", "csv"].map((ext) => (
                    <Button key={ext} size="sm" variant="outline" asChild>
                      <a
                        aria-disabled={pending}
                        href={
                          pending
                            ? undefined
                            : "/api/dashboard/export/" + ext + "?" + params
                        }
                        download
                      >
                        <Download />
                        {ext.toUpperCase()}
                      </a>
                    </Button>
                  ))}
                </div>
              </div>
              <div className="metrics">
                <Metric
                  label={t("Chi phí đào tạo", "Training spend")}
                  value={money(stat.budget)}
                />
                <Metric
                  label={t("Chi phí / người tốt nghiệp", "Spend per graduate")}
                  value={
                    stat.graduates
                      ? money(Math.round(stat.budget / stat.graduates))
                      : "—"
                  }
                />
                <Metric
                  label={t(
                    "Chi phí / người có việc",
                    "Spend per employed graduate",
                  )}
                  value={
                    stat.employed
                      ? money(Math.round(stat.budget / stat.employed))
                      : "—"
                  }
                />
              </div>
              <small>
                {t(
                  "Các tỷ số chi phí chỉ mang tính mô tả, không chứng minh tác động nhân quả của khóa học.",
                  "These descriptive ratios do not establish a causal effect.",
                )}
              </small>
              <div className="table">
                <table>
                  <thead>
                    <tr>
                      {[
                        t("Khóa học", "Course"),
                        t("Sức chứa", "Seats"),
                        t("Ghi danh", "Enrolled"),
                        t("Tốt nghiệp", "Graduates"),
                        t("Có việc", "Employed"),
                        t("Tổng chi phí", "Total cost"),
                        t("Kỹ năng có nhu cầu", "Skills in demand"),
                      ].map((v) => (
                        <th key={v}>{v}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {stat.programs.map((x, i) => (
                      <tr key={i}>
                        <td>{x.name}</td>
                        <td>{x.capacity}</td>
                        <td>{x.enrolled}</td>
                        <td>{x.graduates}</td>
                        <td>{x.employed}</td>
                        <td>{money(x.cost)}</td>
                        <td>{x.coverage}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        ) : (
          <Loading error={error} />
        )}
      </div>
    </>
  );
}
function Insights({ data }: { data: Stat }) {
  const { t } = useApp(),
    [layer, change] = useState<"demand" | "gap" | "training">("demand");
  const still = useStill();
  const axis = {
      tick: { fill: "var(--muted)", fontSize: 11 },
      axisLine: false,
      tickLine: false,
    },
    tip = {
      backgroundColor: "var(--paper)",
      color: "var(--ink)",
      borderRadius: 10,
      boxShadow: "var(--raised)",
      padding: "12px 16px",
      border: "1px solid var(--line)",
    };
  const label = t("Nhu cầu tuyển", "Hiring demand");
  const layers = {
    demand: label,
    gap: t("Thiếu kỹ năng", "Skill gap"),
    training: t("Cần đào tạo", "Training need"),
  };
  return (
    <>
      <div className="grid2">
        <section className="panel stack">
          <h2>{t("Nhu cầu theo tháng", "Monthly demand")}</h2>
          <small>
            {t(
              "Số chỗ cần tuyển theo tháng đăng tin",
              "Open slots by month of publication",
            )}
          </small>
          <div style={{ height: 295 }}>
            <ResponsiveContainer
              width="100%"
              height="100%"
              initialDimension={{ width: 320, height: 295 }}
            >
              <AreaChart
                data={data.timeline}
                margin={{ left: -24, right: 14, top: 10 }}
              >
                <CartesianGrid stroke="var(--line)" vertical={false} />
                <XAxis
                  dataKey="name"
                  {...axis}
                  tickFormatter={(v) => v.substring(5) + "/" + v.slice(2, 4)}
                />
                <YAxis {...axis} allowDecimals={false} />
                <Tooltip
                  contentStyle={tip}
                  itemStyle={{ color: "var(--chart-1)" }}
                />
                <Area
                  isAnimationActive={!still}
                  animationDuration={420}
                  animationEasing="ease-out"
                  dataKey="demand"
                  name={label}
                  stroke="var(--chart-1)"
                  strokeWidth={3}
                  fill="var(--chart-1)"
                  fillOpacity={0.14}
                  type="monotone"
                  dot={{ r: 3 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="panel stack">
          <h2>{t("Lĩnh vực tuyển dụng", "Demand by sector")}</h2>
          <small>
            {t(
              "Số vị trí còn trống theo nhóm ngành",
              "Vacancies by industry group",
            )}
          </small>
          <div style={{ height: 295 }}>
            <ResponsiveContainer
              width="100%"
              height="100%"
              initialDimension={{ width: 320, height: 295 }}
            >
              <BarChart data={data.sectors} layout="vertical">
                <XAxis type="number" {...axis} allowDecimals={false} />
                <YAxis
                  type="category"
                  {...axis}
                  dataKey="name"
                  width={136}
                  interval={0}
                />
                <Tooltip
                  cursor={{ fill: "var(--soft)" }}
                  contentStyle={tip}
                  itemStyle={{ color: "var(--chart-2)" }}
                />
                <Bar
                  isAnimationActive={!still}
                  animationDuration={420}
                  animationEasing="ease-out"
                  dataKey="demand"
                  name={label}
                  fill="var(--chart-2)"
                  maxBarSize={16}
                  radius={[0, 5, 5, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
      <details className="panel">
        <summary>
          {t(
            "Xem bảng nhu cầu theo tháng và lĩnh vực",
            "View monthly and sector values",
          )}
        </summary>
        <div className="grid2">
          {[data.timeline, data.sectors].map((rows, i) => (
            <table key={i}>
              <thead>
                <tr>
                  <th>{i ? t("Lĩnh vực", "Sector") : t("Tháng", "Month")}</th>
                  <th>{label}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.name}>
                    <td>{row.name}</td>
                    <td>{number(row.demand)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ))}
        </div>
      </details>
      <div className="grid2">
        <section className="panel stack">
          <h2>{t("Phân bố theo địa bàn", "Regional distribution")}</h2>
          <div className="row">
            {(Object.keys(layers) as Array<keyof typeof layers>).map((k) => (
              <Button
                key={k}
                size="sm"
                variant={k === layer ? "default" : "outline"}
                onClick={() => change(k)}
              >
                {layers[k]}
              </Button>
            ))}
          </div>
          <GeoMap
            heat
            points={data.areas.map((a) => ({
              ...a,
              value: a[layer],
              detail: layers[layer] + " · " + a[layer],
            }))}
          />
          <small>
            {t(
              "Vòng tròn lớn và đậm hơn biểu thị giá trị cao hơn trong bộ lọc.",
              "Larger, darker circles indicate higher values within this filter.",
            )}
          </small>
          <details>
            <summary>{t("Số liệu khu vực", "Area data")}</summary>
            {data.areas.map((a) => (
              <p className="between" key={a.name}>
                {a.name}
                <b>{a[layer]}</b>
              </p>
            ))}
          </details>
        </section>
        <section className="panel stack">
          <h2>{t("Khoảng cách kỹ năng", "Skill gaps")}</h2>
          <p>
            {t(
              "Ưu tiên xem xét mở lớp cho kỹ năng có nhu cầu cao hơn nguồn cung.",
              "Consider classes for skills with shortages.",
            )}
          </p>
          <div className="table max-h-[475px]">
            <table>
              <thead>
                <tr>
                  <th>{t("Kỹ năng", "Skill")}</th>
                  <th>{t("Cung", "Supply")}</th>
                  <th>{t("Cầu", "Demand")}</th>
                  <th>{t("Thiếu", "Gap")}</th>
                </tr>
              </thead>
              <tbody>
                {data.skills.map((s) => {
                  const ratio = s.demand > 0 ? Math.min(1, s.gap / s.demand) : 0;
                  return (
                    <tr key={s.name}>
                      <td>
                        <div style={{ display: "grid", gap: 4 }}>
                          <span>{s.name}</span>
                          {s.gap > 0 && (
                            <span
                              aria-hidden="true"
                              style={{
                                display: "block",
                                height: 4,
                                borderRadius: 4,
                                background: "var(--line)",
                                overflow: "hidden",
                                maxWidth: 140,
                              }}
                            >
                              <span
                                style={{
                                  display: "block",
                                  height: "100%",
                                  width: `${Math.round(ratio * 100)}%`,
                                  background: "var(--chart-3)",
                                }}
                              />
                            </span>
                          )}
                        </div>
                      </td>
                      <td>{s.supply}</td>
                      <td>{s.demand}</td>
                      <td>
                        <span className={s.gap ? "tag warn" : "tag ok"}>
                          {s.gap}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </>
  );
}
