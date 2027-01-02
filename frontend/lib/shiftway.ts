import { empty, type Recommendation } from "./types";

export const example = {
  ...empty,
  occupation: "Làm nông",
  skills: ["Quản lý vật tư", "Vận hành thiết bị"],
  education: "THPT",
  area: "Lộc An – Bình Sơn",
  interests: "Kho vận",
  budget: 3500000,
  target: "J01",
};
export const params = (job: Recommendation) => ({
  lesson: 1080,
  duration: 120,
  start: 840,
  end: 1320,
  delay: 30,
  shuttle: 30,
  walk: 8,
  buffer: 10,
  fare: 12000,
  service: true,
  transfer: 5,
  holiday: false,
  conflict: false,
  budget: 16000000,
  seats: 8,
  bus: 5,
  cap: 6,
  tuition: job.plan.weeks && Number.isFinite(job.plan.cost) ? Math.max(0, Math.trunc(job.plan.cost)) : 0,
  weeks: job.plan.weeks,
});
export type Params = ReturnType<typeof params>;
export type Leg = {
  start: number;
  end: number;
  out: number[] | null;
  back: number[] | null;
  reason: string;
};
type Group = { total: number; eligible: number; selected: number };
export type Allocation = {
  spent: number;
  zones: (Group & { zone: 0 | 1 })[];
  support_groups: (Group & { share: number })[];
  method: string;
  total: number;
  trained: number;
  reachable: number;
  eligible: number;
  both: number;
  status: string;
  remaining: number;
  average: number | null;
  excluded: Record<string, number>;
  ms: number;
  ids: number[];
};
export type Schedule = {
  min_shuttle: number | null;
  blocked: number[];
  key: string;
  lesson: Leg;
  work: Leg;
  methods: Allocation[];
};
export function clock(m: number) {
  const d = Math.floor(m / 1440),
    local = m - d * 1440;
  return (
    [Math.floor(local / 60), local % 60]
      .map((n) => String(n).padStart(2, "0"))
      .join(":") + (d === 0 ? "" : d < 0 ? " (−1)" : " (+" + d + ")")
  );
}

export const defaults = (job: Recommendation, reserve: number) => ({
  current: 6000000,
  expected: Number.isFinite(job.salary) ? job.salary : null,
  lost: 1500000,
  grant: 0,
  other: 0,
  certCost: 0,
  waitMonths: 0,
  living: 4000000,
  reserve,
});
export type Cash = {
  current: number;
  expected: number | null;
  lost: number;
  grant: number;
  other: number;
  certCost?: number;
  waitMonths?: number;
  living: number;
  reserve: number;
};
export function income(s: Params, c: Cash, pct: number) {
  const months = (s.weeks * 12) / 52,
    training = s.fare * 6 * s.weeks,
    travel = s.fare * 44;
  const tuition = s.weeks ? s.tuition : 0;
  const certCost = Math.max(0, c.certCost ?? 0);
  const waitMonths = Math.max(0, c.waitMonths ?? 0);
  const upfront = tuition + certCost + c.other + training;
  const loss = Math.round(Math.min(c.current, c.lost) * months);
  const waitLoss = Math.round(Math.min(c.current, c.lost) * waitMonths);
  const gross = upfront + loss + waitLoss,
    cost = Math.max(0, gross - c.grant);
  const salary = c.expected === null ? null : Math.round((c.expected * pct) / 100);
  const monthly = salary === null ? null : salary - travel - c.current;
  // Living expenses are a cash-flow check, never a second transition charge.
  const available = c.reserve + Math.min(c.grant, gross) - upfront;
  const balance =
    available +
    Math.round((c.current - c.living) * (months + waitMonths)) -
    loss -
    waitLoss;
  const rawPayback =
    monthly !== null && monthly > 0 ? Math.ceil(cost / monthly) + waitMonths : null;
  return {
    gross,
    tuition,
    certCost,
    waitMonths,
    waitLoss,
    grant: Math.min(c.grant, gross),
    salary,
    afterLiving: salary === null ? null : salary - travel - c.living,
    cost,
    monthly,
    loss,
    training,
    travel,
    gap: Math.max(0, -Math.min(available, balance)),
    payback: rawPayback,
  };
}

export function cashflowComparison(
  s: Params,
  c: Cash,
  pct: number,
  horizon = 12,
) {
  const r = income(s, c, pct);
  const studyMonths = Math.max(0, Math.round((s.weeks * 12) / 52));
  const wait = Math.max(0, c.waitMonths ?? 0);
  const points: { month: number; stay: number; switchNet: number; delta: number }[] = [];
  for (let m = 0; m <= horizon; m++) {
    const stay = c.current * m;
    const workMonths = Math.max(0, m - wait);
    // Month zero is the end of training. Lost income during the waiting
    // period accrues once per month, only until the first working month.
    const unreachedLoss = Math.min(c.current, c.lost) * Math.max(0, wait - m);
    const delta = -r.cost + unreachedLoss + (r.monthly ?? 0) * workMonths;
    const switchNet = stay + delta;
    points.push({ month: m, stay, switchNet, delta });
  }
  return { points, summary: r, studyMonths };
}

export function minGrantForZeroGap(s: Params, c: Cash) {
  const base = income(s, c, 100);
  if (base.gap === 0) return 0;
  // Minimum additional one-time grant to cover shortfall, bounded by remaining gross cost.
  const maxUseful = Math.max(0, base.gross - base.grant);
  return base.gap <= maxUseful ? base.gap : null;
}
