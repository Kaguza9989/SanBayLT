// The public API has no account endpoints.
export function localDemo(role: string): never {
  throw new Error(`Local demo only (${role})`);
}
