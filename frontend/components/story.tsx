"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  Bus,
  Compass,
  FileSearch,
  Layers,
  Route,
  Sparkles,
} from "lucide-react";
import { useApp } from "@/lib/client";
import { Button } from "./ui/button";
import s from "./story.module.css";

export function StoryArc() {
  const { t } = useApp();
  const [active, setActive] = useState(0);

  const steps = [
    {
      id: "story-01",
      num: "01",
      short: t("Kinh nghiệm", "Experience"),
      title: t("Bắt đầu từ việc bạn từng làm", "Start from everyday work"),
      desc: t(
        "Kể ngắn 15 giây bằng giọng nói hoặc gõ chữ (làm vườn, phụ kho, chở hàng) — chưa cần CV.",
        "Speak for 15 seconds or type your daily tasks — no formal CV required.",
      ),
      href: "/career",
      cta: t("Kể kinh nghiệm", "Describe work"),
    },
    {
      id: "story-02",
      num: "02",
      short: t("Kỹ năng", "Skills"),
      title: t("AI gợi ý kỹ năng chuyển đổi", "AI suggests transferable skills"),
      desc: t(
        "Bạn trực tiếp xác nhận hoặc từ chối từng kỹ năng. Không tự suy đoán bằng lái hay chứng chỉ.",
        "You confirm or reject every suggestion. Licences are never assumed.",
      ),
      href: "/career",
      cta: t("Xác nhận kỹ năng", "Confirm skills"),
    },
    {
      id: "story-03",
      num: "03",
      short: t("Nghề phù hợp", "Role fit"),
      title: t("So sánh nghề & rào cản thật", "Compare roles & real barriers"),
      desc: t(
        "Minh bạch 9 trọng số / 100 điểm và tách riêng điều kiện tuyển dụng bắt buộc (Opportunity Gap).",
        "Transparent 9-criterion score separated from mandatory hiring checks.",
      ),
      href: "/career",
      cta: t("Chọn nghề", "Explore roles"),
    },
    {
      id: "story-04",
      num: "04",
      short: t("Khóa học", "Training"),
      title: t("Lộ trình học ngắn & rõ phí", "Clear modular training path"),
      desc: t(
        "So sánh 3 hướng học (Ít học phí nhất · Nhanh nhất · Tận dụng kỹ năng) từ 31 khóa mô phỏng.",
        "Compare lowest-cost, fastest, and skill-reuse paths across 31 sample courses.",
      ),
      href: "/courses",
      cta: t("Xem khóa học", "Browse courses"),
    },
    {
      id: "story-05",
      num: "05",
      short: t("Ca & xe về", "Shifts & bus"),
      title: t("Kiểm tra hai chiều với ShiftWay 24h", "Two-way ShiftWay 24h check"),
      desc: t(
        "Tan ca 22:00 nhưng xe cuối rời bến 21:55? Kéo giờ xe (+10/+30p) để kiểm tra ngay đường về.",
        "Shift ends at 22:00 after a 21:55 last bus? Adjust schedules live.",
      ),
      href: "/shiftway",
      cta: t("Mở ShiftWay", "Open ShiftWay"),
    },
    {
      id: "story-06",
      num: "06",
      short: t("Thu nhập", "Income"),
      title: t("Tính đủ chi phí & mốc hoàn vốn", "Full cash-flow & payback"),
      desc: t(
        "Tính học phí, chứng chỉ, vé xe, giảm thu nhập và so sánh 2 kịch bản tiếp tục vs chuyển nghề.",
        "Models tuition, fares, lost pay, and stay-vs-switch cumulative cash flow.",
      ),
      href: "/shiftway",
      cta: t("Tính thu nhập", "Plan income"),
    },
    {
      id: "story-07",
      num: "07",
      short: t("Hành động", "Action"),
      title: t("Xuất Passport A4 & mã QR", "Export A4 Passport & QR"),
      desc: t(
        "Kế hoạch 30–60–90 ngày có mã QR mẫu an toàn để mang đi xác minh với trường và nhà tuyển dụng.",
        "30–60–90 day checklist with non-PII QR to verify with schools and employers.",
      ),
      href: "/demo",
      cta: t("Xem demo 90s", "Watch 90s demo"),
    },
  ] as const;

  const current = steps[active];

  return (
    <section
      id="story"
      className={s.storyShell}
      aria-labelledby="story-arc-heading"
    >
      <div className="wrap stack" style={{ gap: 28 }}>
        {/* Compact 7-step continuous journey strip */}
        <div className={s.header} style={{ marginBottom: 0 }}>
          <span className={s.kicker}>
            <Route size={15} aria-hidden="true" />
            {t(
              "Cánh đồng → Chuyển đổi → Đường băng → Cánh bay",
              "Fields → Transition → Runway → Flight",
            )}
          </span>
          <h2 id="story-arc-heading">
            {t(
              "Một hành trình 7 bước nối liền — không phải bảng tin tìm việc rời rạc",
              "One connected 7-step transition — not a disconnected job board",
            )}
          </h2>
        </div>

        <div
          className={s.chapterNav}
          role="tablist"
          aria-label={t("Hành trình chuyển nghề 7 bước", "7-step career journey")}
        >
          {steps.map((st, idx) => (
            <button
              key={st.id}
              id={st.id}
              type="button"
              role="tab"
              aria-selected={active === idx}
              onClick={() => setActive(idx)}
              style={{
                borderColor: active === idx ? "var(--blue)" : undefined,
                background:
                  active === idx
                    ? "color-mix(in srgb, var(--blue) 10%, var(--paper))"
                    : undefined,
                color: active === idx ? "var(--blue)" : undefined,
              }}
            >
              <b>{st.num}</b>
              {st.short}
            </button>
          ))}
        </div>

        <div className="panel between" style={{ gap: 18, padding: "20px 24px" }}>
          <div className="stack" style={{ gap: 6, maxWidth: "68ch" }}>
            <small style={{ color: "var(--blue)", fontWeight: 700 }}>
              {t(`Bước ${current.num} / 07 · ${current.short}`, `Step ${current.num} / 07 · ${current.short}`)}
            </small>
            <h3 style={{ margin: 0 }}>{current.title}</h3>
            <p style={{ margin: 0 }}>{current.desc}</p>
          </div>
          <Button asChild>
            <Link prefetch={false} href={current.href}>
              <Sparkles size={16} />
              {current.cta}
              <ArrowRight size={16} />
            </Link>
          </Button>
        </div>

        {/* Research Hypothesis Spotlight (Prompt 8+9 Section 07) */}
        <article
          className={s.chapter}
          data-wide="true"
          data-tone="signal"
          aria-labelledby="hypothesis-heading"
        >
          <div className={s.chapterBody}>
            <div className={s.chapterMeta}>
              <span className={s.stepNum}>RQ</span>
              <span className={s.chapterStage}>
                {t("Giả thuyết nghiên cứu trung tâm", "Core research hypothesis")}
              </span>
            </div>
            <h3 id="hypothesis-heading">
              {t(
                "Nếu chuyến xe về muộn hơn, có thêm bao nhiêu phương án chuyển nghề khả thi với cùng ngân sách?",
                "If return shuttles run later, how many more feasible transitions fit the same budget?",
              )}
            </h3>
            <p>
              {t(
                "Trong thực nghiệm mô phỏng V5 trên 30 lần chạy × 500 hồ sơ (quỹ 200 triệu ₫), dời giờ học và xe về thêm 30 phút tăng số phương án hỗ trợ từ 108,67 lên 150 suất (+41,33 suất, CP-SAT hòa ưu tiên gói rẻ). Đây là kết quả mô phỏng, không phải số người đã có việc làm thật.",
                "In V5 30-seed × 500-profile simulations (200M VND), shifting class and return buses +30 min raised feasible allocations from 108.67 to 150 (+41.33, simulated — not confirmed hires).",
              )}
            </p>
            <div className={s.pillRow} style={{ marginTop: 8 }}>
              <span className={s.statChip}>
                <strong>4.800 LĐ · &gt;121 tỷ ₫</strong>
                {t("bối cảnh đề án Đồng Nai đến 2030", "2030 Đồng Nai policy context")}
              </span>
              <span className={s.statChip}>
                <strong>16 tuyến buýt</strong>
                {t("danh mục kết nối sân bay (Sở XD)", "planned airport bus routes")}
              </span>
            </div>
            <div className={s.chapterFoot} style={{ gap: 12, flexWrap: "wrap" }}>
              <Button asChild>
                <Link prefetch={false} href="/shiftway">
                  <Bus size={16} />
                  {t("Thử ShiftWay & Policy Lab", "Try ShiftWay & Policy Lab")}
                  <ArrowRight size={16} />
                </Link>
              </Button>
              <Link prefetch={false} href="/sources#proof" className="link">
                <FileSearch size={16} />
                {t("Xem Trung tâm minh chứng", "Open Evidence Center")}
                <ArrowRight size={15} />
              </Link>
              <Link prefetch={false} href="/demo" className="link">
                <Compass size={16} />
                {t("Mở trình diễn 90 giây", "Open 90s demo")}
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>

          <div className={s.diagram}>
            <div className={s.shiftCompare}>
              <div className={s.shiftCard} data-state="blocked">
                <small>{t("Trước · Lịch gốc (A)", "Before · Baseline (A)")}</small>
                <b>{t("Ca 14:00–22:00 · Lỡ xe 21:55", "14:00–22:00 · Missed 21:55 bus")}</b>
                <span>
                  {t(
                    "Ví dụ 12 hồ sơ (16 triệu ₫): 3/12 suất · Bộ 500 hồ sơ: 108,67 suất.",
                    "12-profile example: 3/12 · 500-profile benchmark: 108.67.",
                  )}
                </span>
              </div>
              <div className={s.shiftCard} data-state="ok">
                <small>{t("Sau · Phối hợp lịch (D +30p)", "After · Coordinated (D +30m)")}</small>
                <b>{t("Đón xe 22:25 · Về nhà 23:08", "Board 22:25 · Home 23:08")}</b>
                <span>
                  {t(
                    "Ví dụ 12 hồ sơ: 5/12 suất (+2) · Bộ 500 hồ sơ: 150,00 suất (+41,33).",
                    "12-profile example: 5/12 (+2) · 500-profile benchmark: 150.00 (+41.33).",
                  )}
                </span>
              </div>
            </div>
            <small>
              <Layers size={13} style={{ display: "inline", verticalAlign: "-2px", marginRight: 5 }} />
              {t(
                "Cảnh báo công bằng: CP-SAT ưu tiên số suất rồi giảm chi nên không chọn lượt nào ở nhóm cần hỗ trợ 75%–100%. Cần mức sàn tối thiểu và con người xét duyệt.",
                "Fairness disclosure: maximizing seats then minimizing cost skips 75%–100% grant tiers; human oversight and minimum quotas are required.",
              )}
            </small>
          </div>
        </article>
      </div>
    </section>
  );
}
