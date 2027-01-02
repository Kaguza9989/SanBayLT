"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Maximize2,
  QrCode,
  RotateCcw,
  Send,
  ShieldCheck,
  X,
} from "lucide-react";
import { QrCodeSvg } from "@/components/qr-code";
import { Button } from "@/components/ui/button";
import { useApp } from "@/lib/client";
import {
  CAREER_ROLE_MAP,
  HOME_PERSONAS,
  SKILL_LABEL_MAP,
} from "@/lib/data/dongnai-ecosystem";
import { LANDSCAPE_VARIANTS } from "@/lib/data/practice-scenarios";
import { evaluateCareerMatches } from "@/lib/engines/career-engine";
import { calculateThreeScenarios } from "@/lib/engines/finance-engine";
import { useTerraWingStore } from "@/lib/store";
import { money } from "@/lib/types";

const DEMO_STEPS = [
  { id: 1, title: "1. Hồ sơ mẫu Lộc An – Bình Sơn", tag: "Bối cảnh thực tế" },
  { id: 2, title: "2. Xác nhận kỹ năng đời thường", tag: "Không đoán thay người dân" },
  { id: 3, title: "3. Top 3 nghề & 3 phương án học", tag: "Thuật toán công bằng" },
  { id: 4, title: "4. Thử nghề 90 giây trước khi học", tag: "Điểm khác biệt chủ lực" },
  { id: 5, title: "5. Tài chính thống nhất 3 kịch bản", tag: "Minh bạch từng khoản" },
  { id: 6, title: "6. Kế hoạch cá nhân PDF A4", tag: "Mang đi tư vấn thực tế" },
  { id: 7, title: "7. Nộp CV mẫu lên PostgreSQL", tag: "Đồng bộ đa thiết bị" },
  { id: 8, title: "8. Doanh nghiệp mời phỏng vấn", tag: "Kiểm duyệt Shield" },
  { id: 9, title: "9. Người dân nhận kết quả tức thì", tag: "Lịch sử trạng thái" },
  { id: 10, title: "10. Cổng Cơ quan quản lý tổng hợp", tag: "Sở Nội vụ Đồng Nai" },
];

export default function DemoPage() {
  const { notice } = useApp();
  const {
    state,
    applyPersona,
    confirmSuggestedSkill,
    savePracticeResult,
    submitApplication,
    updateApplicationStatus,
    resetDemoSession,
    refreshBackendState,
  } = useTerraWingStore();

  const [step, setStep] = useState(1);
  const [demoAppId, setDemoAppId] = useState<string>("");
  const [busy, setBusy] = useState(false);
  const [miniLandSelected, setMiniLandSelected] = useState<string[]>([
    "l1",
    "l2",
    "l4",
  ]);
  const miniLandData = LANDSCAPE_VARIANTS[0];
  const miniLandCost = miniLandData.tasks
    .filter((tk) => miniLandSelected.includes(tk.id))
    .reduce((s, tk) => s + tk.costK, 0);
  const miniLandHrs = miniLandData.tasks
    .filter((tk) => miniLandSelected.includes(tk.id))
    .reduce((s, tk) => s + tk.hours, 0);

  const farmer = HOME_PERSONAS[0];
  const matches = evaluateCareerMatches(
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
  ).slice(0, 3);

  const topCareer =
    CAREER_ROLE_MAP[state.targetCareerId] ?? matches[0]?.career;
  const scenarios = calculateThreeScenarios({
    careerId: topCareer.id,
    ...state.finance,
  });

  const liveDemoApp =
    state.applications.find((a) => a.id === demoAppId) ??
    state.applications[0];

  const next = useCallback(
    () => setStep((s) => Math.min(DEMO_STEPS.length, s + 1)),
    [],
  );
  const prev = useCallback(() => setStep((s) => Math.max(1, s - 1)), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const handleStep7Submit = async () => {
    const targetJob =
      state.jobs.find((j) => j.id === "job-landscape-lt") ?? state.jobs[0];
    if (!targetJob) return;
    setBusy(true);
    const res = await submitApplication(targetJob, {
      ...state.cvDraft,
      fullName: "Chú Ba Long Thành (Hồ sơ trình diễn)",
      phone: "0909 000 888 (Mẫu)",
      areaId: "loc-an-binh-son",
      sharedWithEmployer: true,
    });
    setBusy(false);
    if (res.ok && res.app) {
      setDemoAppId(res.app.id);
      notice("Đã nộp CV mẫu vào PostgreSQL cho phiên trình diễn!");
      next();
    }
  };

  const handleStep8Invite = async () => {
    if (!liveDemoApp) return;
    setBusy(true);
    await updateApplicationStatus(
      liveDemoApp.id,
      "interview",
      "Mời phỏng vấn trong buổi trình diễn (mẫu)",
    );
    setBusy(false);
    notice("Doanh nghiệp đã gửi lời mời phỏng vấn — đồng bộ ngược về người dân!");
    next();
  };

  const activeMeta = DEMO_STEPS[step - 1];

  return (
    <div className="wrap stack" style={{ paddingBlock: 24, minHeight: "100dvh" }}>
      {/* Presentation Top Control Bar */}
      <header className="panel between">
        <div className="row" style={{ gap: 10 }}>
          <span className="eyebrow" style={{ marginBottom: 0 }}>
            Trình diễn Cuộc thi · 90–120 giây
          </span>
          <strong>
            Bước {step}/{DEMO_STEPS.length}: {activeMeta.title}
          </strong>
          {state.demoSessionCode && (
            <span className="tag ok">
              <QrCode size={13} style={{ display: "inline", marginRight: 4 }} />
              Mã phiên đa thiết bị: <b>{state.demoSessionCode}</b>
            </span>
          )}
        </div>

        <div className="row" style={{ gap: 8 }}>
          <Button
            size="sm"
            variant="outline"
            onClick={async () => {
              await resetDemoSession();
              applyPersona(farmer);
              setDemoAppId("");
              setStep(1);
              notice("Đã đặt lại toàn bộ phiên trình diễn về Bước 1.");
            }}
          >
            <RotateCcw size={14} /> Đặt lại
          </Button>
          <Button size="sm" variant="outline" onClick={toggleFullscreen}>
            <Maximize2 size={14} /> Toàn màn hình
          </Button>
          <Button size="sm" variant="outline" asChild>
            <Link prefetch={false} href="/">
              <X size={14} /> Thoát trình diễn
            </Link>
          </Button>
        </div>
      </header>

      {/* Progress Strip */}
      <div className="row" style={{ gap: 6 }}>
        {DEMO_STEPS.map((st) => (
          <button
            key={st.id}
            type="button"
            className={`tag ${st.id === step ? "ok" : ""}`}
            style={{
              border: st.id === step ? "1.5px solid var(--green)" : "1px solid var(--line)",
              fontWeight: st.id === step ? 800 : 500,
            }}
            onClick={() => setStep(st.id)}
          >
            {st.id}
          </button>
        ))}
      </div>

      {/* Real Interactive Stage Content */}
      <section className="panel stack" style={{ flex: 1 }}>
        <span className="tag" style={{ width: "fit-content" }}>{activeMeta.tag}</span>

        {step === 1 && (
          <div className="stack">
            <h1>Câu chuyện trình diễn: Người dân làm vườn ở Khu TĐC Lộc An – Bình Sơn</h1>
            <p>
              Một nông dân tái định cư vùng dự án sân bay Long Thành (nay thuộc xã Long Thành theo NQ 1662/NQ-UBTVQH15) có kinh nghiệm làm vườn, máy móc nông nghiệp và khoảng 3 triệu ₫ tiết kiệm muốn chuyển sang nghề ổn định quanh sân bay.
            </p>
            <div className="callout">
              <div className="between" style={{ alignItems: "center" }}>
                <div className="stack" style={{ gap: 6, flex: 1 }}>
                  <strong>Phiên đồng bộ đa thiết bị thật (PostgreSQL · hết hạn sau 4 giờ):</strong>
                  <p>
                    Mã phiên hiện tại: <b>{state.demoSessionCode || "Đang tạo…"}</b> — Giám khảo có thể quét mã QR bên phải hoặc mở <code>/partner?session={state.demoSessionCode}</code> trên máy tính thứ hai để nhận CV mẫu trực tiếp từ bước 7!
                  </p>
                </div>
                {state.demoSessionCode && (
                  <QrCodeSvg
                    value={`${typeof window !== "undefined" ? window.location.origin : "http://localhost:3000"}/partner?session=${state.demoSessionCode}`}
                    size={128}
                    label={`Mã QR mở Cổng Doanh nghiệp cùng phiên ${state.demoSessionCode}`}
                  />
                )}
              </div>
            </div>
            <div>
              <Button
                className="big"
                onClick={() => {
                  applyPersona(farmer);
                  notice("Đã nạp hồ sơ mẫu Nông dân Lộc An – Bình Sơn.");
                  next();
                }}
              >
                Bắt đầu với hồ sơ mẫu Lộc An – Bình Sơn <ArrowRight />
              </Button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="stack">
            <h2>Xác nhận kỹ năng thực tế (Không tự gán nhãn thay người dân)</h2>
            <p>
              Hệ thống tách rõ kỹ năng người dân tự xác nhận với kỹ năng gợi ý, không phạt tuổi hay giới tính. Bấm xác nhận thêm kỹ năng <b>Phối hợp nhóm</b> để thấy điểm cập nhật ngay:
            </p>
            <div className="row" style={{ gap: 8 }}>
              {state.confirmedSkills.map((sk) => (
                <span key={sk} className="tag ok">✓ {SKILL_LABEL_MAP[sk]}</span>
              ))}
            </div>
            <div className="row">
              <Button
                variant="outline"
                onClick={() => {
                  confirmSuggestedSkill("teamwork");
                  notice("Đã xác nhận thêm kỹ năng Phối hợp nhóm.");
                }}
              >
                + Xác nhận kỹ năng &quot;Phối hợp nhóm&quot;
              </Button>
              <Button onClick={next}>Xem Top 3 nghề gợi ý <ArrowRight /></Button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="stack">
            <h2>Top 3 nghề gợi ý & 3 phương án tối ưu chọn khóa học</h2>
            <div className="grid3">
              {matches.map((m, i) => (
                <div key={m.career.id} className="callout">
                  <span className="tag ok">#{i + 1} · {m.matchScore}/100</span>
                  <strong>{m.career.title}</strong>
                  <small>Tiền mặt ban đầu: <b>{money(m.finance.directUpfrontVnd)}</b> (đồng nhất toàn hệ thống)</small>
                  <small>Học khoảng ~{m.weeksUntilApply} tuần tại {m.whereToStudy}</small>
                </div>
              ))}
            </div>
            <div className="row">
              <Button onClick={next}>Sang Bước 4: Thử nghề 90 giây <ArrowRight /></Button>
              <Link prefetch={false} href="/career" className="link">Mở toàn trang /career →</Link>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="stack">
            <h2>Điểm khác biệt chủ lực: Thử nghề trước khi đóng học phí (/practice)</h2>
            <p>
              Thay vì chỉ đọc mô tả nghề rồi đóng tiền học ngay, người dân được tự tay lập kế hoạch ca chăm sóc cây xanh trong giới hạn <b>{miniLandData.budgetK}k ₫</b> và <b>{miniLandData.maxHours} giờ công</b> (chọn trực tiếp bên dưới hoặc mở đầy đủ 6 nghề):
            </p>
            <div className="row" style={{ gap: 10 }}>
              <span className={`tag ${miniLandCost <= miniLandData.budgetK ? "ok" : "warn"}`}>
                Ngân sách: <b>{miniLandCost}k / {miniLandData.budgetK}k ₫</b>
              </span>
              <span className={`tag ${miniLandHrs <= miniLandData.maxHours ? "ok" : "warn"}`}>
                Giờ công: <b>{miniLandHrs} / {miniLandData.maxHours} giờ</b>
              </span>
            </div>
            <div className="grid2">
              {miniLandData.tasks.map((tk) => {
                const picked = miniLandSelected.includes(tk.id);
                return (
                  <button
                    key={tk.id}
                    type="button"
                    aria-pressed={picked}
                    className="skill-chip"
                    onClick={() =>
                      setMiniLandSelected((prev) =>
                        prev.includes(tk.id)
                          ? prev.filter((x) => x !== tk.id)
                          : [...prev, tk.id],
                      )
                    }
                  >
                    <div className="between" style={{ width: "100%" }}>
                      <strong>{picked ? "✓ " : ""}{tk.zone}</strong>
                      <span className="tag">{tk.costK}k · {tk.hours}g</span>
                    </div>
                    <small>{tk.action}</small>
                  </button>
                );
              })}
            </div>
            <div className="row">
              <Button
                onClick={() => {
                  const within =
                    miniLandCost <= miniLandData.budgetK &&
                    miniLandHrs <= miniLandData.maxHours;
                  let sc = within ? 1 : 0;
                  for (const tk of miniLandData.tasks) {
                    if (miniLandSelected.includes(tk.id) === tk.mandatory) sc++;
                  }
                  const maxSc = miniLandData.tasks.length + 1;
                  const pct = Math.round((sc / maxSc) * 100);
                  savePracticeResult({
                    trackId: "landscape",
                    trackTitle: "Cảnh quan đô thị",
                    variantIndex: 0,
                    score: sc,
                    maxScore: maxSc,
                    percent: pct,
                    demonstratedSkills:
                      pct >= 65 ? ["gardening", "machinery"] : ["gardening"],
                    skillsToPractice: [
                      "Thực hành thêm hệ thống tưới tự động tại trường nghề",
                    ],
                    completedAt: new Date().toLocaleDateString("vi-VN"),
                  });
                  notice(
                    `Đã chấm và lưu bài thử Cảnh quan đô thị (${sc}/${maxSc} — ${pct}%) vào hồ sơ!`,
                  );
                  next();
                }}
              >
                Chấm bài thử trực tiếp & lưu hồ sơ <ArrowRight />
              </Button>
              <Button variant="outline" asChild>
                <Link prefetch={false} href="/practice?track=landscape">
                  Mở đủ 6 bài Thử nghề tại /practice
                </Link>
              </Button>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="stack">
            <h2>Tài chính thống nhất 3 kịch bản (Thận trọng – Cơ sở – Thuận lợi)</h2>
            <div className="kpi-hero">
              <div className="kpi-card kpi-orange">
                <span>Thận trọng</span>
                <strong>{scenarios.conservative.paybackMonths ? `${scenarios.conservative.paybackMonths} tháng` : "> 24 tháng"}</strong>
                <small>Tiền mặt: {money(scenarios.conservative.directUpfrontVnd)} (hỗ trợ 50%)</small>
              </div>
              <div className="kpi-card">
                <span>Cơ sở (đang chọn)</span>
                <strong>{scenarios.base.paybackMonths ? `${scenarios.base.paybackMonths} tháng` : "> 24 tháng"}</strong>
                <small>Tiền mặt: {money(scenarios.base.directUpfrontVnd)} · Sau 24th: +{money(scenarios.base.twoYearExtraIncomeVnd)}</small>
              </div>
              <div className="kpi-card kpi-green">
                <span>Thuận lợi</span>
                <strong>{scenarios.optimistic.paybackMonths ? `${scenarios.optimistic.paybackMonths} tháng` : "> 24 tháng"}</strong>
                <small>Tiền mặt: {money(scenarios.optimistic.directUpfrontVnd)}</small>
              </div>
            </div>
            <div className="row">
              <Button onClick={next}>Sang Bước 6: Kế hoạch cá nhân PDF A4 <ArrowRight /></Button>
              <Link prefetch={false} href="/finance" className="link">Mở toàn trang /finance →</Link>
            </div>
          </div>
        )}

        {step === 6 && (
          <div className="stack">
            <h2>Kế hoạch chuyển nghề cá nhân PDF A4 (/profile)</h2>
            <p>
              Toàn bộ kỹ năng đã xác nhận, kết quả thử nghề, khoảng trống kỹ năng, dự trù tài chính và danh sách công việc theo tuần/tháng được gộp thành bản in A4 để người dân mang trực tiếp tới Trung tâm DVVL Đồng Nai hoặc trường nghề.
            </p>
            <div className="row">
              <Button onClick={next}>Sang Bước 7: Tạo CV & Nộp hồ sơ thật lên DB <ArrowRight /></Button>
              <Button variant="outline" asChild>
                <Link prefetch={false} href="/profile">Xem bản kế hoạch A4 tại /profile</Link>
              </Button>
            </div>
          </div>
        )}

        {step === 7 && (
          <div className="stack">
            <h2>Nộp CV mẫu 1 chạm lên cơ sở dữ liệu PostgreSQL</h2>
            <p>
              Bấm nút dưới đây để gửi CV của <b>Chú Ba Long Thành (Hồ sơ trình diễn)</b> vào vị trí <i>Kỹ thuật viên Cảnh quan & Cây xanh Đô thị sân bay</i> trong phiên cô lập <b>{state.demoSessionCode}</b>.
            </p>
            <div>
              <Button className="big" disabled={busy} onClick={handleStep7Submit}>
                <Send size={17} /> {busy ? "Đang gửi lên máy chủ…" : "Nộp CV mẫu vào hệ thống"}
              </Button>
            </div>
          </div>
        )}

        {step === 8 && (
          <div className="stack">
            <h2>Cổng Doanh nghiệp nhận CV & Mời phỏng vấn (có TerraWing Shield)</h2>
            {liveDemoApp && (
              <div className="callout">
                <strong>{liveDemoApp.applicantName}</strong> — {liveDemoApp.jobTitle}
                <small>Trạng thái hiện tại trong PostgreSQL: <b>{liveDemoApp.status}</b></small>
              </div>
            )}
            <p>
              Quyết định tuyển dụng hoàn toàn thuộc về con người (không loại tự động theo điểm AI). Bấm nút bên dưới để đóng vai Doanh nghiệp gửi lời mời phỏng vấn mẫu:
            </p>
            <div className="row">
              <Button className="big" disabled={busy} onClick={handleStep8Invite}>
                <CheckCircle2 size={17} /> Gửi lời mời phỏng vấn mẫu
              </Button>
              <Link prefetch={false} href="/partner" className="link">Mở toàn trang /partner →</Link>
            </div>
          </div>
        )}

        {step === 9 && (
          <div className="stack">
            <h2>Người dân nhận trạng thái &quot;Mời phỏng vấn&quot; kèm lịch sử cập nhật</h2>
            {liveDemoApp && (
              <div className="callout">
                <div className="between">
                  <strong>{liveDemoApp.applicantName} · {liveDemoApp.jobTitle}</strong>
                  <span className="status-badge status-interview">Mời phỏng vấn</span>
                </div>
                <small>
                  Lịch sử trạng thái từ máy chủ:{" "}
                  {(liveDemoApp.statusHistory || [])
                    .map((h) => `${h.at} (${h.note})`)
                    .join(" → ")}
                </small>
              </div>
            )}
            <div className="row">
              <Button
                onClick={async () => {
                  await refreshBackendState();
                  next();
                }}
              >
                Sang Bước 10: Cổng Cơ quan quản lý tổng hợp <ArrowRight />
              </Button>
            </div>
          </div>
        )}

        {step === 10 && (
          <div className="stack">
            <h2>Cổng Cơ quan quản lý — Sở Nội vụ Đồng Nai (Số liệu tổng hợp & CP-SAT)</h2>
            <p>
              Số liệu phiên trình diễn được tổng hợp ẩn danh tức thì (tách hoàn toàn khỏi số liệu vận hành thực tế và không hiển thị SĐT/CV cá nhân), kết nối bộ giải tối ưu hóa ngân sách <b>OR-Tools CP-SAT</b>.
            </p>
            <div className="metrics" style={{ boxShadow: "none" }}>
              <div className="metric">
                <span>Hồ sơ trong phiên trình diễn</span>
                <strong>{state.demoSummary?.applicationsTotal ?? state.applications.length}</strong>
              </div>
              <div className="metric metric-green">
                <span>Lời mời phỏng vấn mẫu</span>
                <strong>{state.demoSummary?.interview ?? 1}</strong>
              </div>
              <div className="metric metric-blue">
                <span>Mục tiêu QĐ 366/QĐ-UBND</span>
                <strong>4.800 lao động</strong>
              </div>
            </div>
            <div className="row">
              <Button asChild>
                <Link prefetch={false} href="/governance">
                  Mở Cổng Quản lý & Chạy CP-SAT <ArrowRight />
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link prefetch={false} href="/shield">
                  <ShieldCheck size={16} /> Xem TerraWing Shield
                </Link>
              </Button>
            </div>
          </div>
        )}

        {/* Bottom Prev / Next Bar */}
        <div className="between" style={{ marginTop: "auto", paddingTop: 16, borderTop: "1px solid var(--line)" }}>
          <Button variant="outline" disabled={step === 1} onClick={prev}>
            <ArrowLeft size={16} /> Bước trước
          </Button>
          <small>Dùng phím ← / → để chuyển nhanh giữa 10 bước trình diễn</small>
          <Button disabled={step === DEMO_STEPS.length} onClick={next}>
            Bước tiếp <ArrowRight size={16} />
          </Button>
        </div>
      </section>
    </div>
  );
}
