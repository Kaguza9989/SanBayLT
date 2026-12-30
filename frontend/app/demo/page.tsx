"use client";
import { useState } from "react";
import { Logo } from "@/components/shell";
import { Career } from "@/components/career";
import dynamic from "next/dynamic";
import { Loading } from "@/components/common";
import { Button } from "@/components/ui/button";
import { useApp } from "@/lib/client";
import { Maximize, RotateCcw, ArrowRight, PlaneTakeoff } from "lucide-react";
import { motion } from "framer-motion";
import s from "./demo.module.css";
const Simulation = dynamic(
  () => import("@/components/simulation").then((m) => m.Simulation),
  { loading: () => <Loading /> },
);
const Shield = dynamic(
  () => import("@/components/shield").then((m) => m.Shield),
  { loading: () => <Loading /> },
);

export default function Demo() {
  const { t, notice } = useApp(),
    [i, choose] = useState(0),
    [stage, setStage] = useState(0),
    [example, setExample] = useState(0),
    [version, reset] = useState(0);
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
            "Một người dân ở khu tái định cư Lộc An – Bình Sơn muốn tìm việc gần sân bay Long Thành.",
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
      "AeroShield",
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
  async function fullscreen() {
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
  }
  return (
    <>
      <div className={s.header}>
        <div className="wrap between">
          <Logo />
          <span className={s.guide}>
            {t(
              "Long Thành  /  Trình diễn 90 giây",
              "Long Thành  /  90-second demo",
            )}
          </span>
          <div className="row">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                go(0);
                setStage(0);
                setExample(0);
                reset((v) => v + 1);
                notice(t("Đã khôi phục kịch bản ban đầu.", "Demo reset."));
              }}
            >
              <RotateCcw />
              {t("Đặt lại demo", "Reset demo")}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={fullscreen}
              aria-label={t("Toàn màn hình", "Fullscreen")}
            >
              <Maximize />
            </Button>
          </div>
        </div>
      </div>
      <div className={"wrap work " + s.showcase}>
        <nav
          className={s.tabs}
          aria-label={t("Kịch bản trình diễn", "Presentation scenarios")}
        >
          {stories.map(([name], k) => (
            <button key={name} aria-pressed={k === i} onClick={() => go(k)}>
              <b>{"ABCD"[k]}</b>
              {name}
              {k === i && (
                <motion.span
                  aria-hidden="true"
                  className={s.tabMark}
                  layoutId="demo-tab"
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                />
              )}
            </button>
          ))}
        </nav>
        <div className={s.banner}>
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
            aria-label={t("Lộ trình 90 giây", "90-second walkthrough")}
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
                  {n < 3 && <span className={s.connector} aria-hidden="true" />}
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
          <small>
            {t(
              "Không ghi dữ liệu vào hồ sơ. Chuyển kịch bản sẽ làm mới đầu vào.",
              "Profile data is untouched. Switching scenarios clears inputs.",
            )}
          </small>
          <Button
            onClick={() => {
              go((i + 1) % 4);
            }}
          >
            {t("Kịch bản tiếp", "Next scenario")} · {"BCDA"[i]} <ArrowRight />
          </Button>
        </div>
      </div>
    </>
  );
}
