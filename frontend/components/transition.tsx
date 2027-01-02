"use client";
import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { readPlan, setPlan } from "@/lib/active-plan";
import { checkCases, revisedSchedule, sameRecord, scenario, type Snapshot } from "@/lib/decision";
import { TrialPreview } from "./trial-preview";
import { api } from "@/lib/client";
import { type Profile, type Result, money } from "@/lib/types";
import {
  params,
  defaults,
  income,
  type Cash,
  type Schedule,
  type Params,
} from "@/lib/shiftway";
import { Transit, Policy } from "./transit";
import { Planner, Passport, barriers, QrSvg } from "./planner";
import { OpportunityGapPanel } from "./opportunity-gap";
import { WhatIfPanel } from "./what-if";
import { Button } from "./ui/button";
import s from "./transition.module.css";

const beats = [
  "Một gia đình ở Lộc An – Bình Sơn",
  "Từ làm nông đến kho vận",
  "Nghề nào tận dụng được kinh nghiệm ấy?",
  "Học nghề có vừa túi tiền?",
  "Tan ca rồi, về bằng cách nào?",
  "Cùng ngân sách, thêm bao nhiêu cơ hội?",
  "Từ cánh đồng đến cánh bay.",
];
const phases = ["Hồ sơ mô phỏng", "Kỹ năng có thể chuyển đổi", "Nghề và điều kiện", "Chi phí và thu nhập", "Thử đổi lịch", "Hỗ trợ cộng đồng", "Bước tiếp theo"];

type Props = {
  profile: Profile;
  result: Result;
  demo: boolean;
  step?: number;
  summaryHost?: HTMLDivElement | null;
  rejected?: string[];
  onInteract?: () => void;
  onPending?: (pending: boolean) => void;
};

export function Transition({
  profile,
  result,
  demo,
  step,
  summaryHost,
  rejected = [],
  onInteract,
  onPending,
}: Props) {
  const job = result.matches.find((j) => j.id === result.target)!;
  const [saved]=useState(()=>{
    const plan=readPlan();
    return !demo && plan?.result===result ? plan.trial : undefined;
  });
  const [initial] = useState(() => params(job));
  const [baselineP] = useState(() => ({...initial, delay: 0, shuttle: 0}));
  const [baselineC] = useState(() => defaults(job, profile.budget));
  const [p, set] = useState(saved?.current.p ?? initial),
    [cash, setCash] = useState<Cash>(saved?.current.c ?? baselineC),
    [historyStack, setHistoryStack] = useState<Snapshot[]>(saved?.history ?? []);
  const baselineRef = useRef<Schedule | undefined>(undefined);
  const skillRequest = useRef<AbortController | null>(null);
  const [data, receive] = useState<{ request: Params; cases: Schedule[]; baseline: Schedule }>(),
    [idx, choose] = useState(saved?.current.idx ?? (demo ? 3 : 0)),
    [tab, open] = useState(saved?.tab ?? 0);
  useEffect(()=>{
    if(step!==undefined || location.pathname!=="/shiftway") return;
    const sync = () => {
      const index=({ "#income":2,"#policy":3,"#passport":5,"#compare":4 } as Record<string,number>)[location.hash];
      if(index!==undefined) open(index);
    };
    const frame=requestAnimationFrame(sync);
    window.addEventListener("hashchange",sync);
    return ()=>{cancelAnimationFrame(frame);window.removeEventListener("hashchange",sync);};
  },[step]);
  const [error, fail] = useState(""),
    [retry, again] = useState(0),
    [revision, changeRevision] = useState<Result | undefined>(saved?.current.revision),
    [busy, wait] = useState(false),
    [matchError, setMatchError] = useState("");

  useEffect(()=>{
    const plan=readPlan();
    if (demo || plan?.result!==result) return;
    setPlan({...plan, fromQuick:false, trial:{current:{p,c:cash,idx,revision},history:historyStack,tab}});
  },[demo,result,p,cash,idx,revision,historyStack,tab]);
  useEffect(()=>{
    if(!saved?.tab || location.pathname!=="/career")return;
    const section=document.getElementById("shiftway");
    section?.focus({preventScroll:true});
    section?.scrollIntoView({block:"start",behavior:"instant"});
  },[saved]);
  useEffect(() => {
    const c = new AbortController();
    const timer = setTimeout(() => {
      // A in each response reflects that request, including changed work
      // hours and capacity. Preserve A from the original input for What If.
      const calculate = async (input: Params) => {
        const cases = await api<Schedule[]>("shiftway", input, "POST", c.signal);
        return checkCases(cases);
      };
      const now = calculate(p);
      const original = baselineRef.current ?? (p === initial ? now : calculate(initial)).then(rows => rows[0]);
      Promise.all([now, original])
        .then(([cases, baseline]) => {
          if (c.signal.aborted) return;
          baselineRef.current = baseline;
          receive({ request: p, cases, baseline });
          fail("");
        })
        .catch((e) => {
          if (!c.signal.aborted) fail(e.message);
        });
    }, 135);
    return () => {
      clearTimeout(timer);
      c.abort();
    };
  }, [p, retry, initial]);
  useEffect(() => () => skillRequest.current?.abort(), []);

  const guided = step !== undefined;
  const current = idx;
  const ready = data?.request === p && !error;
  const item = ready ? data.cases[current] : undefined;
  const baseline = data?.baseline;
  const base = income(p, cash, 100);
  const next = revision?.matches.find((j) => j.id === job.id);
  const active = next ?? job;
  const activeResult = revision ?? result;
  const effective=scenario(p,current);
  const atBaseline =
    idx === 0 &&
    !revision &&
    sameRecord(p, initial) &&
    sameRecord(cash, baselineC);
  const trialChanged =
    idx !== 0 ||
    !!revision ||
    !sameRecord(cash, baselineC) ||
    (Object.keys(baselineP) as (keyof Params)[]).some(
      (k) => k !== "budget" && k !== "cap" && effective[k] !== baselineP[k],
    );
  useEffect(() => { onPending?.(!ready || busy); }, [ready, busy, onPending]);

  function pushHistory() {
    setHistoryStack((h) => [...h.slice(-14), { p, c: cash, revision, idx }]);
    onInteract?.();
    skillRequest.current?.abort();
    wait(false);
    setMatchError("");
  }

  function update(k: Exclude<keyof Params, "service" | "holiday" | "conflict">, value: number) {
    patch({[k]:value});
  }

  function updatePolicy(k: Exclude<keyof Params, "service" | "holiday" | "conflict">, value: number) {
    onInteract?.();
    fail("");
    if (p[k] === value) return;
    pushHistory();
    set({ ...p, [k]: value });
  }

  function patch(changes: Partial<Params>) {
    onInteract?.();
    fail("");
    const revised=revisedSchedule(p,idx,changes);
    if (revised.idx === idx && sameRecord(revised.p, p)) return;
    pushHistory();
    set(revised.p);
    choose(revised.idx);
  }

  function updateCash(nextCash: Cash) {
    onInteract?.();
    if (sameRecord(nextCash, cash)) return;
    pushHistory();
    setCash(nextCash);
  }

  function undo() {
    const prev = historyStack.at(-1);
    if (!prev) return;
    skillRequest.current?.abort();
    wait(false);
    setMatchError("");
    fail("");
    setHistoryStack((h) => h.slice(0, -1));
    set(prev.p);
    setCash(prev.c);
    choose(prev.idx);
    changeRevision(prev.revision);
  }

  function resetWhatIf() {
    onInteract?.();
    fail("");
    if (atBaseline) return;
    pushHistory();
    set(initial);
    setCash(baselineC);
    changeRevision(undefined);
    choose(0);
  }

  async function addSkills() {
    onInteract?.();
    const controller = new AbortController();
    skillRequest.current?.abort();
    skillRequest.current = controller;
    wait(true);
    setMatchError("");
    try {
      const proposed = await api<Result>(demo ? "demo/match" : "match", {
        profile: {
          ...profile,
          skills: Array.from(new Set([...profile.skills, ...job.missing])),
        },
        target: job.id,
        mode: job.plan.mode,
        demo,
        rejected: rejected.filter((x) => !job.missing.includes(x)),
      }, "POST", controller.signal);
      if(controller.signal.aborted) return;
      const updated = proposed.matches.find((x) => x.id === job.id);
      if (!updated) throw Error("Nghề không còn trong danh mục.");
      skillRequest.current = null;
      pushHistory();
      changeRevision(proposed);
      set({...p, weeks: updated.plan.weeks, tuition: updated.plan.cost});
      fail("");
    } catch (e) {
      if (!controller.signal.aborted) setMatchError((e as Error).message);
    } finally {
      if (!controller.signal.aborted) wait(false);
    }
  }

  const travel = !error && data && (
    <Transit
      key={step}
      item={data.cases[current]}
      baseline={baseline}
      baselineP={baselineP}
      p={effective}
      pending={!ready}
      update={update}
      patch={patch}
      area={profile.area}
      schoolArea={Array.from(new Set(active.plan.courses.map((v) => v.area))).join(
        ", ",
      )}
      workArea={job.area}
      compact={guided}
    />
  );

  const policy = !error && data && (
    <Policy
      cases={data.cases}
      pending={!ready}
      p={p}
      current={current}
      choose={(i) => {
        if(i!==idx)pushHistory();
        choose(i);
      }}
      update={updatePolicy}
      compact={guided}
    />
  );

  const comparison = (
    <div className={s.side}>
      <div>
        <h3>
          {job.title} · {job.score}/100
        </h3>
        <small>Điểm so khớp kỹ năng và điều kiện, không phải xác suất tuyển.</small>
      </div>
      <div className={s.skillMeter}>
        <div className="between">
          <span>Mức đáp ứng kỹ năng bắt buộc</span>
          <strong>
            {job.matched.length}/{job.required.length} kỹ năng
          </strong>
        </div>
        <span className={s.track}>
          <span
            style={{
              transform: `scaleX(${job.required.length ? job.matched.length / job.required.length : 1})`,
              background: "var(--chart-2)",
            }}
          />
        </span>
      </div>
      <p>Đã có · {result.skills.join(", ") || "Chưa xác nhận"}</p>
      <p>
        Còn thiếu · {job.missing.join(", ") || "Đã đủ kỹ năng bắt buộc"}{" "}
        {job.missing_certificates.length > 0 &&
          " · Chứng chỉ " + job.missing_certificates.join(", ")}
      </p>
      <p>
        Điều kiện · {job.education || "Cần hỏi nơi tuyển"} ·{" "}
        {job.required.join(", ")}
      </p>
      {job.missing.length > 0 && !next && (
        <div>
          <Button disabled={busy} onClick={addSkills}>
            {busy ? "Đang tính…" : "Thử bổ sung kỹ năng còn thiếu"}
          </Button>
        </div>
      )}
      {matchError && <p role="alert">{matchError}</p>}
      {next && (
        <div className={s.beforeAfter} style={{ marginTop: 4 }}>
          <div className={s.baCard} data-state="bad">
            <span className={s.baTag}>TRƯỚC BỔ SUNG</span>
            <strong>{job.score}/100 điểm</strong>
            <small>
              {money(job.plan.cost)} · {job.plan.weeks} tuần
            </small>
          </div>
          <div className={s.baArrow} aria-hidden="true">
            →
          </div>
          <div className={s.baCard} data-state="ok">
            <span className={s.baTag}>SAU BỔ SUNG KỸ NĂNG</span>
            <strong>{next.score}/100 điểm</strong>
            <small>
              {money(next.plan.cost)} · {next.plan.weeks} tuần
            </small>
          </div>
        </div>
      )}
      {next && (
        <p role="status">
          Điểm trước và sau · {job.score} → {next.score}/100 · học phí{" "}
          {money(job.plan.cost)} → {money(next.plan.cost)} · {job.plan.weeks} →{" "}
          {next.plan.weeks} tuần. Chỉ thử kỹ năng, chưa cấp chứng chỉ hay thay
          đổi hồ sơ.
        </p>
      )}
    </div>
  );

  const status = error ? (
    <div role="alert" className="alert">
      {error}{" "}
      <Button
        size="sm"
        onClick={() => {
          fail("");
          again(retry + 1);
        }}
      >
        Tính lại
      </Button>
    </div>
  ) : !ready ? (
    <p aria-live="polite" className={s.updating}>
      Đang cập nhật lịch và phân bổ…
    </p>
  ) : null;

  if (guided)
    return (
      <div className={s.workspace}>
        <div key={step} className={s.storyHead}>
          <span className={s.phaseTag}>
            Bước {step + 1}/7 · {phases[step]}
          </span>
          <h1>{beats[step]}</h1>
        </div>
        {step === 0 ? (
          <div className={s.intro}>
            <p>
              Nhân vật mô phỏng · từng làm nông, biết quản lý vật tư và vận hành
              thiết bị. Muốn chuyển sang kho vận gần sân bay Long Thành.
            </p>
            <p>
              Ngân sách học dự kiến <b>{money(profile.budget)}</b>. Liệu gia
              đình có thể duy trì thu nhập và người học có xe về sau ca?
            </p>
          </div>
        ) : step === 1 ? (
          <div className={s.side}>
            <p>Kinh nghiệm quản lý vật tư có thể dùng khi kiểm đếm hàng trong kho. Biết vận hành thiết bị là điểm khởi đầu để học quy trình làm việc an toàn.</p>
            <div className={s.summary}>
              {result.skills.map((skill) => <div key={skill}><small>Kỹ năng đã xác nhận</small><b>{skill}</b></div>)}
            </div>
            <p>Chỉ tính kỹ năng đã xác nhận. Biết vận hành thiết bị chưa thay thế được chứng chỉ nghề.</p>
          </div>
        ) : step === 2 ? (
          comparison
        ) : step === 3 ? (
          <div className={s.side}>
            <p>{active.plan.courses.map((c) => c.title).join(" → ") || (active.plan.feasible ? "Không cần học thêm theo danh mục mẫu." : "Chưa tìm được lộ trình đầy đủ.")}</p>
            <div className={s.summary}>
              <div>
                {p.weeks} tuần học<b>{money(base.tuition)}</b>
              </div>
              <div>
                Học, vé và thu nhập giảm<b>{money(base.gross)}</b>
              </div>
              <div>
                Chênh lệch ròng / tháng<b>{base.monthly === null ? "Chưa rõ" : money(base.monthly)}</b>
              </div>
            </div>
            <p>Quỹ ban đầu {money(cash.reserve)}. {base.gap ? "Cần thêm " + money(base.gap) : "Đủ chi trả trong thời gian học theo giả định"}. {base.payback !== null && base.payback > 0 && "Dự kiến hoàn vốn sau " + base.payback + " tháng kể từ khi học xong."}</p>
            <p>
              Thu nhập giả định {money(cash.current)} → {cash.expected === null ? "Chưa rõ" : money(cash.expected)}.
              Giảm {money(base.loss)} trong thời gian học. Vé {money(p.fare)}/lượt, 3
              buổi học/tuần, 22 ca/tháng.
            </p>
          </div>
        ) : (
          <>
            {(error || !data) && status}
            {step === 5 ? policy : step === 6 ? item && (
              <>
                <div
                  className="panel between"
                  style={{ padding: "14px 18px", gap: 14, flexWrap: "wrap" }}
                  aria-label="Tóm tắt Passport và mã QR kết thúc hành trình"
                >
                  <div className="stack" style={{ gap: 4, flex: 1, minWidth: 220 }}>
                    <strong>TerraWing Passport · {job.title} (Kịch bản {item.key})</strong>
                    <small>
                      {baseline?.work.reason ? `Lịch gốc (${baseline.work.reason.toLowerCase()}) → ` : ""}
                      Kịch bản {item.key}: {!effective.bus ? "hết ghế xe" : item.work.reason ? item.work.reason.toLowerCase() : "có xe hai chiều"} · {barriers(active, item, effective, cash)}
                    </small>
                    <small>
                      Quét mã mẫu không chứa dữ liệu cá nhân để mở lại demo, hoặc xem bản in A4 30–60–90 ngày trong ShiftWay.
                    </small>
                    <h3 className={s.closingLine} style={{ margin: "6px 0 0" }}>
                      Khi sân bay cất cánh, người dân Đồng Nai cũng có cơ hội vươn lên.
                    </h3>
                  </div>
                  <QrSvg
                    value={`https://aerolink-dntu.vercel.app/demo?ref=${encodeURIComponent(job.id)}-${encodeURIComponent(item.key)}`}
                    size={104}
                  />
                </div>
              </>
            ) : (
              travel
            )}
          </>
        )}
      </div>
    );

  return (
    <section id="shiftway" tabIndex={-1} className={"panel no-print " + s.workspace}>
      {summaryHost && createPortal(<TrialPreview job={job} reserve={profile.budget} current={{p,c:cash,idx,revision}}
        item={item} baseline={baseline} changed={trialChanged} canUndo={historyStack.length>0} busy={(!error && !ready)||busy} error={error}
        onTry={shuttle=>patch({shuttle})} onRetry={()=>{fail("");again(n=>n+1);}}
        onUndo={undo} onReset={resetWhatIf}
        onMore={()=>{
          open(4);
          const section=document.getElementById("shiftway");
          section?.focus({preventScroll:true});
          section?.scrollIntoView({block:"start",behavior:"instant"});
        }}
      />,summaryHost)}
      <div>
        <small>Dữ liệu mô phỏng · Lịch và giá vé giả định</small>
        <h2>Khả năng tiếp cận việc làm theo ca</h2>
        <p>
          {job.title} ·{" "}
          {profile.area && profile.area !== job.area
            ? profile.area + " → "
            : ""}
          {job.area}. Thử một lịch chung cho các khóa. Học và đi làm ở hai giai
          đoạn riêng.
        </p>
      </div>
      <div className={s.choices}>
        {["ShiftWay", "Rào cản", "Thu nhập", "Policy Lab", "Trước và sau", "Passport"].map(
          (label, i) => (
            <button
              type="button"
              key={label}
              aria-pressed={tab === i}
              onClick={() => open(i)}
            >
              {label}
            </button>
          ),
        )}
      </div>
      {status}
      {tab === 0 && !data && !error && (
        <div className="skeleton" style={{ minHeight: "50svh" }} />
      )}
      {tab === 0 && (
        <>
          {travel}
          <label>
            <input
              type="checkbox"
              checked={p.service}
              onChange={() => patch({service: !p.service})}
            />{" "}
            Có dữ liệu lịch xe
          </label>
          <label>
            <input type="checkbox" checked={p.holiday}
              onChange={() => patch({ holiday: !p.holiday })} />{" "}
            Ngày nghỉ không có xe trong cả hành trình
          </label>
          <label>
            <input type="checkbox" checked={p.conflict} disabled={!p.weeks}
              onChange={() => patch({ conflict: !p.conflict })} />{" "}
            Đã có lớp khác 18:00–18:30, kể cả thời gian đi và về
          </label>
          <small>
            Tiền xe đi làm dự tính {money(base.travel)}/tháng ·{" "}
            {cash.expected
              ? ((base.travel * 100) / cash.expected).toFixed(1) +
                "% thu nhập mới"
              : "chưa có thu nhập để đối chiếu"}
            . Nếu thiếu xe, chi phí chỉ là giả định khi mở được tuyến.
          </small>
        </>
      )}
      {tab === 1 && (
        <OpportunityGapPanel
          job={active}
          profile={profile}
          item={item}
          p={effective}
          c={cash}
          onOpenWhatIf={() => open(4)}
        />
      )}
      {tab === 2 && (
        <Planner p={p} c={cash} setCash={updateCash} change={update} />
      )}
      {tab === 3 && policy}
      {tab === 4 && (
        <WhatIfPanel
          job={job}
          result={result}
          p={effective}
          c={cash}
          baselineP={baselineP}
          baselineC={baselineC}
          item={item}
          baseline={baseline}
          next={next}
          busy={busy}
          matchError={matchError}
          canUndo={historyStack.length > 0}
          onPatchP={patch}
          onChangeCash={updateCash}
          onAddSkills={addSkills}
          onUndo={undo}
          onReset={resetWhatIf}
        />
      )}
      {tab === 5 && ready && item && (
        <Passport
          job={active}
          result={activeResult}
          profile={profile}
          item={item}
          hypothetical={!!next}
          p={effective}
          c={cash}
        />
      )}
      {item && ready && tab !== 5 && (
        <p className={s.note} aria-live="polite">
          Kịch bản {item.key} · {next && "Giả định đã bổ sung kỹ năng · "}{barriers(active, item, effective, cash)}
        </p>
      )}
      <small>
        Đổi nghề hoặc lộ trình sẽ đặt lại giả định.{" "}
        <a className="link" href="/sources#proof">
          Xem nguồn và giới hạn ↗
        </a>
      </small>
    </section>
  );
}
