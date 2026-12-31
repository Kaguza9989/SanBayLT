import type { Role } from "./types";

// The local seed data are fictitious. Omit this module from public releases.
export function localDemo(role: Role) {
  return { email: role + "@aerolink.test", password: "AeroLink!2026" };
}
