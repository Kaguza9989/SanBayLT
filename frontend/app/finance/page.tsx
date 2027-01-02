"use client";

import Link from "next/link";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AlertTriangle, ArrowRight, CheckCircle2, Info, Scale } from "lucide-react";
import { Heading, Select } from "@/components/common";
import { Button } from "@/components/ui/button";
import { useApp } from "@/lib/client";
import {
  CAREER_ROLES,
  POLICY_TIER_MAP,
  POLICY_TIERS,
  type PolicyTierId,
} from "@/lib/data/dongnai-ecosystem";
import { calculateThreeScenarios } from "@/lib/engines/finance-engine";
import { useTerraWingStore } from "@/lib/store";
import { money } from "@/lib/types";

export default function FinancePage() {
  const { t, notice } = useApp();
  const { state, selectTargetCareer, updateFinance } = useTerraWingStore();

  const currentTier =
    POLICY_TIER_MAP[state.finance.policyTierId] ?? POLICY_TIER_MAP.general;

  const scenarios = calculateThreeScenarios({
    careerId: state.targetCareerId,
    ...state.finance,
  });
  const base = scenarios.base;

  const handleTierChange = (tierId: PolicyTierId) => {
    const tier = POLICY_TIER_MAP[tierId];
    updateFinance({
      policyTierId: tierId,
      confirmedGrantVnd: tier.defaultGrantVnd,
    });
  };

  return (
    <div className="stack">
      <Heading
        badge={t("Tài chính & Hoàn vốn", "Unified Finance Calculator")}
        title={t(
          "Tính chi phí chuyển nghề, Chính sách Đồng Nai & Dòng tiền 24 tháng",
          "Transition Costs, Dong Nai Grants & 24-Month Cash Flow",
        )}
        lead={t(
          "Tự chỉnh mọi giả định (lương hiện tại, lương dự kiến, thời gian học, thời gian tìm việc, thu nhập giữ lại khi học, mức hỗ trợ) và so sánh 3 kịch bản Thận trọng – Cơ sở – Thuận lợi.",
          "Edit every financial assumption and compare Conservative, Base, and Optimistic 24-month projections.",
        )}
      >
        <Button size="sm" asChild>
          <Link prefetch={false} href="/profile">
            {t("Xem trong Kế hoạch cá nhân", "View in My Plan")}{" "}
            <ArrowRight size={15} />
          </Link>
        </Button>
      </Heading>

      <div className="split">
        {/* Editable Assumptions Panel */}
        <section className="panel stack">
          <h2>{t("Chỉnh sửa các giả định của bạn", "Customize Your Assumptions")}</h2>

          <Select
            label={t("Nghề mục tiêu quanh sân bay Long Thành", "Target career")}
            value={state.targetCareerId}
            options={CAREER_ROLES.map((c) => ({
              value: c.id,
              label: `${c.title} (ước tính ${(c.salaryTypical / 1_000_000).toFixed(1)} tr)`,
            }))}
            change={selectTargetCareer}
          />

          <div className="grid2" style={{ gap: 12 }}>
            <label>
              {t("Thu nhập hiện tại (₫/tháng)", "Current income (VND/mo)")}
              <input
                type="number"
                min={0}
                max={60_000_000}
                step={500_000}
                value={state.finance.currentMonthlyIncome}
                onChange={(e) =>
                  updateFinance({
                    currentMonthlyIncome: Math.max(0, Number(e.target.value) || 0),
                  })
                }
              />
            </label>
            <label>
              {t("Lương dự kiến nghề mới (₫/tháng)", "Expected new salary (VND/mo)")}
              <input
                type="number"
                min={0}
                max={60_000_000}
                step={500_000}
                value={state.finance.expectedTargetSalary}
                onChange={(e) =>
                  updateFinance({
                    expectedTargetSalary: Math.max(0, Number(e.target.value) || 0),
                  })
                }
              />
            </label>
          </div>

          <div className="grid2" style={{ gap: 12 }}>
            <label>
              {t("Tiền tiết kiệm hiện có (₫)", "Current savings (VND)")}
              <input
                type="number"
                min={0}
                max={150_000_000}
                step={500_000}
                value={state.finance.savings}
                onChange={(e) =>
                  updateFinance({
                    savings: Math.max(0, Number(e.target.value) || 0),
                  })
                }
              />
            </label>
            <label>
              {t("Thời gian học (tháng)", "Study duration (months)")}
              <input
                type="number"
                min={1}
                max={6}
                value={state.finance.studyMonths}
                onChange={(e) =>
                  updateFinance({
                    studyMonths: Math.max(1, Math.min(6, Number(e.target.value) || 1)),
                  })
                }
              />
            </label>
          </div>

          <div className="grid2" style={{ gap: 12 }}>
            <label>
              {t("Thời gian tìm việc sau tốt nghiệp (tháng)", "Post-study job search (months)")}
              <input
                type="number"
                min={0}
                max={6}
                value={state.finance.jobSearchMonths}
                onChange={(e) =>
                  updateFinance({
                    jobSearchMonths: Math.max(0, Math.min(6, Number(e.target.value) || 0)),
                  })
                }
              />
            </label>
            <label>
              {t("Thu nhập giữ lại trong lúc học (%)", "Income retained while studying (%)")}
              <input
                type="number"
                min={0}
                max={100}
                step={5}
                value={state.finance.studyIncomeRetentionPct}
                onChange={(e) =>
                  updateFinance({
                    studyIncomeRetentionPct: Math.max(
                      0,
                      Math.min(100, Number(e.target.value) || 0),
                    ),
                  })
                }
              />
            </label>
          </div>

          <Select
            label={t("Diện chính sách ưu tiên tại Đồng Nai", "Dong Nai policy group")}
            value={state.finance.policyTierId}
            options={POLICY_TIERS.map((p) => ({
              value: p.id,
              label: `${p.label} (trần ${money(p.defaultGrantVnd)})`,
            }))}
            change={(v) => handleTierChange(v as PolicyTierId)}
          />

          <label>
            {t("Mức hỗ trợ học nghề dự kiến / đã xác nhận (₫)", "Expected / confirmed grant (VND)")}
            <input
              type="number"
              min={0}
              max={25_000_000}
              step={500_000}
              value={state.finance.confirmedGrantVnd}
              onChange={(e) =>
                updateFinance({
                  confirmedGrantVnd: Math.max(0, Number(e.target.value) || 0),
                })
              }
            />
            <small>{currentTier.editableNote}</small>
          </label>

          <div className="grid2" style={{ gap: 12 }}>
            <label>
              {t("Chi phí hồ sơ & sức khỏe (₫)", "Document & medical fee (VND)")}
              <input
                type="number"
                min={0}
                max={5_000_000}
                step={50_000}
                value={state.finance.docFeeVnd}
                onChange={(e) =>
                  updateFinance({ docFeeVnd: Math.max(0, Number(e.target.value) || 0) })
                }
              />
              <small>{base.docFeeBreakdown}</small>
            </label>
            <label>
              {t("Chi phí phát sinh học tập & đi lại (₫)", "Incidental costs (VND)")}
              <input
                type="number"
                min={0}
                max={5_000_000}
                step={50_000}
                value={state.finance.incidentalFeeVnd}
                onChange={(e) =>
                  updateFinance({
                    incidentalFeeVnd: Math.max(0, Number(e.target.value) || 0),
                  })
                }
              />
            </label>
          </div>

          <div className="note">
            <b>{t("Lưu ý quan trọng:", "Important:")}</b> {base.grantDisclaimer}{" "}
            ({currentTier.eligibilityCheck})
          </div>
        </section>

        {/* Right: 3 Scenarios + Itemized Breakdown + 24-Month Cash Flow Chart */}
        <section className="stack">
          {/* 3 Financial Scenarios Side by Side */}
          <div className="kpi-hero">
            {(
              [
                ["Thận trọng", scenarios.conservative, "kpi-orange", "Lương -10%, tìm việc +1th, hỗ trợ 50%"],
                ["Cơ sở (đang chọn)", scenarios.base, "", "Đúng toàn bộ giả định bạn đang nhập"],
                ["Thuận lợi", scenarios.optimistic, "kpi-green", "Lương +10%, tìm việc rút ngắn 1th"],
              ] as const
            ).map(([label, sc, tone, hint]) => (
              <div key={label} className={`kpi-card ${tone}`}>
                <span>{label}</span>
                <strong>
                  {sc.newSalaryNotHigher
                    ? t("Không hoàn vốn", "No payback")
                    : sc.paybackMonths !== null
                      ? `${sc.paybackMonths} ${t("tháng", "months")}`
                      : t("> 24 tháng", "> 24 months")}
                </strong>
                <small>
                  Tiền mặt ban đầu: <b>{money(sc.directUpfrontVnd)}</b>
                  <br />
                  Sau 24 tháng: <b>{sc.twoYearExtraIncomeVnd >= 0 ? "+" : ""}{money(sc.twoYearExtraIncomeVnd)}</b>
                  <br />
                  {hint}
                </small>
              </div>
            ))}
          </div>

          {base.newSalaryNotHigher && (
            <div className="alert">
              <AlertTriangle size={16} style={{ display: "inline", marginRight: 6 }} />
              {t(
                "Thu nhập dự kiến của nghề mới đang thấp hơn hoặc bằng thu nhập hiện tại — hệ thống không tạo kết quả hoàn vốn giả. Bạn chỉ nên chuyển nghề nếu ưu tiên yếu tố ổn định hoặc điều kiện làm việc.",
                "Expected new salary is not higher than current income — no payback is projected.",
              )}
            </div>
          )}

          {base.notPaidBackIn24Months && (
            <div className="alert">
              <Info size={16} style={{ display: "inline", marginRight: 6 }} />
              {t(
                "Với các giả định hiện tại, phương án này CHƯA hoàn vốn sau 24 tháng. Hãy thử giảm chi phí học, rút ngắn thời gian tìm việc hoặc cân nhắc nghề có mức chênh lệch thu nhập tốt hơn.",
                "Under current assumptions, this transition does NOT break even within 24 months.",
              )}
            </div>
          )}

          {/* Itemized Breakdown Table (Eliminates any hidden fee confusion!) */}
          <div className="panel stack">
            <h2>{t("Bóc tách từng khoản chi phí (Kịch bản Cơ sở)", "Itemized Cost Breakdown (Base Scenario)")}</h2>
            <div className="table">
              <table>
                <tbody>
                  <tr>
                    <td>Học phí gốc ước tính</td>
                    <td><strong>{money(base.grossTuitionVnd)}</strong></td>
                  </tr>
                  <tr>
                    <td>Hỗ trợ dự kiến áp dụng (không vượt học phí gốc)</td>
                    <td style={{ color: "var(--green)" }}>− {money(base.appliedGrantVnd)}</td>
                  </tr>
                  <tr>
                    <td>Học phí còn lại phải tự đóng</td>
                    <td><strong>{money(base.netTuitionVnd)}</strong></td>
                  </tr>
                  <tr>
                    <td>Chi phí hồ sơ & khám sức khỏe ({base.docFeeBreakdown})</td>
                    <td>{money(base.docFeeVnd)}</td>
                  </tr>
                  <tr>
                    <td>Chi phí phát sinh (đi lại, tài liệu)</td>
                    <td>{money(base.incidentalFeeVnd)}</td>
                  </tr>
                  <tr>
                    <td><b>Tổng tiền mặt trực tiếp cần chuẩn bị</b></td>
                    <td><strong style={{ color: "var(--blue)" }}>{money(base.directUpfrontVnd)}</strong></td>
                  </tr>
                  <tr>
                    <td>Thu nhập giảm trong {base.studyMonths} tháng học + {base.jobSearchMonths} tháng tìm việc</td>
                    <td>{money(base.studyIncomeLossVnd)}</td>
                  </tr>
                  <tr>
                    <td><b>Tổng nguồn lực chuyển nghề (tiền mặt + thu nhập giảm)</b></td>
                    <td><strong>{money(base.totalTransitionNeedVnd)}</strong></td>
                  </tr>
                  <tr>
                    <td><b>Số tiền mặt còn thiếu so với tiết kiệm ({money(base.savingsVnd)})</b></td>
                    <td>
                      <strong style={{ color: base.shortfallVnd > 0 ? "var(--orange)" : "var(--green)" }}>
                        {money(base.shortfallVnd)}
                      </strong>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* 24-Month Cash Flow Chart */}
          <div className="panel stack">
            <div>
              <h2>{t("Biểu đồ dòng tiền tích lũy 24 tháng (Cơ sở)", "24-Month Cumulative Cash Flow (Base)")}</h2>
              <small>
                {t(
                  `Đơn vị: Triệu đồng. So sánh tích lũy giữ nghề cũ (${money(base.currentMonthlyIncome)}/tháng) với chuyển sang ${base.careerTitle} (${money(base.targetMonthlyIncome)}/tháng sau ${base.studyMonths + base.jobSearchMonths} tháng học & tìm việc).`,
                  `Unit: Million VND cumulative over 24 months.`,
                )}
              </small>
            </div>
            <div className="chart-box">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={base.series24Months}
                  margin={{ top: 10, right: 16, left: 4, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" />
                  <XAxis dataKey="month" stroke="var(--muted)" fontSize={12} />
                  <YAxis
                    stroke="var(--muted)"
                    fontSize={12}
                    tickFormatter={(v) => `${v}tr`}
                  />
                  <Tooltip
                    formatter={(val) => [`${val} triệu ₫`, ""]}
                    contentStyle={{
                      background: "var(--paper)",
                      border: "1px solid var(--line)",
                      borderRadius: 10,
                    }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="oldCumulative"
                    name={t("Giữ nghề hiện tại", "Keep Current Job")}
                    stroke="#64748b"
                    strokeWidth={2.5}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="newCumulative"
                    name={t("Chuyển sang nghề mới (kịch bản cơ sở)", "New Career (Base)")}
                    stroke="#0a7256"
                    strokeWidth={3}
                    dot={{ r: 2.5 }}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>
      </div>

      {/* Policy Lookup Table */}
      <section className="panel stack">
        <h2>
          <Scale size={20} style={{ display: "inline", marginRight: 8 }} />
          {t("Bảng tra cứu Chính sách hỗ trợ học nghề tại Đồng Nai", "Dong Nai Vocational Support Policies")}
        </h2>
        <p>
          {t(
            "Cơ quan quản lý lao động & việc làm hiện nay tại Đồng Nai là Sở Nội vụ (hợp nhất Sở LĐ-TB&XH từ 01/03/2025) phối hợp UBND cấp xã và Sở Giáo dục và Đào tạo. Các mức hỗ trợ dưới đây là mức trần theo văn bản — cần xác minh hồ sơ cụ thể.",
            "Current authority: Dong Nai Department of Home Affairs (merged DOLISA from March 2025) coordinating with local authorities.",
          )}
        </p>
        <div className="table">
          <table>
            <thead>
              <tr>
                <th>Đối tượng ưu tiên</th>
                <th>Mức hỗ trợ tham khảo</th>
                <th>Văn bản căn cứ</th>
                <th>Điều kiện kiểm tra</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {POLICY_TIERS.map((tier) => {
                const active = state.finance.policyTierId === tier.id;
                return (
                  <tr key={tier.id}>
                    <td><strong>{tier.label}</strong></td>
                    <td><strong style={{ color: "var(--green)" }}>{money(tier.defaultGrantVnd)}</strong></td>
                    <td>{tier.legalBasis}</td>
                    <td>{tier.eligibilityCheck}</td>
                    <td>
                      <Button
                        size="sm"
                        variant={active ? "default" : "outline"}
                        onClick={() => {
                          handleTierChange(tier.id);
                          notice(`Đã chọn diện: ${tier.label} (${money(tier.defaultGrantVnd)}).`);
                        }}
                      >
                        {active && <CheckCircle2 size={14} />}
                        {active ? "Đang áp dụng" : "Áp dụng"}
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
