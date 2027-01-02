import {
  CAREER_ROLE_MAP,
  CAREER_ROLES,
  POLICY_TIER_MAP,
  type PolicyTierId,
} from "@/lib/data/dongnai-ecosystem";

export type FinanceInput = {
  careerId: string;
  currentMonthlyIncome: number;
  expectedTargetSalary?: number;
  savings: number;
  policyTierId: PolicyTierId;
  confirmedGrantVnd: number;
  studyMonths?: number;
  jobSearchMonths?: number;
  studyIncomeRetentionPct?: number;
  docFeeVnd?: number;
  incidentalFeeVnd?: number;
};

export type FinanceMonthPoint = {
  month: string;
  monthIndex: number;
  oldCumulative: number;
  newCumulative: number;
  oldMonthly: number;
  newMonthly: number;
};

export type FinanceResult = {
  careerId: string;
  careerTitle: string;
  currentMonthlyIncome: number;
  targetMonthlyIncome: number;
  grossTuitionVnd: number;
  appliedGrantVnd: number;
  netTuitionVnd: number;
  docFeeVnd: number;
  docFeeBreakdown: string;
  incidentalFeeVnd: number;
  /** Direct cash needed upfront: netTuition + docFee + incidental */
  directUpfrontVnd: number;
  /** Income lost during training + post-graduation job-search months */
  studyIncomeLossVnd: number;
  /** Total economic cost of transition: directUpfront + studyIncomeLoss */
  totalTransitionNeedVnd: number;
  savingsVnd: number;
  shortfallVnd: number;
  needsLoanOrSupport: boolean;
  studyMonths: number;
  jobSearchMonths: number;
  studyIncomeRetentionPct: number;
  monthlyIncomeGainVnd: number;
  paybackMonths: number | null;
  notPaidBackIn24Months: boolean;
  newSalaryNotHigher: boolean;
  twoYearExtraIncomeVnd: number;
  series24Months: FinanceMonthPoint[];
  policyBasis: string;
  grantDisclaimer: string;
};

export type ThreeScenariosResult = {
  conservative: FinanceResult;
  base: FinanceResult;
  optimistic: FinanceResult;
};

export const DEFAULT_INCIDENTAL_FEE_VND = 300_000;
export const DEFAULT_STUDY_RETENTION_PCT = 70;
export const DEFAULT_JOB_SEARCH_MONTHS = 1;

export function getDefaultFinanceForCareer(
  careerId: string,
  policyTierId: PolicyTierId,
) {
  const career = CAREER_ROLE_MAP[careerId] ?? CAREER_ROLES[0];
  const tier = POLICY_TIER_MAP[policyTierId] ?? POLICY_TIER_MAP.general;
  return {
    expectedTargetSalary: career.salaryTypical,
    studyMonths: Math.max(1, Math.min(4, Math.ceil(career.trainingWeeks / 4))),
    jobSearchMonths: DEFAULT_JOB_SEARCH_MONTHS,
    studyIncomeRetentionPct: DEFAULT_STUDY_RETENTION_PCT,
    docFeeVnd: career.docAndHealthFeeVnd,
    incidentalFeeVnd: DEFAULT_INCIDENTAL_FEE_VND,
    confirmedGrantVnd: tier.defaultGrantVnd,
  };
}

/**
 * SINGLE UNIFIED FINANCE CALCULATION used by Home (/), Career (/career),
 * Finance (/finance), Profile (/profile), and Demo (/demo).
 * Eliminates any cross-page cost discrepancy (e.g. 800k vs 1.45M).
 */
export function calculateUnifiedFinance(input: FinanceInput): FinanceResult {
  const career = CAREER_ROLE_MAP[input.careerId] ?? CAREER_ROLES[0];
  const policy = POLICY_TIER_MAP[input.policyTierId] ?? POLICY_TIER_MAP.general;

  const currentMonthly = Math.max(0, Math.round(input.currentMonthlyIncome));
  const targetMonthly = Math.max(
    0,
    Math.round(input.expectedTargetSalary ?? career.salaryTypical),
  );
  const savingsVnd = Math.max(0, Math.round(input.savings));
  const grossTuitionVnd = career.tuitionEstimate;
  const appliedGrantVnd = Math.min(
    grossTuitionVnd,
    Math.max(0, Math.round(input.confirmedGrantVnd)),
  );
  const netTuitionVnd = Math.max(0, grossTuitionVnd - appliedGrantVnd);
  const docFeeVnd = Math.max(
    0,
    Math.round(input.docFeeVnd ?? career.docAndHealthFeeVnd),
  );
  const incidentalFeeVnd = Math.max(
    0,
    Math.round(input.incidentalFeeVnd ?? DEFAULT_INCIDENTAL_FEE_VND),
  );
  const directUpfrontVnd = netTuitionVnd + docFeeVnd + incidentalFeeVnd;

  const studyMonths = Math.max(
    1,
    Math.min(6, Math.round(input.studyMonths ?? Math.ceil(career.trainingWeeks / 4))),
  );
  const jobSearchMonths = Math.max(
    0,
    Math.min(6, Math.round(input.jobSearchMonths ?? DEFAULT_JOB_SEARCH_MONTHS)),
  );
  const studyIncomeRetentionPct = Math.max(
    0,
    Math.min(100, Math.round(input.studyIncomeRetentionPct ?? DEFAULT_STUDY_RETENTION_PCT)),
  );

  const studyMonthlyIncome = Math.round(
    (currentMonthly * studyIncomeRetentionPct) / 100,
  );
  // During post-graduation job search, assume worker keeps same currentMonthly or studyMonthlyIncome?
  // Transparent assumption: keeps currentMonthly while waiting to sign new contract (or 85% if interviewing).
  const searchMonthlyIncome = Math.round(currentMonthly * 0.85);

  const studyIncomeLossVnd =
    studyMonths * Math.max(0, currentMonthly - studyMonthlyIncome) +
    jobSearchMonths * Math.max(0, currentMonthly - searchMonthlyIncome);

  const totalTransitionNeedVnd = directUpfrontVnd + studyIncomeLossVnd;
  const shortfallVnd = Math.max(0, directUpfrontVnd - savingsVnd);
  const monthlyIncomeGainVnd = targetMonthly - currentMonthly;
  const newSalaryNotHigher = targetMonthly <= currentMonthly;

  const series24Months: FinanceMonthPoint[] = [];
  let oldCum = savingsVnd;
  let newCum = savingsVnd - directUpfrontVnd;
  let paybackMonths: number | null = null;
  const startWorkMonth = studyMonths + jobSearchMonths;

  for (let m = 1; m <= 24; m++) {
    const oldMonthly = currentMonthly;
    let newMonthly: number;
    if (m <= studyMonths) {
      newMonthly = studyMonthlyIncome;
    } else if (m <= startWorkMonth) {
      newMonthly = searchMonthlyIncome;
    } else {
      newMonthly = targetMonthly;
    }

    oldCum += oldMonthly;
    newCum += newMonthly;

    if (
      !newSalaryNotHigher &&
      paybackMonths === null &&
      m > startWorkMonth &&
      newCum >= oldCum
    ) {
      paybackMonths = m;
    }

    series24Months.push({
      month: `T${m}`,
      monthIndex: m,
      oldCumulative: Math.round((oldCum / 1_000_000) * 10) / 10,
      newCumulative: Math.round((newCum / 1_000_000) * 10) / 10,
      oldMonthly,
      newMonthly,
    });
  }

  const twoYearExtraIncomeVnd = Math.round(newCum - oldCum);
  const notPaidBackIn24Months = !newSalaryNotHigher && paybackMonths === null;

  return {
    careerId: career.id,
    careerTitle: career.title,
    currentMonthlyIncome: currentMonthly,
    targetMonthlyIncome: targetMonthly,
    grossTuitionVnd,
    appliedGrantVnd,
    netTuitionVnd,
    docFeeVnd,
    docFeeBreakdown: career.docFeeBreakdown,
    incidentalFeeVnd,
    directUpfrontVnd,
    studyIncomeLossVnd,
    totalTransitionNeedVnd,
    savingsVnd,
    shortfallVnd,
    needsLoanOrSupport: shortfallVnd > 0,
    studyMonths,
    jobSearchMonths,
    studyIncomeRetentionPct,
    monthlyIncomeGainVnd,
    paybackMonths,
    notPaidBackIn24Months,
    newSalaryNotHigher,
    twoYearExtraIncomeVnd,
    series24Months,
    policyBasis: policy.legalBasis,
    grantDisclaimer:
      appliedGrantVnd > 0
        ? "Mức hỗ trợ chỉ là dự kiến theo văn bản; cần cơ quan chức năng địa phương thẩm định hồ sơ thực tế."
        : "Đang tính theo phương án tự túc (0 ₫ hỗ trợ).",
  };
}

export function calculateThreeScenarios(
  baseInput: FinanceInput,
): ThreeScenariosResult {
  const base = calculateUnifiedFinance(baseInput);

  const conservative = calculateUnifiedFinance({
    ...baseInput,
    expectedTargetSalary: Math.round(base.targetMonthlyIncome * 0.9),
    confirmedGrantVnd: Math.round(base.appliedGrantVnd * 0.5),
    jobSearchMonths: Math.min(6, base.jobSearchMonths + 1),
    studyIncomeRetentionPct: Math.max(0, base.studyIncomeRetentionPct - 15),
    incidentalFeeVnd: base.incidentalFeeVnd + 250_000,
  });

  const optimistic = calculateUnifiedFinance({
    ...baseInput,
    expectedTargetSalary: Math.round(base.targetMonthlyIncome * 1.1),
    jobSearchMonths: Math.max(0, base.jobSearchMonths - 1),
    studyIncomeRetentionPct: Math.min(100, base.studyIncomeRetentionPct + 15),
  });

  return { conservative, base, optimistic };
}
