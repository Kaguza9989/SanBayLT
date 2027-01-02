import {
  AREA_MAP,
  CAREER_ROLES,
  SCHOOL_MAP,
  SEED_COURSES,
  SKILL_LABEL_MAP,
  estimateCommute,
  type AreaId,
  type CareerRole,
  type EcosystemCourse,
  type PolicyTierId,
  type SkillId,
} from "@/lib/data/dongnai-ecosystem";
import {
  calculateUnifiedFinance,
  type FinanceResult,
} from "@/lib/engines/finance-engine";

export type CareerQuizInput = {
  currentJob: string;
  areaId: AreaId;
  /** Skills explicitly confirmed by the resident */
  confirmedSkills: SkillId[];
  /** Suggested skills rejected by the resident so system does not keep re-suggesting */
  rejectedSuggestedSkills: SkillId[];
  /** Skills demonstrated via hands-on /practice mini-simulations */
  practicedSkills: SkillId[];
  budgetVnd: number;
  freeHoursPerWeek: number;
  policyTierId: PolicyTierId;
  confirmedGrantVnd: number;
  currentMonthlyIncome: number;
  /** Shared user-edited finance assumptions so /career, /finance & /profile match to the exact VND */
  incidentalFeeVnd?: number;
  jobSearchMonths?: number;
  studyIncomeRetentionPct?: number;
  targetCareerId?: string;
  customTargetDocFeeVnd?: number;
  customTargetStudyMonths?: number;
  customTargetSalary?: number;
};

export type CoursePlanOption = {
  mode: "min_cost" | "min_time" | "max_reuse";
  modeLabel: string;
  courses: EcosystemCourse[];
  totalTuitionVnd: number;
  totalWeeks: number;
  coveredMissingCount: number;
  feasibleWithinBudget: boolean;
  feasibleWithinTime: boolean;
};

export type CareerMatchResult = {
  career: CareerRole;
  /** Transparent 0–100 score (no arbitrary 38–96 clamping, no age/gender penalty) */
  matchScore: number;
  breakdown: {
    skillPoints: number;
    budgetPoints: number;
    timePoints: number;
    readinessPoints: number;
    proximityPoints: number;
  };
  confirmedMatched: SkillId[];
  practicedMatched: SkillId[];
  suggestedFromText: SkillId[];
  missingSkills: SkillId[];
  /** Unified financial snapshot matching /finance and /profile to the exact VND */
  finance: FinanceResult;
  distanceEstimate: {
    straightKm: number;
    estimatedRoadKm: number;
    estimatedMotorbikeMin: number;
  };
  courseOptions: CoursePlanOption[];
  bestCourseOption: CoursePlanOption | null;
  feasibility: "feasible" | "needs_support" | "infeasible";
  infeasibilityReason: string | null;
  readinessLabel: string;
  whyRecommended: string;
  whereToStudy: string;
  weeksUntilApply: number;
};

const TEXT_HINTS: Array<{ keywords: string[]; suggest: SkillId[] }> = [
  { keywords: ["vườn", "nông", "tiêu", "cây", "ruộng", "rẫy"], suggest: ["gardening"] },
  { keywords: ["máy cày", "máy cắt", "cơ khí", "sửa chữa", "điện nước"], suggest: ["machinery"] },
  { keywords: ["lái xe", "tài xế", "xe tải", "chở hàng"], suggest: ["driving"] },
  { keywords: ["kho", "bốc xếp", "đóng gói", "kiểm hàng"], suggest: ["warehouse"] },
  { keywords: ["công nhân", "chuyền", "tổ đội"], suggest: ["teamwork"] },
  { keywords: ["nấu ăn", "bếp", "thực phẩm", "phụ bếp"], suggest: ["cooking"] },
  { keywords: ["dọn dẹp", "vệ sinh", "buồng phòng", "tạp vụ"], suggest: ["cleaning"] },
  { keywords: ["bán hàng", "thu ngân", "phục vụ", "tiếp tân"], suggest: ["communication"] },
  { keywords: ["bảo vệ", "xuất ngũ", "bộ đội", "trực gác"], suggest: ["discipline"] },
  { keywords: ["excel", "máy tính", "tin học", "quét mã"], suggest: ["basic_it"] },
  { keywords: ["tiếng anh", "english"], suggest: ["basic_english"] },
];

/**
 * Infers ONLY transparent suggestions from free text.
 * Never automatically converts suggestions into confirmed facts (e.g. never assumes
 * farmers automatically have stamina or students automatically have communication skills).
 */
export function inferSuggestedSkillsFromText(
  currentJob: string,
  confirmedSkills: SkillId[],
  rejectedSuggestedSkills: SkillId[],
): SkillId[] {
  const lower = currentJob.toLowerCase();
  const confirmedSet = new Set(confirmedSkills);
  const rejectedSet = new Set(rejectedSuggestedSkills);
  const found = new Set<SkillId>();

  for (const hint of TEXT_HINTS) {
    if (hint.keywords.some((kw) => lower.includes(kw))) {
      for (const s of hint.suggest) {
        if (!confirmedSet.has(s) && !rejectedSet.has(s)) {
          found.add(s);
        }
      }
    }
  }
  return Array.from(found);
}

function optimizeCoursePlans(
  career: CareerRole,
  missingSkills: SkillId[],
  allCourses: EcosystemCourse[],
  budgetVnd: number,
  confirmedGrantVnd: number,
  freeHoursPerWeek: number,
): CoursePlanOption[] {
  const relevant = allCourses.filter(
    (c) =>
      career.recommendedCourseIds.includes(c.id) ||
      c.targetCareerIds.includes(career.id),
  );
  if (!relevant.length) return [];

  const missingSet = new Set(missingSkills);
  const candidates: EcosystemCourse[][] = [];
  for (const c of relevant) candidates.push([c]);
  for (let i = 0; i < relevant.length; i++) {
    for (let j = i + 1; j < relevant.length; j++) {
      candidates.push([relevant[i], relevant[j]]);
    }
  }

  const scoreSet = (bundle: EcosystemCourse[]) => {
    const totalTuitionVnd = bundle.reduce((s, c) => s + c.costVnd, 0);
    const totalWeeks = bundle.reduce((s, c) => s + c.weeks, 0);
    const covered = new Set<SkillId>();
    for (const c of bundle) {
      for (const sk of c.skillsCovered) {
        if (missingSet.has(sk)) covered.add(sk);
      }
    }
    const netAfterGrant = Math.max(
      0,
      totalTuitionVnd - Math.min(totalTuitionVnd, confirmedGrantVnd),
    );
    const feasibleWithinBudget = netAfterGrant + career.docAndHealthFeeVnd <= budgetVnd;
    const feasibleWithinTime = freeHoursPerWeek >= (totalWeeks >= 10 ? 12 : 8);
    return {
      courses: bundle,
      totalTuitionVnd,
      totalWeeks,
      coveredMissingCount: covered.size,
      feasibleWithinBudget,
      feasibleWithinTime,
    };
  };

  const scored = candidates.map(scoreSet);

  const byCost = [...scored].sort(
    (a, b) =>
      a.totalTuitionVnd - b.totalTuitionVnd ||
      b.coveredMissingCount - a.coveredMissingCount,
  )[0];

  const byTime = [...scored].sort(
    (a, b) =>
      a.totalWeeks - b.totalWeeks ||
      b.coveredMissingCount - a.coveredMissingCount,
  )[0];

  const byReuse = [...scored].sort(
    (a, b) =>
      b.coveredMissingCount - a.coveredMissingCount ||
      a.courses.length - b.courses.length ||
      a.totalTuitionVnd - b.totalTuitionVnd,
  )[0];

  return [
    { mode: "min_cost", modeLabel: "Chi phí thấp nhất", ...byCost },
    { mode: "min_time", modeLabel: "Thời gian ngắn nhất", ...byTime },
    { mode: "max_reuse", modeLabel: "Lấp khoảng trống kỹ năng tốt nhất", ...byReuse },
  ];
}

/**
 * Fair, explainable career matcher (0–100 scale):
 * - 50 pts: Confirmed + practiced skill fit (explicitly excludes unconfirmed AI guesses!)
 * - 20 pts: Budget affordability using SINGLE unified finance engine
 * - 12 pts: Training time vs weekly free hours
 * - 10 pts: Application readiness (core skill coverage + practice evidence)
 * - 8 pts: Estimated commute proximity to Long Thanh Airport / satellite clusters
 * ZERO penalty for age, gender, or sensitive personal traits.
 */
export function evaluateCareerMatches(
  input: CareerQuizInput,
  availableCourses: EcosystemCourse[] = SEED_COURSES,
): CareerMatchResult[] {
  const confirmedSet = new Set(input.confirmedSkills);
  const practicedSet = new Set(input.practicedSkills);
  const suggestedAll = inferSuggestedSkillsFromText(
    input.currentJob,
    input.confirmedSkills,
    input.rejectedSuggestedSkills,
  );
  const origin = AREA_MAP[input.areaId] ?? AREA_MAP["loc-an-binh-son"];
  // Long Thanh Airport reference center
  const distanceEstimate = estimateCommute(
    origin.lat,
    origin.lng,
    10.8089,
    107.0684,
  );

  const results: CareerMatchResult[] = CAREER_ROLES.map((career) => {
    const confirmedMatched = career.skills.filter((s) => confirmedSet.has(s));
    const practicedMatched = career.skills.filter(
      (s) => practicedSet.has(s) && !confirmedSet.has(s),
    );
    const coveredSet = new Set<SkillId>([
      ...confirmedMatched,
      ...practicedMatched,
    ]);
    const bonusCovered = career.bonusSkills.filter(
      (s) => confirmedSet.has(s) || practicedSet.has(s),
    );
    const missingSkills = career.skills.filter((s) => !coveredSet.has(s));
    const suggestedFromText = suggestedAll.filter(
      (s) => career.skills.includes(s) || career.bonusSkills.includes(s),
    );

    // 1) Skill fit (0–50 pts) — strictly confirmed + practiced skills only
    const coreRatio = coveredSet.size / Math.max(1, career.skills.length);
    const bonusRatio =
      bonusCovered.length / Math.max(1, career.bonusSkills.length);
    const skillPoints = Math.round(coreRatio * 42 + bonusRatio * 8);

    // Unified Finance calculation (same exact engine & user-edited assumptions as /finance & /profile!)
    const isTarget = Boolean(
      input.targetCareerId && input.targetCareerId === career.id,
    );
    const finance = calculateUnifiedFinance({
      careerId: career.id,
      currentMonthlyIncome: input.currentMonthlyIncome,
      expectedTargetSalary: isTarget ? input.customTargetSalary : undefined,
      savings: input.budgetVnd,
      policyTierId: input.policyTierId,
      confirmedGrantVnd: input.confirmedGrantVnd,
      studyMonths: isTarget ? input.customTargetStudyMonths : undefined,
      jobSearchMonths: input.jobSearchMonths,
      studyIncomeRetentionPct: input.studyIncomeRetentionPct,
      docFeeVnd: isTarget ? input.customTargetDocFeeVnd : undefined,
      incidentalFeeVnd: input.incidentalFeeVnd,
    });

    // 2) Budget fit (0–20 pts)
    const budgetPoints =
      finance.shortfallVnd === 0
        ? 20
        : finance.shortfallVnd <= 1_500_000
          ? 12
          : finance.shortfallVnd <= 3_000_000
            ? 6
            : 2;

    // 3) Training time fit (0–12 pts)
    const neededHrs =
      career.trainingWeeks >= 10 ? 14 : career.trainingWeeks >= 6 ? 10 : 8;
    const timePoints =
      input.freeHoursPerWeek >= neededHrs
        ? 12
        : input.freeHoursPerWeek >= neededHrs - 4
          ? 7
          : 3;

    // 4) Application readiness (0–10 pts)
    const readinessPoints = Math.min(
      10,
      Math.round(
        coreRatio * 7 + (practicedMatched.length > 0 ? 3 : 0),
      ),
    );

    // 5) Commute proximity estimate (0–8 pts)
    const proximityPoints =
      distanceEstimate.estimatedRoadKm <= 15
        ? 8
        : distanceEstimate.estimatedRoadKm <= 28
          ? 6
          : 4;

    const matchScore = Math.max(
      0,
      Math.min(
        100,
        skillPoints +
          budgetPoints +
          timePoints +
          readinessPoints +
          proximityPoints,
      ),
    );

    const courseOptions = optimizeCoursePlans(
      career,
      missingSkills,
      availableCourses,
      input.budgetVnd,
      input.confirmedGrantVnd,
      input.freeHoursPerWeek,
    );

    const bestCourseOption =
      courseOptions.find((o) => o.feasibleWithinBudget && o.feasibleWithinTime) ??
      courseOptions[0] ??
      null;

    let feasibility: CareerMatchResult["feasibility"] = "feasible";
    let infeasibilityReason: string | null = null;
    if (finance.shortfallVnd > 0 && input.freeHoursPerWeek < neededHrs - 4) {
      feasibility = "infeasible";
      infeasibilityReason = `Chi phí trực tiếp cần chuẩn bị (${finance.directUpfrontVnd.toLocaleString("vi-VN")} ₫) vượt ngân sách hiện có ${finance.shortfallVnd.toLocaleString("vi-VN")} ₫ và thời gian rảnh (${input.freeHoursPerWeek} giờ/tuần) chưa đủ lịch học tối thiểu.`;
    } else if (finance.shortfallVnd > 0) {
      feasibility = "needs_support";
      infeasibilityReason = `Còn thiếu ${finance.shortfallVnd.toLocaleString("vi-VN")} ₫ tiền mặt ban đầu (có thể kiểm tra thêm diện hỗ trợ hoặc vay ưu đãi Ngân hàng CSXH theo QĐ 366).`;
    } else if (input.freeHoursPerWeek < neededHrs - 4) {
      feasibility = "needs_support";
      infeasibilityReason = `Thời gian rảnh ${input.freeHoursPerWeek} giờ/tuần khá hẹp cho khóa ${career.trainingWeeks} tuần — nên chọn lớp buổi tối/cuối tuần hoặc giãn lộ trình.`;
    }

    const readinessLabel =
      missingSkills.length === 0
        ? "Kỹ năng nền đã khớp — tập trung hoàn tất chứng chỉ & giấy tờ bắt buộc"
        : missingSkills.length <= 2
          ? `Cần bổ sung ${missingSkills.length} kỹ năng cốt lõi qua khóa ngắn hạn ${career.trainingWeeks} tuần`
          : `Chuyển nghề mới hoàn toàn — nên làm bài Thử nghề trước khi đóng học phí`;

    const schoolNames = [
      ...new Set(
        (bestCourseOption?.courses ?? []).map(
          (c) => SCHOOL_MAP[c.schoolId]?.shortName ?? c.providerName,
        ),
      ),
    ];

    const whyParts: string[] = [];
    if (coveredSet.size > 0) {
      whyParts.push(
        `Khớp ${coveredSet.size}/${career.skills.length} kỹ năng cốt lõi đã xác nhận/thực hành (${Array.from(
          coveredSet,
        )
          .map((s) => SKILL_LABEL_MAP[s].toLowerCase())
          .join(", ")})`,
      );
    } else {
      whyParts.push(
        "Chưa có kỹ năng cốt lõi xác nhận — xếp hạng dựa trên khả năng tiếp cận học phí ngắn hạn và khoảng cách Long Thành",
      );
    }
    if (finance.shortfallVnd === 0) {
      whyParts.push(
        `chi phí ban đầu ${finance.directUpfrontVnd.toLocaleString("vi-VN")} ₫ nằm trong ngân sách hiện có`,
      );
    } else {
      whyParts.push(
        `cần chuẩn bị thêm ${finance.shortfallVnd.toLocaleString("vi-VN")} ₫ hoặc xác minh thêm chính sách hỗ trợ`,
      );
    }

    return {
      career,
      matchScore,
      breakdown: {
        skillPoints,
        budgetPoints,
        timePoints,
        readinessPoints,
        proximityPoints,
      },
      confirmedMatched,
      practicedMatched,
      suggestedFromText,
      missingSkills,
      finance,
      distanceEstimate,
      courseOptions,
      bestCourseOption,
      feasibility,
      infeasibilityReason,
      readinessLabel,
      whyRecommended: whyParts.join("; ") + ".",
      whereToStudy: schoolNames.length
        ? schoolNames.join(", ")
        : "CĐ Quốc tế LILAMA 2, CĐ Cơ giới & Thủy lợi, DNTU hoặc Trung tâm DVVL Đồng Nai",
      weeksUntilApply: bestCourseOption?.totalWeeks ?? career.trainingWeeks,
    };
  });

  results.sort(
    (a, b) =>
      b.matchScore - a.matchScore ||
      a.finance.directUpfrontVnd - b.finance.directUpfrontVnd,
  );
  return results;
}
