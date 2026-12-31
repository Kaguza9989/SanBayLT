"use client";
import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  MapPin,
  BriefcaseBusiness,
  ArrowRight,
  Map,
  ListFilter,
  BookOpen,
} from "lucide-react";
import { useApp, useCatalog } from "@/lib/client";
import {
  type Job,
  type Area,
  type Catalog,
  education,
  money,
} from "@/lib/types";
import dynamic from "next/dynamic";
import { Heading, Select, Loading, Tags } from "./common";
import { Button } from "./ui/button";
const GeoMap = dynamic(() => import("./geomap").then((m) => m.GeoMap), {
  ssr: false,
  loading: () => <Loading />,
});
const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replaceAll("đ", "d");
function distance(a: Area, b: Job) {
  const r = Math.PI / 180;
  return (
    Math.round(
      127420 *
        Math.asin(
          Math.sqrt(
            Math.sin(((a.lat - b.lat) * r) / 2) ** 2 +
              Math.cos(a.lat * r) *
                Math.cos(b.lat * r) *
                Math.sin(((a.lng - b.lng) * r) / 2) ** 2,
          ),
        ),
    ) / 10
  );
}
export function Listings({
  map = false,
  id = "",
  initSkill = "",
}: {
  map?: boolean;
  id?: string;
  initSkill?: string;
}) {
  const { data, error } = useCatalog(),
    { user, loading } = useApp();
  if (data && !data.areas.length && data.jobs.length)
    return <Loading error="Danh mục thiếu điểm xuất phát. Hãy tải lại." />;
  return data && !loading ? (
    <Board
      initSkill={initSkill}
      data={data}
      start={
        data.areas.find((x) => x.name === user?.profile.area)?.name ||
        data.areas[0]?.name ||
        ""
      }
      map={map}
      id={id}
    />
  ) : (
    <Loading error={error} />
  );
}
function listen(callback: () => void) {
  const m = window.matchMedia("(min-width:921px)");
  m.addEventListener("change", callback);
  return () => m.removeEventListener("change", callback);
}
function Board({
  data,
  initSkill,
  start,
  map,
  id,
}: {
  data: Catalog;
  initSkill: string;
  start: string;
  map: boolean;
  id: string;
}) {
  const { t } = useApp();
  const skills = [
    ...new Set([
      ...data.skills,
      ...data.jobs.flatMap((j) => [...j.required, ...j.preferred]),
      ...data.courses.flatMap((c) => c.skills),
    ]),
  ];
  const expanded = useSyncExternalStore(
    listen,
    () => window.matchMedia("(min-width:921px)").matches,
    () => false,
  );
  const [selected, pick] = useState(id),
    [area, setArea] = useState(start),
    [skill, setSkill] = useState(skills.includes(initSkill) ? initSkill : ""),
    [sector, setSector] = useState(""),
    [degree, setDegree] = useState(""),
    [q, query] = useState(""),
    [km, setKm] = useState(""),
    [salary, setSalary] = useState("");
  const all = t("Tất cả", "All"),
    origin = data.areas.find((v) => v.name === area) || data.areas[0];
  const invalid = +km < 0 || +salary < 0 || +salary > 10_000_000_000;
  const jobs = data.jobs.filter(
    (j) =>
      !invalid &&
      (!skill || [...j.required, ...j.preferred].includes(skill)) &&
      (!sector || sector === j.sector) &&
      (!degree || degree === j.education) &&
      (!km || distance(origin, j) <= +km) &&
      j.salary >= +salary &&
      normalize(
        [j.title, j.company, j.area, ...j.required, ...j.preferred].join(" "),
      ).includes(normalize(q)),
  );
  const current = jobs.find((j) => j.id === selected) || jobs[0];
  const [layer, chooseLayer] = useState("all");
  const points = [
    ...data.places.map((p) => ({
      ...p,
      detail: p.type,
      color: p.type === "Sân bay" ? "#d86a19" : "#7a4cd6",
    })),
    ...data.courses.map((c) => ({
      ...c,
      name: c.provider,
      detail: c.title,
      color: "#008570",
      id: undefined,
    })),
    ...jobs.map((j) => ({
      ...j,
      name: j.title,
      detail: j.company + " · " + money(j.salary),
    })),
  ];
  return (
    <>
      <Heading
        title={
          map
            ? t("Bản đồ việc làm", "Job map")
            : t("Cơ hội việc làm", "Job opportunities")
        }
        lead={t(
          "Dữ liệu thử nghiệm · Vị trí và lương minh họa, không phải tin tuyển dụng chính thức.",
          "Demonstration data · Illustrative locations and salaries only.",
        )}
      >
        <Button variant="outline" asChild>
          <Link prefetch={false} href={map ? "/jobs" : "/map"}>
            {map ? <ListFilter /> : <Map />}
            {map ? t("Danh sách", "List") : t("Xem bản đồ", "View map")}
          </Link>
        </Button>
      </Heading>
      <div className="stack">
        <div className="panel filters">
          <label>
            {t("Tìm kiếm", "Search")}
            <input
              type="search"
              value={q}
              onChange={(e) => query(e.target.value)}
              placeholder={t("Nghề, đơn vị, kỹ năng…", "Job, company, skill…")}
            />
          </label>
          <Select
            label={t("Điểm xuất phát", "Origin")}
            value={area}
            options={data.areas.map((v) => v.name)}
            change={setArea}
          />
          <details className="extra" open={expanded}>
            <summary>{t("Bộ lọc nâng cao", "More filters")}</summary>
            <div className="fields">
              <Select
                label={t("Nhóm ngành", "Sector")}
                value={sector}
                options={data.sectors}
                all={all}
                change={setSector}
              />
              <Select
                label={t("Kỹ năng", "Skill")}
                value={skill}
                options={skills}
                all={all}
                change={setSkill}
              />
              <Select
                label={t("Học vấn yêu cầu", "Education")}
                value={degree}
                options={education}
                all={all}
                change={setDegree}
              />
              <label>
                {t("Bán kính (km)", "Radius (km)")}
                <input
                  type="number"
                  min="0"
                  value={km}
                  onChange={(e) => setKm(e.target.value)}
                  placeholder={all}
                />
              </label>
              <label>
                {t("Lương từ (₫)", "Salary from (₫)")}
                <input
                  type="number"
                  min="0"
                  step="500000"
                  value={salary}
                  onChange={(e) => setSalary(e.target.value)}
                  placeholder={all}
                />
              </label>
              <div className="self-end">
                <Button
                  variant="outline"
                  onClick={() => {
                    setKm("");
                    setArea(start);
                    setSector("");
                    setDegree("");
                    setSkill("");
                    setSalary("");
                    query("");
                    pick("");
                  }}
                >
                  {t("Xóa bộ lọc", "Clear filters")}
                </Button>
              </div>
            </div>
          </details>
        </div>
        {invalid && (
          <p role="alert" className="alert">
            {t(
              "Bán kính phải từ 0 km. Lương cần nằm trong khoảng 0 đến 10 tỷ đồng.",
              "Radius must be nonnegative and pay must be within 0 to 10 billion VND.",
            )}
          </p>
        )}
        {id && !data.jobs.some((j) => j.id === id) && (
          <p className="alert" role="status">
            {t(
              "Tin này không còn trong danh mục. Bạn có thể chọn tin khác bên dưới.",
              "This job is unavailable. Choose another listing below.",
            )}
          </p>
        )}
        <div className="split board">
          <div className="panel stack">
            <h2>
              {jobs.length} {t("vị trí", "job profiles")}
            </h2>
            {jobs.length === 0 && (
              <p>
                {t(
                  "Thử mở rộng phạm vi tìm kiếm.",
                  "Try broadening your search.",
                )}
              </p>
            )}
            {jobs.length > 1 && (
              <small className="swipe-note">
                {t(
                  "Vuốt ngang để chọn tin khác.",
                  "Swipe to browse other openings.",
                )}
              </small>
            )}
            <div className="choices">
              {jobs.map((j) => (
                <button
                  key={j.id}
                  aria-pressed={j.id === current.id}
                  onClick={() => {
                    pick(j.id);
                    if (!["jobs", "all"].includes(layer)) chooseLayer("all");
                  }}
                >
                  <strong>{j.title}</strong>
                  <small>
                    {j.area} · {distance(origin, j)} km
                  </small>
                  <b>{money(j.salary)}</b>
                </button>
              ))}
            </div>
          </div>
          <div className="stack">
            {map && (
              <div className="panel stack">
                <div className="row">
                  {[
                    ["all", t("Tất cả điểm", "All places")],
                    ["jobs", t("Việc làm", "Jobs")],
                    ["training", t("Đào tạo", "Training")],
                    ["other", t("Hạ tầng", "Infrastructure")],
                  ].map(([id, label]) => (
                    <Button
                      key={id}
                      size="sm"
                      variant="outline"
                      aria-pressed={layer === id}
                      onClick={() => {
                        chooseLayer(id);
                        pick("");
                      }}
                    >
                      {label}
                    </Button>
                  ))}
                </div>
                <GeoMap
                  points={points.filter(
                    (p) =>
                      layer === "all" ||
                      ("id" in p && p.id
                        ? layer === "jobs"
                        : "color" in p && p.color === "#008570"
                          ? layer === "training"
                          : layer === "other"),
                  )}
                  select={pick}
                  focus={selected === current?.id ? selected : ""}
                />
                <div className="row">
                  <span className="tag">{t("Việc làm", "Jobs")}</span>
                  <span className="tag ok">{t("Đào tạo", "Training")}</span>
                  <span className="tag warn">{t("Sân bay", "Airport")}</span>
                  <span
                    className="tag"
                    style={{ color: "#6542b2", background: "#eee9ff" }}
                  >
                    {t("Cơ sở khác", "Other places")}
                  </span>
                </div>
              </div>
            )}
            {current && (
              <div className="panel stack">
                <div className="between">
                  <span className="tag">{current.sector}</span>
                  <span className="muted">{current.source}</span>
                </div>
                <h2>{current.title}</h2>
                <div className="row">
                  <BriefcaseBusiness size={17} />
                  {current.company}
                  <MapPin size={17} />
                  {current.area}
                </div>
                <div className="metrics">
                  <div className="metric">
                    <span>{t("Lương tháng", "Monthly salary")}</span>
                    <strong>{money(current.salary)}</strong>
                  </div>
                  <div className="metric">
                    <span>{t("Nhu cầu còn lại", "Open slots")}</span>
                    <strong>{current.demand - (current.hired || 0)}</strong>
                  </div>
                  <div className="metric">
                    <span>{t("Hạn nhận hồ sơ", "Deadline")}</span>
                    <strong>{current.deadline}</strong>
                  </div>
                </div>
                <h3>
                  {t("Bắt buộc", "Required")} · {current.education}
                </h3>
                <Tags
                  items={[
                    ...current.required,
                    ...current.certificates.map(
                      (c) => t("Chứng chỉ · ", "Credential · ") + c,
                    ),
                  ]}
                />
                <h3>{t("Ưu tiên", "Preferred")}</h3>
                <Tags items={current.preferred} tone="ok" />
                <p>
                  {distance(origin, current)} km{" "}
                  {t("đường thẳng từ", "straight line from")} {area} ·{" "}
                  {t("ước tính một lượt", "estimated one way")}{" "}
                  {money(Math.round(distance(origin, current) * 1.3 * 1500))} (×
                  1,3 × 1.500 ₫/km)
                </p>
                <Button asChild>
                  <Link prefetch={false} href={"/career?target=" + current.id}>
                    {t("Xem lộ trình cho nghề này", "Plan for this job")}
                    <ArrowRight />
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
export function Courses() {
  const { data, error } = useCatalog(),
    { t } = useApp(),
    [skill, setSkill] = useState(""),
    [q, query] = useState("");
  if (!data) return <Loading error={error} />;
  const items = data.courses.filter(
    (c) =>
      (!skill || c.skills.includes(skill)) &&
      normalize([c.provider, c.title, c.area, ...c.skills].join(" ")).includes(
        normalize(q),
      ),
  );
  return (
    <>
      <Heading
        title={t("Khóa đào tạo", "Training catalog")}
        lead={t(
          "Học phí, lịch học và đơn vị đào tạo trong danh mục thử nghiệm là giả lập.",
          "Tuition, schedules and training providers are simulated.",
        )}
      />
      <div className="stack">
        <div className="panel fields">
          <label>
            {t("Tìm khóa học", "Find a course")}
            <input
              type="search"
              value={q}
              onChange={(e) => query(e.target.value)}
              placeholder={t(
                "Tên khóa, khu vực, trường…",
                "Course, area, school…",
              )}
            />
          </label>
          <Select
            label={t("Kỹ năng cần học", "Skill to develop")}
            all={t("Tất cả", "All")}
            options={[
              ...new Set([
                ...data.skills,
                ...data.courses.flatMap((c) => c.skills),
              ]),
            ]}
            value={skill}
            change={setSkill}
          />
        </div>
        {items.length === 0 && (
          <p>{t("Chưa có khóa học phù hợp.", "No course found.")}</p>
        )}
        <div className="grid3">
          {items.map((c) => (
            <article className="panel stack self-stretch" key={c.id}>
              <div className="between">
                <BookOpen color="var(--blue)" />
                <span className="tag ok">
                  {c.weeks} {t("tuần", "weeks")}
                </span>
              </div>
              <h2 style={{ fontSize: "1.08rem" }}>{c.title}</h2>
              <p>
                {c.provider} · {c.area}
              </p>
              <Tags items={c.skills} />
              <details>
                <summary>
                  {t("Điều kiện và chứng chỉ", "Requirements and credentials")}
                </summary>
                <p>
                  {t("Cần có", "Prerequisites")} ·{" "}
                  {c.prerequisites.join(", ") || "—"}
                </p>
                <p>
                  {t("Chứng chỉ", "Credentials")} ·{" "}
                  {c.certificates.join(", ") || "—"}
                </p>
                <p>
                  {t("Sức chứa", "Capacity")} · {c.capacity}
                </p>
              </details>
              <div className="between mt-auto">
                <small>{c.schedule}</small>
                <strong>{money(c.cost)}</strong>
              </div>
              <Link
                prefetch={false}
                className="link"
                href={"/jobs?skill=" + encodeURIComponent(c.skills[0] || "")}
              >
                {t("Việc cần kỹ năng này", "Related jobs")}{" "}
                <ArrowRight size={15} />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </>
  );
}
