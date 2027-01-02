"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertOctagon,
  Briefcase,
  CheckCircle2,
  Flag,
  GraduationCap,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
} from "lucide-react";
import { Heading, Select } from "@/components/common";
import { Button } from "@/components/ui/button";
import { useApp } from "@/lib/client";
import {
  AREA_MAP,
  AREAS,
  CAREER_ROLES,
  SKILL_LABEL_MAP,
  type AreaId,
} from "@/lib/data/dongnai-ecosystem";
import {
  useTerraWingStore,
  type ApplicationStatus,
} from "@/lib/store";

type PublishTab = "job" | "course";

const STATUS_LABELS: Record<ApplicationStatus, string> = {
  submitted: "Đã nộp hồ sơ",
  viewed: "Đã xem",
  interview: "Mời phỏng vấn",
  accepted: "Đã nhận",
};

export default function PartnerPage() {
  const { t, notice } = useApp();
  const router = useRouter();
  const {
    state,
    updateApplicationStatus,
    publishJob,
    publishCourse,
    moderateScamReport,
    refreshBackendState,
    setRole,
  } = useTerraWingStore();

  const [pubTab, setPubTab] = useState<PublishTab>("job");
  const [shieldError, setShieldError] = useState<string>("");

  const [jobTitle, setJobTitle] = useState("");
  const [jobCompany, setJobCompany] = useState(
    "Công ty Logistics Cảng Long Thành (Đối tác mẫu)",
  );
  const [jobCareerId, setJobCareerId] = useState("forklift_logistics");
  const [jobAreaId, setJobAreaId] = useState<AreaId>("long-duc");
  const [jobSalaryText, setJobSalaryText] = useState("11 – 14 triệu ₫/tháng");
  const [jobSlots, setJobSlots] = useState(12);
  const [jobRequirements, setJobRequirements] = useState(
    "Chứng chỉ xe nâng hợp lệ, sức khỏe tốt, không thu phí tuyển dụng",
  );
  const [jobDescription, setJobDescription] = useState(
    "Vận hành xe nâng điện xếp dỡ hàng hóa phục vụ kho KCN Long Đức. Ưu tiên lao động địa phương xã Long Thành.",
  );

  const [courseTitle, setCourseTitle] = useState("");
  const [courseProvider, setCourseProvider] = useState(
    "CĐ Công nghệ Quốc tế LILAMA 2 (Đối tác mẫu)",
  );
  const [courseAreaId, setCourseAreaId] = useState<AreaId>("long-thanh");
  const [courseWeeks, setCourseWeeks] = useState(6);
  const [courseCost, setCourseCost] = useState(3_500_000);
  const [courseSchedule, setCourseSchedule] = useState(
    "Tối 2-4-6 hoặc Thứ 7 – Chủ nhật",
  );
  const [courseCert, setCourseCert] = useState(
    "Chứng chỉ sơ cấp nghề hợp lệ",
  );

  const isWrongOperationalRole =
    state.appMode === "operational" &&
    (!state.authUser || !["employer", "school"].includes(state.authUser.role));

  if (isWrongOperationalRole) {
    const homeForUser =
      state.authUser?.role === "admin" ? "/governance" : "/career";
    return (
      <section className="panel role-guard stack">
        <span className="eyebrow" style={{ marginInline: "auto" }}>
          Phân quyền 1 tài khoản · 1 không gian chức năng
        </span>
        <h1>
          {t(
            "Không gian này dành riêng cho Doanh nghiệp & Trường nghề",
            "This Workspace Is for Verified Employers & Vocational Schools Only",
          )}
        </h1>
        <p>
          {state.authUser
            ? t(
                `Bạn đang đăng nhập tài khoản "${state.authUser.name}" (${state.authUser.role === "admin" ? "Cơ quan quản lý" : "Người dân / Ứng viên"}). Vui lòng quay lại đúng không gian của vai trò mình hoặc đăng xuất để đổi tài khoản Doanh nghiệp / Trường nghề.`,
                `Signed in as "${state.authUser.name}". Return to your role workspace or sign in as a verified employer/school.`,
              )
            : t(
                "Chế độ Vận hành yêu cầu đăng nhập tài khoản Doanh nghiệp hoặc Trường nghề đã xác minh để xem hồ sơ ứng viên và đăng tin tuyển dụng.",
                "Operational mode requires a verified Employer or School account.",
              )}
        </p>
        <div className="row" style={{ justifyContent: "center" }}>
          <Button onClick={() => router.push(homeForUser)}>
            {state.authUser?.role === "admin"
              ? t("Về Cổng Cơ quan quản lý", "Go to Governance Portal")
              : t("Về không gian Người dân", "Go to Resident Space")}
          </Button>
        </div>
      </section>
    );
  }

  const sharedApps = state.applications.filter((a) => a.sharedWithEmployer);
  const activeSummary =
    state.appMode === "demo"
      ? state.demoSummary
      : state.observedOperationalSummary;
  const enrollmentsByCourse = activeSummary?.enrollmentsByCourse ?? {};
  const totalEnrollments =
    activeSummary?.enrollmentsTotal ?? state.enrolledCourseIds.length;

  const handleStatusChange = async (appId: string, status: ApplicationStatus) => {
    const res = await updateApplicationStatus(
      appId,
      status,
      `Doanh nghiệp chuyển trạng thái: ${STATUS_LABELS[status]}`,
    );
    if (!res.ok) {
      notice(res.error || "Bạn cần đăng nhập tài khoản Doanh nghiệp đã xác minh.");
      return;
    }
    notice(
      t(
        `Đã cập nhật "${STATUS_LABELS[status]}" và lưu lịch sử trên máy chủ!`,
        `Updated status to "${STATUS_LABELS[status]}" on server!`,
      ),
    );
  };

  const handlePublishJob = async (e: React.FormEvent) => {
    e.preventDefault();
    setShieldError("");
    const area = AREA_MAP[jobAreaId] ?? AREA_MAP["long-duc"];
    const career =
      CAREER_ROLES.find((c) => c.id === jobCareerId) ?? CAREER_ROLES[0];

    const res = await publishJob({
      title: jobTitle.trim(),
      company: jobCompany.trim(),
      careerId: career.id,
      sector: career.sector,
      areaId: jobAreaId,
      address: `${area.name}, Đồng Nai`,
      lat: area.lat + 0.005,
      lng: area.lng + 0.005,
      salaryText: jobSalaryText.trim(),
      salaryMin: career.salaryMin,
      salaryMax: career.salaryMax,
      requiredSkills: career.skills.slice(0, 3),
      requirements: jobRequirements
        .split(",")
        .map((r) => r.trim())
        .filter(Boolean),
      courseIds: career.recommendedCourseIds,
      slots: Math.max(1, jobSlots),
      description: jobDescription.trim(),
    });

    if (!res.ok) {
      setShieldError(
        res.error ||
          "TerraWing Shield chặn xuất bản do phát hiện dấu hiệu rủi ro cao.",
      );
      return;
    }

    setJobTitle("");
    notice(
      t(
        "Tin tuyển dụng đã vượt qua TerraWing Shield và hiển thị ngay trên trang Việc làm!",
        "Job passed Shield and is live on /jobs!",
      ),
    );
  };

  const handlePublishCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    setShieldError("");
    const area = AREA_MAP[courseAreaId] ?? AREA_MAP["long-thanh"];

    const res = await publishCourse({
      title: courseTitle.trim(),
      providerName: courseProvider.trim(),
      areaId: courseAreaId,
      lat: area.lat,
      lng: area.lng,
      weeks: Math.max(1, courseWeeks),
      costVnd: Math.max(0, courseCost),
      schedule: courseSchedule.trim(),
      certificate: courseCert.trim(),
      targetCareerIds: ["forklift_logistics", "ground_handling"],
    });

    if (!res.ok) {
      setShieldError(res.error || "Không thể xuất bản khóa học.");
      return;
    }
    setCourseTitle("");
    notice(t("Khóa học mới đã xuất bản lên trang Khóa học!", "Course published!"));
  };

  return (
    <div className="stack">
      <Heading
        badge={t("Cổng Doanh nghiệp & Trường nghề", "Employer & School Portal")}
        title={t(
          "Tiếp nhận hồ sơ ứng viên, Đăng tuyển & Quản lý khóa đào tạo",
          "Review Applicant CVs, Post Jobs & Manage Courses",
        )}
        lead={t(
          "Chỉ hiển thị hồ sơ được ứng viên đồng ý chia sẻ. Mọi tin tuyển dụng và khóa học đều được kiểm tra qua TerraWing Shield. Quyết định mời phỏng vấn hoàn toàn do con người thực hiện.",
          "Displays only consented applicant CVs, screens all posts via Shield, and keeps every hiring decision human-led.",
        )}
      >
        <div className="row">
          <Button
            size="sm"
            variant="outline"
            onClick={() => void refreshBackendState()}
          >
            <RefreshCw size={15} />
            {t("Đồng bộ hồ sơ mới", "Refresh")}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setRole("resident");
              router.push("/jobs?tab=applications");
            }}
          >
            <Users size={15} />
            {t("Về góc nhìn Ứng viên", "Resident View")} →
          </Button>
        </div>
      </Heading>

      <div className="note">
        <b>{t("Nguyên tắc tuyển dụng công bằng:", "Human-in-the-loop hiring:")}</b>{" "}
        {t(
          "TerraWing KHÔNG tự động loại ứng viên theo điểm AI. Cổng này hiển thị rõ kỹ năng ứng viên đã xác nhận và phần còn thiếu để nhà tuyển dụng tự xem xét và quyết định.",
          "TerraWing never auto-rejects applicants by AI score; employers make every hiring decision.",
        )}
      </div>

      {/* Part A: Consented Applicant CVs */}
      <section className="panel stack">
        <div className="between">
          <div>
            <h2>
              <UserCheck size={20} style={{ display: "inline", marginRight: 8 }} />
              {t("A. Hồ sơ ứng viên đã đồng ý chia sẻ", "A. Consented Applicant CVs")} (
              {sharedApps.length})
            </h2>
            <small>
              {state.appMode === "demo" && state.demoSessionCode
                ? `Phiên trải nghiệm ${state.demoSessionCode} · Tổng lượt đăng ký khóa học trong phiên: ${totalEnrollments}.`
                : `Chế độ vận hành — yêu cầu tài khoản Doanh nghiệp / Trường nghề đã xác minh · Tổng lượt đăng ký khóa học thực tế: ${totalEnrollments}.`}
            </small>
          </div>
        </div>

        {sharedApps.length === 0 ? (
          <p>
            {state.appMode === "operational" &&
            (!state.authUser || !["employer", "school"].includes(state.authUser.role))
              ? t(
                  "Chế độ Vận hành: vui lòng đăng nhập tài khoản Doanh nghiệp hoặc Trường nghề đã xác minh để xem hồ sơ ứng viên.",
                  "Operational mode: please sign in as a verified employer/school.",
                )
              : t("Chưa có hồ sơ nào được gửi trong phiên này.", "No shared applications yet.")}
          </p>
        ) : (
          <div className="stack" style={{ gap: 12 }}>
            {sharedApps.map((app) => {
              const relatedJob = state.jobs.find((j) => j.id === app.jobId);
              const appSkillLower = app.skillsText.toLowerCase();
              return (
                <article key={app.id} className="callout">
                  <div className="between">
                    <div>
                      <strong style={{ fontSize: "1rem" }}>{app.applicantName}</strong>{" "}
                      <span className={`status-badge status-${app.status}`}>
                        {STATUS_LABELS[app.status]}
                      </span>
                      <small style={{ display: "block", marginTop: 2 }}>
                        Ứng tuyển: <b>{app.jobTitle}</b> · {AREA_MAP[app.areaId]?.shortName} · SĐT: {app.phone}
                      </small>
                    </div>

                    <div className="row" style={{ gap: 6 }}>
                      <Button
                        size="sm"
                        variant={app.status === "viewed" ? "default" : "outline"}
                        onClick={() => void handleStatusChange(app.id, "viewed")}
                      >
                        Đã xem
                      </Button>
                      <Button
                        size="sm"
                        variant={app.status === "interview" ? "default" : "outline"}
                        onClick={() => void handleStatusChange(app.id, "interview")}
                      >
                        Mời phỏng vấn
                      </Button>
                      <Button
                        size="sm"
                        variant={app.status === "accepted" ? "default" : "outline"}
                        onClick={() => void handleStatusChange(app.id, "accepted")}
                      >
                        <CheckCircle2 size={14} /> Đã nhận
                      </Button>
                    </div>
                  </div>

                  <p style={{ fontSize: "0.87rem" }}>
                    <b>Kinh nghiệm:</b> {app.experienceSummary}
                  </p>
                  <div className="row" style={{ gap: 6 }}>
                    <small><b>Kỹ năng ứng viên:</b> {app.skillsText}</small>
                  </div>
                  {relatedJob && (
                    <div className="row" style={{ gap: 6 }}>
                      {relatedJob.requiredSkills.map((sk) => {
                        const lbl = SKILL_LABEL_MAP[sk];
                        const has = appSkillLower.includes(
                          lbl.split(" ")[0].toLowerCase(),
                        );
                        return (
                          <span key={sk} className={`tag ${has ? "ok" : "warn"}`}>
                            {has ? "✓ Phù hợp: " : "+ Thiếu: "}
                            {lbl}
                          </span>
                        );
                      })}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Part B: Publish Jobs & Courses Screened by Shield */}
      <section className="panel stack">
        <h2>
          <ShieldCheck size={20} style={{ display: "inline", marginRight: 8 }} />
          {t("B. Đăng tin tuyển dụng & Khóa đào tạo (Kiểm duyệt TerraWing Shield)", "B. Publish Jobs & Courses (Shield Screened)")}
        </h2>

        <div className="tab-strip" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={pubTab === "job"}
            className={pubTab === "job" ? "active" : ""}
            onClick={() => {
              setPubTab("job");
              setShieldError("");
            }}
          >
            <Briefcase size={15} /> Đăng tin tuyển dụng
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={pubTab === "course"}
            className={pubTab === "course" ? "active" : ""}
            onClick={() => {
              setPubTab("course");
              setShieldError("");
            }}
          >
            <GraduationCap size={15} /> Đăng khóa học ngắn hạn
          </button>
        </div>

        {shieldError && (
          <div className="risk-banner risk-scam" role="alert">
            <strong style={{ color: "inherit" }}>
              <AlertOctagon size={17} style={{ display: "inline", marginRight: 6 }} />
              BỊ CHẶN BỞI TERRAWING SHIELD
            </strong>
            <p style={{ color: "inherit" }}>{shieldError}</p>
          </div>
        )}

        {pubTab === "job" ? (
          <form className="stack" onSubmit={handlePublishJob}>
            <div className="row">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  setShieldError("");
                  setJobTitle("Nhân viên Điều phối Kho Hàng Không (KCN Long Đức)");
                  setJobCompany("Công ty Logistics Cảng Long Thành (Đối tác mẫu)");
                  setJobSalaryText("11,5 – 14 triệu ₫/tháng");
                  setJobRequirements(
                    "Chứng chỉ xe nâng hoặc kinh nghiệm kho 6 tháng, tuyệt đối không thu phí tuyển dụng",
                  );
                  setJobDescription(
                    "Kiểm đếm hàng xuất nhập khẩu và vận hành xe nâng điện tại KCN Long Đức. Ưu tiên lao động xã Long Thành.",
                  );
                }}
              >
                <Sparkles size={14} /> Điền tin mẫu hợp lệ
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  setShieldError("");
                  setJobTitle("Tuyển gấp chạy suất sân bay bao đậu");
                  setJobCompany("Môi giới Việc làm Nhanh");
                  setJobSalaryText("Lương 28 triệu không cần kinh nghiệm");
                  setJobRequirements("Đặt cọc 1.500.000đ giữ chỗ và phí đồng phục qua Telegram");
                  setJobDescription("Chạy suất sân bay Long Thành, gửi mã OTP xác nhận.");
                }}
              >
                <AlertOctagon size={14} /> Thử tin vi phạm (Test Shield chặn)
              </Button>
            </div>

            <div className="fields">
              <label>
                Chức danh tuyển dụng
                <input
                  type="text"
                  required
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                />
              </label>
              <label>
                Tên doanh nghiệp
                <input
                  type="text"
                  required
                  value={jobCompany}
                  onChange={(e) => setJobCompany(e.target.value)}
                />
              </label>
              <Select
                label="Nhóm nghề"
                value={jobCareerId}
                options={CAREER_ROLES.map((c) => ({ value: c.id, label: c.title }))}
                change={setJobCareerId}
              />
              <Select
                label="Khu vực làm việc"
                value={jobAreaId}
                options={AREAS.map((a) => ({ value: a.id, label: a.name }))}
                change={(v) => setJobAreaId(v as AreaId)}
              />
              <label>
                Mức lương (hoặc ghi Chưa công bố)
                <input
                  type="text"
                  required
                  value={jobSalaryText}
                  onChange={(e) => setJobSalaryText(e.target.value)}
                />
              </label>
              <label>
                Số lượng tuyển
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={jobSlots}
                  onChange={(e) => setJobSlots(Number(e.target.value) || 1)}
                />
              </label>
            </div>
            <label>
              Yêu cầu tuyển dụng
              <input
                type="text"
                required
                value={jobRequirements}
                onChange={(e) => setJobRequirements(e.target.value)}
              />
            </label>
            <label>
              Mô tả công việc
              <textarea
                required
                rows={3}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
              />
            </label>
            <div>
              <Button type="submit" className="big">
                <ShieldCheck size={17} /> Kiểm duyệt Shield & Xuất bản
              </Button>
            </div>
          </form>
        ) : (
          <form className="stack" onSubmit={handlePublishCourse}>
            <div className="fields">
              <label>
                Tên khóa học ngắn hạn
                <input
                  type="text"
                  required
                  value={courseTitle}
                  onChange={(e) => setCourseTitle(e.target.value)}
                  placeholder="VD: Thực hành An toàn Sân đỗ cơ bản"
                />
              </label>
              <label>
                Cơ sở đào tạo
                <input
                  type="text"
                  required
                  value={courseProvider}
                  onChange={(e) => setCourseProvider(e.target.value)}
                />
              </label>
              <Select
                label="Khu vực học"
                value={courseAreaId}
                options={AREAS.map((a) => ({ value: a.id, label: a.name }))}
                change={(v) => setCourseAreaId(v as AreaId)}
              />
              <label>
                Thời lượng (tuần)
                <input
                  type="number"
                  min={1}
                  max={24}
                  value={courseWeeks}
                  onChange={(e) => setCourseWeeks(Number(e.target.value) || 4)}
                />
              </label>
              <label>
                Học phí dự kiến (₫)
                <input
                  type="number"
                  min={0}
                  step={100_000}
                  value={courseCost}
                  onChange={(e) => setCourseCost(Number(e.target.value) || 0)}
                />
              </label>
              <label>
                Lịch học
                <input
                  type="text"
                  required
                  value={courseSchedule}
                  onChange={(e) => setCourseSchedule(e.target.value)}
                />
              </label>
            </div>
            <label>
              Chứng chỉ đầu ra
              <input
                type="text"
                required
                value={courseCert}
                onChange={(e) => setCourseCert(e.target.value)}
              />
            </label>
            <div>
              <Button type="submit" className="big">
                <GraduationCap size={17} /> Kiểm duyệt Shield & Xuất bản Khóa học
              </Button>
            </div>
          </form>
        )}
      </section>

      {/* Part C: Course Registration Tracker (Real PostgreSQL Counts) */}
      <section className="panel stack">
        <div className="between">
          <div>
            <h2>
              <GraduationCap size={20} style={{ display: "inline", marginRight: 8 }} />
              {t("C. Theo dõi số lượng đăng ký khóa học", "C. Course Registration Tracker")} ({totalEnrollments})
            </h2>
            <small>
              {t(
                "Tổng hợp số lượt người dân đăng ký / lưu từng khóa đào tạo (chỉ hiển thị số lượng, không công khai danh tính học viên).",
                "Aggregated enrollment counts per course from the server (no personal learner PII exposed).",
              )}
            </small>
          </div>
        </div>
        <div className="table">
          <table>
            <thead>
              <tr>
                <th>{t("Khóa đào tạo ngắn hạn", "Short Course")}</th>
                <th>{t("Cơ sở đào tạo", "Institution")}</th>
                <th>{t("Thời lượng", "Duration")}</th>
                <th>{t("Lượt đăng ký ghi nhận", "Recorded Enrollments")}</th>
              </tr>
            </thead>
            <tbody>
              {state.courses.map((c) => {
                const count = enrollmentsByCourse[c.id] ?? 0;
                return (
                  <tr key={c.id}>
                    <td><strong>{c.title}</strong></td>
                    <td>{c.providerName}</td>
                    <td>~{c.weeks} tuần</td>
                    <td>
                      <span className={`tag ${count > 0 ? "ok" : ""}`}>
                        {count} lượt
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Part D: Pending Community Scam Reports Moderation */}
      {state.pendingScamReports.length > 0 && (
        <section className="panel stack">
          <h2>
            <Flag size={19} style={{ display: "inline", marginRight: 7 }} />
            D. Kiểm duyệt báo cáo cảnh báo lừa đảo cộng đồng ({state.pendingScamReports.length})
          </h2>
          {state.pendingScamReports.map((rep) => (
            <div key={rep.id} className="callout between">
              <div>
                <strong>{rep.sourceChannel}</strong> · <span className="tag warn">Điểm rủi ro: {rep.score}/100</span>
                <p style={{ fontSize: "0.86rem", marginTop: 4 }}>{rep.excerpt}</p>
              </div>
              <div className="row">
                <Button
                  size="sm"
                  onClick={async () => {
                    await moderateScamReport(rep.id, "approved");
                    notice("Đã duyệt hiển thị cảnh báo cộng đồng.");
                  }}
                >
                  Duyệt công khai
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    await moderateScamReport(rep.id, "rejected");
                    notice("Đã từ chối báo cáo.");
                  }}
                >
                  Từ chối
                </Button>
              </div>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
