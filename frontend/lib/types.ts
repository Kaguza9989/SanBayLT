export type Profile = {
  education: string;
  occupation: string;
  experience: string;
  skills: string[];
  certificates: string[];
  salary: number;
  area: string;
  availability: string;
  budget: number;
  interests: string;
  completed: string[];
  target: string;
};
export type Job = {
  id: string;
  title: string;
  sector: string;
  company: string;
  area: string;
  lat: number;
  lng: number;
  salary: number;
  education: string;
  required: string[];
  preferred: string[];
  certificates: string[];
  demand: number;
  deadline: string;
  source: string;
  verified: boolean;
  simulated?: boolean;
  hired?: number;
  internship?: boolean;
};
export type Course = {
  id: string;
  title: string;
  provider: string;
  skills: string[];
  prerequisites: string[];
  certificates: string[];
  cost: number;
  weeks: number;
  capacity: number;
  schedule: string;
  major?: string;
  enrolled?: number;
  graduates?: number;
  employed?: number;
  simulated?: boolean;
  area: string;
  lat: number;
  lng: number;
};
export type Place = { name: string; type: string; lat: number; lng: number };
export type Catalog = {
  jobs: Job[];
  courses: Course[];
  skills: string[];
  areas: { name: string; lat: number; lng: number }[];
  sectors: string[];
  places: Place[];
};
export type Plan = {
  mode: "cost" | "time" | "reuse";
  courses: Course[];
  cost: number;
  weeks: number;
  feasible: boolean;
  truncated?: boolean;
  uncovered: string[];
  reused: string[];
};
export type Recommendation = Job & {
  score: number;
  matched: string[];
  missing: string[];
  preferred_matched: string[];
  missing_certificates: string[];
  education_met: boolean;
  reasons: string[];
  transfer_candidates: string[];
  schedule_conflicts: string[];
  distance: number | null;
  commute_cost: number | null;
  plan: Plan;
  components: Record<string, number>;
};
export type GraphNode = {
  id: string;
  label: string;
  type:
    | "current"
    | "skill"
    | "certificate"
    | "course"
    | "school"
    | "company"
    | "job"
    | "target";
  missing: boolean;
  detail: string;
};
export type GraphEdge = { source: string; target: string; label: string };
export type Result = {
  matches: Recommendation[];
  target: string;
  plans: Plan[];
  graph: { nodes: GraphNode[]; edges: GraphEdge[] };
  inferred: { skill: string; reason: string }[];
  skills: string[];
  certificates: string[];
  model: string;
  weights: Record<string, number>;
};

export type Role = "worker" | "student" | "admin" | "employer" | "school";
export type User = {
  id: number;
  role: Role;
  name: string;
  email: string;
  verified: boolean;
  profile: Profile;
};
export type Order = {
  accepted_by_me: boolean;
  id: string;
  title: string;
  skills: string[];
  demand: number;
  company: string;
  school: string;
  status: string;
};
export type Workspace = {
  jobs: Job[];
  courses: Course[];
  requests: Order[];
  organizations: Pick<User, "role" | "name" | "id" | "verified">[];
};
export type Area = { name: string; lat: number; lng: number };
export type Stat = {
  workers: number;
  demand: number;
  jobs: number;
  courses: number;
  budget: number;
  graduates: number;
  employed: number;
  transitions: number;
  sectors: { name: string; demand: number }[];
  areas: (Area & {
    demand: number;
    workers: number;
    gap: number;
    training: number;
  })[];
  skills: { name: string; supply: number; demand: number; gap: number }[];
  timeline: { name: string; demand: number }[];
  programs: {
    name: string;
    capacity: number;
    enrolled: number;
    graduates: number;
    employed: number;
    cost: number;
    coverage: number;
  }[];
};
export type Sim = {
  synthetic: boolean;
  seed: number;
  completion_pct: number;
  count_proven: boolean;
  vs_greedy: {
    trained: number;
    expected: number;
    spent: number;
    avg_cost: number | null;
    skill_fit_pct: number | null;
  };
  scenario: string;
  population: number;
  budget: number;
  trained: number;
  expected: number;
  spent: number;
  remaining: number;
  avg_cost: number;
  coverage_pct: number;
  demand: number;
  status: string;
  elapsed_ms: number;
  delta_expected: number;
  base_expected: number;
  methods: {
    id: string;
    name: string;
    trained: number;
    expected: number;
    spent: number;
    avg_cost: number;
    skill_fit_pct: number | null;
    status: string;
    elapsed_ms: number;
    utilization_pct: number;
    gap: number | null;
  }[];
  sectors: {
    id: string;
    name: string;
    skill: string;
    base_demand: number;
    demand: number;
    trained: number;
    expected: number;
    shortage: number;
    priority: string;
  }[];
  regions: (Area & {
    population: number;
    demand: number;
    trained: number;
    expected: number;
    access_pct: number;
  })[];
  courses: {
    id: string;
    name: string;
    skill: string;
    seats: number;
    capacity: number;
    cost: number;
    weeks: number;
    provider: string;
  }[];
};
export const education = [
  "THCS",
  "THPT",
  "Trung cấp",
  "Cao đẳng",
  "Đại học",
  "Sau đại học",
];
export const empty: Profile = {
  education: "",
  occupation: "",
  experience: "",
  skills: [],
  certificates: [],
  salary: 0,
  area: "",
  availability: "",
  budget: 0,
  interests: "",
  completed: [],
  target: "",
};
export const number = (n: number) =>
  n.toLocaleString("vi-VN", { maximumFractionDigits: 2 });
export const money = (n: number) => number(n) + " ₫";
export const list = (v: string) => [
  ...new Set(
    v
      .split(/[,;\n]/)
      .map((t) => t.trim())
      .filter(Boolean),
  ),
];
export const roles = {
  worker: ["Người lao động", "Worker"],
  student: ["Sinh viên", "Student"],
  employer: ["Doanh nghiệp", "Employer"],
  school: ["Nhà trường", "School"],
  admin: ["Quản lý đô thị", "City manager"],
} as const;
export const personal = (r?: Role) => r === "worker" || r === "student";
