"use client";

import { useEffect, useMemo, useState, useRef } from "react";
import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  Database,
  FlaskConical,
  Layers3,
  LoaderCircle,
  MapPinned,
  RotateCcw,
  SlidersHorizontal,
  Table2,
} from "lucide-react";
import { api, useApp } from "@/lib/client";
import { money, number, type Sim, type Stat } from "@/lib/types";
import { Button } from "./ui/button";
import { Loading, Modal } from "./common";
import dynamic from "next/dynamic";
import { AllocationChart, methodName } from "./charts";
const GeoMap = dynamic(() => import("./geomap").then((m) => m.GeoMap), {
  ssr: false,
  loading: () => <Loading />,
});
import s from "./simulation.module.css";
import { Impact } from "./impact";

const scenarios = {
  base: ["Kịch bản cơ sở", "Baseline"],
  airport: ["Sân bay tăng nhu cầu 50%", "Airport demand +50%"],
  budget_cut: ["Giảm ngân sách 30%", "Budget cut by 30%"],
  logistics_double: ["Logistics tăng gấp đôi", "Double logistics demand"],
  logistics_500: ["Logistics thêm 500 vị trí", "500 more logistics jobs"],
  closure: ["Cơ sở B ngừng hoạt động", "School B closes"],
  tech_double: ["Công nghệ tăng gấp đôi", "Double tech demand"],
  language_discount: ["Giảm 50% phí ngoại ngữ", "Language tuition halved"],
  surge: ["Lượt đăng ký tăng 50%", "Enrollment surge +50%"],
} as const;
const tabs = [
  ["compare", "Phương án", "Compare", BarChart3],
  ["map", "Bản đồ", "Map", MapPinned],
  ["sectors", "Ngành nghề", "Sectors", Layers3],
  ["courses", "Lớp học", "Courses", BookOpen],
] as const;
type Tab = (typeof tabs)[number][0];
type Sector = Sim["sectors"][number] & {
  interested_profiles: number;
  profile_gaps: { skill: string; missing: number }[];
};
type Result = Omit<Sim, "sectors" | "courses"> & {
  sectors: Sector[];
  courses: (Sim["courses"][number] & {
    shift: string;
    start_week: number;
    prerequisites: string[];
  })[];
};
const defaults = {
  scenario: "base",
  budget: 1_000_000_000,
  population: 1000,
  tuition_pct: 100,
  demand_pct: 100,
  duration_pct: 100,
  capacity_pct: 100,
  completion_pct: 85,
  course_count: 20,
  sector_demand: {} as Record<string, number>,
};
type Settings = typeof defaults;
type Snapshot = { settings: Settings; data?: Result; error?: string };

function signed(n: number) {
  return (n > 0 ? "+" : "") + number(n);
}

function Range({
  label,
  value,
  min = 50,
  max = 200,
  step = 5,
  caption,
  onChange,
}: {
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  caption?: string;
  onChange: (n: number) => void;
}) {
  const display = caption ?? value + "%";
  return (
    <label className={s.range}>
      <span>
        {label}
        <strong>{display}</strong>
      </span>
      <input
        type="range"
        aria-label={label}
        aria-valuetext={display}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(e.target.valueAsNumber)}
        style={
          {
            "--value": ((value - min) / (max - min)) * 100 + "%",
          } as React.CSSProperties
        }
      />
    </label>
  );
}

function DemandDialog({
  data,
  settings,
  allowImport,
  apply,
  close,
}: {
  data: Result;
  settings: Settings;
  allowImport: boolean;
  apply: (values: Record<string, number>) => void;
  close: () => void;
}) {
  const { t } = useApp();
  const [values, setValues] = useState<Record<string, number | string>>(
    settings.sector_demand,
  );
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function loadDemand() {
    setBusy(true);
    try {
      const source = await api<Stat>("dashboard");
      const grouped = new Map(
        source.sectors.map((item) => [item.name, item.demand]),
      );
      const imported = Object.fromEntries(
        data.sectors.map((sector) => [
          sector.id,
          grouped.get(sector.name) ?? 0,
        ]),
      );
      setValues(imported);
      setMessage(
        t(
          "Đã nạp số vị trí từ báo cáo tổng hợp. Hãy kiểm tra trước khi áp dụng.",
          "Loaded openings from the aggregate dashboard. Review before applying.",
        ),
      );
    } catch (error) {
      setMessage((error as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal title={t("Nhu cầu từng ngành", "Demand by sector")} close={close}>
      <p>
        {t(
          "Nhập số vị trí cơ sở. Hệ số nhu cầu và kịch bản sẽ áp dụng sau bước này.",
          "Set the base number of vacancies before applying the demand multiplier and scenario.",
        )}
      </p>
      {allowImport && (
        <Button variant="outline" disabled={busy} onClick={loadDemand}>
          <Database />
          {t("Nạp từ báo cáo tổng hợp", "Import dashboard data")}
        </Button>
      )}
      {message && (
        <p role="status" className="note">
          {message}
        </p>
      )}
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          apply(
            Object.fromEntries(
              [...data.entries()].map(([id, v]) => [id, Number(v)]),
            ),
          );
          close();
        }}
      >
        <div className="fields">
          {data.sectors.map((item) => (
            <label key={item.id}>
              {item.name}
              <input
                name={item.id}
                type="number"
                min={0}
                max={10000}
                required
                value={values[item.id] ?? item.base_demand}
                onChange={(e) =>
                  setValues({ ...values, [item.id]: e.target.value })
                }
              />
            </label>
          ))}
        </div>
        <div className="between">
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              setValues({});
              setMessage("");
            }}
          >
            <RotateCcw />
            {t("Mặc định", "Defaults")}
          </Button>
          <Button disabled={busy}>{t("Áp dụng", "Apply")}</Button>
        </div>
      </form>
    </Modal>
  );
}

function Controls({
  settings,
  change,
  data,
  demo,
  reset,
  run,
}: {
  settings: Settings;
  change: (value: Partial<Settings>) => void;
  data?: Result;
  demo: boolean;
  reset: () => void;
  run: () => void;
}) {
  const { user, t } = useApp();
  const [dialog, open] = useState(false);
  const { budget } = settings;
  const amount =
    budget >= 1_000_000_000
      ? number(budget / 1_000_000_000) + t(" tỷ ₫", "B VND")
      : number(budget / 1_000_000) + t(" triệu ₫", "M VND");
  return (
    <aside
      className={"panel " + s.controls}
      aria-label={t("Thông số mô phỏng", "Simulation settings")}
    >
      <div className={"between " + s.controlTitle}>
        <h2>
          <SlidersHorizontal size={18} />
          {t("Thông số", "Settings")}
        </h2>
        <button className="link" onClick={reset}>
          <RotateCcw size={15} />
          {t("Đặt lại", "Reset")}
        </button>
      </div>
      <div className={s.controlsGrid}>
        <label>
          {t("Kịch bản", "Scenario")}
          <select
            value={settings.scenario}
            onChange={(e) => change({ scenario: e.target.value })}
          >
            {Object.entries(scenarios).map(([id, [vi, en]]) => (
              <option key={id} value={id}>
                {t(vi, en)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("Người đăng ký", "Registered learners")}
          <select
            value={settings.population}
            onChange={(e) => change({ population: Number(e.target.value) })}
          >
            {[100, 500, 1000, 5000, 10000].map((n) => (
              <option key={n} value={n}>
                {number(n)}
              </option>
            ))}
          </select>
        </label>
        <Range
          label={t("Ngân sách", "Budget")}
          caption={amount}
          value={budget}
          min={100_000_000}
          max={10_000_000_000}
          step={50_000_000}
          onChange={(budget) => change({ budget })}
        />
        <Range
          label={t("Mức học phí", "Tuition")}
          value={settings.tuition_pct}
          onChange={(tuition_pct) => change({ tuition_pct })}
        />
        <Range
          label={t("Nhu cầu tuyển dụng", "Hiring demand")}
          value={settings.demand_pct}
          onChange={(demand_pct) => change({ demand_pct })}
        />
        <Button onClick={run}>
          <BarChart3 />
          {t("Chạy tối ưu", "Run optimization")}
        </Button>
        <small>
          {t(
            "Tự tính khi dừng kéo. Chọn Chạy tối ưu để tính lại và xem so sánh.",
            "Values update after dragging. Run again to focus the comparison.",
          )}
        </small>
        <Button variant="outline" disabled={!data} onClick={() => open(true)}>
          <Table2 />
          {t("Chỉnh theo ngành", "Edit by sector")}
        </Button>
      </div>
      <details className={s.more}>
        <summary>
          {t("Tùy chỉnh đào tạo", "Training settings")}
          <ChevronDown size={17} />
        </summary>
        <div className={s.controlsGrid}>
          <Range
            label={t("Số lớp", "Courses")}
            value={settings.course_count}
            min={10}
            max={20}
            step={1}
            caption={String(settings.course_count)}
            onChange={(course_count) => change({ course_count })}
          />
          <Range
            label={t("Sức chứa", "Capacity")}
            value={settings.capacity_pct}
            onChange={(capacity_pct) => change({ capacity_pct })}
          />
          <Range
            label={t("Thời lượng", "Duration")}
            value={settings.duration_pct}
            onChange={(duration_pct) => change({ duration_pct })}
          />
          <Range
            label={t("Tỷ lệ hoàn thành", "Completion rate")}
            min={0}
            max={100}
            step={1}
            value={settings.completion_pct}
            onChange={(completion_pct) => change({ completion_pct })}
          />
        </div>
      </details>
      {dialog && data && (
        <DemandDialog
          data={data}
          settings={settings}
          allowImport={!demo && user?.role === "admin"}
          close={() => open(false)}
          apply={(sector_demand) => change({ sector_demand })}
        />
      )}
    </aside>
  );
}

function Summary({ data, settings }: { data: Result; settings: Settings }) {
  const { t } = useApp();
  return (
    <div className={s.kpis} aria-live="polite" aria-atomic>
      <div>
        <span>{t("Có thể đào tạo", "Can train")}</span>
        <strong className="readout" key={data.trained}>
          {number(data.trained)}
        </strong>
        <small>
          {t("trong", "of")} {number(data.population)} {t("người", "people")}
        </small>
      </div>
      <div>
        <span>{t("Vị trí dự kiến đáp ứng", "Openings covered")}</span>
        <strong className="readout" key={data.expected}>
          {number(data.expected)}
        </strong>
        <small>
          {data.delta_expected === 0 ? (
            <>
              {settings.completion_pct}% {t("hoàn thành", "completion")}
            </>
          ) : (
            <>
              {signed(data.delta_expected)} {t("so với gốc", "vs. base")} (
              {data.base_expected})
            </>
          )}
        </small>
      </div>
      <div>
        <span>{t("Đáp ứng nhu cầu", "Demand coverage")}</span>
        <strong className="readout" key={data.coverage_pct}>
          {data.demand ? number(data.coverage_pct) + "%" : "—"}
        </strong>
        <small>
          {number(data.demand)} {t("vị trí", "openings")}
        </small>
      </div>
      <div>
        <span>{t("Chi phí bình quân", "Average cost")}</span>
        <strong className="readout" key={data.avg_cost}>
          {data.trained ? number(data.avg_cost / 1_000_000) : "—"}
        </strong>
        <small>{t("triệu đồng/người", "M VND per person")}</small>
      </div>
      <p className="sr-only">
        {t("Giả định hoàn thành", "Completion assumption")}{" "}
        {settings.completion_pct}%
      </p>
    </div>
  );
}

function Comparison({ data }: { data: Result }) {
  const { t } = useApp();
  const [metric, setMetric] = useState<"expected" | "trained">("trained");
  const utilization = (data.spent / data.budget) * 100;
  return (
    <div className={s.pane}>
      <Impact data={data} />
      <div className="between">
        <h2>{t("So sánh phương án", "Compare methods")}</h2>
        <select
          className={s.slim}
          aria-label={t("Chỉ số so sánh", "Comparison metric")}
          value={metric}
          onChange={(e) =>
            setMetric(e.target.value === "trained" ? "trained" : "expected")
          }
        >
          <option value="trained">
            {t("Có thể đào tạo (người)", "Training places (people)")}
          </option>
          <option value="expected">
            {t("Dự kiến đáp ứng (vị trí)", "Projected coverage (jobs)")}
          </option>
        </select>
      </div>
      <AllocationChart methods={data.methods} metric={metric} />
      <div className={s.budget}>
        <div className="between">
          <strong>
            {t("Sử dụng ngân sách", "Budget utilization")} ·{" "}
            {number(utilization)}%
          </strong>
          <span>
            {money(data.spent)} / {money(data.budget)}
          </span>
        </div>
        <div className={s.track}>
          <div style={{ transform: "scaleX(" + utilization / 100 + ")" }} />
        </div>
        <div className="between">
          <small>
            {t("Còn lại", "Remaining")} <b>{money(data.remaining)}</b>
          </small>
          <small>
            {t("Thời gian tính", "Runtime")} {number(data.elapsed_ms)} ms
          </small>
        </div>
      </div>
      <details className={s.more}>
        <summary>
          {t("Xem bảng so sánh chi tiết", "Detailed method comparison")}
          <ChevronDown size={17} />
        </summary>
        <div className={"table " + s.resultsTable} tabIndex={0}>
          <table>
            <thead>
              <tr>
                <th>{t("Phương án", "Method")}</th>
                <th>{t("Đào tạo", "Trained")}</th>
                <th>{t("Dự kiến đạt", "Projected")}</th>
                <th>{t("Tổng chi", "Spent")}</th>
                <th>{t("Bình quân", "Average")}</th>
                <th>{t("Kỹ năng đã có", "Prior fit")}</th>
                <th>{t("Sử dụng", "Used")}</th>
                <th>{t("Cách tối ưu", "Gap")}</th>
                <th>ms</th>
              </tr>
            </thead>
            <tbody>
              {data.methods.map((m) => (
                <tr key={m.id}>
                  <td>
                    {m.id === "cp_sat" && data.status === "FALLBACK"
                      ? t("Dự phòng", "Fallback")
                      : methodName(m.id, t)}
                  </td>
                  <td>{number(m.trained)}</td>
                  <td>{number(m.expected)}</td>
                  <td>{money(m.spent)}</td>
                  <td>{m.trained ? money(m.avg_cost) : "—"}</td>
                  <td>
                    {m.skill_fit_pct == null
                      ? "—"
                      : number(m.skill_fit_pct) + "%"}
                  </td>
                  <td>{number(m.utilization_pct)}%</td>
                  <td>{m.gap ?? "—"}</td>
                  <td>{number(m.elapsed_ms)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <small>
          {t(
            "Khoảng cách tính bằng số người so với nghiệm tối ưu đã chứng minh. Thời gian từng phương pháp chưa gồm bước chuẩn bị dữ liệu.",
            "Gap is measured in people below the proven optimum. Method runtimes exclude shared preprocessing.",
          )}
        </small>
      </details>
    </div>
  );
}

function Gap({ item }: { item: Sector }) {
  const { t } = useApp();
  return (
    <div className={s.insight}>
      <h3>{item.name}</h3>
      <div className={s.delta}>
        <b>
          {item.base_demand !== item.demand && (
            <>{number(item.base_demand)} → </>
          )}
          {number(item.demand)}
        </b>{" "}
        {t("vị trí", "openings")}
      </div>
      <p>
        {t("Thiếu dự kiến", "Projected shortfall")}{" "}
        <b>{number(item.shortage)}</b>
      </p>
      {item.shortage > 0 && (
        <p>
          {t("Lớp nên cân nhắc", "Consider offering")}{" "}
          <strong>{item.priority}</strong>
        </p>
      )}
      <hr />
      <small>
        {t("Kỹ năng còn thiếu trong", "Skill gaps across")}{" "}
        {number(item.interested_profiles)}{" "}
        {t("hồ sơ quan tâm", "interested profiles")}
      </small>
      {item.profile_gaps.map((g) => (
        <div className="between" key={g.skill}>
          <span>{g.skill}</span>
          <b>{number(g.missing)}</b>
        </div>
      ))}
    </div>
  );
}

function RegionMap({ data, reference }: { data: Result; reference?: Result }) {
  const { t, en } = useApp();
  const [mode, setMode] = useState("demand");
  const focus = data.scenario.startsWith("logistics")
    ? data.sectors.find((v) => v.id === "logistics")
    : undefined;
  const main =
    focus ?? [...data.sectors].sort((a, b) => b.shortage - a.shortage)[0];
  const regions = useMemo(
    () =>
      data.regions.map((area) => {
        const base = reference?.regions.find((r) => r.name === area.name);
        return {
          ...area,
          delta: base ? area.demand - base.demand : null,
          value: mode === "demand" ? area.demand : area.access_pct,
          detail: en
            ? "Openings " +
              area.demand +
              " · Training access " +
              area.access_pct +
              "%"
            : "Nhu cầu " +
              number(area.demand) +
              " vị trí · Tiếp cận đào tạo " +
              number(area.access_pct) +
              "%",
        };
      }),
    [data, reference, en, mode],
  );
  return (
    <div className={s.pane}>
      <div className="between">
        <h2>{t("Phân bố theo khu vực", "Regional distribution")}</h2>
        <select
          className={s.slim}
          value={mode}
          onChange={(e) => setMode(e.target.value)}
          aria-label={t("Lớp bản đồ", "Map layer")}
        >
          <option value="demand">{t("Nhu cầu tuyển dụng", "Vacancies")}</option>
          <option value="access">
            {t("Tiếp cận đào tạo (%)", "Training access (%)")}
          </option>
        </select>
      </div>
      <div className={s.map}>
        <div>
          <GeoMap heat points={regions} />
          <small>
            {t(
              "Vòng tròn càng lớn, giá trị càng cao. Chọn một điểm để xem số liệu.",
              "Larger circles represent higher values. Select a point for details.",
            )}
          </small>
        </div>
        <Gap item={main} />
      </div>
      <details className={s.more}>
        <summary>
          {t("Biến động theo khu vực", "Regional changes")}
          <ChevronDown size={17} />
        </summary>
        <div className={"table " + s.resultsTable} tabIndex={0}>
          <table>
            <thead>
              <tr>
                <th>{t("Khu vực", "Area")}</th>
                <th>{t("Vị trí", "Jobs")}</th>
                <th>{t("So với gốc", "vs. base")}</th>
                <th>{t("Đào tạo", "Trained")}</th>
                <th>{t("Tiếp cận", "Access")}</th>
              </tr>
            </thead>
            <tbody>
              {regions.map((r) => (
                <tr key={r.name}>
                  <td>{r.name}</td>
                  <td>{number(r.demand)}</td>
                  <td>{r.delta === null ? "—" : signed(r.delta)}</td>
                  <td>
                    {number(r.trained)} / {number(r.population)}
                  </td>
                  <td>{number(r.access_pct)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

function Sectors({ data }: { data: Result }) {
  const { t } = useApp();
  const [selected, select] = useState("logistics");
  const sorted = [...data.sectors].sort((a, b) => b.shortage - a.shortage);
  const item = sorted.find((v) => v.id === selected) ?? sorted[0];
  return (
    <div className={s.pane}>
      <div className="between">
        <h2>{t("Khoảng trống nhân lực", "Workforce gaps")}</h2>
        <small>{t("Dự kiến đạt / nhu cầu", "Projected / demand")}</small>
      </div>
      <div className={s.map}>
        <div className={s.sectors}>
          {sorted.map((v) => (
            <button
              key={v.id}
              aria-pressed={v.id === item.id}
              onClick={() => select(v.id)}
            >
              <span>{v.name}</span>
              <b>
                {number(v.expected)} / {number(v.demand)}
              </b>
              <span className={s.track}>
                <span
                  style={{
                    transform:
                      "scaleX(" + (v.demand ? v.expected / v.demand : 0) + ")",
                  }}
                />
              </span>
            </button>
          ))}
        </div>
        <Gap item={item} />
      </div>
    </div>
  );
}

function Courses({ data }: { data: Result }) {
  const { t } = useApp();
  const [all, show] = useState(false);
  const rows = data.courses.filter((item) => all || item.seats > 0);
  return (
    <div className={s.pane}>
      <div className="between">
        <h2>{t("Kế hoạch mở lớp", "Course plan")}</h2>
        <label>
          <input
            type="checkbox"
            checked={all}
            onChange={(e) => show(e.target.checked)}
          />
          {t("Hiện tất cả", "Show all")}
        </label>
      </div>
      <small>
        {t(
          "Một người có thể cần nhiều lớp. Mở tên lớp để xem điều kiện tiên quyết.",
          "People can attend several classes. Open a course name for prerequisites.",
        )}
      </small>
      {!rows.length ? (
        <p>
          {t(
            "Chưa có lớp được đề xuất với các thông số này.",
            "No classes proposed at these settings.",
          )}
        </p>
      ) : (
        <div className={s.resultsTable + " " + s.courseTable} tabIndex={0}>
          <table>
            <thead>
              <tr>
                <th>{t("Lớp học", "Course")}</th>
                <th>{t("Số chỗ", "Seats")}</th>
                <th>{t("Số tuần", "Weeks")}</th>
                <th>{t("Học phí", "Tuition")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.id}>
                  <td>
                    <details>
                      <summary>{c.name}</summary>
                      <small>
                        {c.provider} · {t("Tuần", "Week")} {c.start_week} ·{" "}
                        {c.shift}
                        <br />
                        <span className={s.phoneCost}>
                          {c.weeks} {t("tuần", "weeks")} · {money(c.cost)}
                          <br />
                        </span>
                        {t("Yêu cầu", "Requires")}{" "}
                        {c.prerequisites.join(", ") || t("không có", "none")}
                      </small>
                    </details>
                  </td>
                  <td>
                    {c.seats} / {c.capacity}
                    <span className={s.track}>
                      <span
                        style={{
                          transform:
                            "scaleX(" +
                            (c.capacity ? c.seats / c.capacity : 0) +
                            ")",
                        }}
                      />
                    </span>
                  </td>
                  <td>{c.weeks}</td>
                  <td>{money(c.cost)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Workspace({ demo, city }: { demo: boolean; city: boolean }) {
  const { t } = useApp();
  const initial = city
    ? { ...defaults, scenario: "logistics_double" }
    : defaults;
  const initialTab = city ? "map" : "compare";
  const [settings, setSettings] = useState<Settings>(initial);
  const [view, setView] = useState<Tab>(initialTab);
  const [snapshot, save] = useState<Snapshot>();
  const [reference, storeReference] = useState<Result>();
  const [guide, openGuide] = useState(false);
  const jump = useRef(false);
  const busy = settings !== snapshot?.settings;
  const data = snapshot?.data;
  const error = snapshot?.error;

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(
      async () => {
        try {
          const data = await api<Result>(
            "simulate",
            settings,
            "POST",
            controller.signal,
          );
          if (controller.signal.aborted) return;
          if (
            !Array.isArray(data.methods) ||
            !data.vs_greedy ||
            data.methods.length !== 4 ||
            !Number.isSafeInteger(data.budget) ||
            data.budget <= 0 ||
            !Number.isSafeInteger(data.spent) ||
            data.spent > data.budget ||
            data.spent < 0 ||
            !["OPTIMAL", "FEASIBLE", "FALLBACK"].includes(data.status) ||
            !["equal", "random", "greedy", "cp_sat"].every((id) =>
              data.methods.some((m) => m?.id === id),
            ) ||
            !data.methods.every(
              (m) =>
                Number.isSafeInteger(m.trained) &&
                m.trained >= 0 &&
                m.trained <= data.population &&
                m.trained <= data.demand &&
                Number.isSafeInteger(m.expected) &&
                m.expected >= 0 &&
                m.expected <= m.trained &&
                m.spent >= 0 &&
                m.spent <= data.budget &&
                (m.trained === 0
                  ? m.skill_fit_pct === null
                  : m.skill_fit_pct !== null &&
                    m.skill_fit_pct >= 0 &&
                    m.skill_fit_pct <= 100),
            ) ||
            !Array.isArray(data.sectors) ||
            !Array.isArray(data.regions) ||
            !Array.isArray(data.courses) ||
            data.synthetic !== true
          )
            throw Error("Kết quả mô phỏng không hợp lệ. Hãy chạy lại.");
          save({ settings, data });
          if (jump.current) {
            jump.current = false;
            requestAnimationFrame(() => {
              const target = document.getElementById("impact");
              target?.focus({ preventScroll: true });
              target?.scrollIntoView({ behavior: "instant", block: "start" });
            });
          }
          if (settings === defaults) storeReference(data);
        } catch (error) {
          if (!controller.signal.aborted)
            save({ settings, error: (error as Error).message });
        }
      },
      settings === defaults || jump.current ? 0 : 260,
    );
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [settings]);

  useEffect(() => {
    if (view !== "map" || !data || busy || reference || settings === defaults)
      return;
    const controller = new AbortController();
    api<Result>("simulate", defaults, "POST", controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) storeReference(data);
      })
      .catch(() => {
        /* Comparisons show — when the reference is unavailable. */
      });
    return () => controller.abort();
  }, [view, reference, settings, data, busy]);

  function reset() {
    jump.current = false;
    setSettings({ ...initial });
    setView(initialTab);
  }
  return (
    <section className={s.workspace}>
      <div className={"between " + s.context}>
        <span>
          <FlaskConical size={16} />
          <span>
            <span className={s.longLabel}>
              {t(
                "Mô hình mô phỏng số thử nghiệm · ",
                "Experimental simulation · ",
              )}
            </span>
            {t("Dữ liệu giả lập", "Synthetic data")}
          </span>
        </span>
        <button className="plain" onClick={() => openGuide(true)}>
          <CircleHelp size={16} />
          {t("Cách tính", "How it works")}
        </button>
      </div>
      <div className={s.layout}>
        <Controls
          settings={settings}
          change={(updates) => {
            jump.current = false;
            setSettings((prev) => ({ ...prev, ...updates }));
          }}
          data={data}
          demo={demo}
          reset={reset}
          run={() => {
            jump.current = true;
            setView("compare");
            setSettings({ ...settings });
          }}
        />
        <div className={"panel " + s.results} aria-busy={busy}>
          {error && !busy ? (
            <div className="alert" role="alert">
              {error}{" "}
              <button onClick={() => setSettings({ ...settings })}>
                {t("Thử lại", "Retry")}
              </button>
            </div>
          ) : !data ? (
            <Loading />
          ) : (
            <>
              <p className={s.snapshot} role="status">
                {busy
                  ? t(
                      "Đang tính lại. Các số bên dưới thuộc lần chạy trước.",
                      "Updating. Values below are from the previous run.",
                    )
                  : t("Kết quả mô phỏng gần nhất", "Latest simulation results")}
              </p>
              <Summary data={data} settings={snapshot.settings} />
              <div
                className={s.navigation}
                role="group"
                aria-label={t("Chế độ xem", "Result view")}
              >
                {tabs.map(([key, vi, en, Icon]) => (
                  <button
                    key={key}
                    aria-pressed={key === view}
                    onClick={() => setView(key)}
                  >
                    <Icon size={17} />
                    {t(vi, en)}
                  </button>
                ))}
                <span
                  className={s.status}
                  data-good={!busy && data.status === "OPTIMAL"}
                  role="status"
                >
                  {busy ? (
                    <>
                      <LoaderCircle className="animate-spin" size={15} />
                      {t("Đang tính", "Updating")}
                    </>
                  ) : data.status === "OPTIMAL" ? (
                    <>
                      <CheckCircle2 size={15} />
                      {t("Tối ưu", "Optimal")}
                    </>
                  ) : data.status === "FEASIBLE" ? (
                    t("Khả thi", "Feasible")
                  ) : (
                    t("Dự phòng", "Fallback")
                  )}
                </span>
              </div>
              <div className={s.content}>
                {data.status === "FALLBACK" && (
                  <div className="alert">
                    {t(
                      "CP-SAT đã hết thời gian. Dùng phương án tham lam thay thế.",
                      "Solver timed out. Showing the greedy fallback.",
                    )}
                  </div>
                )}
                {view === "compare" ? (
                  <Comparison data={data} />
                ) : view === "map" ? (
                  <RegionMap data={data} reference={reference} />
                ) : view === "sectors" ? (
                  <Sectors data={data} />
                ) : (
                  <Courses data={data} />
                )}
              </div>
            </>
          )}
        </div>
      </div>
      <small className={s.disclaimer}>
        {t("Giả định", "Assumes")}{" "}
        {snapshot?.settings.completion_pct ?? settings.completion_pct}%{" "}
        {t(
          "người học hoàn thành lộ trình. Mô hình này xét ngân sách và nhu cầu theo ngành trên 100–10.000 hồ sơ giả lập độc lập, tách riêng khỏi ví dụ 12 hồ sơ theo ca và giờ xe tại ",
          "of learners complete their training. This sector model runs on 100–10,000 independent synthetic learners, separate from the 12-profile shift and shuttle cohort in ",
        )}
        <a className="link" href="/shiftway#policy">
          ShiftWay Policy Lab
        </a>
        {t(
          ". Kết quả chỉ xét kỹ năng, chưa phản ánh khả năng trúng tuyển và không dùng để phân bổ trợ cấp.",
          ". Results cover skills only and do not predict hiring or award benefits.",
        )}
      </small>
      {guide && (
        <Modal
          title={t("Cách đọc mô phỏng", "Reading the simulation")}
          close={() => openGuide(false)}
        >
          <p>
            {t(
              "Mô hình mô phỏng số thử nghiệm dùng mốc so sánh gồm 1.000 hồ sơ, ngân sách 1 tỷ đồng, 20 lớp và tỷ lệ hoàn thành giả định 85%. Các tỷ lệ học phí, thời lượng, sức chứa và nhu cầu dùng 100% làm mức gốc.",
              "The experimental baseline uses 1,000 profiles, VND 1 billion, 20 classes and 85% assumed completion. A 100% multiplier keeps base tuition, duration, capacity and demand.",
            )}
          </p>
          <p>
            {t(
              "Mỗi người có hai hướng nghề. Hệ thống xét kỹ năng đã có, điều kiện tiên quyết, ca học, thời lượng và sức chứa. Mỗi người được tính một lần và không ngành nào được vượt nhu cầu.",
              "Each learner has two career paths. The model checks skills, prerequisites, availability, duration and capacity. No learner is counted twice and sector demand is capped.",
            )}
          </p>
          <p>
            {t(
              "CP-SAT tối đa số người được đào tạo, rồi giảm tổng phí và thời gian. Phân bổ đều chia trần ngân sách theo ngành. Ngẫu nhiên xáo thứ tự người học và lộ trình. Tham lam ưu tiên lộ trình rẻ.",
              "CP-SAT maximizes trained learners, then minimizes fees and study time. Equal shares cap spending by sector. Random shuffles people and plans. Greedy prioritizes cheaper plans.",
            )}
          </p>
          <p>
            {t(
              "Số dự kiến đạt tiêu chí bằng số người có thể đào tạo nhân tỷ lệ hoàn thành và làm tròn. Chia số dự kiến cho tổng vị trí để tính mức đáp ứng. Tiếp cận là số người được đào tạo chia cho số đăng ký tại mỗi vùng.",
              "Projected skill gains equal training places times the assumed completion rate, rounded to whole people. Coverage divides projections by openings. Access divides training places by local registrations.",
            )}
          </p>
        </Modal>
      )}
    </section>
  );
}

export function Simulation({
  demo = false,
  city = false,
}: {
  demo?: boolean;
  city?: boolean;
}) {
  return <Workspace key={city ? "city" : "budget"} demo={demo} city={city} />;
}
