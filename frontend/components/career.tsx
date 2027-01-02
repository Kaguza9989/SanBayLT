"use client";
import { motion } from "framer-motion";
import { useStill } from "@/lib/motion";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowLeft,
  Check,
  CircleHelp,
  FileDown,
  Save,
  Sparkles,
  ListChecks,
  X,
} from "lucide-react";
import { Button } from "./ui/button";
import { Loading, Select, Tags, Upload, Metric } from "./common";
import { api, useApp, useCatalog } from "@/lib/client";
import {
  empty,
  number,
  money,
  education,
  list,
  personal,
  type Catalog,
  type Profile,
  type Result,
  type User,
  type Plan,
} from "@/lib/types";
import dynamic from "next/dynamic";
import { setPlan, readPlan, type Plan as TransferPlan } from "@/lib/active-plan";
import { VoiceToCareer } from "./voice";
const Transition = dynamic(
  () => import("./transition").then((m) => m.Transition),
  { loading: () => <Loading /> },
);
const CareerCompare = dynamic(
  () => import("./career-compare").then((m) => m.CareerCompare),
  { loading: () => <Loading /> },
);
const SkillGraph = dynamic(
  () => import("./skillgraph").then((m) => m.SkillGraph),
  { loading: () => <Loading /> },
);
import styles from "./career.module.css";

const examples: Profile[] = [
  {
    ...empty,
    occupation: "Lao động nông nghiệp",
    education: "THPT",
    experience:
      "Tôi làm nông nghiệp 10 năm, có kinh nghiệm vận hành máy móc, quản lý vật tư và muốn tìm công việc ổn định gần sân bay Long Thành.",
    area: "Lộc An – Bình Sơn",
    interests: "Kho vận",
    salary: 8000000,
    budget: 3500000,
    availability: "Buổi tối",
    target: "J01",
  },
  {
    ...empty,
    occupation: "Sinh viên công nghệ thông tin",
    education: "THPT",
    experience:
      "Tôi đang học đại học, đã dùng Python, SQL và hỗ trợ kỹ thuật máy tính trong câu lạc bộ.",
    interests: "Công nghệ thông tin",
    area: "Biên Hòa",
    availability: "Cuối tuần",
    budget: 5000000,
  },
  {
    ...empty,
    occupation: "Nhân viên bán hàng",
    education: "THPT",
    experience:
      "Tôi có 3 năm tư vấn bán hàng, chăm sóc khách hàng, làm việc nhóm và thu ngân. Tôi muốn thử sức ở nhà ga.",
    interests: "Dịch vụ mặt đất",
    area: "Long Thành",
    availability: "Buổi tối",
    budget: 4000000,
  },
];
type Hint = { skill: string; reason: string };
type CV = Pick<
  Profile,
  "education" | "experience" | "certificates" | "skills"
> & { text: string };
export function Career({
  demo = false,
  target,
  onStage,
  onManage,
  onExample,
}: {
  demo?: boolean;
  target?: string;
  onStage?: (stage: number) => void;
  onManage?: () => void;
  onExample?: (index: number) => void;
}) {
  const { data, error } = useCatalog(demo),
    { user, loading } = useApp();
  if (!data || (!demo && loading)) return <Loading error={error} />;
  return (
    <Advisor
      key={demo ? "demo" : user?.id || "guest"}
      demo={demo}
      onStage={onStage}
      onManage={onManage}
      onExample={onExample}
      data={data}
      restore={!demo && !target}
      initial={
        demo
          ? { ...examples[0], target: "" }
          : {
              ...empty,
              ...(personal(user?.role) ? user?.profile : {}),
              ...(target ? { target } : {}),
            }
      }
    />
  );
}
function Advisor({
  demo,
  data,
  initial,
  restore,
  onStage,
  onManage,
  onExample,
}: {
  demo: boolean;
  data: Catalog;
  initial: Profile;
  restore:boolean;
  onStage?: (stage: number) => void;
  onManage?: () => void;
  onExample?: (index: number) => void;
}) {
  const { t, user, notice, setUser, login } = useApp();
  const [transfer] = useState<TransferPlan | null>(()=>restore ? readPlan() : null);
  const [summaryHost,setSummaryHost]=useState<HTMLDivElement|null>(null);
  const [p, set] = useState(transfer?.profile ?? initial),
    [hints, suggest] = useState<Hint[]>(),
    [rejected, reject] = useState<string[]>(transfer?.rejected ?? []),
    [cv, read] = useState(""),
    [result, show] = useState<Result | undefined>(transfer?.result),
    [busy, wait] = useState(false),
    [example, setExample] = useState(0);
  useEffect(()=>{
    if(transfer) {
      const summary = document.getElementById(location.hash==="#training-plan"?"training-plan":"career-results");
      summary?.focus({preventScroll:true});
      summary?.scrollIntoView({block:"start",behavior:"instant"});
    }
  },[transfer]);
  const still = useStill();
  const routes = useRef(new Map<string, Plan["mode"]>());
  const [mode, optimize] = useState<Plan["mode"]>(()=>transfer?.result.matches.find(j=>j.id===transfer.result.target)?.plan.mode ?? "cost");
  const [free, write] = useState("");
  const [problem, fail] = useState("");
  const invalidMoney = [p.salary, p.budget].some(
    (v) => !Number.isSafeInteger(v) || v < 0 || v > 10_000_000_000,
  );
  const certificate = (v: string) => t("Chứng chỉ · ", "Credential · ") + v;
  const pending = useRef<AbortController | null>(null);
  useEffect(() => () => pending.current?.abort(), []);
  function cancelAnalysis(){
    if(!pending.current)return;
    pending.current.abort();
    pending.current=null;
    wait(false);
  }
  const update = (v: Partial<Profile>) => {
    cancelAnalysis();
    if (!demo) setPlan(null);
    fail("");
    if ("occupation" in v || "experience" in v) {
      reject([]);
      onStage?.(0);
    }
    set((prev) => ({ ...prev, ...v }));
  };
  const toggle = (skill: string) => {
    reject((prev) => prev.filter((x) => x !== skill));
    update({
      skills: p.skills.includes(skill)
        ? p.skills.filter((s) => s !== skill)
        : [...p.skills, skill],
    });
  };
  const criteria: Record<string, string> = {
    required: t("Kỹ năng bắt buộc", "Required skills"),
    preferred: t("Kỹ năng ưu tiên", "Preferred skills"),
    semantic: t("Độ tương đồng ngữ nghĩa", "Semantic similarity"),
    transfer: t("Khả năng chuyển đổi", "Transferable skills"),
    distance: t("Khoảng cách", "Distance"),
    budget: t("Ngân sách", "Budget"),
    schedule: t("Khung giờ học", "Schedule"),
    interests: t("Sở thích", "Interests"),
    salary: t("Thu nhập", "Salary"),
  };
  const names = {
    cost: t("Ít học phí nhất", "Lowest cost"),
    time: t("Nhanh nhất", "Fastest"),
    reuse: t("Tận dụng kỹ năng", "Reuse skills"),
  };
  const pick = (i: number) => {
    cancelAnalysis();
    reject([]);
    if (!demo) setPlan(null);
    routes.current.clear();
    setExample(i);
    onExample?.(i);
    set(demo ? { ...examples[i], target: "" } : examples[i]);
    onStage?.(0);
    fail("");
    optimize("cost");
    suggest(undefined);
    read("");
    write("");
    show(undefined);
  };
  async function save(profile = p) {
    if (!personal(user?.role)) return login(false, profile);
    wait(true);
    try {
      setUser(await api<User>("profile", profile, "PUT"));
      notice(t("Đã lưu hồ sơ và tiến độ.", "Profile and progress saved."));
    } catch (e) {
      notice((e as Error).message);
    } finally {
      wait(false);
    }
  }
  async function analyze() {
    const controller = new AbortController();
    pending.current?.abort();
    pending.current = controller;
    wait(true);
    fail("");
    try {
      const r = await api<{ inferred: Hint[] }>(
        "infer",
        {
          text: [p.occupation, p.experience].join(". ").slice(0, 20000),
        },
        "POST",
        controller.signal,
      );
      if (controller.signal.aborted) return;
      if (
        !Array.isArray(r.inferred) ||
        r.inferred.some((v) => !v || typeof v.skill !== "string")
      )
        throw Error(
          t(
            "Kết quả phân tích không hợp lệ. Hãy thử lại.",
            "Invalid analysis. Please retry.",
          ),
        );
      suggest(r.inferred);
      onStage?.(1);
      if (window.innerWidth <= 920)
        requestAnimationFrame(() =>
          document.getElementById("confirm-skills")?.scrollIntoView(),
        );
    } catch (e) {
      if (!controller.signal.aborted) {
        fail((e as Error).message);
        requestAnimationFrame(() =>
          document
            .querySelector<HTMLElement>("#confirm-skills [role=alert]")
            ?.focus(),
        );
      }
    } finally {
      if (pending.current===controller) {pending.current=null; wait(false);}
    }
  }
  async function match(
    profile = p,
    m = routes.current.get(profile.target) ?? mode,
  ) {
    const controller = new AbortController();
    pending.current?.abort();
    pending.current = controller;
    wait(true);
    fail("");
    try {
      const r = await api<Result>(
        demo ? "demo/match" : "match",
        {
          profile,
          target: profile.target || result?.target || "",
          mode: m,
          rejected,
          demo,
        },
        "POST",
        controller.signal,
      );
      if (controller.signal.aborted) return;
      if (!r.matches?.some((j) => j.id === r.target)) {
        fail(
          t(
            "Chưa có nghề phù hợp. Thử thêm kỹ năng hoặc đổi mục tiêu.",
            "No matches. Try adding skills or changing your target.",
          ),
        );
        return;
      }
      set(profile);
      onStage?.(2);
      routes.current.set(r.target, m);
      optimize(m);
      show(r);
      if (!demo) setPlan({ profile, result: r, rejected });
      if (!result)
        requestAnimationFrame(() => {
          const summary = document.getElementById("career-results");
          summary?.focus({ preventScroll: true });
          summary?.scrollIntoView({ behavior: "instant" });
        });
    } catch (e) {
      if (!controller.signal.aborted) fail((e as Error).message);
    } finally {
      if (pending.current===controller) {pending.current=null; wait(false);}
    }
  }
  const active = result?.matches.find((j) => j.id === result.target);

  const saveButton = process.env.NEXT_PUBLIC_SAMPLE !== "1" &&
    !demo &&
    (!user || personal(user.role)) && (
      <Button
        disabled={busy || invalidMoney}
        variant="outline"
        onClick={() =>
          !user &&
          !(
            p.occupation ||
            p.experience ||
            p.area ||
            p.education ||
            p.skills.length ||
            p.interests ||
            p.completed.length ||
            p.target
          )
            ? login()
            : save()
        }
      >
        <Save />
        {user
          ? t("Lưu hồ sơ", "Save profile")
          : t("Đăng nhập để lưu", "Sign in to save")}
      </Button>
    );
  if (result && active) {
    const plan = active.plan;
    const rank = result.matches.findIndex((j) => j.id === active.id) + 1;
    const history = data.courses.filter((c) => p.completed.includes(c.id));
    return (
      <div className="stack">
        <div className="print-only">
          <h2>
            TerraWing Đồng Nai · {t("Lộ trình nghề nghiệp", "Career roadmap")}
          </h2>
          <p>
            {t(
              "Dữ liệu mô phỏng, không phải kết luận đủ điều kiện tuyển dụng.",
              "Simulated data, not an eligibility decision.",
            )}
          </p>
        </div>
        <div className={"between no-print "+styles.toolbar} id="career-results" tabIndex={-1}>
          {transfer?.result === result && <strong>{transfer.fromQuick?"Hồ sơ mẫu":"Hồ sơ đang xem"} · {active.title}</strong>}
          <Button
            variant="outline"
            disabled={busy}
            onClick={() => {
              if(!demo)setPlan(null);
              show(undefined);
              fail("");
              onStage?.(hints ? 1 : 0);
              window.scrollTo({ top: 0, behavior: "instant" });
            }}
          >
            <ArrowLeft />
            {t("Sửa hồ sơ", "Edit profile")}
          </Button>
          <div className="row">
            <a className="link" href="#shiftway">
              Kiểm tra ca và thu nhập ↓
            </a>
            {saveButton}
            {demo && (
              <Button disabled={busy} onClick={onManage}>
                {t("Góc nhìn quản lý", "Planner view")} <ArrowRight />
              </Button>
            )}
            <Button variant="outline" onClick={() => window.print()}>
              <FileDown />
              {t("In / Lưu PDF", "Print / Save PDF")}
            </Button>
          </div>
        </div>
        {problem && (
          <p className="alert" role="alert">
            {problem}
          </p>
        )}
        <div className="split">
          <div className={"panel stack no-print "+styles.list}>
            <h2>{t("Nghề gợi ý", "Suggested careers")}</h2>
            <small>
              {t(
                "Điểm phù hợp trên 100, không phải xác suất trúng tuyển.",
                "Fit score out of 100. This is not a hiring probability.",
              )}
            </small>
            <small className="swipe-note">
              {t(
                "Vuốt ngang để chọn nghề khác.",
                "Swipe to explore other roles.",
              )}
            </small>
            <motion.div
              layoutScroll
              aria-busy={busy}
              className="choices"
              style={{ maxHeight: "480px" }}
            >
              {result.matches.map((j, index) => (
                <motion.button
                  layout={still ? false : "position"}
                  transition={{
                    layout: { duration: 0.32, ease: [0.22, 1, 0.36, 1] },
                  }}
                  key={j.id}
                  ref={(el) => {
                    if (el && j.id === active.id && el.parentElement) {
                      const box = el.parentElement;
                      if (box.scrollWidth > box.clientWidth)
                        box.scrollLeft = el.offsetLeft - box.offsetLeft;
                      else box.scrollTop = el.offsetTop - box.offsetTop;
                    }
                  }}
                  aria-pressed={j.id === active.id}
                  aria-disabled={busy}
                  onClick={() => !busy && match({ ...p, target: j.id })}
                >
                  <strong>
                    {index + 1}. {j.title}
                  </strong>
                  <small>{j.sector}</small>
                  <b>{Number.isFinite(j.score) ? number(j.score) : "—"} / 100</b>
                  <span className={styles.gauge} aria-hidden="true">
                    <span
                      style={{ transform: "scaleX(" + (Number.isFinite(j.score) ? Math.max(0, Math.min(100, j.score)) / 100 : 0) + ")" }}
                    />
                  </span>
                </motion.button>
              ))}
            </motion.div>
          </div>
          <div className={"panel stack "+styles.recommendation} aria-busy={busy}>
            <div key={"role-"+active.id} className={styles.role}>
              <div className={styles.rank}>
                <span>{active.source}</span>
                <span>{p.target === active.id ? t("Mục tiêu đã chọn","Selected target"):t("Theo điểm","By score")} · {t("Hạng","Rank")} {rank}/{result.matches.length}</span>
              </div>
              <div className={styles.title}>
                <h1>{active.title}</h1>
                <strong>{Number.isFinite(active.score) ? number(active.score) : "—"}<small> / 100</small></strong>
              </div>
              <p>
                {active.company} · {active.area}{" "}
                {Number.isFinite(active.distance) && Number.isFinite(active.commute_cost) && <>
                  · {number(active.distance as number)} km · ≈ {money(active.commute_cost as number)}/{t("lượt theo khoảng cách","trip by distance")}
                </>}
              </p>
            </div>
            {p.target && p.target !== active.id && (
              <p className="alert">
                {t(
                  "Nghề mục tiêu không còn trong danh mục. Đang hiển thị nghề xếp đầu.",
                  "Your target is unavailable. Showing the highest ranked role.",
                )}
              </p>
            )}
            <div className={"metrics "+styles.keyStats}>
              <Metric
                label={t("Học phí dự kiến", "Tuition estimate")}
                value={plan.feasible && Number.isFinite(plan.cost) ? money(plan.cost) : "—"}
              />
              <Metric
                label={t("Thời gian học", "Training time")}
                value={
                  plan.feasible ? plan.weeks + " " + t("tuần", "weeks") : "—"
                }
              />
              <Metric
                label={t("Kỹ năng còn thiếu", "Skill gaps")}
                value={active.missing.length}
              />
              <Metric label={t("Thu nhập giả định/tháng","Illustrative pay/month")} value={Number.isFinite(active.salary)?money(active.salary):"—"}/>
            </div>
            <div key={active.id} className={styles.why} aria-live="polite">
              <h3>{t("Vì sao gợi ý nghề này?", "Why this role?")}</h3>
              <p>
                {t("Bạn đã xác nhận", "You confirmed")}{" "}
                <b>
                  {active.matched.length}/{active.required.length}
                </b>{" "}
                {t("kỹ năng bắt buộc", "required skills")}
                {active.matched.length ? " · " + active.matched.join(", ") : ""}
                .
              </p>
              {active.missing.length>0 && <p>{t("Cần học thêm","Missing skills")} · {active.missing.join(", ")}</p>}
              {active.score === 0 && (
                <p>
                  {t(
                    "Chưa đủ thông tin để phân hạng. Hãy bổ sung kỹ năng.",
                    "Insufficient evidence to rank. Add skills first.",
                  )}
                </p>
              )}
            </div>
            {(!active.education_met || active.missing_certificates.length > 0) && (
              <div className="alert" role="status">
                <strong>
                  {t(
                    "Cần xác minh ·",
                    "Please check ·",
                  )}
                </strong>{" "}
                {!active.education_met &&
                  t(
                    `Học vấn yêu cầu ${active.education} (hiện khai báo: ${p.education || "chưa chọn"}). `,
                    `Requires ${active.education} education. `,
                  )}
                {active.missing_certificates.length > 0 &&
                  t(
                    `Thiếu chứng chỉ ${active.missing_certificates.join(", ")}.`,
                    `Missing required credentials: ${active.missing_certificates.join(", ")}.`,
                  )}
              </div>
            )}
            <div id="career-trial" ref={setSummaryHost} className={"no-print "+styles.preview}/>
            <div className="row no-print">
              {result.matches.length > 1 && <button type="button" className="link" onClick={()=>{
                const details=document.querySelector<HTMLDetailsElement>("#career-compare");
                if(!details)return;
                details.open=true;
                details.querySelector("summary")?.focus({preventScroll:true});
                details.scrollIntoView({block:"start",behavior:"instant"});
              }}>{t("So sánh tối đa 3 nghề","Compare up to three roles")} <ArrowRight size={16}/></button>}
              <a className="link" href="#training-plan">{t("Xem kế hoạch học","Review training")} <ArrowRight size={16}/></a>
            </div>
            {["J01", "J06", "J20"].includes(active.id) && (
              <a
                className="link"
                target="_blank"
                rel="noreferrer"
                href="/sources#pathway"
              >
                {t(
                  "Đối chiếu tin kho vận cũ và chương trình LILAMA 2 ↗",
                  "View historical postings and LILAMA 2 ↗",
                )}
              </a>
            )}
            <div className={styles.extraReasons}>
              {active.preferred_matched.length > 0 && (
                <p>
                  {t("Lợi thế bổ sung", "Additional strengths")} ·{" "}
                  {active.preferred_matched.join(", ")}
                </p>
              )}
              {active.components.interests === 1 && (
                <p>
                  {t(
                    "Phù hợp với ngành hoặc nghề bạn quan tâm.",
                    "Matches your stated industry or job interest.",
                  )}
                </p>
              )}
              {active.transfer_candidates.length > 0 && (
                <small>
                  {t(
                    "Có thể chuyển từ nghề cũ, cần xác nhận",
                    "Possible transfer, please confirm",
                  )}{" "}
                  · {active.transfer_candidates.join(", ")}
                </small>
              )}
              {rank === 1 && Number.isFinite(active.score) && active.score > 0 && result.matches.length > 1 && Number.isFinite(result.matches[1].score) && (
                <small>
                  {t("Chênh với nghề thứ hai", "Gap to second place")} ·{" "}
                  {result.matches[1].title} ·{" "}
                  {number(
                    Math.round((active.score - result.matches[1].score) * 10) /
                      10,
                  )}{" "}
                  {t("điểm", "points")}.{" "}
                  {t(
                    "Hãy so sánh cả học phí và lịch học.",
                    "Compare tuition and schedules too.",
                  )}
                </small>
              )}
            </div>
            <div className={styles.scoreViz}>
              <div className="between">
                <h3>
                  {t(
                    "Cấu trúc điểm phù hợp theo tiêu chí",
                    "Score contribution by criterion",
                  )}
                </h3>
                <small>
                  {t("Tổng", "Total")} {Number.isFinite(active.score) ? number(active.score) : "—"} / 100
                </small>
              </div>
              <div className={styles.scoreBars}>
                {Object.entries(active.components)
                  .map(([k, v]) => ({
                    key: k,
                    label: criteria[k] || k,
                    points: v * (result.weights[k] || 0) * 100,
                    maxPoints: (result.weights[k] || 0) * 100,
                  }))
                  .filter((x) => x.maxPoints > 0)
                  .sort((a, b) => b.maxPoints - a.maxPoints)
                  .map((item) => (
                    <div key={item.key} className={styles.scoreRow}>
                      <span>{item.label}</span>
                      <span className={styles.scoreTrack}>
                        <span
                          style={{
                            transform: `scaleX(${Math.min(1, item.points / Math.max(1, item.maxPoints))})`,
                          }}
                        />
                      </span>
                      <b>
                        {number(Math.round(item.points*10)/10)}/{number(item.maxPoints)}
                      </b>
                    </div>
                  ))}
              </div>
            </div>
            <div className="grid2">
              <div className="stack">
                <h3>{t("Bắt buộc đã có", "Required · matched")}</h3>
                <Tags
                  tone="ok"
                  items={[
                    ...active.matched,
                    ...(active.education_met ? [active.education] : []),
                    ...active.certificates
                      .filter((c) => !active.missing_certificates.includes(c))
                      .map(certificate),
                  ]}
                />
              </div>
              <div className="stack">
                <h3>
                  {t("Còn thiếu hoặc cần xác minh", "Missing or unverified")}
                </h3>
                <Tags
                  tone="warn"
                  items={[
                    ...active.missing,
                    ...active.missing_certificates.map(certificate),
                    ...(!active.education_met ? [active.education] : []),
                  ]}
                />
              </div>
            </div>
            {plan.courses.length > 0 && (
              <div className={styles.sequence}>
                <b>
                  {plan.feasible
                    ? t("Lộ trình gợi ý", "Training path")
                    : t("Lộ trình một phần", "Partial path")}
                </b>
                <p>{plan.courses.map((c) => c.title).join(" → ")}</p>
                <a className="link no-print" href="#training-plan">
                  {t("Xem từng bước học", "See training steps")}{" "}
                  <ArrowRight size={15} />
                </a>
              </div>
            )}
            <h3>{t("Kỹ năng ưu tiên", "Preferred skills")}</h3>
            <Tags
              items={active.preferred.map(
                (s) => (active.preferred_matched.includes(s) ? "✓ " : "") + s,
              )}
            />
            {((p.budget > 0 && Number.isFinite(plan.cost) && plan.cost > p.budget) ||
              active.schedule_conflicts.length > 0 ||
              plan.truncated) && (
              <div className="alert">
                {p.budget > 0 && Number.isFinite(plan.cost) && plan.cost > p.budget && (
                  <p>
                    {t("Vượt ngân sách học", "Over budget by")}{" "}
                    {money(plan.cost - p.budget)}.
                  </p>
                )}
                {active.schedule_conflicts.length > 0 && (
                  <p>
                    {t("Cần kiểm tra lại lịch học", "Check class times")} ·{" "}
                    {active.schedule_conflicts.join(", ")}
                  </p>
                )}
                {plan.truncated && (
                  <p>
                    {t(
                      "Đã chạm giới hạn tìm kiếm. Chưa chứng minh tối ưu.",
                      "Search limit reached. Optimum unproven.",
                    )}
                  </p>
                )}
              </div>
            )}
            <details>
              <summary>{t("Xem đầy đủ căn cứ", "Review all reasons")}</summary>
              <p>
                {t(
                  active.reasons.join(" "),
                  [
                    active.matched.length +
                      " required skills matched and " +
                      active.preferred_matched.length +
                      " preferred skills matched.",
                    !active.education_met
                      ? "Verify the required education level."
                      : "",
                    active.missing_certificates.length
                      ? "Check the missing credentials listed above."
                      : "",
                    p.budget && plan.cost > p.budget
                      ? "Training exceeds your current budget."
                      : "",
                    active.schedule_conflicts.length
                      ? "Some sessions may not fit your availability."
                      : "",
                    plan.truncated
                      ? "Search limit reached. The best solution is unproven."
                      : "",
                  ]
                    .filter(Boolean)
                    .join(" "),
                )}
              </p>
            </details>
            <details>
              <summary>
                {t("Nguồn yêu cầu và thời hạn", "Source and deadline")}
              </summary>
              <p>
                {active.source} · {active.company} · {active.deadline}
              </p>
              <p>
                {t("Yêu cầu gốc", "Original requirements")} ·{" "}
                {[
                  active.education,
                  ...active.required,
                  ...active.certificates.map(certificate),
                ].join(", ")}
              </p>
              <small>
                {t(
                  "Mã tin dùng để tra cứu trong bộ dữ liệu thử nghiệm. Không đại diện thông báo tuyển dụng thật.",
                  "Posting ID belongs to a demonstration dataset.",
                )}
              </small>
              {!demo && (
                <div>
                  <a
                    className="link"
                    href={"/jobs?id=" + active.id}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {t("Xem chi tiết tin", "View posting")} ↗
                  </a>
                </div>
              )}
            </details>
            <details>
              <summary>
                {t("Cách tính điểm", "How scoring works")} · {result.model}
              </summary>
              <p>
                {t(
                  "Cộng điểm thành phần nhân trọng số. Các điều kiện bắt buộc được kiểm tra riêng.",
                  "Weighted sum of components. Mandatory requirements are checked independently.",
                )}
              </p>
              <div className="table">
                <table>
                  <thead>
                    <tr>
                      <th>{t("Tiêu chí", "Criterion")}</th>
                      <th>{t("Giá trị", "Value")}</th>
                      <th>{t("Trọng số", "Weight")}</th>
                      <th>{t("Điểm đóng góp", "Contribution")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(active.components).map(([k, v]) => (
                      <tr key={k}>
                        <td>{criteria[k] || k}</td>
                        <td>{v.toFixed(3)}</td>
                        <td>{(result.weights[k] * 100).toFixed(1)}%</td>
                        <td>{(v * result.weights[k] * 100).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </div>
        </div>
        <CareerCompare
          budget={p.budget}
          active={active}
          jobs={result.matches}
          busy={busy}
          select={(id) => match({ ...p, target: id })}
        />
        <section className="panel stack no-print">
          <div className="between">
            <h2>{t("Đồ thị chuyển đổi kỹ năng", "Skill transition graph")}</h2>
            <span className="tag">
              {p.occupation || t("Hồ sơ", "Profile")} → {active.title}
            </span>
          </div>
          <SkillGraph graph={result.graph} />
        </section>
        <section id="training-plan" tabIndex={-1} className="panel stack">
          <h2>{t("So sánh lộ trình", "Compare roadmaps")}</h2>
          <small>
            {t(
              "Mỗi phương án lấy cùng hồ sơ đã xác nhận. Chọn phương án để cập nhật đồ thị và thứ tự học.",
              "Each path starts with the same confirmed profile. Select a path to update the graph and sequence.",
            )}
          </small>
          <div className="grid3">
            {result.plans.map((x) => (
              <button
                key={x.mode}
                className={styles.route}
                aria-pressed={x.mode === mode}
                disabled={busy}
                onClick={() => match(p, x.mode)}
              >
                <strong>{names[x.mode]}</strong>
                <span>
                  {x.feasible
                    ? (Number.isFinite(x.cost) ? money(x.cost) : "—") + " · " + x.weeks + " " + t("tuần", "weeks")
                    : t("Chưa đủ khóa học", "Incomplete coverage")}
                </span>
                <small>
                  {x.courses.map((c) => c.title).join(" → ") || "—"}
                </small>
              </button>
            ))}
          </div>
          {!plan.feasible && (
            <p className="alert">
              {t("Chưa có phương án đáp ứng đầy đủ", "No complete path for")} ·{" "}
              {plan.uncovered.join(", ")}
            </p>
          )}
          <h3>
            {t("Thứ tự học đề xuất", "Recommended sequence")} · {names[mode]}
          </h3>
          {plan.courses.length === 0 && plan.feasible && (
            <p>
              {t(
                "Không còn khóa học bắt buộc trong mô hình. Hãy kiểm tra lại điều kiện thực tế với đơn vị tuyển dụng.",
                "No further modeled training. Verify actual employer requirements.",
              )}
            </p>
          )}
          {plan.courses.map((c, i) => (
            <article key={c.id} className={styles.step}>
              <span>{i + 1}</span>
              <details className={styles.course} open>
                <summary>
                  {c.title} · {Number.isFinite(c.cost) ? money(c.cost) : "—"}
                </summary>
                <p>
                  {c.provider} · {c.area} · {c.weeks} {t("tuần", "weeks")} ·{" "}
                  {c.schedule}
                </p>
                <Tags
                  items={[...c.skills, ...c.certificates.map(certificate)]}
                />
                {c.prerequisites.length > 0 && (
                  <small>
                    {t("Tiên quyết", "Prerequisites")} ·{" "}
                    {c.prerequisites.join(", ")}
                  </small>
                )}
              </details>
              <Button
                variant="outline"
                disabled={busy}
                onClick={() => {
                  if (
                    confirm(
                      t(
                        "Bạn xác nhận đã hoàn thành khóa học? Hệ thống sẽ đánh giá lại theo kỹ năng tự khai.",
                        "Confirm completion and recalculate using self-reported skills?",
                      ),
                    )
                  )
                    match({ ...p, completed: [...p.completed, c.id] });
                }}
              >
                <Check />
                {t("Đã học xong", "Mark completed")}
              </Button>
            </article>
          ))}
          <h3>
            {t("Tiến độ tự khai", "Self-reported progress")} · {history.length}{" "}
            {t("khóa đã học", "completed")}
          </h3>
          <div className="row">
            {history.map((c) => (
              <Button
                size="sm"
                variant="outline"
                key={c.id}
                disabled={busy}
                onClick={() =>
                  match({
                    ...p,
                    completed: p.completed.filter((id) => id !== c.id),
                  })
                }
              >
                {c.title}
                <X />
              </Button>
            ))}
          </div>
          <p>
            {demo
              ? t(
                  "Tiến độ chỉ dùng để thử, sẽ mất khi chuyển kịch bản.",
                  "Progress resets when switching scenarios.",
                )
              : t(
                  "Chỉ dùng để tham khảo. Đánh dấu đã học không xác nhận văn bằng hay bảo đảm việc làm. Lưu hồ sơ để giữ tiến độ.",
                  "For exploration only. Course completion does not certify eligibility. Save your profile to retain progress.",
                )}
          </p>
          <div className="row no-print">
            {saveButton}
            {demo && (
              <Button onClick={onManage}>
                {t("Chuyển sang phân bổ ngân sách", "Plan training budgets")}{" "}
                <ArrowRight />
              </Button>
            )}
          </div>
        </section>
        <Transition
          summaryHost={summaryHost}
          key={JSON.stringify([active.id, mode, p.completed, result.skills, p.budget, p.availability, p.certificates, p.area, active.plan.cost, active.plan.weeks])}
          result={result}
          demo={demo}
          profile={p}
          rejected={rejected}
        />
      </div>
    );
  }
  return (
    <>
      {!demo && saveButton && <div className="row mb-4">{saveButton}</div>}
      <fieldset className="stack min-w-0" disabled={busy} aria-busy={busy}>
        <div className={"row " + styles.examples}>
          <span className="muted">
            {t("Thử hồ sơ mẫu", "Example profiles")}
          </span>
          {examples.map((v, i) => (
            <Button
              key={v.occupation}
              size="sm"
              variant={
                p.occupation === v.occupation && example === i
                  ? "default"
                  : "outline"
              }
              onClick={() => pick(i)}
            >
              {v.occupation}
            </Button>
          ))}
          {demo && (
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                document
                  .getElementById("voice-career")
                  ?.scrollIntoView({ behavior: "smooth", block: "center" })
              }
            >
              {t("Nhập bằng giọng nói (vi-VN)", "Voice input (vi-VN)")}
            </Button>
          )}
        </div>
        {!demo && (
          <VoiceToCareer
            onApply={(v) => {
              update({
                occupation: v.occupation || p.occupation,
                experience: v.experience || p.experience,
                area: v.area || p.area,
                interests: v.interests || p.interests,
                budget: v.budget !== null ? v.budget : p.budget,
                availability: v.availability || p.availability,
              });
              suggest(undefined);
              notice(
                t(
                  "Đã điền bản nháp từ lời kể. Hãy bấm “Phân tích kỹ năng” và tự xác nhận kỹ năng thực tế.",
                  "Draft filled from voice input. Click Analyze skills and confirm your skills.",
                ),
              );
            }}
          />
        )}
        <div className={styles.columns}>
          <section className="panel stack">
            <div className="between">
              <h2>{t("Kinh nghiệm của bạn", "Your experience")}</h2>
              {process.env.NEXT_PUBLIC_SAMPLE !== "1" && !demo && (
                <Upload<CV>
                  cv
                  done={(v) => {
                    read(v.text);
                    update({
                      experience: v.experience || p.experience,
                      education: v.education || p.education,
                      certificates: [
                        ...new Set([...p.certificates, ...v.certificates]),
                      ],
                    });
                    suggest(
                      v.skills.map((skill) => ({
                        skill,
                        reason: t(
                          "Tìm thấy trong CV. Chọn nếu bạn đã thực hành.",
                          "Found in CV. Select if you have practiced this skill.",
                        ),
                      })),
                    );
                  }}
                />
              )}
            </div>
            {cv && (
              <details className="note">
                <summary>
                  {t(
                    "Kiểm tra và sửa dữ liệu trích xuất bên dưới",
                    "Review and edit the extracted fields below",
                  )}
                </summary>
                <p className="max-h-32 overflow-auto whitespace-pre-wrap">
                  {cv}
                </p>
                <Button size="sm" variant="outline" onClick={() => read("")}>
                  {t("Xóa bản xem trước", "Clear preview")}
                </Button>
              </details>
            )}
            <div className="fields">
              <label>
                {t("Công việc hiện tại", "Current occupation")}
                <input
                  value={p.occupation}
                  maxLength={200}
                  placeholder={t("Ví dụ: Làm nông", "E.g. Farmer")}
                  onChange={(e) => {
                    update({ occupation: e.target.value });
                    suggest(undefined);
                  }}
                />
              </label>
              <Select
                label={t("Trình độ học vấn", "Education")}
                value={p.education}
                all={t("Chưa chọn", "Unspecified")}
                options={education}
                change={(education) => update({ education })}
              />
            </div>
            <label>
              {t("Công việc, kinh nghiệm và mong muốn", "Experience and goals")}
              <textarea
                value={p.experience}
                maxLength={18000}
                placeholder={examples[0].experience}
                onChange={(e) => {
                  update({ experience: e.target.value });
                  suggest(undefined);
                }}
              />
            </label>
            <Button
              disabled={busy || !(p.occupation.trim() || p.experience.trim())}
              onClick={analyze}
            >
              <Sparkles />
              {busy
                ? t("Đang phân tích…", "Analyzing…")
                : t("Phân tích kỹ năng", "Analyze skills")}
            </Button>
            <div className="fields">
              <Select
                label={t("Khu vực", "Area")}
                value={p.area}
                options={data.areas.map((a) => a.name)}
                all={t("Chưa chọn", "Unspecified")}
                change={(area) => update({ area })}
              />
              <label>
                {t("Ngành quan tâm", "Interests")}
                <input
                  list="sector"
                  value={p.interests}
                  onChange={(e) => update({ interests: e.target.value })}
                />
              </label>
            </div>
            <datalist id="sector">
              {data.sectors.map((s) => (
                <option value={s} key={s} />
              ))}
            </datalist>
            <details open={!!p.target || !!cv}>
              <summary>
                {t(
                  "Mục tiêu, chứng chỉ và ngân sách",
                  "Goal, credentials and budget",
                )}
              </summary>
              <div className="stack">
                <label>
                  {t("Nghề mục tiêu", "Target job")}
                  <select
                    value={p.target}
                    onChange={(e) => update({ target: e.target.value })}
                  >
                    <option value="">
                      {t("Theo điểm phù hợp", "Best fit")}
                    </option>
                    {data.jobs.map((j) => (
                      <option value={j.id} key={j.id}>
                        {j.title}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  {t(
                    "Chứng chỉ, cách nhau bằng dấu phẩy",
                    "Certificates, comma separated",
                  )}
                  <input
                    key={cv + example}
                    defaultValue={p.certificates.join(", ")}
                    onChange={(e) =>
                      update({ certificates: list(e.target.value) })
                    }
                  />
                </label>
                <div className="fields">
                  <label>
                    {t("Lương mong muốn (₫)", "Desired salary (₫)")}
                    <input
                      type="number"
                      min="0"
                      step="100000"
                      value={p.salary || ""}
                      onChange={(e) => update({ salary: +e.target.value })}
                    />
                  </label>
                  <label>
                    {t("Ngân sách học (₫)", "Training budget (₫)")}
                    <input
                      type="number"
                      min="0"
                      step="100000"
                      value={p.budget || ""}
                      onChange={(e) => update({ budget: +e.target.value })}
                    />
                  </label>
                  <Select
                    label={t("Thời gian học", "Availability")}
                    all={t("Chưa chọn", "Unspecified")}
                    options={[
                      "Ban ngày",
                      "Buổi sáng",
                      "Buổi chiều",
                      "Buổi tối",
                      "Cuối tuần",
                      "Cả ngày",
                    ]}
                    value={p.availability}
                    change={(availability) => update({ availability })}
                  />
                </div>
              </div>
            </details>
            {invalidMoney && (
              <p role="alert" className="alert">
                {t(
                  "Lương và ngân sách cần là số nguyên từ 0 đến 10 tỷ đồng.",
                  "Pay and budget must be whole VND amounts between 0 and 10 billion.",
                )}
              </p>
            )}
            <small>
              {demo
                ? t(
                    "Chỉ thử với dữ liệu giả lập. Hồ sơ này không được lưu.",
                    "Use sample data only. This profile is not saved.",
                  )
                : t(
                    "Tệp tối đa 5 MB. Không nhập thông tin nhạy cảm. CV gốc không được lưu.",
                    "5 MB maximum. Avoid sensitive information. Original CV files are discarded.",
                  )}
            </small>
          </section>
          <section id="confirm-skills" className="panel stack">
            <div className="row">
              <ListChecks color="var(--blue)" />
              <h2>{t("Xác nhận kỹ năng", "Confirm skills")}</h2>
            </div>
            <p>
              {t(
                "Chọn việc bạn từng làm. Gợi ý để trống vẫn có thể ảnh hưởng điểm chuyển đổi. Từ chối để loại khỏi lần xếp hạng này. Khi đổi mô tả, hãy kiểm tra lại.",
                "Check skills you have used. Unchecked hints may affect ranking. Reject to exclude until you change the description.",
              )}
            </p>
            {!hints && demo && (
              <div className={styles.instructions}>
                <b>{t("Thử với hồ sơ mẫu", "Try the example")}</b>
                <p>
                  {t(
                    "Chọn “Phân tích kỹ năng”, rồi đánh dấu những việc người này từng làm. Bạn cũng có thể nhập một kỹ năng bên dưới.",
                    "Select Analyze skills and check the tasks this person has done, or add a skill below.",
                  )}
                </p>
              </div>
            )}
            {hints && (
              <div className={styles.hints}>
                {hints.map((h, i) => (
                  <div
                    key={h.skill}
                    className={styles.hint}
                    data-excluded={rejected.includes(h.skill)}
                    style={{ animationDelay: Math.min(i, 6) * 45 + "ms" }}
                  >
                    <label>
                      <input
                        type="checkbox"
                        checked={p.skills.includes(h.skill)}
                        onChange={() => toggle(h.skill)}
                      />
                      <span>
                        <strong>{h.skill}</strong>
                        <small>
                          {t(
                            h.reason,
                            "Suggested from your description. Confirm only if you have practiced this skill.",
                          )}
                        </small>
                      </span>
                    </label>
                    {p.skills.includes(h.skill) ? (
                      <span className={styles.confirmed}>
                        <Check size={16} />
                        {t("Đã xác nhận", "Confirmed")}
                      </span>
                    ) : (
                      <button
                        type="button"
                        className="link text-sm mt-2"
                        aria-pressed={rejected.includes(h.skill)}
                        aria-label={t("Từ chối ", "Reject ") + h.skill}
                        onClick={() =>
                          reject((prev) =>
                            prev.includes(h.skill)
                              ? prev.filter((x) => x !== h.skill)
                              : [...prev, h.skill],
                          )
                        }
                      >
                        {rejected.includes(h.skill)
                          ? t("Đã loại · Hoàn tác", "Excluded · Undo")
                          : t("Từ chối", "Reject")}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
            {hints?.length === 0 && (
              <p className="note">
                {t(
                  "Chưa nhận diện được kỹ năng. Hãy thêm thủ công bên dưới.",
                  "No skills found. Add skills below.",
                )}
              </p>
            )}
            <form
              className="flex items-end gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (free.trim() && !p.skills.includes(free.trim()))
                  toggle(free.trim());
                write("");
              }}
            >
              <label className="flex-1">
                {t("Thêm kỹ năng", "Add a skill")}
                <input
                  list="skill"
                  value={free}
                  maxLength={120}
                  placeholder={t("Nhập hoặc chọn…", "Type or select…")}
                  onChange={(e) => write(e.target.value)}
                />
              </label>
              <datalist id="skill">
                {data.skills.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </datalist>
              <Button variant="outline" disabled={!free.trim()}>
                {t("Thêm", "Add")}
              </Button>
            </form>
            {p.skills.length > 0 && (
              <div className="row">
                {p.skills.map((s) => (
                  <button
                    className="tag ok inline-flex items-center gap-1"
                    onClick={() => toggle(s)}
                    aria-label={t("Bỏ ", "Remove ") + s}
                    key={s}
                  >
                    {s}
                    <X size={14} />
                  </button>
                ))}
              </div>
            )}
            {problem && (
              <p role="alert" tabIndex={-1} className="alert">
                {problem}
              </p>
            )}
            <Button
              disabled={
                busy ||
                invalidMoney ||
                (demo && !p.skills.length) ||
                !(
                  p.skills.length ||
                  p.occupation.trim() ||
                  p.experience.trim() ||
                  p.interests ||
                  p.target
                )
              }
              onClick={() => match()}
            >
              {busy
                ? t("Đang xử lý…", "Processing…")
                : t("Xem nghề và lộ trình", "Explore careers and paths")}
              <ArrowRight />
            </Button>
            <small className="flex items-start gap-2">
              <CircleHelp size={17} />
              {t(
                "Kết quả dựa trên dữ liệu mô phỏng. Điểm gợi ý không phải xác suất trúng tuyển.",
                "Simulated data. Scores are not hiring probabilities.",
              )}
            </small>
          </section>
        </div>
        {demo && (
          <VoiceToCareer
            onApply={(v) => {
              update({
                occupation: v.occupation || p.occupation,
                experience: v.experience || p.experience,
                area: v.area || p.area,
                interests: v.interests || p.interests,
                budget: v.budget !== null ? v.budget : p.budget,
                availability: v.availability || p.availability,
              });
              suggest(undefined);
              notice(
                t(
                  "Đã điền bản nháp từ lời kể. Hãy bấm “Phân tích kỹ năng” và tự xác nhận kỹ năng thực tế.",
                  "Draft filled from voice input. Click Analyze skills and confirm your skills.",
                ),
              );
            }}
          />
        )}
      </fieldset>
    </>
  );
}
