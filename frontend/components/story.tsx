"use client";

import Link from "next/link";
import { motion, useScroll } from "framer-motion";
import {
  ArrowRight,
  Bus,
  CheckCircle2,
  Compass,
  FileSearch,
  Layers,
  Route,
  Sparkles,
  Wallet,
} from "lucide-react";
import { useApp } from "@/lib/client";
import { Button } from "./ui/button";
import s from "./story.module.css";

export function StoryArc() {
  const { t } = useApp();
  const sample = process.env.NEXT_PUBLIC_SAMPLE === "1";
  const { scrollYProgress } = useScroll();

  const anchors = [
    ["01", "#story-01", t("Cơ hội mới", "New openings")],
    ["02", "#story-02", t("Rào cản", "Barriers")],
    ["03", "#story-03", t("Kỹ năng AI", "AI skills")],
    ["04", "#story-04", t("Học nghề & vốn", "Costs")],
    ["05", "#story-05", "ShiftWay"],
    ["06", "#story-06", t("Tối ưu quỹ", "CP-SAT")],
    ["07", "#story-07", t("Minh chứng", "Evidence")],
    ["08", "#journey", t("Trải nghiệm", "Try it")],
  ] as const;

  return (
    <section
      id="story"
      className={s.storyShell}
      aria-labelledby="story-arc-heading"
    >
      <div className={s.progressTrack} aria-hidden="true">
        <motion.div
          className={s.progressFill}
          style={{ scaleX: scrollYProgress }}
        />
      </div>
      <div className="wrap">
        <div className={s.header}>
          <span className={s.kicker}>
            <Route size={15} aria-hidden="true" />
            {t(
              "Cánh đồng → Chuyển đổi → Đường băng → Cánh bay",
              "Fields → Transition → Runway → Flight",
            )}
          </span>
          <h2 id="story-arc-heading">
            {t(
              "Không chỉ là bảng tin tìm việc — mà là toàn bộ hành trình sinh kế quanh sân bay Long Thành",
              "More than a job board — a full livelihood journey around Long Thành Airport",
            )}
          </h2>
          <p>
            {t(
              "Cuộn qua 8 chặng để xem TerraWing ghép nối kỹ năng thực tế, dòng tiền chuyển nghề, chuyến xe về sau ca và thuật toán tối ưu ngân sách công cho người dân Đồng Nai.",
              "Follow 8 steps showing how TerraWing connects practical skills, transition cash flow, return shift transit, and public budget optimization.",
            )}
          </p>
        </div>

        <nav
          className={s.chapterNav}
          aria-label={t("Mục lục hành trình 8 bước", "8-step story navigation")}
        >
          {anchors.map(([num, href, label]) => (
            <a key={num} href={href}>
              <b>{num}</b>
              {label}
            </a>
          ))}
        </nav>

        <div className={s.chapters}>
          {/* 01 */}
          <article id="story-01" className={s.chapter} data-tone="terra">
            <div className={s.chapterMeta}>
              <span className={s.stepNum}>01</span>
              <span className={s.chapterStage}>
                {t("Bối cảnh Long Thành", "Long Thành context")}
              </span>
            </div>
            <h3>
              {t(
                "Một sân bay mới mở ra những cơ hội mới",
                "A new airport opens new career horizons",
              )}
            </h3>
            <p>
              {t(
                "Đề án nhân lực sân bay Long Thành đề cập kho vận, dịch vụ mặt đất và kỹ thuật. Chưa có số liệu xác nhận bao nhiêu vị trí đang mở cho cư dân Lộc An – Bình Sơn.",
                "The airport workforce plan covers logistics, ground services and technical work. The number of openings for Lộc An – Bình Sơn residents has not been verified.",
              )}
            </p>
            <div className={s.diagram}>
              <svg
                viewBox="0 0 420 96"
                role="img"
                aria-label={t(
                  "Sơ đồ chuyển tiếp từ cánh đồng sang đường băng sân bay",
                  "Diagram transitioning from agricultural fields to airport runway",
                )}
              >
                <defs>
                  <linearGradient id="st-fields" x1="0" x2="1">
                    <stop
                      offset="0%"
                      stopColor="var(--green)"
                      stopOpacity="0.22"
                    />
                    <stop
                      offset="55%"
                      stopColor="var(--cyan)"
                      stopOpacity="0.16"
                    />
                    <stop
                      offset="100%"
                      stopColor="var(--blue)"
                      stopOpacity="0.22"
                    />
                  </linearGradient>
                </defs>
                <rect
                  x="0"
                  y="10"
                  width="420"
                  height="76"
                  rx="10"
                  fill="url(#st-fields)"
                />
                <path
                  d="M16 70 Q70 50 130 62 T245 50 L398 26"
                  fill="none"
                  stroke="var(--green)"
                  strokeWidth="2.5"
                  strokeDasharray="6 5"
                />
                <path
                  d="M180 74 L398 42"
                  fill="none"
                  stroke="var(--blue)"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <path
                  d="M192 72 L386 44"
                  fill="none"
                  stroke="var(--paper)"
                  strokeWidth="1.5"
                  strokeDasharray="8 8"
                />
                <circle cx="42" cy="60" r="6" fill="var(--green)" />
                <circle cx="212" cy="54" r="6" fill="var(--signal)" />
                <circle cx="388" cy="28" r="6" fill="var(--blue)" />
                <text
                  x="16"
                  y="34"
                  fontSize="11"
                  fontWeight="700"
                  fill="var(--green)"
                >
                  {t("Cánh đồng", "Fields")}
                </text>
                <text
                  x="172"
                  y="30"
                  fontSize="11"
                  fontWeight="700"
                  fill="var(--orange)"
                >
                  {t("Chuyển đổi", "Transition")}
                </text>
                <text
                  x="322"
                  y="76"
                  fontSize="11"
                  fontWeight="700"
                  fill="var(--blue)"
                >
                  {t("Đô thị sân bay", "Airport hub")}
                </text>
              </svg>
              <div className={s.pillRow}>
                <span className={s.statChip}>
                  <strong>4.800</strong>
                  {t("người trong mục tiêu hỗ trợ toàn tỉnh đến 2030", "2030 provincial context")}
                </span>
                <span className={s.statChip}>
                  <strong>40</strong>
                  {t("nghề mô phỏng", "modeled roles")}
                </span>
                <span className={s.statChip}>
                  <strong>10</strong>
                  {t("nhóm ngành", "sectors")}
                </span>
              </div>
            </div>
            <div className={s.chapterFoot}>
              <span className={s.sourceNote}>
                {t(
                  "Bối cảnh từ Cổng thông tin Đồng Nai · Danh mục TerraWing là dữ liệu mô phỏng.",
                  "Context from Đồng Nai portal · Catalog uses simulated records.",
                )}
              </span>
            </div>
          </article>

          {/* 02 */}
          <article id="story-02" className={s.chapter} data-tone="signal">
            <div className={s.chapterMeta}>
              <span className={s.stepNum}>02</span>
              <span className={s.chapterStage}>
                {t("Bài toán thực tế", "Real-world barriers")}
              </span>
            </div>
            <h3>
              {t(
                "Những rào cản người dân có thể gặp phải",
                "Barriers local residents actually face",
              )}
            </h3>
            <p>
              {t(
                "Hợp nghề trên giấy vẫn chưa đủ để đi làm bền vững. Người dân vùng tái định cư đồng thời đối mặt ba điểm nghẽn: khó gọi tên kỹ năng không có bằng cấp, thiếu vốn trang trải lúc nghỉ việc đi học, và không có xe về sau ca tối.",
                "Paper job matches are not enough. Residents face unlabeled informal skills, income drops while studying, and missing transit after evening shifts.",
              )}
            </p>
            <div className={s.diagram}>
              <div className={s.barList}>
                <div className={s.barItem}>
                  <div className={s.barLabel}>
                    <span>
                      {t(
                        "1. Khoảng cách kỹ năng & chứng chỉ",
                        "1. Skill & credential gap",
                      )}
                    </span>
                    <span style={{ color: "var(--orange)" }}>
                      {t("Chưa quy đổi", "Unmapped")}
                    </span>
                  </div>
                  <small>
                    {t(
                      "Kinh nghiệm vận hành máy nông nghiệp, kiểm kho chưa tự chuyển thành chứng chỉ xe nâng.",
                      "Informal equipment handling doesn't automatically satisfy formal licensing.",
                    )}
                  </small>
                </div>
                <div className={s.barItem}>
                  <div className={s.barLabel}>
                    <span>
                      {t(
                        "2. Áp lực học phí & giảm thu nhập lúc học",
                        "2. Tuition & cash-flow gap",
                      )}
                    </span>
                    <span style={{ color: "var(--orange)" }}>
                      {t("Thiếu quỹ đệm", "Cash crunch")}
                    </span>
                  </div>
                  <small>
                    {t(
                      "Phải tính đồng thời học phí, vé xe đi học 2 chiều và phần thu nhập hụt đi từng tuần.",
                      "Tuition, round-trip fares, and lost wages add up before the first paycheck.",
                    )}
                  </small>
                </div>
                <div className={s.barItem}>
                  <div className={s.barLabel}>
                    <span>
                      {t(
                        "3. Lệch giờ ca làm & chuyến xe về",
                        "3. Shift & return-bus mismatch",
                      )}
                    </span>
                    <span style={{ color: "var(--red)" }}>
                      {t("Lỡ chuyến 22:00", "Missed 22:00 bus")}
                    </span>
                  </div>
                  <small>
                    {t(
                      "Tan ca lúc 22:00 nhưng chuyến xe cuối chạy lúc 21:55 khiến nhiều người phải bỏ việc.",
                      "A shift ending at 22:00 misses a 21:55 bus by just 5 minutes.",
                    )}
                  </small>
                </div>
              </div>
            </div>
            <div className={s.chapterFoot}>
              <span className={s.sourceNote}>
                {t(
                  "Ba rào cản được mô hình hóa trực tiếp trong Career, Planner và ShiftWay.",
                  "Modeled directly inside Career, Planner, and ShiftWay.",
                )}
              </span>
            </div>
          </article>

          {/* 03 */}
          <article id="story-03" className={s.chapter}>
            <div className={s.chapterMeta}>
              <span className={s.stepNum}>03</span>
              <span className={s.chapterStage}>
                {t("AI Career Matching", "AI Career Matching")}
              </span>
            </div>
            <h3>
              {t(
                "AI nhận diện kỹ năng có thể chuyển đổi",
                "AI identifies transferable skills transparently",
              )}
            </h3>
            <p>
              {sample
                ? t(
                    "Chọn hồ sơ mẫu và xác nhận hoặc từ chối từng kỹ năng gợi ý. Máy chủ dùng LSA để so khớp mô tả với nghề. Chỉ nhập ví dụ giả định.",
                    "Choose a sample profile and review each suggested skill. The server uses LSA to match descriptions to jobs. Use fictional examples only.",
                  )
                : t(
                    "Không cần CV. Hãy mô tả một ngày làm việc và xác nhận hoặc từ chối từng kỹ năng gợi ý. Hệ thống dùng MiniLM hoặc LSA dự phòng để so khớp nghề.",
                    "No CV needed. Describe a workday and review the suggested skills. Matching uses MiniLM with an LSA fallback.",
                  )}
            </p>
            <div className={s.diagram}>
              <div className={s.pillRow}>
                <span className="tag ok inline-flex items-center gap-1.5">
                  <CheckCircle2 size={14} aria-hidden="true" />
                  {t("Đã xác nhận: Quản lý vật tư", "Confirmed: Inventory")}
                </span>
                <span className="tag ok inline-flex items-center gap-1.5">
                  <CheckCircle2 size={14} aria-hidden="true" />
                  {t("Đã xác nhận: Vận hành thiết bị", "Confirmed: Equipment")}
                </span>
                <span className="tag warn">
                  {t("Cần bổ sung: Vận hành xe nâng", "Missing: Forklift")}
                </span>
              </div>
              <small>
                {t(
                  "Minh bạch trọng số điểm phù hợp / 100 · Không giả lập xác suất trúng tuyển.",
                  "Transparent /100 fit weights · Never presented as hiring probability.",
                )}
              </small>
            </div>
            <div className={s.chapterFoot}>
              <Link prefetch={false} href="/career" className="link">
                <Sparkles size={16} />
                {t("Thử nhận diện kỹ năng ngay", "Try skill inference")}
                <ArrowRight size={16} />
              </Link>
            </div>
          </article>

          {/* 04 */}
          <article id="story-04" className={s.chapter} data-tone="terra">
            <div className={s.chapterMeta}>
              <span className={s.stepNum}>04</span>
              <span className={s.chapterStage}>
                {t("Lộ trình & Income Planner", "Roadmap & Income Planner")}
              </span>
            </div>
            <h3>
              {t(
                "Lộ trình học nghề và chi phí rõ ràng",
                "Clear training paths and transition cash flow",
              )}
            </h3>
            <p>
              {t(
                "So sánh ngay 3 hướng học (Ít học phí nhất · Nhanh nhất · Tận dụng kỹ năng) kèm đồ thị kỹ năng tương tác. Tính tổng chi phí học, vé xe, giảm thu nhập và thời gian hoàn vốn ở ba kịch bản 90% · 100% · 110%.",
                "Compare lowest-cost, fastest, and skill-reuse paths with an interactive graph, plus 3-scenario payback estimates (90% · 100% · 110%).",
              )}
            </p>
            <div className={s.diagram}>
              <div className={s.pillRow}>
                <span className={s.statChip}>
                  <strong>3</strong>
                  {t("phương án lộ trình", "path modes")}
                </span>
                <span className={s.statChip}>
                  <strong>90% · 100% · 110%</strong>
                  {t("kịch bản hoàn vốn", "payback bands")}
                </span>
              </div>
              <small>
                {t(
                  "Tính bằng công thức minh bạch ngay trên trình duyệt · Hỗ trợ xuất TerraWing Passport A4 một trang.",
                  "Transparent client-side formulas · Printable 1-page A4 TerraWing Passport.",
                )}
              </small>
            </div>
            <div className={s.chapterFoot}>
              <Link prefetch={false} href="/courses" className="link">
                <Wallet size={16} />
                {t("Xem danh mục khóa học", "Explore courses")}
                <ArrowRight size={16} />
              </Link>
            </div>
          </article>

          {/* 05 — Wide ShiftWay Spotlight */}
          <article
            id="story-05"
            className={s.chapter}
            data-wide="true"
            data-tone="signal"
          >
            <div className={s.chapterBody}>
              <div className={s.chapterMeta}>
                <span className={s.stepNum}>05</span>
                <span className={s.chapterStage}>
                  {t(
                    "Trọng tâm thị giác · ShiftWay",
                    "Visual centerpiece · ShiftWay",
                  )}
                </span>
              </div>
              <h3>
                {t(
                  "Khả năng tiếp cận việc làm theo ca — kiểm tra cả lượt đi lẫn lượt về",
                  "Shift-aware job accessibility — checking both outbound and return trips",
                )}
              </h3>
              <p>
                {t(
                  "Một công việc lương tốt vẫn bất khả thi nếu người lao động không có xe về nhà sau ca 22:00. ShiftWay mô phỏng đồng thời giờ học, giờ vào–tan ca, đi bộ, trung chuyển và cho phép kéo slider thay đổi giờ xe ngay trên bản đồ.",
                  "Good pay still fails without a ride home after a 22:00 shift. ShiftWay checks walking, feeder, transfer, and return buses interactively.",
                )}
              </p>
              <div className={s.chapterFoot}>
                <Button asChild>
                  <Link prefetch={false} href="/shiftway">
                    <Bus size={17} />
                    {t("Mở mô phỏng ShiftWay", "Open ShiftWay simulator")}
                    <ArrowRight size={17} />
                  </Link>
                </Button>
              </div>
            </div>
            <div className={s.diagram}>
              <div className={s.shiftCompare}>
                <div className={s.shiftCard} data-state="blocked">
                  <small>
                    {t(
                      "Trước · Kịch bản A (Giờ gốc)",
                      "Before · Scenario A (Baseline)",
                    )}
                  </small>
                  <b>
                    {t(
                      "Ca 14:00 – 22:00 · Lỡ lượt về",
                      "Shift 14:00 – 22:00 · Missed return",
                    )}
                  </b>
                  <span>
                    {t(
                      "Chuyến xe về cuối rời bến 21:55, trước khi tan ca 5 phút → thiếu đường về nhà.",
                      "Last return shuttle leaves at 21:55, 5 minutes before shift ends.",
                    )}
                  </span>
                </div>
                <div className={s.shiftCard} data-state="ok">
                  <small>
                    {t(
                      "Sau · Kịch bản D (+30 phút xe về)",
                      "After · Scenario D (+30 min shuttle)",
                    )}
                  </small>
                  <b>
                    {t(
                      "Có cả lượt đi & về · 22:20 → 23:08",
                      "Both ways feasible · 22:20 → 23:08",
                    )}
                  </b>
                  <span>
                    {t(
                      "Lên xe về 22:25, chờ 20 phút, về tới khu tái định cư Lộc An – Bình Sơn lúc 23:08.",
                      "Board 22:25 shuttle after 20 min wait, home by 23:08.",
                    )}
                  </span>
                </div>
              </div>
              <small>
                {t(
                  "Kết quả thật từ bộ giải lịch trình /api/shiftway · Mọi thông số giờ xe, ca làm đều chỉnh được trực tiếp.",
                  "Computed live by /api/shiftway · All shuttle and shift timings are adjustable.",
                )}
              </small>
            </div>
          </article>

          {/* 06 */}
          <article id="story-06" className={s.chapter}>
            <div className={s.chapterMeta}>
              <span className={s.stepNum}>06</span>
              <span className={s.chapterStage}>
                {t(
                  "Policy Lab & OR-Tools CP-SAT",
                  "Policy Lab & OR-Tools CP-SAT",
                )}
              </span>
            </div>
            <h3>
              {t(
                "Tối ưu nguồn lực hỗ trợ cộng đồng trong cùng ngân sách",
                "Optimize public training budgets without increasing spend",
              )}
            </h3>
            <p>
              {t(
                "Thuật toán tối ưu ràng buộc CP-SAT đồng thời xét ngân sách, chỗ học, ghế xe mỗi chuyến và trần công bằng giữa các vùng — đối chiếu minh bạch với cách phân bổ theo thứ tự (FIFO) và tham lam chi phí thấp.",
                "CP-SAT jointly optimizes budget, seats, shuttle capacity, and regional equity — benchmarked transparently against FIFO and Greedy baselines.",
              )}
            </p>
            <div className={s.diagram}>
              <div className={s.barList}>
                <div className={s.barItem}>
                  <div className={s.barLabel}>
                    <span>
                      {t(
                        "Thí nghiệm 30 seed · Lịch gốc (A)",
                        "30-seed test · Baseline (A)",
                      )}
                    </span>
                    <span>30,70 / 36 {t("suất", "seats")}</span>
                  </div>
                  <div className={s.barTrack}>
                    <div
                      className={s.barFill}
                      style={{
                        background: "var(--chart-5)",
                        transform: "scaleX(0.853)",
                      }}
                    />
                  </div>
                </div>
                <div className={s.barItem}>
                  <div className={s.barLabel}>
                    <span>
                      {t(
                        "Thí nghiệm 30 seed · Phối hợp lịch (D)",
                        "30-seed test · Coordinated (D)",
                      )}
                    </span>
                    <span style={{ color: "var(--green)" }}>
                      36,00 / 36 {t("suất", "seats")}
                    </span>
                  </div>
                  <div className={s.barTrack}>
                    <div
                      className={s.barFill}
                      style={{
                        background: "var(--chart-2)",
                        transform: "scaleX(1)",
                      }}
                    />
                  </div>
                </div>
                <div className={s.barItem}>
                  <div className={s.barLabel}>
                    <span>
                      {t(
                        "1.000 hồ sơ / 1 tỷ ₫ · CP-SAT vs Tham lam",
                        "1,000 profiles / 1B VND · CP-SAT vs Greedy",
                      )}
                    </span>
                    <span style={{ color: "var(--blue)" }}>
                      524 vs 516 (+8)
                    </span>
                  </div>
                  <div className={s.barTrack}>
                    <div
                      className={s.barFill}
                      style={{
                        background: "var(--chart-1)",
                        transform: "scaleX(0.95)",
                      }}
                    />
                  </div>
                </div>
              </div>
              <small>
                {t(
                  "Nguồn: research/results45 (30 seed × 120 hồ sơ, quỹ 68 triệu ₫) & policy_v3 (seed 2026). Kết quả mô phỏng, không phải số việc làm.",
                  "Source: research/results45 & policy_v3 synthetic benchmarks. Modeled seats, not confirmed hires.",
                )}
              </small>
            </div>
            <div className={s.chapterFoot}>
              <Link prefetch={false} href="/simulation" className="link">
                <Layers size={16} />
                {t(
                  "Mở mô phỏng ngân sách 1.000 người",
                  "Open 1,000-learner simulation",
                )}
                <ArrowRight size={16} />
              </Link>
            </div>
          </article>

          {/* 07 */}
          <article id="story-07" className={s.chapter} data-tone="terra">
            <div className={s.chapterMeta}>
              <span className={s.stepNum}>07</span>
              <span className={s.chapterStage}>
                {t("Trung tâm minh chứng", "Evidence Center")}
              </span>
            </div>
            <h3>
              {t(
                "Minh chứng rõ ràng, tách bạch nguồn thật và dữ liệu mô phỏng",
                "Transparent methodology separating public records from simulations",
              )}
            </h3>
            <p>
              {t(
                "Mọi chỉ số trên TerraWing đều truy xuất được về công thức hoặc nhật ký chạy thực nghiệm. Các bản tin công khai của Đồng Nai, chương trình LILAMA 2 và giới hạn nghiên cứu được lưu riêng, không trộn vào kết quả mô phỏng.",
                "Every figure traces back to a formula or experiment log. Public Đồng Nai records, LILAMA 2 references, and limitations stay cleanly separated.",
              )}
            </p>
            <div className={s.diagram}>
              <div className={s.pillRow}>
                <span className={s.statChip}>
                  <strong>360</strong>
                  {t("dòng CSV đối chứng", "paired CSV rows")}
                </span>
                <span className={s.statChip}>
                  <strong>9</strong>
                  {t("hồ sơ nguồn Đồng Nai", "Đồng Nai references")}
                </span>
                <span className={s.statChip}>
                  <strong>{sample ? "LSA" : "100%"}</strong>
                  {sample
                    ? t("so khớp trên máy chủ", "server-side matching")
                    : t("chạy cục bộ, không gửi dữ liệu ra ngoài", "local-first execution")}
                </span>
              </div>
              <small>
                {t(
                  "Ghi rõ những phần chưa xác nhận thực địa (khảo sát cư dân, lịch xe thực tế, đối tác tuyển dụng).",
                  "Explicitly discloses unverified field items (resident survey, live bus schedules, employer confirmation).",
                )}
              </small>
            </div>
            <div className={s.chapterFoot}>
              <Link prefetch={false} href="/sources#proof" className="link">
                <FileSearch size={16} />
                {t("Xem Trung tâm minh chứng", "Open Evidence Center")}
                <ArrowRight size={16} />
              </Link>
            </div>
          </article>
        </div>

        {/* 08 Lead-in Banner */}
        <div className={s.arcBanner}>
          <div>
            <span
              style={{
                fontSize: "0.78rem",
                fontWeight: 700,
                color: "#7ef0cd",
                letterSpacing: "0.06em",
              }}
            >
              08 · {t("TRẢI NGHIỆM SẢN PHẨM", "EXPERIENCE THE PRODUCT")}
            </span>
            <h3>
              {t(
                "Sẵn sàng thử trên máy chỉ trong 90 giây?",
                "Ready to experience the 90-second simulation?",
              )}
            </h3>
            <p>
              {t(
                "Bắt đầu từ câu chuyện người lao động nông nghiệp Lộc An – Bình Sơn chuyển sang kho vận, hoặc chọn ngay chặng phù hợp với bạn bên dưới.",
                "Walk through the Lộc An – Bình Sơn resident transition story, or pick your starting step below.",
              )}
            </p>
          </div>
          <div className="row">
            <Button asChild size="lg">
              <Link prefetch={false} href="/demo">
                <Compass size={18} />
                {t("Trải nghiệm 90 giây", "90-second showcase")}
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
