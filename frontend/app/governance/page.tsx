"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Cpu,
  Download,
  Flag,
  Landmark,
  Printer,
  RefreshCw,
  SlidersHorizontal,
} from "lucide-react";
import { Heading } from "@/components/common";
import { Button } from "@/components/ui/button";
import { api, useApp } from "@/lib/client";
import {
  CAREER_ROLE_MAP,
  DONGNAI_OFFICIAL_HIGHLIGHTS,
  GOVERNANCE_SECTOR_DEMAND,
  SKILL_LABEL_MAP,
  type SkillId,
} from "@/lib/data/dongnai-ecosystem";
import { useTerraWingStore } from "@/lib/store";
import { money } from "@/lib/types";

export default function GovernancePage() {
  const { t, notice } = useApp();
  const router = useRouter();
  const { state, refreshBackendState, moderateScamReport } = useTerraWingStore();

  const [targetWorkers, setTargetWorkers] = useState(1600);
  const [budgetBillion, setBudgetBillion] = useState(6.4);
  // Adjustable placement assumption slider (replaces hardcoded 78%!)
  const [placementAssumptionPct, setPlacementAssumptionPct] = useState(65);

  const [solverResult, setSolverResult] = useState<{
    status: "idle" | "busy" | "ok" | "offline";
    population?: number;
    trainedCpSat?: number;
    expectedCpSat?: number;
    spentCpSat?: number;
    trainedGreedy?: number;
    expectedGreedy?: number;
    spentGreedy?: number;
  }>({ status: "idle" });

  const isWrongOperationalRole =
    state.appMode === "operational" &&
    (!state.authUser || state.authUser.role !== "admin");

  if (isWrongOperationalRole) {
    const homeForUser =
      state.authUser && ["employer", "school"].includes(state.authUser.role)
        ? "/partner"
        : "/career";
    return (
      <section className="panel role-guard stack">
        <span className="eyebrow" style={{ marginInline: "auto" }}>
          Phân quyền 1 tài khoản · 1 không gian chức năng
        </span>
        <h1>
          {t(
            "Không gian này dành riêng cho Cơ quan quản lý (Sở Nội vụ Đồng Nai)",
            "This Workspace Is for Governance Officials Only",
          )}
        </h1>
        <p>
          {state.authUser
            ? t(
                `Bạn đang đăng nhập tài khoản "${state.authUser.name}" (${["employer", "school"].includes(state.authUser.role) ? "Doanh nghiệp & Trường nghề" : "Người dân / Ứng viên"}). Tài khoản này không có quyền truy cập bảng điều hành ngân sách quản lý.`,
                `Signed in as "${state.authUser.name}". Return to your role workspace or sign in as a Governance official.`,
              )
            : t(
                "Chế độ Vận hành yêu cầu đăng nhập tài khoản Cơ quan quản lý (Sở Nội vụ) để truy cập dữ liệu điều hành.",
                "Operational mode requires a Governance account.",
              )}
        </p>
        <div className="row" style={{ justifyContent: "center" }}>
          <Button onClick={() => router.push(homeForUser)}>
            {state.authUser && ["employer", "school"].includes(state.authUser.role)
              ? t("Về Cổng Doanh nghiệp", "Go to Partner Portal")
              : t("Về không gian Người dân", "Go to Resident Space")}
          </Button>
        </div>
      </section>
    );
  }

  // Transparent Greedy vs Course-Mix Baseline for immediate slider feedback
  const avgCourseCostVnd = 3_500_000;
  const totalBudgetVnd = Math.round(budgetBillion * 1_000_000_000);
  const maxFundableTrainees = Math.min(
    targetWorkers,
    Math.floor(totalBudgetVnd / avgCourseCostVnd),
  );
  // Strictly distinguish TRAINED count vs PROJECTED EMPLOYED (based on user-adjustable assumption!)
  const projectedEmployed = Math.round(
    (maxFundableTrainees * placementAssumptionPct) / 100,
  );
  const estimatedSpendVnd = maxFundableTrainees * avgCourseCostVnd;

  const obs = state.observedOperationalSummary ?? {
    applicationsTotal: 0,
    submitted: 0,
    viewed: 0,
    interview: 0,
    accepted: 0,
    partnerJobs: 0,
    partnerCourses: 0,
    enrollmentsTotal: 0,
    enrollmentsByCourse: {},
    careerInterestCounts: {},
    topMissingSkills: [],
    approvedScamReports: 0,
    pendingScamReports: 0,
  };
  const demoSum = state.demoSummary ?? {
    applicationsTotal: state.applications.length,
    submitted: state.applications.filter((a) => a.status === "submitted").length,
    viewed: state.applications.filter((a) => a.status === "viewed").length,
    interview: state.applications.filter((a) => a.status === "interview").length,
    accepted: state.applications.filter((a) => a.status === "accepted").length,
    partnerJobs: state.jobs.filter((j) => j.partnerPosted).length,
    partnerCourses: state.courses.filter((c) => c.partnerPosted).length,
    enrollmentsTotal: state.enrolledCourseIds.length,
    enrollmentsByCourse: {},
    careerInterestCounts: {},
    topMissingSkills: [],
    approvedScamReports: state.scamReports.length,
    pendingScamReports: state.pendingScamReports.length,
  };

  const activeAnalytics =
    obs.applicationsTotal + obs.enrollmentsTotal > 0
      ? { label: "Quan sát vận hành thực tế", data: obs }
      : { label: `Phiên trải nghiệm (${state.demoSessionCode || "cục bộ"})`, data: demoSum };

  const careerInterestRows = Object.entries(activeAnalytics.data.careerInterestCounts)
    .map(([careerId, count]) => ({
      careerId,
      title: CAREER_ROLE_MAP[careerId]?.title ?? careerId,
      count,
    }))
    .sort((a, b) => b.count - a.count);

  const missingSkillRows = activeAnalytics.data.topMissingSkills.map((item) => ({
    skillId: item.skillId,
    label: SKILL_LABEL_MAP[item.skillId as SkillId] ?? item.skillId,
    count: item.count,
  }));

  const runCpSatComparison = async () => {
    setSolverResult({ status: "busy" });
    const allowedCohorts = [100, 500, 1000, 5000] as const;
    const solverPopulation = allowedCohorts.reduce((prev, curr) =>
      Math.abs(curr - targetWorkers) < Math.abs(prev - targetWorkers) ? curr : prev,
    );
    const solverBudget = Math.max(
      100_000_000,
      Math.min(10_000_000_000, totalBudgetVnd),
    );
    try {
      const res = await api<{
        trained: number;
        expected: number;
        spent: number;
        methods?: Array<{
          id: string;
          trained: number;
          expected: number;
          spent: number;
        }>;
      }>("simulate", {
        budget: solverBudget,
        population: solverPopulation,
        completion_pct: placementAssumptionPct,
        scenario: "base",
      });
      const greedy = res.methods?.find((m) => m.id === "greedy");
      setSolverResult({
        status: "ok",
        population: solverPopulation,
        trainedCpSat: res.trained,
        expectedCpSat: Math.round(res.expected),
        spentCpSat: res.spent,
        trainedGreedy: greedy?.trained ?? res.trained,
        expectedGreedy: Math.round(greedy?.expected ?? res.expected),
        spentGreedy: greedy?.spent ?? res.spent,
      });
      notice("Đã chạy so sánh Phân bổ thông thường (Greedy) vs Tối ưu hóa OR-Tools CP-SAT!");
    } catch {
      setSolverResult({ status: "offline" });
      notice("Máy chủ bộ giải CP-SAT hiện không kết nối — đang hiển thị ước tính cơ bản.");
    }
  };

  const exportCsv = () => {
    const rows = [
      ["Bao cao Tong hop Quan ly Nhan luc Long Thanh - TerraWing Dong Nai V13"],
      ["Co quan quan ly hien hanh", DONGNAI_OFFICIAL_HIGHLIGHTS.authorityCurrent],
      ["Can cu chinh sach", DONGNAI_OFFICIAL_HIGHLIGHTS.decisionCode],
      [],
      ["NHOM 1: SO LIEU QUAN SAT VAN HANH THUC TE (KHONG CHUA PII)"],
      ["Ho so ung tuyen van hanh", String(obs.applicationsTotal)],
      ["So luot dang ky dao tao van hanh", String(obs.enrollmentsTotal)],
      ["Loi moi phong van van hanh", String(obs.interview)],
      ["Xac nhan co viec lam van hanh", String(obs.accepted)],
      [],
      ["NHOM 2: DU LIEU PHIEN TRAI NGHIEM HIEN TAI", state.demoSessionCode || "local"],
      ["Ho so mau trong phien", String(demoSum.applicationsTotal)],
      ["So luot dang ky dao tao mau", String(demoSum.enrollmentsTotal)],
      ["Loi moi phong van mau", String(demoSum.interview)],
      ["Da nhan viec mau", String(demoSum.accepted)],
      [],
      ["NHOM 3: KET QUA MO PHONG NGAN SACH (GIA DINH TU CHINH)"],
      ["Quy mo muc tieu (lao dong)", String(targetWorkers)],
      ["Ngan sach (VND)", String(totalBudgetVnd)],
      ["So nguoi duoc dao tao (khong dong nhat co viec)", String(maxFundableTrainees)],
      ["Ty le gia dinh co viec sau dao tao (%)", String(placementAssumptionPct)],
      ["Du kien co viec theo gia dinh", String(projectedEmployed)],
    ];

    const csvContent =
      "\uFEFF" +
      rows
        .map((r) => r.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(","))
        .join("\r\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `TerraWing-QuanLy-LongThanh-${targetWorkers}LD.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notice("Đã xuất báo cáo tổng hợp CSV (chuẩn UTF-8 Excel, không chứa dữ liệu cá nhân).");
  };

  return (
    <div className="stack print-only-sheet">
      <Heading
        badge={t("Cơ quan quản lý · Chỉ hiển thị số liệu tổng hợp", "Governance · Aggregated Data Only")}
        title={t(
          "Bảng tổng hợp Nhân lực Sân bay Long Thành — Sở Nội vụ Đồng Nai",
          "Long Thanh Workforce Dashboard — Dong Nai Department of Home Affairs",
        )}
        lead={t(
          `${DONGNAI_OFFICIAL_HIGHLIGHTS.authorityCurrent}. Tách bạch hoàn toàn 3 lớp số liệu: Quan sát vận hành thực tế, Dữ liệu phiên trải nghiệm và Mô phỏng tối ưu ngân sách (không công khai hồ sơ cá nhân).`,
          "Strictly separates observed operational metrics, isolated demo session metrics, and optimization simulations (zero personal PII displayed).",
        )}
      >
        <div className="row no-print">
          <Button
            size="sm"
            variant="outline"
            onClick={() => void refreshBackendState()}
          >
            <RefreshCw size={15} /> Làm mới
          </Button>
          <Button size="sm" variant="outline" onClick={exportCsv}>
            <Download size={15} /> Xuất CSV
          </Button>
          <Button size="sm" onClick={() => window.print()}>
            <Printer size={15} /> In PDF A4
          </Button>
        </div>
      </Heading>

      {/* STRICT 3-BUCKET SEPARATION: Observed Operational vs Current Demo Session vs Policy Target */}
      <div className="grid3">
        <section className="panel stack">
          <span className="tag ok" style={{ width: "fit-content" }}>
            1. Quan sát vận hành thực tế (PostgreSQL)
          </span>
          <div className="table">
            <table>
              <tbody>
                <tr><td>Hồ sơ ứng tuyển thực tế</td><td><b>{obs.applicationsTotal}</b></td></tr>
                <tr><td>Số đăng ký đào tạo thực tế</td><td><b>{obs.enrollmentsTotal}</b></td></tr>
                <tr><td>Lời mời phỏng vấn thực tế</td><td><b>{obs.interview}</b></td></tr>
                <tr><td>Xác nhận có việc làm</td><td><b>{obs.accepted}</b></td></tr>
                <tr><td>Tin / Khóa học doanh nghiệp đăng</td><td><b>{obs.partnerJobs} / {obs.partnerCourses}</b></td></tr>
              </tbody>
            </table>
          </div>
          <small>Tách riêng hoàn toàn với dữ liệu mẫu; mặc định chỉ hiển thị tổng hợp ẩn danh.</small>
        </section>

        <section className="panel stack">
          <span className="tag warn" style={{ width: "fit-content" }}>
            2. Phiên trải nghiệm ({state.demoSessionCode || "cục bộ"})
          </span>
          <div className="table">
            <table>
              <tbody>
                <tr><td>Hồ sơ mẫu trong phiên</td><td><b>{demoSum.applicationsTotal}</b></td></tr>
                <tr><td>Số đăng ký đào tạo mẫu</td><td><b>{demoSum.enrollmentsTotal}</b></td></tr>
                <tr><td>Lời mời phỏng vấn mẫu</td><td><b>{demoSum.interview}</b></td></tr>
                <tr><td>Đã nhận việc mẫu</td><td><b>{demoSum.accepted}</b></td></tr>
                <tr><td>Cảnh báo Shield đã duyệt / chờ</td><td><b>{demoSum.approvedScamReports} / {demoSum.pendingScamReports}</b></td></tr>
              </tbody>
            </table>
          </div>
          <small>Cập nhật trực tiếp khi người dân nộp CV mẫu hoặc doanh nghiệp mời phỏng vấn trong phiên demo.</small>
        </section>

        <section className="panel stack">
          <span className="tag" style={{ width: "fit-content" }}>
            3. Mục tiêu chính sách đã xác minh
          </span>
          <div className="table">
            <table>
              <tbody>
                <tr><td>Văn bản căn cứ</td><td><b>{DONGNAI_OFFICIAL_HIGHLIGHTS.decisionCode}</b></td></tr>
                <tr><td>Mục tiêu đào tạo 2024–2030</td><td><b>{DONGNAI_OFFICIAL_HIGHLIGHTS.targetWorkers.toLocaleString("vi-VN")} lao động</b></td></tr>
                <tr><td>Kinh phí đề án</td><td><b>&gt;{DONGNAI_OFFICIAL_HIGHLIGHTS.totalBudgetBillionVnd} tỷ ₫</b></td></tr>
                <tr><td>Cơ sở đào tạo trong hệ thống</td><td><b>4 đơn vị Đồng Nai</b></td></tr>
              </tbody>
            </table>
          </div>
          <small>{DONGNAI_OFFICIAL_HIGHLIGHTS.adminReformNote}</small>
        </section>
      </div>

      {/* Aggregated Career Interest & Common Skill Gaps (Zero PII) */}
      <div className="grid2">
        <section className="panel stack">
          <div className="between">
            <h2>{t("Số người quan tâm theo nhóm nghề", "Interest by Career Group")}</h2>
            <span className="tag">{activeAnalytics.label}</span>
          </div>
          {careerInterestRows.length === 0 ? (
            <small>Chưa phát sinh lượt quan tâm trong phạm vi đang xem.</small>
          ) : (
            <div className="table">
              <table>
                <thead>
                  <tr>
                    <th>Nhóm nghề quanh sân bay</th>
                    <th>Lượt quan tâm / đăng ký</th>
                  </tr>
                </thead>
                <tbody>
                  {careerInterestRows.map((row) => (
                    <tr key={row.careerId}>
                      <td><strong>{row.title}</strong></td>
                      <td><span className="tag ok">{row.count} lượt</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="panel stack">
          <div className="between">
            <h2>{t("Kỹ năng thiếu phổ biến cần ưu tiên đào tạo", "Most Common Skill Gaps")}</h2>
            <span className="tag">{activeAnalytics.label}</span>
          </div>
          {missingSkillRows.length === 0 ? (
            <small>Chưa ghi nhận dữ liệu thiếu kỹ năng — cập nhật tự động khi người dân đăng ký khóa học.</small>
          ) : (
            <div className="table">
              <table>
                <thead>
                  <tr>
                    <th>Kỹ năng cần bổ sung</th>
                    <th>Số lượt ghi nhận</th>
                  </tr>
                </thead>
                <tbody>
                  {missingSkillRows.map((row) => (
                    <tr key={row.skillId}>
                      <td><strong>{row.label}</strong></td>
                      <td><span className="tag warn">{row.count} lượt</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {/* Budget Optimization Simulator — Greedy Baseline vs OR-Tools CP-SAT + Adjustable Placement Assumption */}
      <section className="panel stack">
        <div className="between">
          <div>
            <h2>
              <SlidersHorizontal size={20} style={{ display: "inline", marginRight: 8 }} />
              {t(
                "Tối ưu hóa phân bổ ngân sách đào tạo (Tách bạch: Số được đào tạo vs Giả định có việc)",
                "Training Budget Allocation Optimizer (Trained vs Assumed Placement)",
              )}
            </h2>
            <small>
              Không dùng số người được đào tạo thay cho số người thực sự có việc làm. Tỷ lệ kết nối việc làm là tham số giả định do người quản lý tự điều chỉnh.
            </small>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="no-print"
            disabled={solverResult.status === "busy"}
            onClick={runCpSatComparison}
          >
            <Cpu size={15} />
            {solverResult.status === "busy"
              ? "Đang giải CP-SAT…"
              : "So sánh Greedy vs OR-Tools CP-SAT"}
          </Button>
        </div>

        <div className="grid3">
          <label>
            Quy mô nhu cầu đào tạo: <b>{targetWorkers.toLocaleString("vi-VN")} lao động</b>
            <input
              type="range"
              min={100}
              max={5000}
              step={100}
              value={targetWorkers}
              onChange={(e) => setTargetWorkers(Number(e.target.value))}
            />
          </label>
          <label>
            Ngân sách phân bổ: <b>{budgetBillion.toFixed(1)} tỷ ₫</b>
            <input
              type="range"
              min={0.5}
              max={25}
              step={0.5}
              value={budgetBillion}
              onChange={(e) => setBudgetBillion(Number(e.target.value))}
            />
          </label>
          <label>
            Giả định tỷ lệ có việc sau đào tạo (tự chỉnh): <b>{placementAssumptionPct}%</b>
            <input
              type="range"
              min={40}
              max={95}
              step={5}
              value={placementAssumptionPct}
              onChange={(e) => setPlacementAssumptionPct(Number(e.target.value))}
            />
            <small>Tham số giả định phân tích độ nhạy, không phải tỷ lệ đảm bảo.</small>
          </label>
        </div>

        <div className="kpi-hero">
          <div className="kpi-card">
            <span>Số người đủ ngân sách ĐÀO TẠO</span>
            <strong>{maxFundableTrainees.toLocaleString("vi-VN")} suất</strong>
            <small>Tổng giải ngân ước tính: {money(estimatedSpendVnd)}</small>
          </div>
          <div className="kpi-card kpi-green">
            <span>Ước tính CÓ VIỆC (theo giả định {placementAssumptionPct}%)</span>
            <strong>{projectedEmployed.toLocaleString("vi-VN")} người</strong>
            <small>Tách biệt rõ với tổng số suất đào tạo</small>
          </div>
          <div className="kpi-card kpi-orange">
            <span>Chi phí bình quân / người có việc (ước tính)</span>
            <strong>
              {projectedEmployed > 0
                ? money(Math.round(estimatedSpendVnd / projectedEmployed))
                : "—"}
            </strong>
            <small>Phụ thuộc trực tiếp vào giả định {placementAssumptionPct}%</small>
          </div>
        </div>

        {solverResult.status === "ok" && (
          <div className="callout">
            <h3>
              <Landmark size={17} />
              So sánh trực tiếp trên cùng dữ liệu đầu vào (cỡ mẫu {solverResult.population?.toLocaleString("vi-VN")} · giả định hoàn thành {placementAssumptionPct}%)
            </h3>
            <div className="table">
              <table>
                <thead>
                  <tr>
                    <th>Phương pháp phân bổ</th>
                    <th>Số suất đào tạo</th>
                    <th>Dự kiến có việc (mô phỏng)</th>
                    <th>Ngân sách sử dụng</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Phân bổ thông thường (Greedy theo ưu tiên đơn giản)</td>
                    <td>{solverResult.trainedGreedy}</td>
                    <td>{solverResult.expectedGreedy}</td>
                    <td>{money(solverResult.spentGreedy ?? 0)}</td>
                  </tr>
                  <tr>
                    <td><b>Tối ưu hóa Google OR-Tools CP-SAT</b></td>
                    <td><strong style={{ color: "var(--blue)" }}>{solverResult.trainedCpSat}</strong></td>
                    <td><strong style={{ color: "var(--green)" }}>{solverResult.expectedCpSat}</strong></td>
                    <td>{money(solverResult.spentCpSat ?? 0)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* Sector Demand Simulation Chart */}
      <section className="panel stack">
        <div>
          <h2>Nhu cầu nhân lực theo nhóm ngành (Cơ cấu mô phỏng theo QĐ 366/QĐ-UBND)</h2>
          <small>{DONGNAI_OFFICIAL_HIGHLIGHTS.note}</small>
        </div>
        <div className="chart-box">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={GOVERNANCE_SECTOR_DEMAND}
              layout="vertical"
              margin={{ top: 6, right: 16, left: 10, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" />
              <XAxis type="number" stroke="var(--muted)" fontSize={12} />
              <YAxis
                type="category"
                dataKey="sector"
                width={160}
                stroke="var(--muted)"
                fontSize={11}
              />
              <Tooltip
                contentStyle={{
                  background: "var(--paper)",
                  border: "1px solid var(--line)",
                  borderRadius: 10,
                }}
              />
              <Legend />
              <Bar
                dataKey="targetWorkers"
                name="Nhu cầu mục tiêu (phân rã mô phỏng)"
                fill="#0a56c2"
                radius={[0, 4, 4, 0]}
              />
              <Bar
                dataKey="simulatedCapacity"
                name="Năng lực đào tạo giả lập"
                fill="#0a7256"
                radius={[0, 4, 4, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {state.pendingScamReports.length > 0 && (
        <section className="panel stack no-print">
          <h3>
            <Flag size={18} style={{ display: "inline", marginRight: 6 }} />
            Hàng chờ kiểm duyệt cảnh báo lừa đảo cộng đồng ({state.pendingScamReports.length})
          </h3>
          {state.pendingScamReports.map((rep) => (
            <div key={rep.id} className="callout between">
              <div>
                <strong>{rep.sourceChannel}</strong> ({rep.score}/100)
                <p style={{ fontSize: "0.86rem" }}>{rep.excerpt}</p>
              </div>
              <div className="row">
                <Button
                  size="sm"
                  onClick={() => void moderateScamReport(rep.id, "approved")}
                >
                  Duyệt công khai
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => void moderateScamReport(rep.id, "rejected")}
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
