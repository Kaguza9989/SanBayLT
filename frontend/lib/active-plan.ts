import type { Trial } from "./decision";
import type { Profile, Result } from "./types";

// Temporary transfer within client-side navigation only. Never persist CV data.
export type Plan = { profile: Profile; result: Result; rejected: string[]; fromQuick?: boolean; trial?: Trial };
let current: Plan | null = null;
const listeners = new Set<() => void>();

export function subscribePlan(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function readPlan() {
  return current;
}

export function setPlan(plan: Plan | null) {
  if (typeof window === "undefined") return;
  current = plan;
  for (const listener of listeners) listener();
}
