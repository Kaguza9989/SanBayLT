"use client";
import { createContext, useContext, useSyncExternalStore } from "react";

export const SkipMotion = createContext(false);
const query = "(prefers-reduced-motion: reduce)";
function subscribe(notify: () => void) {
  const media = matchMedia(query);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}
export function useStill() {
  const skip = useContext(SkipMotion);
  const reduced = useSyncExternalStore(
    subscribe,
    () => matchMedia(query).matches,
    () => true,
  );
  return skip || reduced;
}
