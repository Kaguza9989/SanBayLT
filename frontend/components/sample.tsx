"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  X,
} from "lucide-react";
import { readPlan, subscribePlan, setPlan } from "@/lib/active-plan";
import { api } from "@/lib/client";
import { type Result } from "@/lib/types";
import { example } from "@/lib/shiftway";
import { SurveyLink } from "./survey";
import { Transition } from "./transition";
import { Button } from "./ui/button";
import { Loading } from "./common";
import s from "./transition.module.css";
import d from "@/app/demo/playback.module.css";

const chapters = [
  "Hồ sơ",
  "Kỹ năng",
  "Nghề phù hợp",
  "Thu nhập",
  "Ca làm",
  "Chính sách",
  "Kết thúc",
];
const starts = {
  90: [0, 10, 25, 40, 55, 70, 85],
  30: [0, 3, 8, 13, 18, 23, 28],
} as const;
type Duration = keyof typeof starts;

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

  const retryMatch = () => {
    fail("");
    refresh((n) => n + 1);
  };
  if (story)
    return (
      <Player result={result} error={error} retry={retryMatch} exit={exit} />
    );
  return <WorkerSample result={result} error={error} retry={retryMatch} />;
}

type SampleState = {
  result?: Result;
  error: string;
  retry: () => void;
};

function Retry({ error, retry }: Pick<SampleState, "error" | "retry">) {
  return (
    <div role="alert" className="alert">
      <div>
        <strong>{error}</strong>
        <p>
          Nếu mất Internet, hãy mở bản cục bộ trên máy đã cài TerraWing, khởi
          động ứng dụng rồi vào mục Trải nghiệm 90 giây.
        </p>
      </div>
      <Button size="sm" onClick={retry}>
        Thử lại
      </Button>
    </div>
  );
}

function WorkerSample({ result, error, retry }: SampleState) {
  const [useSaved, setUseSaved] = useState(false);
  const savedPlan = useSyncExternalStore(subscribePlan, readPlan, () => null);
  if (!result && !error)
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

  if (result) {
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
            <small>
              Hồ sơ tạm chỉ giữ khi điều hướng trong trang. Tải lại sẽ bỏ hồ sơ
              này.
            </small>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setUseSaved(false);
                setPlan(null);
              }}
            >
              Bỏ hồ sơ tạm
            </Button>
          </div>
        )}
        <Transition
          key={
            useSaved && savedPlan ? "saved-" + activeResult.target : "sample"
          }
          result={activeResult}
          profile={activeProfile}
          demo={!(useSaved && savedPlan)}
          rejected={useSaved ? savedPlan?.rejected : undefined}
        />
      </div>
    );
  }
  return <Retry error={error} retry={retry} />;
}

function Player({
  result,
  error,
  retry,
  exit,
}: SampleState & { exit?: () => void }) {
  const [seconds, seek] = useState(0),
    [duration, setDuration] = useState<Duration>(90),
    [playing, play] = useState(true),
    [waiting, setWaiting] = useState(true),
    [liveMode, setLiveMode] = useState(false),
    [cycle, reset] = useState(0);
  const player = useRef<HTMLElement>(null);
  const clock = useRef({ offset: 0 });
  const positions = starts[duration];
  const next = positions.findIndex((start) => start > seconds);
  const step = (next < 0 ? chapters.length : next) - 1;
  const done = seconds >= duration;
  const pending = !result || (waiting && step >= 4);
  const running = playing && !done && !pending;

  useEffect(() => {
    player.current?.focus({ preventScroll: true });
    const onVisibility = () => {
      if (document.hidden) play(false);
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    if (!running) return;
    // Preserve the fraction of a second on pause. Seeking replaces this object,
    // so cleanup from the preceding segment cannot move a new seek position.
    const segment = clock.current;
    const start = performance.now() - segment.offset;
    let timer: ReturnType<typeof setTimeout>;
    const advance = () => {
      const elapsed = performance.now() - start;
      const now = Math.min(duration, Math.floor(elapsed / 1000));
      seek(now);
      if (now < duration) {
        timer = setTimeout(advance, Math.max(1, (now + 1) * 1000 - elapsed));
      }
    };
    timer = setTimeout(advance, 1000 - (segment.offset % 1000));
    return () => {
      clearTimeout(timer);
      segment.offset = performance.now() - start;
    };
  }, [running, cycle, duration]);

  const revealChapter = useCallback(() => {
    const shell = player.current;
    if (shell && shell.getBoundingClientRect().top < 0)
      shell.scrollIntoView({ behavior: "instant", block: "start" });
  }, []);

  const visit = useCallback(
    (index: number, mode: Duration = duration) => {
      if (index < 0 || index >= chapters.length) return;
      revealChapter();
      play(false);
      setDuration(mode);
      const position = starts[mode][index];
      clock.current = { offset: position * 1000 };
      seek(position);
    },
    [duration, revealChapter],
  );

  const replay = useCallback(() => {
    revealChapter();
    setLiveMode(false);
    setWaiting(true);
    reset((n) => n + 1);
    clock.current = { offset: 0 };
    seek(0);
    play(true);
  }, [revealChapter]);

  const toggle = useCallback(() => {
    if (done) replay();
    else {
      if (!playing) revealChapter();
      setLiveMode(false);
      play((p) => !p);
    }
  }, [done, playing, replay, revealChapter]);

  const interact = useCallback(() => {
    play(false);
    setLiveMode(true);
  }, []);

  useEffect(() => {
    const handle = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.isComposing ||
        (event.target instanceof Element &&
          (event.target.closest(
            'input,select,a,textarea,summary,[contenteditable="true"],[role="slider"],[role="dialog"],.leaflet-container',
          ) ||
            (event.key === " " && event.target.closest("button"))))
      )
        return;
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        visit(step + (event.key === "ArrowRight" ? 1 : -1));
      } else if (event.key === " ") {
        event.preventDefault();
        if (!event.repeat) toggle();
      } else if (/^[1-7]$/.test(event.key)) {
        event.preventDefault();
        visit(Number(event.key) - 1);
      } else if (event.key.toLowerCase() === "r" && !event.repeat) {
        event.preventDefault();
        replay();
      }
    };
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, [step, visit, replay, toggle]);

  const playLabel = done ? "Phát lại" : playing ? "Tạm dừng" : "Tiếp tục";
  return (
    <section
      ref={player}
      tabIndex={-1}
      className={s.workspace + " " + d.player}
      aria-label="Hành trình chuyển nghề"
    >
      <div className={d.controls}>
        <div className={d.settings}>
          <span role="timer" aria-label="Thời gian trình diễn">
            {seconds} / {duration} s
          </span>
          <div className={d.length} role="group" aria-label="Thời lượng">
            {([90, 30] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={duration === mode}
                onClick={() => visit(step, mode)}
              >
                {mode === 90 ? "90 giây" : "Rút gọn 30 giây"}
              </button>
            ))}
          </div>
        </div>
        <div
          className={d.actions}
          role="group"
          aria-label="Điều khiển trình diễn"
        >
          <Button
            size="sm"
            variant="ghost"
            title="Trước"
            aria-label="Trước"
            onClick={() => visit(step - 1)}
            disabled={!step}
          >
            <ChevronLeft aria-hidden="true" />
            <span>Trước</span>
          </Button>
          <Button size="sm" onClick={toggle}>
            {!done && playing ? (
              <Pause aria-hidden="true" />
            ) : (
              <Play aria-hidden="true" />
            )}
            {playLabel}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            title="Sau"
            aria-label="Sau"
            onClick={() => visit(step + 1)}
            disabled={step === chapters.length - 1}
          >
            <span>Sau</span>
            <ChevronRight aria-hidden="true" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            title="Từ đầu"
            aria-label="Từ đầu"
            onClick={replay}
          >
            <RotateCcw aria-hidden="true" />
            <span>Từ đầu</span>
          </Button>
          <Button
            size="sm"
            variant="ghost"
            title="Thoát kịch bản"
            aria-label="Thoát kịch bản"
            onClick={exit}
          >
            <X aria-hidden="true" />
            <span>Thoát</span>
          </Button>
        </div>
        <div className={s.storyProgress + " " + d.progress} aria-hidden="true">
          <div style={{ transform: `scaleX(${seconds / duration})` }} />
        </div>
      </div>
      <nav className={d.chapters} aria-label="Các bước chuyển nghề">
        {chapters.map((label, index) => (
          <button
            type="button"
            key={label}
            aria-current={step === index ? "step" : undefined}
            aria-pressed={step === index}
            aria-label={index + 1 + " · " + label}
            data-past={index < step}
            onClick={() => visit(index)}
          >
            <b>{index + 1}</b>
            <span>{label}</span>
          </button>
        ))}
      </nav>
      <div
        className={d.scene}
        onFocusCapture={interact}
        onPointerDownCapture={interact}
        onClickCapture={interact}
        onInputCapture={interact}
        onWheelCapture={interact}
      >
        {error ? (
          <Retry error={error} retry={retry} />
        ) : result ? (
          <>
            <Transition
              key={cycle}
              result={result}
              profile={example}
              demo
              step={step}
              onInteract={interact}
              onPending={setWaiting}
            />
            {step === chapters.length - 1 && !pending && (
              <div className={d.finish}>
                <Button asChild>
                  <Link prefetch={false} href="/career">
                    Tự trải nghiệm
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link prefetch={false} href="/sources#proof">
                    Xem minh chứng
                  </Link>
                </Button>
                <SurveyLink />
                <small>
                  Khảo sát tự nguyện trong khoảng 2 phút. Khi mở Google Forms,
                  bạn không gửi kèm hồ sơ mô phỏng.
                </small>
              </div>
            )}
          </>
        ) : (
          <div className={d.loading}>
            <p>Đang đối chiếu kỹ năng và lộ trình học của hồ sơ mô phỏng…</p>
            <Loading />
          </div>
        )}
      </div>
      <div className={d.hint}>
        <span className="sr-only" role="status">
          Bước {step + 1} trên {chapters.length}. {chapters[step]}.
        </span>
        <small role="status">
          {liveMode
            ? "Thao tác trực tiếp · Giữ dữ liệu khi đổi bước"
            : done
              ? "Đã xem hết hành trình mô phỏng."
              : "Mô phỏng · Chạm vào nội dung để tạm dừng."}
        </small>
        <small>
          ← → hoặc 1–7 đổi bước · Phím cách phát/dừng · R từ đầu · P máy chiếu ·
          F toàn màn hình
        </small>
      </div>
    </section>
  );
}
