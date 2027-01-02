"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Calculator,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Cpu,
  FileCheck2,
  X,
} from "lucide-react";
import { Heading, Select } from "@/components/common";
import { Button } from "@/components/ui/button";
import { api, useApp } from "@/lib/client";
import {
  AREAS,
  EVERYDAY_SKILLS,
  POLICY_TIERS,
  SKILL_LABEL_MAP,
  type AreaId,
  type PolicyTierId,
  type SkillId,
} from "@/lib/data/dongnai-ecosystem";
import {
  evaluateCareerMatches,
  inferSuggestedSkillsFromText,
} from "@/lib/engines/career-engine";
import { useTerraWingStore } from "@/lib/store";
import { money } from "@/lib/types";

const JOB_SUGGESTIONS = [
  "Làm vườn / trồng tiêu",
  "Công nhân sản xuất / kiểm hàng",
  "Chạy xe tải nhỏ / giao hàng",
  "Nấu ăn / phụ bếp",
  "Bộ đội xuất ngũ / trực bảo vệ",
  "Bán hàng / phục vụ quán",
];

export default function CareerPage() {
  const { t, notice } = useApp();
  const router = useRouter();
  const {
    state,
    updateCareerProfile,
    confirmSuggestedSkill,
    rejectSuggestedSkill,
    toggleSavedCareer,
    selectTargetCareer,
  } = useTerraWingStore();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [backendCheck, setBackendCheck] = useState<{
    status: "idle" | "busy" | "ok" | "offline";
    model?: string;
    topTitle?: string;
  }>({ status: "idle" });

  const suggestedFromText = inferSuggestedSkillsFromText(
    state.currentJob,
    state.confirmedSkills,
    state.rejectedSuggestedSkills,
  );

  const allMatches = evaluateCareerMatches(
    {
      currentJob: state.currentJob,
      areaId: state.areaId,
      confirmedSkills: state.confirmedSkills,
      rejectedSuggestedSkills: state.rejectedSuggestedSkills,
      practicedSkills: state.practicedSkills,
      budgetVnd: state.budgetVnd,
      freeHoursPerWeek: state.freeHoursPerWeek,
      policyTierId: state.finance.policyTierId,
      confirmedGrantVnd: state.finance.confirmedGrantVnd,
      currentMonthlyIncome: state.finance.currentMonthlyIncome,
      incidentalFeeVnd: state.finance.incidentalFeeVnd,
      jobSearchMonths: state.finance.jobSearchMonths,
      studyIncomeRetentionPct: state.finance.studyIncomeRetentionPct,
      targetCareerId: state.targetCareerId,
      customTargetDocFeeVnd: state.finance.docFeeVnd,
      customTargetStudyMonths: state.finance.studyMonths,
      customTargetSalary: state.finance.expectedTargetSalary,
    },
    state.courses,
  );

  const top3 = allMatches.slice(0, 3);
  const feasibleCount = allMatches.filter((m) => m.feasibility === "feasible").length;

  const toggleConfirmedSkill = (skillId: SkillId) => {
    const exists = state.confirmedSkills.includes(skillId);
    const next = exists
      ? state.confirmedSkills.filter((s) => s !== skillId)
      : [...state.confirmedSkills, skillId];
    updateCareerProfile({ confirmedSkills: next });
  };

  const runBackendCrossCheck = async () => {
    setBackendCheck({ status: "busy" });
    try {
      const skillText = state.confirmedSkills
        .map((id) => SKILL_LABEL_MAP[id])
        .join(", ");
      const res = await api<{
        model?: string;
        matches?: Array<{ title?: string }>;
      }>("demo/match", {
        demo: true,
        profile: {
          occupation: state.currentJob,
          experience: skillText,
          area: AREAS.find((a) => a.id === state.areaId)?.shortName ?? "Long Thành",
          budget: state.budgetVnd,
          skills: [],
          education: "THPT",
        },
      });
      setBackendCheck({
        status: "ok",
        model: res.model || "MiniLM / LSA",
        topTitle: res.matches?.[0]?.title,
      });
      notice(
        t("Đã đối chiếu thêm bằng mô hình AI ngữ nghĩa.", "Cross-checked with semantic AI model."),
      );
    } catch {
      setBackendCheck({ status: "offline" });
      notice(
        t(
          "Chưa kết nối được mô hình AI trên máy chủ — đang dùng thuật toán đối chiếu minh bạch cục bộ.",
          "Semantic backend unavailable — using transparent local rule engine.",
        ),
      );
    }
  };

  return (
    <div className="stack">
      <Heading
        badge={t("Tìm nghề phù hợp", "Career Guidance")}
        title={t(
          "Tìm nghề quanh sân bay Long Thành phù hợp với kỹ năng của bạn",
          "Find Realistic Long Thanh Airport-Area Careers",
        )}
        lead={t(
          "Chỉ tính điểm trên kỹ năng bạn tự xác nhận và kỹ năng đã thử nghề — không dùng tuổi hay giới tính để hạ điểm. Mọi chi phí hiển thị đều đồng nhất với trang Tài chính và Hồ sơ.",
          "Scores only confirmed & practiced skills — never penalizes age or gender, and uses the exact same financial calculation as Finance & Profile.",
        )}
      >
        <Button
          size="sm"
          variant="outline"
          disabled={backendCheck.status === "busy"}
          onClick={runBackendCrossCheck}
        >
          <Cpu size={16} />
          {backendCheck.status === "busy"
            ? t("Đang đối chiếu AI…", "Checking AI…")
            : t("Đối chiếu AI ngữ nghĩa", "Check Semantic AI")}
        </Button>
      </Heading>

      {backendCheck.status === "ok" && (
        <div className="note">
          <CheckCircle2 size={16} style={{ display: "inline", marginRight: 6 }} />
          {t("Đã đối chiếu mô hình ngữ nghĩa máy chủ:", "Backend semantic model:")}{" "}
          <b>{backendCheck.model}</b>
          {backendCheck.topTitle ? ` · Nhóm gần nghĩa nhất: ${backendCheck.topTitle}` : ""}
        </div>
      )}

      {/* 3-Step Clean Form (NO age penalty!) */}
      <section className="panel stack">
        <div className="step-pills" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={step === 1}
            className={`step-pill${step === 1 ? " active" : ""}`}
            onClick={() => setStep(1)}
          >
            <b>1</b>
            <span>{t("Công việc hiện tại & Khu vực", "Current work & area")}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={step === 2}
            className={`step-pill${step === 2 ? " active" : ""}`}
            onClick={() => setStep(2)}
          >
            <b>2</b>
            <span>
              {t("Xác nhận kỹ năng", "Confirm skills")} ({state.confirmedSkills.length})
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={step === 3}
            className={`step-pill${step === 3 ? " active" : ""}`}
            onClick={() => setStep(3)}
          >
            <b>3</b>
            <span>{t("Ngân sách & Thời gian học", "Budget & Study time")}</span>
          </button>
        </div>

        {step === 1 && (
          <div className="stack">
            <div className="fields">
              <label>
                {t("Công việc hiện tại hoặc trước đây", "Current or past occupation")}
                <input
                  type="text"
                  value={state.currentJob}
                  onChange={(e) => updateCareerProfile({ currentJob: e.target.value })}
                  placeholder={t("VD: Làm vườn, phụ kho, chạy xe tải nhỏ…", "e.g. Farming, warehouse, driving…")}
                />
              </label>

              <Select
                label={t("Khu vực sinh sống", "Area")}
                value={state.areaId}
                options={AREAS.map((a) => ({ value: a.id, label: a.name }))}
                change={(v) => updateCareerProfile({ areaId: v as AreaId })}
              />

              <Select
                label={t("Diện chính sách dự kiến (chưa khẳng định duyệt)", "Expected support tier")}
                value={state.finance.policyTierId}
                options={POLICY_TIERS.map((p) => ({ value: p.id, label: p.label }))}
                change={(v) => updateCareerProfile({ policyTierId: v as PolicyTierId })}
              />
            </div>

            <div className="row" style={{ gap: 8 }}>
              <small>{t("Gợi ý nhập nhanh:", "Quick fill:")}</small>
              {JOB_SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  className="tag"
                  onClick={() => updateCareerProfile({ currentJob: s })}
                >
                  {s}
                </button>
              ))}
            </div>

            {/* Transparent AI/Rule Suggested Skills requiring explicit user confirmation */}
            {suggestedFromText.length > 0 && (
              <div className="callout">
                <strong>
                  {t(
                    "Kỹ năng gợi ý từ mô tả công việc của bạn (chưa cộng điểm cho tới khi bạn xác nhận):",
                    "Suggested skills from your text (not scored until confirmed):",
                  )}
                </strong>
                <div className="row" style={{ gap: 8 }}>
                  {suggestedFromText.map((sk) => (
                    <div
                      key={sk}
                      className="row"
                      style={{
                        gap: 6,
                        padding: "5px 10px",
                        borderRadius: 9,
                        background: "var(--paper)",
                        border: "1px solid var(--line)",
                      }}
                    >
                      <span style={{ fontSize: "0.84rem", fontWeight: 600 }}>
                        {SKILL_LABEL_MAP[sk]}
                      </span>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => confirmSuggestedSkill(sk)}
                      >
                        <Check size={13} /> {t("Xác nhận", "Confirm")}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => rejectSuggestedSkill(sk)}
                      >
                        <X size={13} /> {t("Bỏ", "Dismiss")}
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="between">
              <small>
                {t(
                  "Hệ thống không dùng tuổi hay giới tính để trừ điểm của bạn.",
                  "Age and gender are never used to penalize your score.",
                )}
              </small>
              <Button size="sm" onClick={() => setStep(2)}>
                {t("Sang Bước 2: Xác nhận kỹ năng", "Step 2: Confirm skills")}{" "}
                <ArrowRight size={15} />
              </Button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="stack">
            <p>
              {t(
                "Tích chọn những kỹ năng bạn thực sự đã từng làm (kỹ năng đã làm qua bài Thử nghề sẽ được ghi nhận riêng):",
                "Tick only skills you genuinely have:",
              )}
            </p>
            <div className="skill-grid">
              {EVERYDAY_SKILLS.map((sk) => {
                const confirmed = state.confirmedSkills.includes(sk.id);
                const practiced = state.practicedSkills.includes(sk.id);
                return (
                  <button
                    key={sk.id}
                    type="button"
                    className="skill-chip"
                    aria-pressed={confirmed}
                    onClick={() => toggleConfirmedSkill(sk.id)}
                  >
                    <strong>
                      {confirmed ? "✓ " : ""}
                      {t(sk.label, sk.enLabel)}
                    </strong>
                    <small>{sk.hint}</small>
                    {practiced && (
                      <span className="tag" style={{ width: "fit-content", marginTop: 4 }}>
                        ★ Đã thực hành qua bài Thử nghề
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <div className="between">
              <Button size="sm" variant="outline" onClick={() => setStep(1)}>
                {t("← Quay lại Bước 1", "← Step 1")}
              </Button>
              <Button size="sm" onClick={() => setStep(3)}>
                {t("Sang Bước 3: Ngân sách & Thời gian", "Step 3: Budget & Time")}{" "}
                <ArrowRight size={15} />
              </Button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="stack">
            <div className="grid2">
              <label>
                {t("Tiền mặt sẵn sàng chuẩn bị cho chuyển nghề:", "Available upfront cash:")}{" "}
                <b>{money(state.budgetVnd)}</b>
                <input
                  type="range"
                  min={0}
                  max={12_000_000}
                  step={500_000}
                  value={state.budgetVnd}
                  onChange={(e) =>
                    updateCareerProfile({ budgetVnd: Number(e.target.value) })
                  }
                />
              </label>

              <label>
                {t("Thời gian rảnh học nghề mỗi tuần:", "Available study hours/week:")}{" "}
                <b>{state.freeHoursPerWeek} {t("giờ/tuần", "hrs/wk")}</b>
                <input
                  type="range"
                  min={4}
                  max={30}
                  step={2}
                  value={state.freeHoursPerWeek}
                  onChange={(e) =>
                    updateCareerProfile({ freeHoursPerWeek: Number(e.target.value) })
                  }
                />
              </label>
            </div>
            <div className="between">
              <Button size="sm" variant="outline" onClick={() => setStep(2)}>
                {t("← Quay lại Bước 2", "← Step 2")}
              </Button>
              <Button size="sm" variant="outline" asChild>
                <Link prefetch={false} href="/practice">
                  <ClipboardCheck size={15} />
                  {t("Làm bài Thử nghề 90 giây để bổ sung minh chứng kỹ năng", "Take 90s Practice Trial")}
                </Link>
              </Button>
            </div>
          </div>
        )}
      </section>

      {feasibleCount === 0 && (
        <div className="alert">
          <AlertTriangle size={16} style={{ display: "inline", marginRight: 6 }} />
          {t(
            "Với ngân sách và quỹ thời gian hiện tại, chưa có phương án tự chi hoàn toàn không thiếu hụt. Bên dưới hệ thống nêu rõ số tiền còn thiếu và 3 cách tối ưu khóa học để bạn cân nhắc trước khi quyết định.",
            "No completely self-funded option fits your current cash & weekly hours — shortfall and lower-cost options are explained below.",
          )}
        </div>
      )}

      {/* Top 3 Transparent Career Results Answering All 7 Resident Questions */}
      <section id="top-careers" className="stack">
        <div className="between">
          <div>
            <h2>{t("Top 3 nghề gợi ý phù hợp nhất hiện tại", "Top 3 Suggested Careers")}</h2>
            <small>
              {t(
                "Điểm phù hợp (thang 0–100) phản ánh mức khớp hồ sơ hiện tại — KHÔNG phải xác suất được tuyển dụng.",
                "Fit score (0–100) reflects profile alignment only — NOT hiring probability.",
              )}
            </small>
          </div>
          <span className="tag">
            {t("Đã lưu:", "Saved:")} {state.savedCareerIds.length} {t("lộ trình", "plans")}
          </span>
        </div>

        {top3.map((match, idx) => {
          const isSaved = state.savedCareerIds.includes(match.career.id);
          return (
            <article key={match.career.id} className="panel stack">
              <div className="between">
                <div className="stack" style={{ gap: 6 }}>
                  <div className="row" style={{ gap: 8 }}>
                    <span className="eyebrow" style={{ marginBottom: 0 }}>
                      #{idx + 1} · {match.career.sector}
                    </span>
                    <span className="tag ok">
                      {match.matchScore}/100 {t("điểm phù hợp", "fit")}
                    </span>
                    <span
                      className={`tag ${
                        match.feasibility === "feasible" ? "ok" : "warn"
                      }`}
                    >
                      {match.feasibility === "feasible"
                        ? t("Khả thi với ngân sách hiện tại", "Feasible within budget")
                        : match.feasibility === "needs_support"
                          ? t("Cần bổ sung ngân sách / sắp xếp lịch", "Needs extra budget/time")
                          : t("Chưa khả thi với điều kiện hiện tại", "Not yet feasible")}
                    </span>
                  </div>
                  <h3>{t(match.career.title, match.career.enTitle)}</h3>
                  <p>{match.career.summary}</p>
                </div>

                <Button
                  size="sm"
                  variant={isSaved ? "default" : "outline"}
                  onClick={() => {
                    toggleSavedCareer(match.career.id);
                    notice(
                      isSaved
                        ? t("Đã bỏ lưu nghề này.", "Removed saved career.")
                        : t("Đã lưu vào Hồ sơ kế hoạch cá nhân!", "Saved to your Personal Plan!"),
                    );
                  }}
                >
                  {isSaved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
                  {isSaved
                    ? t("Đã lưu vào hồ sơ", "Saved to profile")
                    : t("Lưu lộ trình vào hồ sơ cá nhân", "Save to my plan")}
                </Button>
              </div>

              <div className="match-meter">
                <span style={{ width: `${match.matchScore}%` }} />
              </div>

              {match.infeasibilityReason && (
                <div className="alert" style={{ padding: "10px 14px" }}>
                  <b>{t("Giải thích giới hạn hiện tại:", "Feasibility note:")}</b>{" "}
                  {match.infeasibilityReason}
                </div>
              )}

              {/* 7 Explicit Resident Questions Answered Clearly */}
              <div className="grid2">
                <div className="callout">
                  <p style={{ fontSize: "0.88rem" }}>
                    <b>1. Vì sao nghề này hợp với tôi?</b> {match.whyRecommended}
                  </p>
                  <p style={{ fontSize: "0.88rem" }}>
                    <b>2. Kỹ năng tôi đã có:</b>{" "}
                    {match.confirmedMatched.length || match.practicedMatched.length
                      ? [
                          ...match.confirmedMatched.map((s) => `${SKILL_LABEL_MAP[s]} (xác nhận)`),
                          ...match.practicedMatched.map((s) => `${SKILL_LABEL_MAP[s]} (thử nghề)`),
                        ].join(", ")
                      : "Chưa có kỹ năng cốt lõi nào được xác nhận — cần đào tạo từ đầu."}
                  </p>
                  <p style={{ fontSize: "0.88rem" }}>
                    <b>3. Tôi còn thiếu gì?</b>{" "}
                    {match.missingSkills.length
                      ? match.missingSkills.map((s) => SKILL_LABEL_MAP[s]).join(", ")
                      : "Đủ kỹ năng nền cốt lõi, chỉ cần hoàn tất chứng chỉ & giấy tờ."}
                  </p>
                  <p style={{ fontSize: "0.88rem" }}>
                    <b>4. Tổng tiền mặt cần chuẩn bị (đồng nhất trang Tài chính):</b>{" "}
                    <b style={{ color: "var(--blue)" }}>
                      {money(match.finance.directUpfrontVnd)}
                    </b>{" "}
                    (học phí {money(match.finance.grossTuitionVnd)} − hỗ trợ dự kiến{" "}
                    {money(match.finance.appliedGrantVnd)} + hồ sơ{" "}
                    {money(match.finance.docFeeVnd)} + phát sinh{" "}
                    {money(match.finance.incidentalFeeVnd)}).
                  </p>
                </div>

                <div className="callout">
                  <p style={{ fontSize: "0.88rem" }}>
                    <b>5. Học ở đâu?</b> {match.whereToStudy} (ước tính đường bộ ~
                    {match.distanceEstimate.estimatedRoadKm} km / đường thẳng{" "}
                    {match.distanceEstimate.straightKm} km tới khu vực sân bay).
                  </p>
                  <p style={{ fontSize: "0.88rem" }}>
                    <b>6. Bao lâu có thể bắt đầu ứng tuyển?</b> Khoảng{" "}
                    <b>{match.weeksUntilApply} tuần</b> đào tạo ngắn hạn ({match.readinessLabel}).
                  </p>
                  <p style={{ fontSize: "0.88rem" }}>
                    <b>7. Tôi nên làm gì ngay hôm nay?</b> {match.career.firstStepToday}
                  </p>
                </div>
              </div>

              {/* 3-Mode Course Optimizer */}
              {match.courseOptions.length > 0 && (
                <div className="stack" style={{ gap: 8 }}>
                  <h3>{t("3 phương án tối ưu chọn khóa học", "3 Optimized Course Pathways")}</h3>
                  <div className="roadmap-grid">
                    {match.courseOptions.map((opt) => (
                      <div key={opt.mode} className="roadmap-step">
                        <h4>{opt.modeLabel}</h4>
                        <small>
                          {opt.courses.map((c) => c.title).join(" + ")}
                        </small>
                        <div className="row" style={{ gap: 6 }}>
                          <span className="tag">{money(opt.totalTuitionVnd)}</span>
                          <span className="tag">~{opt.totalWeeks} tuần</span>
                          <span className={`tag ${opt.feasibleWithinBudget ? "ok" : "warn"}`}>
                            {opt.feasibleWithinBudget ? "Đủ ngân sách" : "Cần thêm hỗ trợ"}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Mandatory Conditions Separated with Verified Basis */}
              <div className="callout">
                <h3>
                  <FileCheck2 size={17} />
                  {t("Điều kiện bắt buộc cần đối chiếu riêng (không gộp vào điểm số)", "Mandatory Prerequisites (Verified Basis)")}
                </h3>
                <ul className="plain-list">
                  {match.career.mandatoryConditions.map((cond) => (
                    <li key={cond.requirement}>
                      <b>{cond.requirement}</b> — <small>Căn cứ: {cond.basis}</small>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="between">
                <small>{match.career.provenance.verificationStatus}</small>
                <div className="row">
                  <Button size="sm" variant="outline" asChild>
                    <Link prefetch={false} href={`/practice?track=${match.career.practiceTrackId}`}>
                      <ClipboardCheck size={15} />
                      {t("Thử nghề này 90 giây", "Try 90s task")}
                    </Link>
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      selectTargetCareer(match.career.id);
                      router.push("/finance");
                    }}
                  >
                    <Calculator size={15} />
                    {t("Tính hoàn vốn 3 kịch bản", "3-Scenario Finance")}
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => {
                      selectTargetCareer(match.career.id);
                      router.push("/profile");
                    }}
                  >
                    {t("Lập kế hoạch cá nhân", "Build My Plan")}{" "}
                    <ArrowRight size={15} />
                  </Button>
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
