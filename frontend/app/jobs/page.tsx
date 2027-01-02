"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bike,
  BookOpen,
  Bookmark,
  BookmarkCheck,
  Briefcase,
  Building2,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  FileText,
  GraduationCap,
  Printer,
  Send,
  ShieldCheck,
} from "lucide-react";
import { Heading, Select } from "@/components/common";
import { Button } from "@/components/ui/button";
import { useApp } from "@/lib/client";
import {
  AREA_MAP,
  AREAS,
  DATA_TYPE_LABELS,
  SKILL_LABEL_MAP,
  estimateCommute,
  type AreaId,
} from "@/lib/data/dongnai-ecosystem";
import {
  useTerraWingStore,
  type ApplicationStatus,
} from "@/lib/store";
import { money } from "@/lib/types";

type JobsTab = "jobs" | "courses" | "saved" | "applications";

const STATUS_META: Record<
  ApplicationStatus,
  { label: string; enLabel: string; className: string }
> = {
  submitted: {
    label: "Đã nộp hồ sơ",
    enLabel: "Submitted",
    className: "status-badge status-submitted",
  },
  viewed: {
    label: "Doanh nghiệp đã xem",
    enLabel: "Reviewed",
    className: "status-badge status-viewed",
  },
  interview: {
    label: "Mời phỏng vấn",
    enLabel: "Interview Invited",
    className: "status-badge status-interview",
  },
  accepted: {
    label: "Đã nhận việc",
    enLabel: "Offer Accepted",
    className: "status-badge status-accepted",
  },
};

export default function JobsPage() {
  const { t, notice } = useApp();
  const router = useRouter();
  const {
    state,
    updateCvDraft,
    submitApplication,
    toggleSavedJob,
    toggleEnrollCourse,
    refreshBackendState,
    setRole,
  } = useTerraWingStore();

  const [tab, setTab] = useState<JobsTab>("jobs");
  const [originArea, setOriginArea] = useState<AreaId>(state.areaId);
  const [filterArea, setFilterArea] = useState<string>("");
  const [search, setSearch] = useState("");
  const [selectedJobId, setSelectedJobId] = useState<string>(
    state.jobs[0]?.id ?? "",
  );
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const qArea = params.get("area");
    const qTab = params.get("tab");
    const raf = window.requestAnimationFrame(() => {
      if (qArea && qArea in AREA_MAP) setFilterArea(qArea);
      if (qTab === "courses") setTab("courses");
      else if (qTab === "saved") setTab("saved");
      else if (qTab === "applications" || qTab === "cv" || qTab === "apps")
        setTab("applications");
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const origin = AREA_MAP[originArea] ?? AREA_MAP["loc-an-binh-son"];
  const userSkillSet = new Set([
    ...state.confirmedSkills,
    ...state.practicedSkills,
  ]);

  const filteredJobs = state.jobs.filter((job) => {
    if (filterArea && job.areaId !== filterArea) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        job.title.toLowerCase().includes(q) ||
        job.company.toLowerCase().includes(q) ||
        job.sector.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const activeJob =
    filteredJobs.find((j) => j.id === selectedJobId) ??
    filteredJobs[0] ??
    state.jobs[0];

  const internalApplyJobs = state.jobs.filter(
    (j) => j.channelType === "partner_demo",
  );
  const cvTargetJob =
    internalApplyJobs.find((j) => j.id === activeJob?.id) ??
    internalApplyJobs[0];

  const activeJobCourses = activeJob
    ? state.courses
        .filter(
          (c) =>
            activeJob.courseIds.includes(c.id) ||
            c.targetCareerIds.includes(activeJob.careerId),
        )
        .slice(0, 2)
    : [];

  const savedJobs = state.jobs.filter((j) => state.savedJobIds.includes(j.id));
  const savedCourses = state.courses.filter((c) =>
    state.enrolledCourseIds.includes(c.id),
  );

  const handleAutoFillCvFromProfile = () => {
    const confirmedNames = [...userSkillSet].map((id) => SKILL_LABEL_MAP[id]);
    updateCvDraft({
      areaId: state.areaId,
      skillsText: confirmedNames.length
        ? confirmedNames.join(", ")
        : state.cvDraft.skillsText,
      experienceSummary: state.currentJob
        ? `Công việc hiện tại / trước đây: ${state.currentJob}. (Vui lòng tự bổ sung thêm chi tiết thực tế — hệ thống không tự bịa kinh nghiệm).`
        : state.cvDraft.experienceSummary,
    });
    notice(
      t(
        "Đã điền kỹ năng & khu vực từ Hồ sơ cá nhân (không tự bịa kinh nghiệm).",
        "Prefilled skills & area from your profile without inventing experience.",
      ),
    );
  };

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cvTargetJob) return;
    setSubmitting(true);
    const res = await submitApplication(cvTargetJob, state.cvDraft);
    setSubmitting(false);
    if (!res.ok) {
      notice(res.error || "Không thể gửi hồ sơ lúc này.");
      return;
    }
    notice(
      t(
        `Đã nộp hồ sơ vào "${cvTargetJob.title}"! Trạng thái đã được lưu trên máy chủ để theo dõi.`,
        `Submitted application for "${cvTargetJob.title}"!`,
      ),
    );
  };

  return (
    <div className="stack">
      <div className="no-print">
        <Heading
          badge={t("Việc làm & Đào tạo", "Jobs & Vocational Training")}
          title={t(
            "Tìm việc quanh Long Thành, Khóa học nghề & Tạo CV chuẩn A4",
            "Long Thanh Jobs, Short Courses & 1-Tap A4 CV",
          )}
          lead={t(
            "Phân tách rõ tin từ đối tác trong hệ thống (nộp CV trực tiếp) và kênh công lập ngoài hệ thống (chuyển thẳng sang nguồn gốc, không giả lập nộp hồ sơ).",
            "Distinguishes participating/demo partner jobs (direct apply) from external official portals (links directly to original source).",
          )}
        />

        {/* 4 Clean Tabs: Việc làm | Khóa học | Đã lưu | Hồ sơ ứng tuyển */}
        <div className="tab-strip" role="tablist" style={{ marginBottom: 18 }}>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "jobs"}
            className={tab === "jobs" ? "active" : ""}
            onClick={() => setTab("jobs")}
          >
            <Briefcase size={16} />
            {t("Việc làm", "Jobs")} ({state.jobs.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "courses"}
            className={tab === "courses" ? "active" : ""}
            onClick={() => setTab("courses")}
          >
            <GraduationCap size={16} />
            {t("Khóa học", "Courses")} ({state.courses.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "saved"}
            className={tab === "saved" ? "active" : ""}
            onClick={() => setTab("saved")}
          >
            <Bookmark size={16} />
            {t("Đã lưu", "Saved")} ({savedJobs.length + savedCourses.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "applications"}
            className={tab === "applications" ? "active" : ""}
            onClick={() => {
              setTab("applications");
              void refreshBackendState();
            }}
          >
            <ClipboardList size={16} />
            {t("Hồ sơ ứng tuyển & Tạo CV", "Applications & CV")} (
            {state.applications.length})
          </button>
        </div>
      </div>

      {/* TAB 1: JOBS */}
      {tab === "jobs" && (
        <div className="stack">
          <section className="panel fields no-print">
            <Select
              label={t("Vị trí xuất phát (ước tính đi xe máy)", "Starting area (estimate)")}
              value={originArea}
              options={AREAS.map((a) => ({ value: a.id, label: a.name }))}
              change={(v) => setOriginArea(v as AreaId)}
            />
            <Select
              label={t("Lọc khu vực làm việc", "Filter work area")}
              value={filterArea}
              all={t("Tất cả khu vực Đồng Nai", "All Dong Nai areas")}
              options={AREAS.map((a) => ({ value: a.id, label: a.shortName }))}
              change={setFilterArea}
            />
            <label>
              {t("Tìm kiếm việc làm / doanh nghiệp", "Search jobs or employers")}
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t("VD: xe nâng, cảnh quan, ACV, kho…", "e.g. forklift, landscape, ACV…")}
              />
            </label>
          </section>

          <div className="grid2">
            <div className="stack">
              {filteredJobs.map((job) => {
                const dist = estimateCommute(origin.lat, origin.lng, job.lat, job.lng);
                const isSelected = activeJob?.id === job.id;
                const isSaved = state.savedJobIds.includes(job.id);
                const dtype = DATA_TYPE_LABELS[job.provenance.dataType];
                return (
                  <article
                    key={job.id}
                    className={`job-card${isSelected ? " selected" : ""}`}
                  >
                    <div className="between">
                      <div className="row" style={{ gap: 6 }}>
                        <span className="distance-pill">
                          <Bike size={14} />
                          Ước tính ~{dist.estimatedRoadKm} km (~{dist.estimatedMotorbikeMin}p xe máy)
                        </span>
                        <span className={`tag ${dtype.tone}`}>
                          {t(dtype.vi, dtype.en)}
                        </span>
                        {job.partnerPosted && (
                          <span className="tag ok">{t("Đối tác mới đăng", "Partner new")}</span>
                        )}
                      </div>
                      <button
                        type="button"
                        className="plain"
                        aria-label={isSaved ? "Bỏ lưu tin" : "Lưu tin việc làm"}
                        onClick={() => toggleSavedJob(job.id)}
                      >
                        {isSaved ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
                      </button>
                    </div>

                    <h3>{job.title}</h3>
                    <small>
                      {job.company} · Đăng: {job.postedAt} · Hạn: {job.deadlineAt}
                    </small>

                    <div className="between" style={{ marginTop: 4 }}>
                      <strong style={{ color: "var(--green)" }}>{job.salaryText}</strong>
                      <Button
                        size="sm"
                        variant={isSelected ? "default" : "outline"}
                        onClick={() => setSelectedJobId(job.id)}
                      >
                        {isSelected ? t("Đang xem", "Viewing") : t("Xem chi tiết", "Details")}
                      </Button>
                    </div>
                  </article>
                );
              })}
            </div>

            {activeJob && (
              <aside className="panel stack" style={{ position: "sticky", top: 132 }}>
                <div className="between">
                  <span className="eyebrow" style={{ marginBottom: 0 }}>
                    {activeJob.sector}
                  </span>
                  <span className="tag">
                    <ShieldCheck size={13} style={{ display: "inline", marginRight: 4 }} />
                    {activeJob.channelType === "external_reference"
                      ? t("Kênh công lập ngoài hệ thống", "External Official Portal")
                      : t("Đã qua TerraWing Shield", "Shield Screened")}
                  </span>
                </div>

                <h2>{activeJob.title}</h2>
                <p>
                  <b>{activeJob.company}</b> — {activeJob.address}
                </p>
                <div className="row" style={{ gap: 8 }}>
                  <span className="tag ok">{activeJob.salaryText}</span>
                  <span className="tag">
                    Đăng: {activeJob.postedAt} · Hạn: {activeJob.deadlineAt}
                  </span>
                </div>

                <p>{activeJob.description}</p>

                {/* Skill Match Breakdown */}
                <div className="callout">
                  <strong>{t("Đối chiếu kỹ năng của bạn với vị trí này", "Your Skill Fit for This Role")}</strong>
                  <div className="row" style={{ gap: 6 }}>
                    {activeJob.requiredSkills.map((sk) => {
                      const has = userSkillSet.has(sk);
                      return (
                        <span key={sk} className={`tag ${has ? "ok" : "warn"}`}>
                          {has ? "✓ Đáp ứng: " : "+ Còn thiếu: "}
                          {SKILL_LABEL_MAP[sk]}
                        </span>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <h3>{t("Yêu cầu & Điều kiện", "Requirements")}</h3>
                  <ul className="plain-list" style={{ marginTop: 6 }}>
                    {activeJob.requirements.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                </div>

                {activeJobCourses.length > 0 && (
                  <div className="callout">
                    <h3>
                      <GraduationCap size={17} />
                      {t("Khóa học ngắn hạn bổ sung phù hợp", "Matching Short Courses")}
                    </h3>
                    {activeJobCourses.map((c) => {
                      const enrolled = state.enrolledCourseIds.includes(c.id);
                      return (
                        <div key={c.id} className="between" style={{ fontSize: "0.86rem" }}>
                          <div>
                            <strong>{c.title}</strong>
                            <small style={{ display: "block" }}>
                              {c.providerName} · ~{c.weeks} tuần · {money(c.costVnd)}
                            </small>
                          </div>
                          <Button
                            size="sm"
                            variant={enrolled ? "default" : "outline"}
                            onClick={() => {
                              const added = toggleEnrollCourse(c.id);
                              notice(
                                added
                                  ? `Đã lưu khóa học: ${c.title}`
                                  : "Đã bỏ lưu khóa học.",
                              );
                            }}
                          >
                            {enrolled ? "Đã lưu học" : "Lưu học"}
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="between">
                  <a
                    href={activeJob.provenance.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="link"
                    style={{ fontSize: "0.84rem" }}
                  >
                    {t("Xem nguồn gốc", "View Source")} <ExternalLink size={14} />
                  </a>
                  {activeJob.channelType === "external_reference" ? (
                    <Button asChild>
                      <a
                        href={activeJob.provenance.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {t("Mở trang tuyển dụng chính thức", "Apply on Official Site")}{" "}
                        <ExternalLink size={15} />
                      </a>
                    </Button>
                  ) : (
                    <Button onClick={() => setTab("applications")}>
                      <Send size={16} />
                      {t("Tạo CV & Nộp hồ sơ", "Build CV & Apply")}
                    </Button>
                  )}
                </div>
              </aside>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: COURSES */}
      {tab === "courses" && (
        <section className="panel stack">
          <div>
            <h2>{t("Khóa học ngắn hạn tại 4 cơ sở đào tạo Đồng Nai", "Short Courses at 4 Real Dong Nai Institutions")}</h2>
            <small>
              {t(
                "Học phí và thời lượng mang tính tham khảo ước tính — hãy liên hệ trực tiếp nhà trường để xác nhận lịch khai giảng thực tế.",
                "Tuition and duration are illustrative estimates — verify live schedules directly with each school.",
              )}
            </small>
          </div>
          <div className="grid3">
            {state.courses.map((course) => {
              const dist = estimateCommute(origin.lat, origin.lng, course.lat, course.lng);
              const enrolled = state.enrolledCourseIds.includes(course.id);
              const dtype = DATA_TYPE_LABELS[course.provenance.dataType];
              return (
                <div key={course.id} className="callout">
                  <div className="between">
                    <span className="tag">~{course.weeks} tuần</span>
                    <span className={`tag ${dtype.tone}`}>{dtype.vi}</span>
                  </div>
                  <strong>{course.title}</strong>
                  <small>{course.providerName}</small>
                  <small>
                    Ước tính ~{dist.estimatedRoadKm} km (~{dist.estimatedMotorbikeMin}p xe máy) · {course.schedule}
                  </small>
                  <div className="between" style={{ marginTop: "auto", paddingTop: 6 }}>
                    <strong style={{ color: "var(--blue)" }}>{money(course.costVnd)}</strong>
                    <div className="row" style={{ gap: 6 }}>
                      <a
                        href={course.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="plain"
                        title="Trang chính thức cơ sở đào tạo"
                      >
                        <ExternalLink size={15} />
                      </a>
                      <Button
                        size="sm"
                        variant={enrolled ? "default" : "outline"}
                        onClick={() => {
                          const added = toggleEnrollCourse(course.id);
                          notice(
                            added
                              ? `Đã lưu khóa học vào Hồ sơ: ${course.title}`
                              : "Đã bỏ lưu khóa học.",
                          );
                        }}
                      >
                        <BookOpen size={14} />
                        {enrolled ? "Đã lưu" : "Đăng ký / Lưu"}
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 3: SAVED JOBS & COURSES */}
      {tab === "saved" && (
        <div className="grid2">
          <section className="panel stack">
            <h2>{t("Việc làm đã lưu", "Saved Jobs")} ({savedJobs.length})</h2>
            {savedJobs.length === 0 ? (
              <p>{t("Chưa có tin việc làm nào được lưu.", "No saved jobs yet.")}</p>
            ) : (
              savedJobs.map((j) => (
                <div key={j.id} className="callout between">
                  <div>
                    <strong>{j.title}</strong>
                    <small style={{ display: "block" }}>{j.company} · {j.salaryText}</small>
                  </div>
                  <div className="row">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelectedJobId(j.id);
                        setTab("jobs");
                      }}
                    >
                      Xem
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => toggleSavedJob(j.id)}
                    >
                      Bỏ lưu
                    </Button>
                  </div>
                </div>
              ))
            )}
          </section>

          <section className="panel stack">
            <h2>{t("Khóa học đã đăng ký / lưu", "Saved Courses")} ({savedCourses.length})</h2>
            {savedCourses.length === 0 ? (
              <p>{t("Chưa có khóa học nào được lưu.", "No saved courses yet.")}</p>
            ) : (
              savedCourses.map((c) => (
                <div key={c.id} className="callout between">
                  <div>
                    <strong>{c.title}</strong>
                    <small style={{ display: "block" }}>{c.providerName} · ~{c.weeks} tuần · {money(c.costVnd)}</small>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => toggleEnrollCourse(c.id)}
                  >
                    Bỏ lưu
                  </Button>
                </div>
              ))
            )}
          </section>
        </div>
      )}

      {/* TAB 4: APPLICATIONS + 1-TAP CV BUILDER (A4 PRINT) */}
      {tab === "applications" && (
        <div className="stack">
          <div className="grid2">
            <form className="panel stack no-print" onSubmit={handleApplySubmit}>
              <div className="between">
                <h2>
                  <FileText size={19} style={{ display: "inline", marginRight: 6 }} />
                  {t("Tạo CV một chạm & Nộp hồ sơ", "1-Tap CV Builder & Apply")}
                </h2>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleAutoFillCvFromProfile}
                >
                  {t("Điền từ Hồ sơ cá nhân", "Fill from Profile")}
                </Button>
              </div>
              <small>
                {state.appMode === "demo"
                  ? t(
                      `Phiên trải nghiệm (${state.demoSessionCode || "cục bộ"}): chỉ nhập thông tin mẫu. Nộp hồ sơ sẽ đồng bộ ngay sang Cổng Doanh nghiệp cùng phiên.`,
                      "Demo session: use sample details only. Submitting syncs live to Partner portal.",
                    )
                  : t(
                      "Chế độ Vận hành: yêu cầu đăng nhập tài khoản ứng viên; hệ thống lưu lịch sử trạng thái và chỉ chia sẻ CV khi bạn đồng ý bên dưới.",
                      "Operational mode: requires resident login and explicit sharing consent.",
                    )}
              </small>

              <Select
                label={t("Vị trí tham gia hệ thống để nộp CV trực tiếp", "Participating Job Position")}
                value={cvTargetJob?.id ?? ""}
                options={internalApplyJobs.map((j) => ({
                  value: j.id,
                  label: `${j.title} — ${j.company}`,
                }))}
                change={(v) => setSelectedJobId(v)}
              />

              <label>
                {t("Họ và tên (dùng tên mẫu khi trải nghiệm)", "Full Name")}
                <input
                  type="text"
                  required
                  value={state.cvDraft.fullName}
                  onChange={(e) => updateCvDraft({ fullName: e.target.value })}
                />
              </label>

              <label>
                {t("Số điện thoại liên hệ (dùng số mẫu khi trải nghiệm)", "Phone Number")}
                <input
                  type="text"
                  required
                  value={state.cvDraft.phone}
                  onChange={(e) => updateCvDraft({ phone: e.target.value })}
                />
              </label>

              <Select
                label={t("Khu vực sinh sống", "Current Area")}
                value={state.cvDraft.areaId}
                options={AREAS.map((a) => ({ value: a.id, label: a.name }))}
                change={(v) => updateCvDraft({ areaId: v as AreaId })}
              />

              <label>
                {t("Kinh nghiệm thực tế của bạn (tự viết trung thực)", "Practical Experience")}
                <textarea
                  required
                  rows={3}
                  value={state.cvDraft.experienceSummary}
                  onChange={(e) =>
                    updateCvDraft({ experienceSummary: e.target.value })
                  }
                />
              </label>

              <label>
                {t("Kỹ năng đã xác nhận", "Confirmed Skills")}
                <input
                  type="text"
                  required
                  value={state.cvDraft.skillsText}
                  onChange={(e) => updateCvDraft({ skillsText: e.target.value })}
                />
              </label>

              <label>
                <input
                  type="checkbox"
                  checked={state.cvDraft.sharedWithEmployer}
                  onChange={(e) =>
                    updateCvDraft({ sharedWithEmployer: e.target.checked })
                  }
                />
                {t(
                  "Tôi đồng ý chia sẻ hồ sơ này cho doanh nghiệp tuyển dụng của vị trí đã chọn",
                  "I consent to share this CV with the selected employer",
                )}
              </label>

              <div className="row">
                <Button
                  type="submit"
                  className="big"
                  style={{ flex: 1 }}
                  disabled={submitting}
                >
                  <Send size={17} />
                  {submitting
                    ? t("Đang gửi…", "Submitting…")
                    : t("Nộp hồ sơ vào vị trí này", "Submit Application")}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="big"
                  onClick={() => window.print()}
                >
                  <Printer size={17} />
                  {t("In / Xuất PDF A4", "Print A4 PDF")}
                </Button>
              </div>
            </form>

            {/* Live A4 CV Preview */}
            <section className="panel stack print-only-sheet">
              <div className="between no-print">
                <h3>{t("Xem trước CV chuẩn A4", "Live A4 CV Preview")}</h3>
                <span className="tag ok">{t("Sẵn sàng in PDF", "Print-ready")}</span>
              </div>
              <div className="cv-sheet">
                <div className="cv-sheet-head between">
                  <div>
                    <h3 style={{ fontSize: "1.35rem" }}>{state.cvDraft.fullName}</h3>
                    <p>
                      Vị trí ứng tuyển: <b>{cvTargetJob?.title ?? "Nhân sự khu vực Long Thành"}</b>
                    </p>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <small style={{ display: "block" }}>
                      {AREA_MAP[state.cvDraft.areaId]?.shortName}
                    </small>
                    <small style={{ display: "block" }}>SĐT: {state.cvDraft.phone}</small>
                  </div>
                </div>
                <div>
                  <h4>KINH NGHIỆM THỰC TẾ</h4>
                  <p style={{ marginTop: 4 }}>{state.cvDraft.experienceSummary}</p>
                </div>
                <div>
                  <h4>KỸ NĂNG ĐÃ XÁC NHẬN</h4>
                  <div className="row" style={{ marginTop: 6, gap: 6 }}>
                    {state.cvDraft.skillsText
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean)
                      .map((s) => (
                        <span
                          key={s}
                          style={{
                            padding: "3px 9px",
                            borderRadius: 6,
                            border: "1px solid #94a3b8",
                            fontSize: "0.82rem",
                          }}
                        >
                          {s}
                        </span>
                      ))}
                  </div>
                </div>
                {state.practiceResults.length > 0 && (
                  <div>
                    <h4>TRẢI NGHIỆM THỬ NGHỀ ĐÃ THỰC HIỆN (MINH HỌA)</h4>
                    <ul className="plain-list" style={{ marginTop: 4 }}>
                      {state.practiceResults.map((p) => (
                        <li key={p.trackId}>
                          {p.trackTitle}: {p.score}/{p.maxScore} ({p.percent}%) — ngày {p.completedAt}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* Live Synced Applications + Full Timestamped Status History */}
          <section className="panel stack no-print">
            <div className="between">
              <div>
                <h2>
                  {t("Hồ sơ đã nộp & Lịch sử cập nhật trạng thái", "Submitted Applications & Status History")}
                </h2>
                <small>
                  {state.demoSessionCode && state.appMode === "demo"
                    ? `Đang đồng bộ theo phiên trải nghiệm ${state.demoSessionCode}.`
                    : "Dữ liệu lấy trực tiếp từ máy chủ."}
                </small>
              </div>
              <div className="row">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => void refreshBackendState()}
                >
                  {t("Làm mới trạng thái", "Refresh status")}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setRole("partner");
                    router.push("/partner");
                  }}
                >
                  <Building2 size={15} />
                  {t("Sang Cổng Doanh nghiệp", "Partner Portal")} →
                </Button>
              </div>
            </div>

            {state.applications.length === 0 ? (
              <p>{t("Chưa có hồ sơ nào được nộp trong phiên này.", "No applications yet.")}</p>
            ) : (
              <div className="table">
                <table>
                  <thead>
                    <tr>
                      <th>Ứng viên</th>
                      <th>Vị trí</th>
                      <th>Trạng thái hiện tại</th>
                      <th>Lịch sử cập nhật</th>
                    </tr>
                  </thead>
                  <tbody>
                    {state.applications.map((app) => {
                      const st = STATUS_META[app.status];
                      return (
                        <tr key={app.id}>
                          <td>
                            <strong>{app.applicantName}</strong>
                            <small style={{ display: "block" }}>{app.phone}</small>
                          </td>
                          <td>
                            {app.jobTitle}
                            <small style={{ display: "block" }}>{app.company}</small>
                          </td>
                          <td>
                            <span className={st.className}>
                              <CheckCircle2 size={12} /> {t(st.label, st.enLabel)}
                            </span>
                          </td>
                          <td>
                            <small>
                              {(app.statusHistory || [])
                                .map((h) => `${h.at}: ${h.note}`)
                                .join(" → ")}
                            </small>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
