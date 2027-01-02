"use client";

import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  Printer,
  Sparkles,
} from "lucide-react";
import { Heading, Select } from "@/components/common";
import { Button } from "@/components/ui/button";
import { useApp } from "@/lib/client";
import {
  AREA_MAP,
  CAREER_ROLE_MAP,
  CAREER_ROLES,
  POLICY_TIER_MAP,
  SKILL_LABEL_MAP,
} from "@/lib/data/dongnai-ecosystem";
import { calculateUnifiedFinance } from "@/lib/engines/finance-engine";
import { useTerraWingStore } from "@/lib/store";
import { money } from "@/lib/types";

export default function ProfilePage() {
  const { t } = useApp();
  const {
    state,
    selectTargetCareer,
    toggleActionCompleted,
  } = useTerraWingStore();

  const career =
    CAREER_ROLE_MAP[state.targetCareerId] ?? CAREER_ROLES[0];
  const area = AREA_MAP[state.areaId] ?? AREA_MAP["loc-an-binh-son"];
  const policy =
    POLICY_TIER_MAP[state.finance.policyTierId] ?? POLICY_TIER_MAP.general;

  // SINGLE unified finance function — matches /career and /finance to the exact VND!
  const finance = calculateUnifiedFinance({
    careerId: career.id,
    ...state.finance,
  });

  const knownSkillSet = new Set([
    ...state.confirmedSkills,
    ...state.practicedSkills,
  ]);
  const missingSkills = career.skills.filter((s) => !knownSkillSet.has(s));

  const savedCourses = state.courses.filter((c) =>
    state.enrolledCourseIds.includes(c.id),
  );
  const savedJobs = state.jobs.filter((j) => state.savedJobIds.includes(j.id));

  const planSteps = [
    {
      id: "wk1-confirm",
      period: "Tuần 1",
      title: "Xác nhận kỹ năng hiện có và làm thử 1 bài Thử nghề 90 giây",
      detail: `Ưu tiên bài thử liên quan tới ${career.title} để kiểm tra mức độ phù hợp thực tế.`,
      href: `/practice?track=${career.practiceTrackId}`,
    },
    {
      id: "wk2-policy",
      period: "Tuần 2",
      title: "Kiểm tra điều kiện hỗ trợ học nghề & giấy tờ bắt buộc",
      detail: `Đối chiếu hồ sơ tại UBND xã Long Thành / Trung tâm DVVL Đồng Nai (${policy.label}); chuẩn bị ${career.docFeeBreakdown}.`,
      href: "/finance",
    },
    {
      id: "m1-enroll",
      period: "Tháng 1",
      title: "Hỏi lịch khai giảng thật & đăng ký khóa ngắn hạn phù hợp",
      detail: `Học phí ước tính ${money(finance.grossTuitionVnd)}, tự chi trực tiếp dự kiến ${money(finance.directUpfrontVnd)} (sau hỗ trợ nếu được duyệt).`,
      href: "/jobs?tab=courses",
    },
    {
      id: "m2-cert",
      period: "Tháng 2",
      title: "Hoàn thành thực hành khóa học & nhận chứng chỉ sơ cấp",
      detail: career.roadmap3Months[1]?.tasks[0] ?? "Hoàn tất thực hành và thi sát hạch cuối khóa.",
      href: "/jobs?tab=courses",
    },
    {
      id: "m3-apply",
      period: "Tháng 3",
      title: "Hoàn thiện CV, kiểm tra tin qua Shield & ứng tuyển đúng kênh",
      detail: "Chỉ nộp qua doanh nghiệp đã xác minh hoặc vieclamdongnai.gov.vn / acv.vn / viags.vn.",
      href: "/jobs",
    },
  ];

  const completedCount = planSteps.filter((s) =>
    state.completedActionIds.includes(s.id),
  ).length;
  const progressPct = Math.round((completedCount / planSteps.length) * 100);
  const nextStep = planSteps.find(
    (s) => !state.completedActionIds.includes(s.id),
  );

  return (
    <div className="stack">
      <div className="no-print">
        <Heading
          badge={t("Hồ sơ & Kế hoạch cá nhân", "Personal Skills & Plan")}
          title={t(
            "Hồ sơ kỹ năng & Kế hoạch chuyển nghề cá nhân của tôi",
            "My Skills Profile & Career Transition Plan",
          )}
          lead={t(
            "Tổng hợp toàn bộ kỹ năng, kết quả thử nghề, ngân sách thống nhất và lộ trình hành động theo tuần/tháng. Bạn có thể in bản PDF A4 để mang tới Trung tâm Dịch vụ việc làm hoặc trường nghề Đồng Nai.",
            "Track skills, practice trials, unified budget, and weekly/monthly steps — exportable as a clean A4 PDF.",
          )}
        >
          <Button onClick={() => window.print()}>
            <Printer size={16} />
            {t("In / Xuất PDF A4 kế hoạch của tôi", "Print / Export A4 PDF Plan")}
          </Button>
        </Heading>
      </div>

      {/* Printable A4 Sheet Container */}
      <div className="stack print-only-sheet">
        <section className="panel stack">
          <div className="between">
            <div>
              <span className="eyebrow" style={{ marginBottom: 6 }}>
                TerraWing Đồng Nai · DNTU SKYROOTS
              </span>
              <h2>{t("Kế hoạch chuyển nghề cá nhân của tôi", "My Personal Career Transition Plan")}</h2>
              <small>
                {t("Khu vực:", "Area:")} <b>{area.name}</b> ·{" "}
                {t("Nghề cũ / hiện tại:", "Current work:")} <b>{state.currentJob}</b> ·{" "}
                {t("Tiến độ kế hoạch:", "Progress:")} <b>{completedCount}/{planSteps.length} bước ({progressPct}%)</b>
              </small>
            </div>
            <div className="no-print" style={{ minWidth: 260 }}>
              <Select
                label={t("Đổi nghề mục tiêu", "Target career")}
                value={career.id}
                options={CAREER_ROLES.map((c) => ({ value: c.id, label: c.title }))}
                change={selectTargetCareer}
              />
            </div>
          </div>

          <div
            className="match-meter"
            role="progressbar"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Tiến độ ${progressPct}%`}
          >
            <span style={{ width: `${progressPct}%` }} />
          </div>

          {nextStep && (
            <div className="note between no-print">
              <span>
                <Sparkles size={15} style={{ display: "inline", marginRight: 6 }} />
                <b>{t("Bước gợi ý tiếp theo:", "Recommended next step:")}</b>{" "}
                [{nextStep.period}] {nextStep.title}
              </span>
              <Link prefetch={false} href={nextStep.href} className="link">
                {t("Thực hiện ngay", "Do now")} <ArrowRight size={14} />
              </Link>
            </div>
          )}
        </section>

        {/* Skills + Practice Trials + Unified Financial Summary */}
        <div className="grid2">
          <section className="panel stack">
            <h3>{t("1. Hồ sơ kỹ năng & Kết quả Thử nghề", "1. Skills & Practice Trials")}</h3>
            <div>
              <small style={{ fontWeight: 700, display: "block", marginBottom: 6 }}>
                {t("Kỹ năng bạn đã xác nhận:", "Confirmed skills:")}
              </small>
              <div className="row" style={{ gap: 6 }}>
                {state.confirmedSkills.length ? (
                  state.confirmedSkills.map((sk) => (
                    <span key={sk} className="tag ok">✓ {SKILL_LABEL_MAP[sk]}</span>
                  ))
                ) : (
                  <small>{t("Chưa xác nhận kỹ năng nào.", "None confirmed yet.")}</small>
                )}
              </div>
            </div>

            <div>
              <small style={{ fontWeight: 700, display: "block", marginBottom: 6 }}>
                {t("Kỹ năng thể hiện qua bài Thử nghề (/practice):", "Skills from hands-on trials:")}
              </small>
              <div className="row" style={{ gap: 6 }}>
                {state.practicedSkills.length ? (
                  state.practicedSkills.map((sk) => (
                    <span key={sk} className="tag">★ {SKILL_LABEL_MAP[sk]}</span>
                  ))
                ) : (
                  <small>
                    {t("Chưa lưu kết quả thử nghề nào.", "No practice trial saved yet.")}{" "}
                    <Link prefetch={false} href="/practice" className="link no-print">
                      {t("Thử nghề ngay →", "Try now →")}
                    </Link>
                  </small>
                )}
              </div>
            </div>

            <div>
              <small style={{ fontWeight: 700, display: "block", marginBottom: 6 }}>
                {t(`Khoảng trống kỹ năng cần bổ sung cho ${career.title}:`, "Skill gaps for target career:")}
              </small>
              <div className="row" style={{ gap: 6 }}>
                {missingSkills.length ? (
                  missingSkills.map((sk) => (
                    <span key={sk} className="tag warn">+ Cần học: {SKILL_LABEL_MAP[sk]}</span>
                  ))
                ) : (
                  <span className="tag ok">Đã có đủ kỹ năng cốt lõi — tập trung chứng chỉ & giấy tờ</span>
                )}
              </div>
            </div>

            {state.practiceResults.length > 0 && (
              <div className="callout">
                <strong>{t("Lịch sử thử nghề đã lưu", "Saved Practice Trials")}</strong>
                {state.practiceResults.map((pr) => (
                  <div key={pr.trackId} className="between" style={{ fontSize: "0.86rem" }}>
                    <span>{pr.trackTitle} ({pr.completedAt})</span>
                    <span className="tag ok">{pr.score}/{pr.maxScore} ({pr.percent}%)</span>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="panel stack">
            <div className="between">
              <h3>{t("2. Dự trù tài chính thống nhất", "2. Unified Financial Summary")}</h3>
              <Link prefetch={false} href="/finance" className="link no-print" style={{ fontSize: "0.82rem" }}>
                <Calculator size={14} /> {t("Chỉnh giả định", "Edit assumptions")}
              </Link>
            </div>
            <div className="table">
              <table>
                <tbody>
                  <tr>
                    <td>Học phí khóa ước tính</td>
                    <td><strong>{money(finance.grossTuitionVnd)}</strong></td>
                  </tr>
                  <tr>
                    <td>Hỗ trợ dự kiến ({policy.label})</td>
                    <td style={{ color: "var(--green)" }}>− {money(finance.appliedGrantVnd)}</td>
                  </tr>
                  <tr>
                    <td>Chi phí hồ sơ & sức khỏe đặc thù nghề</td>
                    <td>{money(finance.docFeeVnd)}</td>
                  </tr>
                  <tr>
                    <td>Chi phí phát sinh học tập & đi lại</td>
                    <td>{money(finance.incidentalFeeVnd)}</td>
                  </tr>
                  <tr>
                    <td><b>Tổng tiền mặt trực tiếp cần chuẩn bị</b></td>
                    <td><strong style={{ color: "var(--blue)" }}>{money(finance.directUpfrontVnd)}</strong></td>
                  </tr>
                  <tr>
                    <td>Thu nhập giảm trong {finance.studyMonths}th học + {finance.jobSearchMonths}th tìm việc</td>
                    <td>{money(finance.studyIncomeLossVnd)}</td>
                  </tr>
                  <tr>
                    <td><b>Số tiền mặt còn thiếu so với tiết kiệm ({money(finance.savingsVnd)})</b></td>
                    <td><strong style={{ color: finance.shortfallVnd > 0 ? "var(--orange)" : "var(--green)" }}>{money(finance.shortfallVnd)}</strong></td>
                  </tr>
                  <tr>
                    <td>Mốc hoàn vốn dự kiến (kịch bản cơ sở)</td>
                    <td>
                      <strong>
                        {finance.newSalaryNotHigher
                          ? "Không hoàn vốn (lương mới ≤ lương cũ)"
                          : finance.paybackMonths !== null
                            ? `Tháng thứ ${finance.paybackMonths}`
                            : "Chưa hoàn vốn trong 24 tháng"}
                      </strong>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <small>{finance.grantDisclaimer}</small>
          </section>
        </div>

        {/* Weekly & Monthly Interactive Action Checklist */}
        <section className="panel stack">
          <div className="between">
            <h3>
              <ClipboardCheck size={19} style={{ display: "inline", marginRight: 7 }} />
              {t("3. Kế hoạch hành động theo tuần và tháng (đánh dấu khi hoàn thành)", "3. Weekly & Monthly Action Checklist")}
            </h3>
            <span className="tag ok">{completedCount}/{planSteps.length} {t("hoàn thành", "done")}</span>
          </div>

          <div className="stack" style={{ gap: 10 }}>
            {planSteps.map((step) => {
              const done = state.completedActionIds.includes(step.id);
              return (
                <div
                  key={step.id}
                  className="callout between"
                  style={{
                    flexDirection: "row",
                    alignItems: "flex-start",
                    background: done ? "var(--mint)" : undefined,
                  }}
                >
                  <label style={{ flexDirection: "row", alignItems: "flex-start", gap: 10, cursor: "pointer", flex: 1 }}>
                    <input
                      type="checkbox"
                      checked={done}
                      onChange={() => toggleActionCompleted(step.id)}
                      style={{ marginTop: 3 }}
                    />
                    <div>
                      <span className="tag" style={{ marginRight: 8 }}>{step.period}</span>
                      <strong style={{ textDecoration: done ? "line-through" : undefined }}>
                        {step.title}
                      </strong>
                      <small style={{ display: "block", marginTop: 3 }}>{step.detail}</small>
                    </div>
                  </label>
                  <Link prefetch={false} href={step.href} className="link no-print" style={{ fontSize: "0.82rem" }}>
                    {t("Mở", "Open")} <ArrowRight size={13} />
                  </Link>
                </div>
              );
            })}
          </div>
        </section>

        {/* Saved Courses, Saved Jobs & Application Status History */}
        <div className="grid2">
          <section className="panel stack">
            <h3>{t("4. Khóa học đã đăng ký & Việc làm đã lưu", "4. Saved Courses & Jobs")}</h3>
            <div>
              <small style={{ fontWeight: 700, display: "block", marginBottom: 4 }}>
                {t("Khóa học đang theo dõi:", "Saved courses:")} ({savedCourses.length})
              </small>
              {savedCourses.length ? (
                <ul className="plain-list">
                  {savedCourses.map((c) => (
                    <li key={c.id}>{c.title} — {c.providerName} (~{c.weeks} tuần, {money(c.costVnd)})</li>
                  ))}
                </ul>
              ) : (
                <small>{t("Chưa chọn khóa học nào.", "No saved courses yet.")}</small>
              )}
            </div>
            <div>
              <small style={{ fontWeight: 700, display: "block", marginBottom: 4 }}>
                {t("Việc làm quan tâm:", "Saved jobs:")} ({savedJobs.length})
              </small>
              {savedJobs.length ? (
                <ul className="plain-list">
                  {savedJobs.map((j) => (
                    <li key={j.id}>{j.title} — {j.company}</li>
                  ))}
                </ul>
              ) : (
                <small>{t("Chưa lưu vị trí việc làm nào.", "No saved jobs yet.")}</small>
              )}
            </div>
          </section>

          <section className="panel stack">
            <div className="between">
              <h3>
                <Briefcase size={18} style={{ display: "inline", marginRight: 6 }} />
                {t("5. CV & Trạng thái ứng tuyển hiện tại", "5. CV & Application Status")}
              </h3>
              <Link prefetch={false} href="/jobs?tab=applications" className="link no-print" style={{ fontSize: "0.82rem" }}>
                {t("Mở trang CV", "Open CV")} →
              </Link>
            </div>
            {state.applications.length === 0 ? (
              <small>{t("Chưa có hồ sơ nào được nộp trong phiên hiện tại.", "No applications submitted in this session yet.")}</small>
            ) : (
              <div className="stack" style={{ gap: 8 }}>
                {state.applications.slice(0, 4).map((app) => (
                  <div key={app.id} className="callout">
                    <div className="between">
                      <strong>{app.jobTitle}</strong>
                      <span className={`status-badge status-${app.status}`}>
                        <CheckCircle2 size={12} /> {app.status === "interview" ? "Mời phỏng vấn" : app.status === "accepted" ? "Đã nhận" : app.status === "viewed" ? "Đã xem" : "Đã nộp"}
                      </span>
                    </div>
                    <small>{app.applicantName} · {app.company} · Cập nhật: {app.updatedAt}</small>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
