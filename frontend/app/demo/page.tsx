"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import { terminal } from "@/components/airport";
import { Logo } from "@/components/shell";
import { Career } from "@/components/career";
import dynamic from "next/dynamic";
import { Loading } from "@/components/common";
import { Button } from "@/components/ui/button";
import { useApp } from "@/lib/client";
import {
  Maximize,
  Minimize,
  Accessibility,
  Play,
  RotateCcw,
  ArrowRight,
  PlaneTakeoff,
  Monitor,
} from "lucide-react";
import { SkipMotion } from "@/lib/motion";
import { motion, MotionConfig } from "framer-motion";
import s from "./demo.module.css";

const Sample = dynamic(
  () => import("@/components/sample").then((m) => m.Sample),
  { loading: () => <Loading /> },
);
const Simulation = dynamic(
  () => import("@/components/simulation").then((m) => m.Simulation),
  { loading: () => <Loading /> },
);
const Shield = dynamic(
  () => import("@/components/shield").then((m) => m.Shield),
  { loading: () => <Loading /> },
);

export default function Demo() {
  const [story, run] = useState(false);
  const launcher = useRef<HTMLButtonElement>(null);
  const restoreLauncher = useRef(false);
  const { t, notice, loading } = useApp(),
    [skip, setSkip] = useState(false),
    [full, setFull] = useState(false),
    [fullProjector, setFullProjector] = useState(true),
    [highContrast, setHighContrast] = useState(false),
    [i, choose] = useState(0),
    [stage, setStage] = useState(0),
    [example, setExample] = useState(0),
    [version, reset] = useState(0);

  const projector = full ? fullProjector : highContrast;
  const toggleProjector = useCallback(() => {
    if (full) setFullProjector((v) => !v);
    else setHighContrast((v) => !v);
  }, [full]);

  useEffect(() => {
    const update = () => {
      setFull(Boolean(document.fullscreenElement));
      setFullProjector(true);
    };
    document.addEventListener("fullscreenchange", update);
    return () => document.removeEventListener("fullscreenchange", update);
  }, []);

  const fullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      notice(
        t(
          "Trình duyệt không cho phép toàn màn hình.",
          "Fullscreen is unavailable.",
        ),
      );
    }
  }, [notice, t]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof Element &&
        e.target.closest(
          'input,select,textarea,a,summary,[contenteditable="true"],[role="slider"],[role="dialog"],.leaflet-container',
        )
      )
        return;
      if (
        e.defaultPrevented ||
        e.repeat ||
        e.isComposing ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey
      )
        return;
      if (e.key.toLowerCase() === "p") {
        e.preventDefault();
        toggleProjector();
      } else if (e.key.toLowerCase() === "f") {
        e.preventDefault();
        void fullscreen();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fullscreen, toggleProjector]);

  useEffect(() => {
    if (!story && restoreLauncher.current) {
      restoreLauncher.current = false;
      launcher.current?.focus({ preventScroll: true });
    }
  }, [story]);

  function exitStory() {
    restoreLauncher.current = true;
    run(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function go(next: number) {
    if (next !== i) {
      choose(next);
      setStage(0);
      setExample(0);
    }
    window.scrollTo({ top: 0, behavior: "instant" });
    requestAnimationFrame(() =>
      document.getElementById("story")?.focus({ preventScroll: true }),
    );
  }

  const stories = [
    [
      t("Chuyển nghề", "Transition"),
      example
        ? t("Kinh nghiệm nào có thể dùng lại?", "Which skills transfer?")
        : t("Từ làm nông đến kho vận", "From farming to logistics"),
      example
        ? t(
            "Đọc hồ sơ mẫu, xác nhận kỹ năng và xem thứ tự nghề thay đổi ra sao.",
            "Review the profile, confirm skills and compare the ranking.",
          )
        : t(
            "Một người dân khu tái định cư Lộc An – Bình Sơn muốn tìm việc gần sân bay.",
            "A resident of Lộc An – Bình Sơn resettlement area is looking for work near Long Thành airport.",
          ),
    ],
    [
      t("Ngân sách", "Budget"),
      t("Ngân sách đủ cho bao nhiêu người?", "How many people can we train?"),
      t(
        "Thử đổi ngân sách và nhu cầu tuyển dụng. Mô phỏng dùng một nhóm giả lập riêng, không lấy hồ sơ cá nhân ở bước trước.",
        "Adjust the budget and demand. This simulation uses a separate synthetic group, independent of the previous profile.",
      ),
    ],
    [
      "TerraWing Shield",
      t("Một tin tuyển dụng, hai phiên bản", "One posting, two versions"),
      t(
        "Kiểm tra tin đã chỉnh sửa rồi so sánh với thông báo gốc AL-027.",
        "Check the modified notice and compare it with AL-027.",
      ),
    ],
    [
      t("Đô thị", "City"),
      t("Khi nhu cầu logistics tăng gấp đôi", "When logistics demand doubles"),
      t(
        "Xem nhu cầu theo khu vực, kỹ năng còn thiếu và những lớp cần ưu tiên.",
        "Inspect regional demand, missing skills and course priorities.",
      ),
    ],
  ];

  return (
    <SkipMotion.Provider value={skip}>
      <MotionConfig reducedMotion={skip ? "always" : "user"}>
        <link rel="preload" as="image" fetchPriority="high" href={terminal} />
        <div data-still={skip} data-projector={projector}>
          <div className={s.header}>
            <div className="wrap between">
              <Logo />
              <span className={s.guide}>
                {t(
                  "Long Thành  /  Trình diễn 90 giây",
                  "Long Thành  /  90-second demo",
                )}
              </span>
              <div className={"row " + s.tools}>
                <Button
                  variant="outline"
                  size="sm"
                  aria-label={t("Chế độ máy chiếu", "Projector mode")}
                  aria-pressed={projector}
                  title={t(
                    "Máy chiếu với chữ lớn, tương phản cao (P)",
                    "Large, high-contrast projector display (P)",
                  )}
                  onClick={toggleProjector}
                >
                  <Monitor size={16} />
                  <span>{t("Máy chiếu", "Projector")}</span>
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  title={
                    skip
                      ? t("Bật chuyển động", "Enable motion")
                      : t("Bỏ qua chuyển động", "Skip motion")
                  }
                  aria-label={t("Bỏ qua chuyển động", "Skip motion")}
                  aria-pressed={skip}
                  onClick={() => setSkip(!skip)}
                >
                  <Accessibility aria-hidden="true" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  title={t("Đặt lại demo", "Reset demo")}
                  aria-label={t("Đặt lại demo", "Reset demo")}
                  onClick={() => {
                    run(false);
                    go(0);
                    setStage(0);
                    setExample(0);
                    reset((v) => v + 1);
                    notice(t("Đã khôi phục kịch bản ban đầu.", "Demo reset."));
                  }}
                >
                  <RotateCcw />
                  <span>{t("Đặt lại demo", "Reset demo")}</span>
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={fullscreen}
                  aria-label={
                    full
                      ? t("Thoát toàn màn hình", "Exit fullscreen")
                      : t("Toàn màn hình", "Fullscreen")
                  }
                >
                  {full ? <Minimize /> : <Maximize />}
                </Button>
              </div>
            </div>
          </div>
          <div className={"wrap work " + s.showcase}>
            {story ? (
              <Sample story key={version} exit={exitStory} />
            ) : (
              <>
                <div className={s.storyLauncher}>
                  <div className={s.launcherCopy}>
                    <strong className={s.launcherKicker}>
                      {t(
                        "Từ việc đồng áng đến một ca ở kho hàng",
                        "From farm work to a warehouse shift",
                      )}
                    </strong>
                    <small>
                      {t(
                        "Thử đổi giờ xe và tính chi phí học. Chỉ nhập ví dụ giả định, tránh thông tin cá nhân.",
                        "Try a later shuttle and compare training costs. Use examples only and avoid personal details.",
                      )}
                    </small>
                  </div>
                  <Button
                    ref={launcher}
                    disabled={loading}
                    onClick={() => {
                      run(true);
                      window.scrollTo(0, 0);
                    }}
                  >
                    <Play />
                    {t("Phát hành trình 90 giây", "Play the 90-second journey")}
                  </Button>
                </div>
                <nav
                  className={s.tabs}
                  aria-label={t(
                    "Kịch bản trình diễn",
                    "Presentation scenarios",
                  )}
                >
                  {stories.map(([name], k) => (
                    <button
                      type="button"
                      key={name}
                      aria-pressed={k === i}
                      onClick={() => go(k)}
                    >
                      <b>{"ABCD"[k]}</b>
                      {name}
                      {k === i && (
                        <motion.span
                          aria-hidden="true"
                          className={s.tabMark}
                          layoutId="demo-tab"
                          transition={{
                            duration: 0.3,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                        />
                      )}
                    </button>
                  ))}
                </nav>
                <div
                  className={s.banner}
                  style={
                    {
                      "--terminal": "url(" + terminal + ")",
                    } as React.CSSProperties
                  }
                >
                  <span>
                    <PlaneTakeoff size={17} />
                    {t("Dữ liệu giả lập độc lập", "Isolated synthetic data")}
                    {i < 2 && (
                      <>
                        {" "}
                        ·{" "}
                        {i === 0
                          ? t("Người dân", "Resident")
                          : t("Góc nhìn quản lý", "Planner")}
                      </>
                    )}
                  </span>
                  <div className="scene" key={`${i}-${example}-${stage === 2}`}>
                    <h1 id="story" tabIndex={-1}>
                      {!i && stage === 2
                        ? t(
                            "Từ kỹ năng đến lộ trình học",
                            "From skills to a learning plan",
                          )
                        : stories[i][1]}
                    </h1>
                    <p>
                      {!i && stage === 2
                        ? t(
                            "Đối chiếu điều kiện bắt buộc và học phí, rồi chuyển sang góc nhìn quản lý.",
                            "Review requirements and tuition before switching to the planner view.",
                          )
                        : stories[i][2]}
                    </p>
                  </div>
                </div>
                {i < 2 && (
                  <ol
                    className={s.steps}
                    aria-label={t("Các bước tự trải nghiệm", "Try it yourself")}
                  >
                    {[
                      t("Kinh nghiệm", "Experience"),
                      t("Xác nhận", "Confirm"),
                      t("Chọn nghề", "Explore"),
                      t("Phân bổ", "Allocate"),
                    ].map((name, n) => {
                      const current = i === 1 ? 3 : stage;
                      return (
                        <li
                          key={name}
                          aria-current={current === n ? "step" : undefined}
                          data-past={n < current}
                        >
                          <b>{n + 1}</b>
                          {name}
                          {n < 3 && (
                            <span className={s.connector} aria-hidden="true" />
                          )}
                        </li>
                      );
                    })}
                  </ol>
                )}
                <div className="scene" key={version + "-" + i}>
                  {i === 0 ? (
                    <Career
                      demo
                      onStage={setStage}
                      onExample={setExample}
                      onManage={() => go(1)}
                    />
                  ) : i === 2 ? (
                    <Shield demo />
                  ) : (
                    <Simulation demo city={i === 3} />
                  )}
                </div>
                <div className="between mt-6 no-print">
                  <small className={s.demoFootNote}>
                    {t(
                      "Không lưu vào hồ sơ. Nhấn P để bật máy chiếu, F để xem toàn màn hình.",
                      "No profile changes. Press P for projector mode and F for fullscreen.",
                    )}
                  </small>
                  <Button
                    onClick={() => {
                      go((i + 1) % 4);
                    }}
                  >
                    {t("Kịch bản tiếp", "Next scenario")} · {"BCDA"[i]}{" "}
                    <ArrowRight />
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      </MotionConfig>
    </SkipMotion.Provider>
  );
}
