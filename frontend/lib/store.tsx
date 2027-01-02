"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import { api } from "@/lib/client";
import {
  HOME_PERSONAS,
  POLICY_TIER_MAP,
  SEED_COURSES,
  SEED_JOBS,
  type AreaId,
  type EcosystemCourse,
  type EcosystemJob,
  type PersonaPreset,
  type PolicyTierId,
  type SkillId,
} from "@/lib/data/dongnai-ecosystem";
import {
  DEFAULT_INCIDENTAL_FEE_VND,
  DEFAULT_JOB_SEARCH_MONTHS,
  DEFAULT_STUDY_RETENTION_PCT,
  getDefaultFinanceForCareer,
} from "@/lib/engines/finance-engine";
import {
  analyzeJobNotice,
  redactPersonalInfo,
  type ShieldRiskLevel,
} from "@/lib/engines/shield-engine";

export type AppMode = "demo" | "operational";
export type PortalRole = "resident" | "partner" | "governance";
export type ApplicationStatus = "submitted" | "viewed" | "interview" | "accepted";

export type StatusHistoryItem = {
  status: ApplicationStatus;
  at: string;
  actor_role: string;
  note: string;
};

export type PracticeResultRecord = {
  trackId: string;
  trackTitle: string;
  variantIndex: number;
  score: number;
  maxScore: number;
  percent: number;
  demonstratedSkills: SkillId[];
  skillsToPractice: string[];
  completedAt: string;
};

export type CvDraft = {
  fullName: string;
  phone: string;
  areaId: AreaId;
  experienceSummary: string;
  skillsText: string;
  sharedWithEmployer: boolean;
};

export type JobApplication = {
  id: string;
  jobId: string;
  jobTitle: string;
  company: string;
  applicantName: string;
  phone: string;
  areaId: AreaId;
  experienceSummary: string;
  skillsText: string;
  sharedWithEmployer: boolean;
  status: ApplicationStatus;
  statusHistory: StatusHistoryItem[];
  submittedAt: string;
  updatedAt: string;
  isDemoSample?: boolean;
};

export type CommunityScamReport = {
  id: string;
  sourceChannel: string;
  excerpt: string;
  riskLevel: ShieldRiskLevel | "low" | "high" | "verify";
  score: number;
  moderationStatus: "pending" | "approved" | "rejected";
  reportedAt: string;
  isIllustrative?: boolean;
};

export type AuthUser = {
  id: number;
  name: string;
  email: string;
  role: "worker" | "student" | "employer" | "school" | "admin";
  verified: boolean;
};

export type FinanceAssumptions = {
  currentMonthlyIncome: number;
  expectedTargetSalary: number;
  savings: number;
  policyTierId: PolicyTierId;
  confirmedGrantVnd: number;
  studyMonths: number;
  jobSearchMonths: number;
  studyIncomeRetentionPct: number;
  docFeeVnd: number;
  incidentalFeeVnd: number;
};

export type WorkspaceSummary = {
  applicationsTotal: number;
  submitted: number;
  viewed: number;
  interview: number;
  accepted: number;
  partnerJobs: number;
  partnerCourses: number;
  enrollmentsTotal: number;
  enrollmentsByCourse: Record<string, number>;
  careerInterestCounts: Record<string, number>;
  topMissingSkills: Array<{ skillId: string; count: number }>;
  approvedScamReports: number;
  pendingScamReports: number;
};

export type TerraWingState = {
  version: number;
  appMode: AppMode;
  role: PortalRole;
  demoSessionCode: string;
  demoSessionExpiresAt: number | null;
  backendOnline: boolean;
  syncError: string;
  authUser: AuthUser | null;

  // Resident Career & Skills (5-way separation!)
  currentJob: string;
  areaId: AreaId;
  confirmedSkills: SkillId[];
  rejectedSuggestedSkills: SkillId[];
  practicedSkills: SkillId[];
  budgetVnd: number;
  freeHoursPerWeek: number;

  // Personal Profile & Plan
  targetCareerId: string;
  savedCareerIds: string[];
  savedJobIds: string[];
  enrolledCourseIds: string[];
  practiceResults: PracticeResultRecord[];
  completedActionIds: string[];

  // Single Unified Finance Assumptions
  finance: FinanceAssumptions;

  // CV & Synced Records
  cvDraft: CvDraft;
  jobs: EcosystemJob[];
  courses: EcosystemCourse[];
  applications: JobApplication[];
  scamReports: CommunityScamReport[];
  pendingScamReports: CommunityScamReport[];
  observedOperationalSummary: WorkspaceSummary | null;
  demoSummary: WorkspaceSummary | null;
};

const STORAGE_KEY = "terrawing_v13_state";
const STATE_VERSION = 13;

function buildInitialFinance(careerId: string, tierId: PolicyTierId): FinanceAssumptions {
  const def = getDefaultFinanceForCareer(careerId, tierId);
  return {
    currentMonthlyIncome: HOME_PERSONAS[0].currentIncomeVnd,
    expectedTargetSalary: def.expectedTargetSalary,
    savings: HOME_PERSONAS[0].budgetVnd,
    policyTierId: tierId,
    confirmedGrantVnd: def.confirmedGrantVnd,
    studyMonths: def.studyMonths,
    jobSearchMonths: DEFAULT_JOB_SEARCH_MONTHS,
    studyIncomeRetentionPct: DEFAULT_STUDY_RETENTION_PCT,
    docFeeVnd: def.docFeeVnd,
    incidentalFeeVnd: DEFAULT_INCIDENTAL_FEE_VND,
  };
}

export const INITIAL_STATE: TerraWingState = {
  version: STATE_VERSION,
  appMode: "demo",
  role: "resident",
  demoSessionCode: "",
  demoSessionExpiresAt: null,
  backendOnline: false,
  syncError: "",
  authUser: null,

  currentJob: HOME_PERSONAS[0].currentJob,
  areaId: HOME_PERSONAS[0].areaId,
  confirmedSkills: [...HOME_PERSONAS[0].suggestedSkills],
  rejectedSuggestedSkills: [],
  practicedSkills: [],
  budgetVnd: HOME_PERSONAS[0].budgetVnd,
  freeHoursPerWeek: HOME_PERSONAS[0].freeHoursPerWeek,

  targetCareerId: "aerotropolis_landscape",
  savedCareerIds: ["aerotropolis_landscape"],
  savedJobIds: ["job-forklift-locan"],
  enrolledCourseIds: [],
  practiceResults: [],
  completedActionIds: [],

  finance: buildInitialFinance("aerotropolis_landscape", "land_recovery"),

  cvDraft: {
    fullName: "Nguyễn Minh Tuấn (Hồ sơ mẫu)",
    phone: "0909 000 123 (Mẫu)",
    areaId: "loc-an-binh-son",
    experienceSummary:
      "Hồ sơ mẫu: Làm vườn và phụ đóng gói nông sản tại Long Thành, mong muốn học nghề ngắn hạn quanh khu vực sân bay.",
    skillsText: "Làm vườn & cảnh quan, Vận hành máy móc nhẹ",
    sharedWithEmployer: true,
  },
  jobs: SEED_JOBS,
  courses: SEED_COURSES,
  applications: [],
  scamReports: [
    {
      id: "rep-local-1",
      sourceChannel: "Nhóm mạng xã hội (Cảnh báo mẫu)",
      excerpt:
        "Quảng cáo chạy suất vào sân bay Long Thành lương 28 triệu không cần kinh nghiệm, đòi đặt cọc 1,5 triệu và gửi mã OTP qua Telegram.",
      riskLevel: "high",
      score: 95,
      moderationStatus: "approved",
      reportedAt: "30/12/2026",
      isIllustrative: true,
    },
  ],
  pendingScamReports: [],
  observedOperationalSummary: null,
  demoSummary: null,
};

let currentState: TerraWingState = INITIAL_STATE;
let hydrated = false;
const listeners = new Set<() => void>();

function emit() {
  for (const fn of listeners) fn();
}

function saveLocal(next: TerraWingState) {
  currentState = next;
  if (typeof window !== "undefined") {
    try {
      // Cache UI/profile state locally; operational auth remains strictly server-cookie driven
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore private browsing storage quota errors
    }
  }
  emit();
}

function loadLocal(): TerraWingState {
  if (typeof window === "undefined") return INITIAL_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<TerraWingState>;
    if (!parsed || parsed.version !== STATE_VERSION) return INITIAL_STATE;
    return {
      ...INITIAL_STATE,
      ...parsed,
      finance: { ...INITIAL_STATE.finance, ...(parsed.finance ?? {}) },
      cvDraft: { ...INITIAL_STATE.cvDraft, ...(parsed.cvDraft ?? {}) },
      jobs: mergeJobs(SEED_JOBS, parsed.jobs ?? []),
      courses: mergeCourses(SEED_COURSES, parsed.courses ?? []),
    };
  } catch {
    return INITIAL_STATE;
  }
}

function mergeJobs(base: EcosystemJob[], extra: EcosystemJob[]): EcosystemJob[] {
  const seen = new Set<string>();
  const out: EcosystemJob[] = [];
  for (const j of [...extra.filter((x) => x.partnerPosted), ...base]) {
    if (!seen.has(j.id)) {
      seen.add(j.id);
      out.push(j);
    }
  }
  return out;
}

function mergeCourses(
  base: EcosystemCourse[],
  extra: EcosystemCourse[],
): EcosystemCourse[] {
  const seen = new Set<string>();
  const out: EcosystemCourse[] = [];
  for (const c of [...extra.filter((x) => x.partnerPosted), ...base]) {
    if (!seen.has(c.id)) {
      seen.add(c.id);
      out.push(c);
    }
  }
  return out;
}

function nowStamp() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

async function fetchWithRetry<T>(
  path: string,
  body?: unknown,
  method?: string,
  retries = 1,
): Promise<T> {
  let lastErr: unknown;
  for (let i = 0; i <= retries; i++) {
    try {
      return await api<T>(path, body, method);
    } catch (e) {
      lastErr = e;
      if (i < retries) {
        await new Promise((r) => setTimeout(r, 400));
      }
    }
  }
  throw lastErr;
}

type BackendV13State = {
  mode: AppMode;
  session: { code: string; expiresAt: number; createdAt: string } | null;
  applications: JobApplication[];
  partnerJobs: EcosystemJob[];
  partnerCourses: EcosystemCourse[];
  scamReports: CommunityScamReport[];
  pendingScamReports: CommunityScamReport[];
  summary: WorkspaceSummary;
};

export type TerraWingActions = {
  state: TerraWingState;
  setAppMode: (mode: AppMode) => Promise<void>;
  setRole: (role: PortalRole) => void;
  refreshBackendState: (overrideMode?: AppMode, overrideCode?: string) => Promise<void>;
  createNewDemoSession: () => Promise<string | null>;
  joinDemoSession: (code: string) => Promise<{ ok: boolean; error?: string }>;
  resetDemoSession: () => Promise<void>;
  loginOperational: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logoutOperational: () => Promise<void>;

  applyPersona: (persona: PersonaPreset) => void;
  updateCareerProfile: (patch: {
    currentJob?: string;
    areaId?: AreaId;
    confirmedSkills?: SkillId[];
    rejectedSuggestedSkills?: SkillId[];
    budgetVnd?: number;
    freeHoursPerWeek?: number;
    policyTierId?: PolicyTierId;
    confirmedGrantVnd?: number;
  }) => void;
  confirmSuggestedSkill: (skill: SkillId) => void;
  rejectSuggestedSkill: (skill: SkillId) => void;
  selectTargetCareer: (careerId: string) => void;
  toggleSavedCareer: (careerId: string) => void;
  toggleSavedJob: (jobId: string) => void;
  toggleEnrollCourse: (courseId: string) => boolean;
  savePracticeResult: (rec: PracticeResultRecord) => void;
  toggleActionCompleted: (actionId: string) => void;
  updateFinance: (patch: Partial<FinanceAssumptions>) => void;
  updateCvDraft: (patch: Partial<CvDraft>) => void;

  submitApplication: (
    job: EcosystemJob,
    cv?: CvDraft,
  ) => Promise<{ ok: boolean; app?: JobApplication; error?: string }>;
  updateApplicationStatus: (
    appId: string,
    status: ApplicationStatus,
    note?: string,
  ) => Promise<{ ok: boolean; error?: string }>;
  publishJob: (input: {
    title: string;
    company: string;
    careerId: string;
    sector: string;
    areaId: AreaId;
    address: string;
    lat: number;
    lng: number;
    salaryText: string;
    salaryMin: number | null;
    salaryMax: number | null;
    requiredSkills: SkillId[];
    requirements: string[];
    courseIds: string[];
    slots: number;
    description: string;
  }) => Promise<{ ok: boolean; error?: string; shieldScore?: number }>;
  publishCourse: (input: {
    title: string;
    providerName: string;
    areaId: AreaId;
    lat: number;
    lng: number;
    weeks: number;
    costVnd: number;
    schedule: string;
    certificate: string;
    targetCareerIds: string[];
  }) => Promise<{ ok: boolean; error?: string }>;
  addScamReport: (
    sourceChannel: string,
    excerpt: string,
  ) => Promise<{ ok: boolean; report?: CommunityScamReport }>;
  moderateScamReport: (
    reportId: string,
    decision: "approved" | "rejected",
  ) => Promise<{ ok: boolean; error?: string }>;
};

const StoreContext = createContext<TerraWingActions | null>(null);

export function TerraWingStoreProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const state = useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => currentState,
    () => INITIAL_STATE,
  );

  const syncFromBackend = useCallback(
    async (modeArg?: AppMode, codeArg?: string) => {
      const mode = modeArg ?? currentState.appMode;
      let code = (codeArg ?? currentState.demoSessionCode).trim().toUpperCase();

      try {
        // Check authenticated user if present
        let authUser: AuthUser | null = currentState.authUser;
        try {
          authUser = await api<AuthUser | null>("me");
        } catch {
          authUser = null;
        }

        if (mode === "demo" && !code) {
          const created = await fetchWithRetry<{
            code: string;
            expiresAt: number;
          }>("v13/demo-sessions", {}, "POST");
          code = created.code;
        }

        let res: BackendV13State;
        try {
          res = await fetchWithRetry<BackendV13State>(
            mode === "demo"
              ? `v13/state?mode=demo&session=${encodeURIComponent(code)}`
              : "v13/state?mode=operational",
            undefined,
            "GET",
          );
        } catch {
          // If an old cached demo code expired (404/410), cleanly issue a fresh isolated demo session
          if (mode === "demo") {
            const created = await fetchWithRetry<{
              code: string;
              expiresAt: number;
            }>("v13/demo-sessions", {}, "POST");
            code = created.code;
            res = await fetchWithRetry<BackendV13State>(
              `v13/state?mode=demo&session=${encodeURIComponent(code)}`,
              undefined,
              "GET",
            );
          } else {
            throw Error("Không tải được trạng thái vận hành.");
          }
        }

        let observedOperationalSummary = currentState.observedOperationalSummary;
        let demoSummary = currentState.demoSummary;
        try {
          const gov = await api<{
            observedOperational: WorkspaceSummary;
            demoSession: WorkspaceSummary | null;
          }>(
            `v13/governance/summary${code ? `?session=${encodeURIComponent(code)}` : ""}`,
          );
          observedOperationalSummary = gov.observedOperational;
          demoSummary = gov.demoSession;
        } catch {
          // Non-critical summary fetch
        }

        saveLocal({
          ...currentState,
          appMode: mode,
          authUser,
          backendOnline: true,
          syncError: "",
          demoSessionCode: mode === "demo" ? (res.session?.code ?? code) : currentState.demoSessionCode,
          demoSessionExpiresAt:
            mode === "demo"
              ? (res.session?.expiresAt ?? currentState.demoSessionExpiresAt)
              : currentState.demoSessionExpiresAt,
          applications: res.applications,
          jobs: mergeJobs(SEED_JOBS, res.partnerJobs),
          courses: mergeCourses(SEED_COURSES, res.partnerCourses),
          scamReports: res.scamReports.length
            ? res.scamReports
            : currentState.scamReports,
          pendingScamReports: res.pendingScamReports,
          observedOperationalSummary,
          demoSummary: mode === "demo" ? res.summary : demoSummary,
        });
      } catch (e) {
        saveLocal({
          ...currentState,
          backendOnline: false,
          syncError: (e as Error).message || "Đang hoạt động ngoại tuyến trên trình duyệt.",
        });
      }
    },
    [],
  );

  // Hydrate local cache & detect ?session=CODE URL param for cross-device demo joining
  useEffect(() => {
    if (!hydrated) {
      hydrated = true;
      const loaded = loadLocal();
      const params = new URLSearchParams(window.location.search);
      const urlSession = (params.get("session") || "").trim().toUpperCase();
      currentState = urlSession
        ? {
            ...loaded,
            appMode: "demo",
            demoSessionCode: urlSession,
          }
        : loaded;
      emit();
      void syncFromBackend(
        urlSession ? "demo" : currentState.appMode,
        urlSession || currentState.demoSessionCode,
      );
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        currentState = loadLocal();
        emit();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [syncFromBackend]);

  const setAppMode = useCallback(
    async (mode: AppMode) => {
      saveLocal({ ...currentState, appMode: mode });
      await syncFromBackend(mode, currentState.demoSessionCode);
    },
    [syncFromBackend],
  );

  const setRole = useCallback((role: PortalRole) => {
    saveLocal({ ...currentState, role });
  }, []);

  const createNewDemoSession = useCallback(async () => {
    try {
      const created = await fetchWithRetry<{ code: string; expiresAt: number }>(
        "v13/demo-sessions",
        {},
        "POST",
      );
      await syncFromBackend("demo", created.code);
      return created.code;
    } catch {
      return null;
    }
  }, [syncFromBackend]);

  const joinDemoSession = useCallback(
    async (rawCode: string) => {
      const code = rawCode.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
      if (!code) return { ok: false, error: "Nhập mã phiên gồm 6 ký tự (VD: TW4K8P)." };
      try {
        await api(`v13/demo-sessions/${encodeURIComponent(code)}`);
        await syncFromBackend("demo", code);
        return { ok: true };
      } catch (e) {
        return { ok: false, error: (e as Error).message };
      }
    },
    [syncFromBackend],
  );

  const resetDemoSession = useCallback(async () => {
    const code = currentState.demoSessionCode;
    if (code && currentState.backendOnline) {
      try {
        await api(`v13/demo-sessions/${encodeURIComponent(code)}/reset`, {}, "POST");
        saveLocal({
          ...INITIAL_STATE,
          demoSessionCode: code,
          demoSessionExpiresAt: currentState.demoSessionExpiresAt,
          backendOnline: true,
        });
        await syncFromBackend("demo", code);
        return;
      } catch {
        // Fallback local reset
      }
    }
    saveLocal(INITIAL_STATE);
  }, [syncFromBackend]);

  const loginOperational = useCallback(
    async (email: string, password: string) => {
      try {
        const user = await api<AuthUser>("login", { email, password }, "POST");
        const nextRole: PortalRole =
          user.role === "admin"
            ? "governance"
            : user.role === "employer" || user.role === "school"
              ? "partner"
              : "resident";
        saveLocal({
          ...currentState,
          appMode: "operational",
          authUser: user,
          role: nextRole,
        });
        await syncFromBackend("operational", "");
        return { ok: true };
      } catch (e) {
        return { ok: false, error: (e as Error).message };
      }
    },
    [syncFromBackend],
  );

  const logoutOperational = useCallback(async () => {
    try {
      await api("logout", {}, "POST");
    } catch {
      // Ignore network errors on logout
    }
    saveLocal({ ...currentState, authUser: null, applications: [] });
    await syncFromBackend(currentState.appMode, currentState.demoSessionCode);
  }, [syncFromBackend]);

  const applyPersona = useCallback((persona: PersonaPreset) => {
    const grant = POLICY_TIER_MAP[persona.policyTierId]?.defaultGrantVnd ?? 0;
    const careerId =
      persona.id === "farmer"
        ? "aerotropolis_landscape"
        : persona.id === "driver"
          ? "forklift_logistics"
          : persona.id === "student"
            ? "terminal_service"
            : "forklift_logistics";
    const def = getDefaultFinanceForCareer(careerId, persona.policyTierId);

    saveLocal({
      ...currentState,
      currentJob: persona.currentJob,
      areaId: persona.areaId,
      confirmedSkills: [...persona.suggestedSkills],
      rejectedSuggestedSkills: [],
      budgetVnd: persona.budgetVnd,
      freeHoursPerWeek: persona.freeHoursPerWeek,
      targetCareerId: careerId,
      finance: {
        ...currentState.finance,
        currentMonthlyIncome: persona.currentIncomeVnd,
        expectedTargetSalary: def.expectedTargetSalary,
        savings: persona.budgetVnd,
        policyTierId: persona.policyTierId,
        confirmedGrantVnd: grant,
        studyMonths: def.studyMonths,
        docFeeVnd: def.docFeeVnd,
      },
      cvDraft: {
        ...currentState.cvDraft,
        areaId: persona.areaId,
        experienceSummary: `Hồ sơ mẫu (${persona.label}): ${persona.currentJob}. Muốn học nghề ngắn hạn và tìm việc ổn định quanh sân bay Long Thành.`,
      },
    });
  }, []);

  const updateCareerProfile = useCallback(
    (patch: {
      currentJob?: string;
      areaId?: AreaId;
      confirmedSkills?: SkillId[];
      rejectedSuggestedSkills?: SkillId[];
      budgetVnd?: number;
      freeHoursPerWeek?: number;
      policyTierId?: PolicyTierId;
      confirmedGrantVnd?: number;
    }) => {
      const nextPolicy = patch.policyTierId ?? currentState.finance.policyTierId;
      const nextGrant =
        patch.confirmedGrantVnd !== undefined
          ? patch.confirmedGrantVnd
          : patch.policyTierId !== undefined
            ? (POLICY_TIER_MAP[patch.policyTierId]?.defaultGrantVnd ?? 0)
            : currentState.finance.confirmedGrantVnd;
      const nextBudget = patch.budgetVnd ?? currentState.budgetVnd;

      saveLocal({
        ...currentState,
        currentJob: patch.currentJob ?? currentState.currentJob,
        areaId: patch.areaId ?? currentState.areaId,
        confirmedSkills: patch.confirmedSkills ?? currentState.confirmedSkills,
        rejectedSuggestedSkills:
          patch.rejectedSuggestedSkills ?? currentState.rejectedSuggestedSkills,
        budgetVnd: nextBudget,
        freeHoursPerWeek: patch.freeHoursPerWeek ?? currentState.freeHoursPerWeek,
        finance: {
          ...currentState.finance,
          savings: nextBudget,
          policyTierId: nextPolicy,
          confirmedGrantVnd: nextGrant,
        },
      });
    },
    [],
  );

  const confirmSuggestedSkill = useCallback((skill: SkillId) => {
    const confirmedSkills = currentState.confirmedSkills.includes(skill)
      ? currentState.confirmedSkills
      : [...currentState.confirmedSkills, skill];
    const rejectedSuggestedSkills = currentState.rejectedSuggestedSkills.filter(
      (s) => s !== skill,
    );
    saveLocal({ ...currentState, confirmedSkills, rejectedSuggestedSkills });
  }, []);

  const rejectSuggestedSkill = useCallback((skill: SkillId) => {
    const rejectedSuggestedSkills = currentState.rejectedSuggestedSkills.includes(
      skill,
    )
      ? currentState.rejectedSuggestedSkills
      : [...currentState.rejectedSuggestedSkills, skill];
    saveLocal({ ...currentState, rejectedSuggestedSkills });
  }, []);

  const selectTargetCareer = useCallback((careerId: string) => {
    const def = getDefaultFinanceForCareer(
      careerId,
      currentState.finance.policyTierId,
    );
    saveLocal({
      ...currentState,
      targetCareerId: careerId,
      finance: {
        ...currentState.finance,
        expectedTargetSalary: def.expectedTargetSalary,
        studyMonths: def.studyMonths,
        docFeeVnd: def.docFeeVnd,
      },
    });
  }, []);

  const toggleSavedCareer = useCallback((careerId: string) => {
    const exists = currentState.savedCareerIds.includes(careerId);
    const savedCareerIds = exists
      ? currentState.savedCareerIds.filter((id) => id !== careerId)
      : [careerId, ...currentState.savedCareerIds];
    const def = getDefaultFinanceForCareer(
      careerId,
      currentState.finance.policyTierId,
    );
    saveLocal({
      ...currentState,
      savedCareerIds,
      targetCareerId: careerId,
      finance: {
        ...currentState.finance,
        expectedTargetSalary: def.expectedTargetSalary,
        studyMonths: def.studyMonths,
        docFeeVnd: def.docFeeVnd,
      },
    });
  }, []);

  const toggleSavedJob = useCallback((jobId: string) => {
    const exists = currentState.savedJobIds.includes(jobId);
    const savedJobIds = exists
      ? currentState.savedJobIds.filter((id) => id !== jobId)
      : [jobId, ...currentState.savedJobIds];
    saveLocal({ ...currentState, savedJobIds });
  }, []);

  const toggleEnrollCourse = useCallback(
    (courseId: string) => {
      const exists = currentState.enrolledCourseIds.includes(courseId);
      const enrolled = !exists;
      const enrolledCourseIds = exists
        ? currentState.enrolledCourseIds.filter((id) => id !== courseId)
        : [...currentState.enrolledCourseIds, courseId];
      saveLocal({ ...currentState, enrolledCourseIds });

      const course = currentState.courses.find((c) => c.id === courseId);
      if (course) {
        const careerId =
          course.targetCareerIds[0] ?? currentState.targetCareerId;
        const known = new Set([
          ...currentState.confirmedSkills,
          ...currentState.practicedSkills,
        ]);
        const missingSkills = course.skillsCovered.filter((s) => !known.has(s));
        void fetchWithRetry(
          "v13/enrollments",
          {
            mode: currentState.appMode,
            session_code:
              currentState.appMode === "demo"
                ? currentState.demoSessionCode
                : "",
            course_id: course.id,
            course_title: course.title,
            career_id: careerId,
            missing_skills: missingSkills,
            enrolled,
          },
          "POST",
        )
          .then(() => syncFromBackend())
          .catch(() => {
            // Local cache still reflects resident's saved course offline
          });
      }
      return enrolled;
    },
    [syncFromBackend],
  );

  const savePracticeResult = useCallback((rec: PracticeResultRecord) => {
    const practicedSet = new Set<SkillId>([
      ...currentState.practicedSkills,
      ...rec.demonstratedSkills,
    ]);
    const filtered = currentState.practiceResults.filter(
      (r) => r.trackId !== rec.trackId,
    );
    saveLocal({
      ...currentState,
      practicedSkills: Array.from(practicedSet),
      practiceResults: [rec, ...filtered],
    });
  }, []);

  const toggleActionCompleted = useCallback((actionId: string) => {
    const exists = currentState.completedActionIds.includes(actionId);
    const completedActionIds = exists
      ? currentState.completedActionIds.filter((id) => id !== actionId)
      : [...currentState.completedActionIds, actionId];
    saveLocal({ ...currentState, completedActionIds });
  }, []);

  const updateFinance = useCallback((patch: Partial<FinanceAssumptions>) => {
    const nextSavings = patch.savings ?? currentState.finance.savings;
    saveLocal({
      ...currentState,
      budgetVnd: nextSavings,
      finance: { ...currentState.finance, ...patch },
    });
  }, []);

  const updateCvDraft = useCallback((patch: Partial<CvDraft>) => {
    saveLocal({
      ...currentState,
      cvDraft: { ...currentState.cvDraft, ...patch },
    });
  }, []);

  const submitApplication = useCallback(
    async (job: EcosystemJob, cv?: CvDraft) => {
      if (job.channelType === "external_reference") {
        return {
          ok: false,
          error:
            "Tin này là kênh tuyển dụng ngoài hệ thống — hãy bấm liên kết nguồn chính thức để nộp đúng kênh.",
        };
      }
      const draft = cv ?? currentState.cvDraft;
      const idemKey = `cv-${job.id}-${draft.fullName.trim()}-${Date.now()}`;

      try {
        let code = currentState.demoSessionCode;
        if (currentState.appMode === "demo" && !code) {
          const created = await api<{ code: string; expiresAt: number }>(
            "v13/demo-sessions",
            {},
            "POST",
          );
          code = created.code;
        }
        const res = await fetchWithRetry<{ application: JobApplication }>(
          "v13/applications",
          {
            mode: currentState.appMode,
            session_code: currentState.appMode === "demo" ? code : "",
            idempotency_key: idemKey,
            job_id: job.id,
            job_title: job.title,
            company: job.company,
            applicant_name: draft.fullName.trim() || "Ứng viên (Mẫu)",
            phone: draft.phone.trim() || "0900 000 000 (Mẫu)",
            area_id: draft.areaId,
            experience_summary: draft.experienceSummary.trim(),
            skills_text: draft.skillsText.trim(),
            shared_with_employer: draft.sharedWithEmployer,
          },
          "POST",
        );
        saveLocal({ ...currentState, cvDraft: draft });
        await syncFromBackend(currentState.appMode, code);
        return { ok: true, app: res.application };
      } catch (e) {
        if (currentState.appMode === "operational") {
          return { ok: false, error: (e as Error).message };
        }
        // Offline demo fallback
        const stamp = nowStamp();
        const localApp: JobApplication = {
          id: `local-${Date.now()}`,
          jobId: job.id,
          jobTitle: job.title,
          company: job.company,
          applicantName: draft.fullName.trim() || "Ứng viên (Mẫu)",
          phone: draft.phone.trim() || "0900 000 000 (Mẫu)",
          areaId: draft.areaId,
          experienceSummary: draft.experienceSummary.trim(),
          skillsText: draft.skillsText.trim(),
          sharedWithEmployer: draft.sharedWithEmployer,
          status: "submitted",
          statusHistory: [
            {
              status: "submitted",
              at: stamp,
              actor_role: "resident",
              note: "Đã lưu cục bộ (chế độ ngoại tuyến)",
            },
          ],
          submittedAt: stamp,
          updatedAt: stamp,
        };
        saveLocal({
          ...currentState,
          cvDraft: draft,
          applications: [localApp, ...currentState.applications],
        });
        return { ok: true, app: localApp };
      }
    },
    [syncFromBackend],
  );

  const updateApplicationStatus = useCallback(
    async (appId: string, status: ApplicationStatus, note = "") => {
      try {
        await fetchWithRetry(
          `v13/applications/${encodeURIComponent(appId)}/status`,
          {
            mode: currentState.appMode,
            session_code:
              currentState.appMode === "demo"
                ? currentState.demoSessionCode
                : "",
            status,
            note,
          },
          "PATCH",
        );
        await syncFromBackend();
        return { ok: true };
      } catch (e) {
        if (currentState.appMode === "operational") {
          return { ok: false, error: (e as Error).message };
        }
        const stamp = nowStamp();
        saveLocal({
          ...currentState,
          applications: currentState.applications.map((a) =>
            a.id === appId
              ? {
                  ...a,
                  status,
                  updatedAt: stamp,
                  statusHistory: [
                    ...a.statusHistory,
                    {
                      status,
                      at: stamp,
                      actor_role: "partner-offline",
                      note: note || `Cập nhật trạng thái: ${status}`,
                    },
                  ],
                }
              : a,
          ),
        });
        return { ok: true };
      }
    },
    [syncFromBackend],
  );

  const publishJob = useCallback(
    async (input: {
      title: string;
      company: string;
      careerId: string;
      sector: string;
      areaId: AreaId;
      address: string;
      lat: number;
      lng: number;
      salaryText: string;
      salaryMin: number | null;
      salaryMax: number | null;
      requiredSkills: SkillId[];
      requirements: string[];
      courseIds: string[];
      slots: number;
      description: string;
    }) => {
      const combined = `${input.title}. ${input.company}. ${input.salaryText}. ${input.description}. ${input.requirements.join(". ")}`;
      const shield = analyzeJobNotice(combined);
      if (shield.level === "high") {
        return { ok: false, error: shield.summary, shieldScore: shield.score };
      }

      const payload: EcosystemJob = {
        id: `job-partner-${Date.now()}`,
        ...input,
        verifiedByShield: true,
        channelType: "partner_demo",
        partnerPosted: true,
        postedAt: nowStamp().slice(0, 10),
        deadlineAt: "2027-04-30",
        provenance: {
          sourceUrl: "https://vieclamdongnai.gov.vn",
          publisher: input.company,
          publishedAt: nowStamp().slice(0, 10),
          checkedAt: nowStamp().slice(0, 10),
          region: input.address,
          verificationStatus:
            currentState.appMode === "demo"
              ? "Tin mới đăng trong phiên trải nghiệm (đã qua TerraWing Shield)."
              : "Tin doanh nghiệp đã xác thực đăng tải (đã qua TerraWing Shield).",
          dataType: currentState.appMode === "demo" ? "simulated" : "verified",
        },
      };

      try {
        await fetchWithRetry(
          "v13/partner-posts",
          {
            mode: currentState.appMode,
            session_code:
              currentState.appMode === "demo"
                ? currentState.demoSessionCode
                : "",
            kind: "job",
            payload,
          },
          "POST",
        );
        await syncFromBackend();
        return { ok: true, shieldScore: shield.score };
      } catch (e) {
        if (currentState.appMode === "operational") {
          return { ok: false, error: (e as Error).message };
        }
        saveLocal({
          ...currentState,
          jobs: [payload, ...currentState.jobs],
        });
        return { ok: true, shieldScore: shield.score };
      }
    },
    [syncFromBackend],
  );

  const publishCourse = useCallback(
    async (input: {
      title: string;
      providerName: string;
      areaId: AreaId;
      lat: number;
      lng: number;
      weeks: number;
      costVnd: number;
      schedule: string;
      certificate: string;
      targetCareerIds: string[];
    }) => {
      const combined = `${input.title}. ${input.providerName}. ${input.schedule}. ${input.certificate}`;
      const shield = analyzeJobNotice(combined);
      if (shield.level === "high") {
        return { ok: false, error: shield.summary };
      }

      const payload: EcosystemCourse = {
        id: `course-partner-${Date.now()}`,
        schoolId: "dvvl",
        ...input,
        skillsCovered: ["warehouse", "teamwork"],
        policyEligible: true,
        partnerPosted: true,
        sourceUrl: "https://vieclamdongnai.gov.vn",
        provenance: {
          sourceUrl: "https://vieclamdongnai.gov.vn",
          publisher: input.providerName,
          publishedAt: nowStamp().slice(0, 10),
          checkedAt: nowStamp().slice(0, 10),
          region: "Đồng Nai",
          verificationStatus: "Khóa học đăng từ cổng đối tác (đã qua TerraWing Shield).",
          dataType: currentState.appMode === "demo" ? "simulated" : "verified",
        },
      };

      try {
        await fetchWithRetry(
          "v13/partner-posts",
          {
            mode: currentState.appMode,
            session_code:
              currentState.appMode === "demo"
                ? currentState.demoSessionCode
                : "",
            kind: "course",
            payload,
          },
          "POST",
        );
        await syncFromBackend();
        return { ok: true };
      } catch (e) {
        if (currentState.appMode === "operational") {
          return { ok: false, error: (e as Error).message };
        }
        saveLocal({
          ...currentState,
          courses: [payload, ...currentState.courses],
        });
        return { ok: true };
      }
    },
    [syncFromBackend],
  );

  const addScamReport = useCallback(
    async (sourceChannel: string, excerpt: string) => {
      const safeChannel = redactPersonalInfo(sourceChannel) || "Cộng đồng";
      const safeExcerpt = redactPersonalInfo(excerpt);
      try {
        const res = await fetchWithRetry<{ report: CommunityScamReport }>(
          "v13/scam-reports",
          {
            mode: currentState.appMode,
            session_code:
              currentState.appMode === "demo"
                ? currentState.demoSessionCode
                : "",
            source_channel: safeChannel,
            excerpt: safeExcerpt,
          },
          "POST",
        );
        await syncFromBackend();
        return { ok: true, report: res.report };
      } catch {
        const assessment = analyzeJobNotice(safeExcerpt);
        const rep: CommunityScamReport = {
          id: `rep-local-${Date.now()}`,
          sourceChannel: safeChannel,
          excerpt: safeExcerpt,
          riskLevel: assessment.level,
          score: assessment.score,
          moderationStatus: "pending",
          reportedAt: nowStamp(),
        };
        saveLocal({
          ...currentState,
          pendingScamReports: [rep, ...currentState.pendingScamReports],
        });
        return { ok: true, report: rep };
      }
    },
    [syncFromBackend],
  );

  const moderateScamReport = useCallback(
    async (reportId: string, decision: "approved" | "rejected") => {
      try {
        await fetchWithRetry(
          `v13/scam-reports/${encodeURIComponent(reportId)}/moderate`,
          {
            mode: currentState.appMode,
            session_code:
              currentState.appMode === "demo"
                ? currentState.demoSessionCode
                : "",
            decision,
          },
          "PATCH",
        );
        await syncFromBackend();
        return { ok: true };
      } catch (e) {
        if (currentState.appMode === "operational") {
          return { ok: false, error: (e as Error).message };
        }
        const target = currentState.pendingScamReports.find(
          (r) => r.id === reportId,
        );
        const pending = currentState.pendingScamReports.filter(
          (r) => r.id !== reportId,
        );
        const approved =
          decision === "approved" && target
            ? [{ ...target, moderationStatus: "approved" as const }, ...currentState.scamReports]
            : currentState.scamReports;
        saveLocal({
          ...currentState,
          pendingScamReports: pending,
          scamReports: approved,
        });
        return { ok: true };
      }
    },
    [syncFromBackend],
  );

  const value = useMemo<TerraWingActions>(
    () => ({
      state,
      setAppMode,
      setRole,
      refreshBackendState: syncFromBackend,
      createNewDemoSession,
      joinDemoSession,
      resetDemoSession,
      loginOperational,
      logoutOperational,
      applyPersona,
      updateCareerProfile,
      confirmSuggestedSkill,
      rejectSuggestedSkill,
      selectTargetCareer,
      toggleSavedCareer,
      toggleSavedJob,
      toggleEnrollCourse,
      savePracticeResult,
      toggleActionCompleted,
      updateFinance,
      updateCvDraft,
      submitApplication,
      updateApplicationStatus,
      publishJob,
      publishCourse,
      addScamReport,
      moderateScamReport,
    }),
    [
      state,
      setAppMode,
      setRole,
      syncFromBackend,
      createNewDemoSession,
      joinDemoSession,
      resetDemoSession,
      loginOperational,
      logoutOperational,
      applyPersona,
      updateCareerProfile,
      confirmSuggestedSkill,
      rejectSuggestedSkill,
      selectTargetCareer,
      toggleSavedCareer,
      toggleSavedJob,
      toggleEnrollCourse,
      savePracticeResult,
      toggleActionCompleted,
      updateFinance,
      updateCvDraft,
      submitApplication,
      updateApplicationStatus,
      publishJob,
      publishCourse,
      addScamReport,
      moderateScamReport,
    ],
  );

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useTerraWingStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error(
      "useTerraWingStore must be used inside TerraWingStoreProvider",
    );
  }
  return ctx;
}
