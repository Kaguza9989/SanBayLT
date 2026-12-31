"use client";
import { useState, useEffect, useSyncExternalStore } from "react";
import { readPlan, subscribePlan, setPlan } from "@/lib/active-plan";
import { api } from "@/lib/client";
import { type Profile, type Result, money } from "@/lib/types";
import {
  params,
  defaults,
  example,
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
import { Loading } from "./common";
import s from "./transition.module.css";

const beats = [
  "Một gia đình ở Lộc An – Bình Sơn",
  "Từ làm nông đến kho vận",
  "Học nghề có vừa túi tiền?",
  "Tan ca rồi, về bằng cách nào?",
  "Thử thay đổi giờ đón",
  "Cùng ngân sách, thêm bao nhiêu cơ hội?",
];
const phases = [
  "Mở đầu",
  "Vấn đề",
  "Lộ trình & chi phí",
  "Rào cản thực tế",
  "Giải pháp ShiftWay",
  "Kết quả & kết luận",
];


type Props = {
  profile: Profile;
  result: Result;
  demo: boolean;
  step?: number;
  rejected?: string[];
  onInteract?: () => void;
};

export function Transition({
  profile,
  result,
  demo,
  step,
  rejected = [],
  onInteract,
}: Props) {
  const job = result.matches.find((j) => j.id === result.target)!;
  const [baselineP] = useState(() => params(job));
  const [baselineC] = useState(() => defaults(job, profile.budget));
  const [p, set] = useState(() => params(job)),
    [cash, setCash] = useState<Cash>(() => defaults(job, profile.budget)),
    [historyStack, setHistoryStack] = useState<{ p: Params; c: Cash }[]>([]);
  const [data, receive] = useState<{ request: Params; cases: Schedule[] }>(),
    [idx, choose] = useState(3),
    [tab, open] = useState(0);
  const [error, fail] = useState(""),
    [retry, again] = useState(0),
    [revision, changeRevision] = useState<Result>(),
    [busy, wait] = useState(false),
    [matchError, setMatchError] = useState("");

  useEffect(() => {
    const c = new AbortController();
    const timer = setTimeout(() => {
      api<Schedule[]>("shiftway", p, "POST", c.signal)
        .then((cases) => {
          if (c.signal.aborted) return;
          if (
            !Array.isArray(cases) ||
            cases.length !== 4 ||
            cases.some((x) => !x.methods?.[2] || !x.work || !x.lesson)
          )
            throw Error("Thiếu kết quả lịch trình.");
          receive({ request: p, cases });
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
  }, [p, retry]);

  const guided = step !== undefined;
  const current = step === 3 ? 0 : idx;
  const item = data?.cases[current],
    baseline = data?.cases[0],
    base = income(p, cash, 100);

  function pushHistory() {
    setHistoryStack((h) => [...h.slice(-14), { p, c: cash }]);
  }

  function update(k: Exclude<keyof Params, "service" | "holiday" | "conflict">, value: number) {
    onInteract?.();
    pushHistory();
    set((old) => ({ ...old, [k]: value, ...(k === "weeks" && !value ? { tuition: 0 } : {}) }));
    choose(3);
    fail("");
  }

  function patch(next: Partial<Params>) {
    onInteract?.();
    pushHistory();
    set((old) => ({ ...old, ...next }));
    choose(next.delay === 0 && next.shuttle === 0 ? 0 : 3);
    fail("");
  }

  function updateCash(nextCash: Cash) {
    onInteract?.();
    pushHistory();
    setCash(nextCash);
  }

  function undo() {
    const prev = historyStack[historyStack.length - 1];
    if (!prev) return;
    setHistoryStack((h) => h.slice(0, -1));
    set(prev.p);
    setCash(prev.c);
  }

  function resetWhatIf() {
    pushHistory();
    set(baselineP);
    setCash(baselineC);
    changeRevision(undefined);
    choose(3);
  }

  const ready = data?.request === p;
  const next = revision?.matches.find((j) => j.id === job.id);

  async function addSkills() {
    onInteract?.();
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
      });
      if (!proposed.matches.some((x) => x.id === job.id))
        throw Error("Nghề không còn trong danh mục.");
      changeRevision(proposed);
    } catch (e) {
      setMatchError((e as Error).message);
    } finally {
      wait(false);
    }
  }

  const travel = !error && item && (
    <Transit
      key={step}
      item={item}
      baseline={baseline}
      p={p}
      update={update}
      patch={patch}
      area={profile.area}
      schoolArea={Array.from(new Set(job.plan.courses.map((v) => v.area))).join(
        ", ",
      )}
      workArea={job.area}
      compact={guided}
    />
  );

  const policy = !error && data && (
    <Policy
      cases={data.cases}
      p={p}
      current={current}
      choose={(i) => {
        onInteract?.();
        choose(i);
      }}
      update={update}
      compact={guided}
    />
  );

  const comparison = (
    <div className={s.side}>
      <div>
        <h3>
          {job.title} · {job.score}/100
        </h3>
        <small>{result.model} · Điểm phù hợp, không phải xác suất tuyển.</small>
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
      {job.missing.length > 0 && (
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
        <div className={s.storyHead}>
          <span className={s.phaseTag}>
            Bước {step + 1}/6 · {phases[step]}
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
          comparison
        ) : step === 2 ? (
          <div className={s.side}>
            <p>{job.plan.courses.map((c) => c.title).join(" → ")}</p>
            <div className={s.summary}>
              <div>
                {p.weeks} tuần học<b>{money(p.tuition)}</b>
              </div>
              <div>
                Học, vé và thu nhập giảm<b>{money(base.gross)}</b>
              </div>
              <div>
                Chênh lệch ròng / tháng<b>{base.monthly === null ? "Chưa rõ" : money(base.monthly)}</b>
              </div>
            </div>
            <p>
              Thu nhập giả định {money(cash.current)} → {cash.expected === null ? "Chưa rõ" : money(cash.expected)}.
              Mỗi tháng học giảm {money(cash.lost)}. Vé {money(p.fare)}/lượt, 3
              buổi học/tuần, 22 ca/tháng.
            </p>
          </div>
        ) : (
          <>
            {status}
            {step === 5 ? (
              <>
                {policy}
                <div
                  className="panel between"
                  style={{ padding: "14px 18px", gap: 14, flexWrap: "wrap" }}
                  aria-label="Tóm tắt Passport và mã QR kết thúc hành trình"
                >
                  <div className="stack" style={{ gap: 4, flex: 1, minWidth: 220 }}>
                    <strong>TerraWing Passport · {job.title} (Kịch bản {item?.key ?? "D"})</strong>
                    <small>
                      Quét mã mẫu không chứa dữ liệu cá nhân để mở lại demo, hoặc xem bản in A4 30–60–90 ngày trong ShiftWay.
                    </small>
                    <h3 className={s.closingLine} style={{ margin: "6px 0 0" }}>
                      Khi sân bay cất cánh, người dân Đồng Nai cũng có cơ hội vươn lên.
                    </h3>
                  </div>
                  <QrSvg
                    value={`https://aerolink-dntu.vercel.app/demo?ref=${encodeURIComponent(job.id)}-${encodeURIComponent(item?.key ?? "D")}`}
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
    <section id="shiftway" className={"panel no-print " + s.workspace}>
      <div>
        <small>DNTU SKYROOTS　/　MÔ PHỎNG</small>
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
              onChange={() => {
                set({ ...p, service: !p.service });
                fail("");
              }}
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
          job={job}
          profile={profile}
          item={item}
          p={p}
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
          p={p}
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
          job={job}
          result={result}
          profile={profile}
          item={item}
          p={p}
          c={cash}
        />
      )}
      {item && ready && tab !== 5 && (
        <p className={s.note} aria-live="polite">
          Kịch bản {item.key} · {barriers(job, item, p, cash)}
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

export function Sample({
  story = false,
  exit,
}: {
  story?: boolean;
  exit?: () => void;
}) {
  const [result, store] = useState<Result>(),
    [error, fail] = useState(""),
    [retry, refresh] = useState(0);
  const [seconds, seek] = useState(0),
    [durationMode, setDurationMode] = useState<90 | 30>(90),
    [playing, play] = useState(story),
    [liveMode, setLiveMode] = useState(false),
    [cycle, reset] = useState(0);
  const [useSaved, setUseSaved] = useState(false);

  const activePlan = useSyncExternalStore(subscribePlan, readPlan, () => null);
  const savedPlan = story ? null : activePlan;

  const stepSec = durationMode / 6;
  const step = Math.min(5, Math.floor(seconds / stepSec));

  useEffect(() => {
    const c = new AbortController();
    api<Result>(
      "demo/match",
      { demo: true, profile: example, target: example.target, mode: "cost" },
      "POST",
      c.signal,
    )
      .then((r) => {
        if (!r.matches?.some((j) => j.id === r.target))
          throw Error("Chưa có kết quả phù hợp.");
        if (!c.signal.aborted) store(r);
      })
      .catch((e) => {
        if (!c.signal.aborted) fail(e.message);
      });
    return () => c.abort();
  }, [retry]);

  const running = playing && !!result && seconds < durationMode;
  useEffect(() => {
    if (!running) return;
    const start = performance.now();
    let ticks = 0;
    let timer: ReturnType<typeof setTimeout>;
    const advance = () => {
      const now = performance.now();
      const elapsed = Math.floor((now - start) / 1000);
      const delta = elapsed - ticks;
      if (delta > 0) seek((previous) => Math.min(durationMode, previous + delta));
      ticks = elapsed;
      timer = setTimeout(
        advance,
        Math.max(1, start + (ticks + 1) * 1000 - now),
      );
    };
    timer = setTimeout(advance, 1000);
    return () => clearTimeout(timer);
  }, [running, cycle, durationMode]);

  useEffect(() => {
    if (!story) return;
    const handle = (event: KeyboardEvent) => {
      if (
        event.target instanceof HTMLElement &&
        (event.target.closest("input,select,a,textarea,summary") ||
          (event.key === " " && event.target.closest("button")))
      )
        return;
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        play(false);
        seek(
          Math.max(
            0,
            Math.min(
              stepSec * 5,
              stepSec * (step + (event.key === "ArrowRight" ? 1 : -1)),
            ),
          ),
        );
      } else if (event.key === " ") {
        event.preventDefault();
        setLiveMode(false);
        play((v) => !v);
      } else if (event.key >= "1" && event.key <= "6") {
        event.preventDefault();
        play(false);
        seek((Number(event.key) - 1) * stepSec);
      } else if (event.key.toLowerCase() === "r" && !event.ctrlKey && !event.metaKey) {
        event.preventDefault();
        setLiveMode(false);
        reset((c) => c + 1);
        seek(0);
        play(true);
      }
    };
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, [story, step, stepSec]);

  if (!story && !result && !error)
    return (
      <section
        className={"panel " + s.workspace}
        style={{ minHeight: "76svh" }}
      >
        <div>
          <small>DNTU SKYROOTS　/　MÔ PHỎNG</small>
          <h2>Khả năng tiếp cận việc làm theo ca</h2>
          <p>Đang đối chiếu kỹ năng và lộ trình học…</p>
        </div>
        <Loading />
      </section>
    );

  if (!story && result) {
    const activeProfile = useSaved && savedPlan ? savedPlan.profile : example;
    const activeResult = useSaved && savedPlan ? savedPlan.result : result;
    const savedJob = savedPlan?.result.matches.find(
      (j) => j.id === savedPlan.result.target,
    );
    return (
      <div className="stack">
        {savedPlan && savedJob && (
          <div className="note between">
            <span>
              {useSaved
                ? `Đang dùng hồ sơ từ Tư vấn AI: ${savedJob.title} (${savedPlan.profile.area || savedJob.area})`
                : `Có sẵn hồ sơ bạn vừa phân tích: ${savedJob.title} (${savedPlan.profile.area || savedJob.area})`}
            </span>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setUseSaved((v) => !v)}
            >
              {useSaved ? "Quay về hồ sơ mẫu" : "Áp dụng hồ sơ của bạn"}
            </Button>
            <small>Hồ sơ tạm chỉ giữ khi điều hướng trong trang. Tải lại sẽ bỏ hồ sơ này.</small>
            <Button size="sm" variant="outline" onClick={() => {
              setUseSaved(false);
              setPlan(null);
            }}>Bỏ hồ sơ tạm</Button>
          </div>
        )}
        <Transition
          key={useSaved && savedPlan ? "saved-" + activeResult.target : "sample"}
          result={activeResult}
          profile={activeProfile}
          demo={!(useSaved && savedPlan)}
          rejected={useSaved ? savedPlan?.rejected : undefined}
        />
      </div>
    );
  }

  return (
    <section className={"panel " + s.workspace}>
      <div className="between">
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <strong>
            DNTU SKYROOTS　/　MÔ PHỎNG {story && ` · ${seconds} / ${durationMode} s`}
          </strong>
          {story && (
            <div className="row" style={{ gap: 4 }}>
              <Button
                size="sm"
                variant={durationMode === 90 ? "default" : "outline"}
                onClick={() => {
                  setDurationMode(90);
                  seek(step * 15);
                }}
              >
                90 giây
              </Button>
              <Button
                size="sm"
                variant={durationMode === 30 ? "default" : "outline"}
                onClick={() => {
                  setDurationMode(30);
                  seek(step * 5);
                }}
              >
                Rút gọn 30 giây
              </Button>
            </div>
          )}
          {liveMode && (
            <span className="tag ok">Thao tác trực tiếp · Giữ dữ liệu khi đổi bước</span>
          )}
        </div>
        {story && (
          <div className="row">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                play(false);
                seek((step - 1) * stepSec);
              }}
              disabled={!step}
            >
              Trước
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setLiveMode(false);
                if (seconds >= durationMode) {
                  seek(0);
                  reset(cycle + 1);
                  play(true);
                } else play(!playing);
              }}
            >
              {seconds >= durationMode ? "Phát lại" : playing ? "Tạm dừng" : "Tiếp tục"}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                play(false);
                seek((step + 1) * stepSec);
              }}
              disabled={step === 5}
            >
              Sau
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setLiveMode(false);
                reset(cycle + 1);
                seek(0);
                play(true);
              }}
            >
              Từ đầu
            </Button>
            <Button size="sm" variant="ghost" onClick={exit}>
              Thoát kịch bản
            </Button>
          </div>
        )}
      </div>

      {story && (
        <div className={s.storyProgress} aria-hidden="true">
          <div style={{ transform: `scaleX(${Math.min(1, seconds / durationMode)})` }} />
        </div>
      )}

      {story && (
        <div className={s.beats}>
          {[
            "Hồ sơ",
            "Kỹ năng",
            "Thu nhập",
            "Ca làm",
            "Đổi lịch",
            "Chính sách",
          ].map((label, i) => (
            <button
              type="button"
              key={label}
              aria-pressed={step === i}
              onClick={() => {
                play(false);
                seek(i * stepSec);
              }}
            >
              {i + 1} · {label}
            </button>
          ))}
        </div>
      )}
      {error ? (
        <div role="alert" className="alert">
          {error}{" "}
          <Button
            size="sm"
            onClick={() => {
              fail("");
              refresh(retry + 1);
            }}
          >
            Thử lại
          </Button>
        </div>
      ) : result ? (
        <Transition
          key={cycle}
          result={result}
          profile={example}
          demo
          step={story ? step : undefined}
          onInteract={() => {
            if (story && playing) {
              play(false);
              setLiveMode(true);
            } else if (story) {
              setLiveMode(true);
            }
          }}
        />
      ) : (
        <Loading />
      )}
      {story && (
        <small>
          Phím ← → hoặc 1–6 đổi bước · Space phát/dừng · R từ đầu · Kéo trực tiếp
          thanh trượt bất cứ lúc nào để giám khảo quan sát tác động. Dữ liệu mô phỏng.
        </small>
      )}
    </section>
  );
}
