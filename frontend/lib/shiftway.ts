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
  tuition: job.plan.weeks ? job.plan.cost : 0,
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
export type Allocation = {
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
  living: 4000000,
  reserve,
});
export type Cash = ReturnType<typeof defaults>;
export function income(s: Params, c: Cash, pct: number) {
  const months = (s.weeks * 12) / 52,
    training = s.fare * 6 * s.weeks,
    travel = s.fare * 44;
  const tuition = s.weeks ? s.tuition : 0;
  const upfront = tuition + c.other + training;
  const loss = Math.round(Math.min(c.current, c.lost) * months);
  const gross = upfront + loss,
    cost = Math.max(0, gross - c.grant);
  const salary = c.expected === null ? null : Math.round((c.expected * pct) / 100);
  const monthly = salary === null ? null : salary - travel - c.current;
  // Living expenses are a cash-flow check, never a second transition charge.
  const available = c.reserve + Math.min(c.grant, gross) - upfront;
  const balance =
    available + Math.round((c.current - c.living) * months) - loss;
  return {
    gross,
    tuition,
    grant: Math.min(c.grant, gross),
    salary,
    afterLiving: salary === null ? null : salary - travel - c.living,
    cost,
    monthly,
    loss,
    training,
    travel,
    gap: Math.max(0, -Math.min(available, balance)),
    payback: monthly !== null && monthly > 0 ? Math.ceil(cost / monthly) : null,
  };
}
