"use client";
import { useState, useEffect, createContext, useContext } from "react";
import type { User, Catalog, Profile } from "./types";
const presentation = new Set([
  "catalog?demo=true",
  "infer",
  "demo/match",
  "simulate",
  "shiftway",
  "shield/sample",
  "demo/shield",
]);
export async function api<T>(
  path: string,
  body?: unknown,
  method = body ? "POST" : "GET",
  signal?: AbortSignal,
): Promise<T> {
  const demo = window.location.pathname.replace(/\/+$/, "") === "/demo";
  if (demo && !presentation.has(path))
    throw Error("Chức năng này nằm ngoài bản trình diễn.");
  const multipart = body instanceof FormData;
  if (process.env.NEXT_PUBLIC_SAMPLE === "1") {
    if (multipart) throw Error("Tải hồ sơ chỉ có trên bản cục bộ.");
    if (path === "me") return null as T;
  }
  const timeout = AbortSignal.timeout(35_000);
  const response = await fetch("/api/" + path, {
    method,
    cache: "no-store",
    credentials: demo ? "omit" : "same-origin",
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    body: multipart ? body : JSON.stringify(body),
    headers: body && !multipart ? { "Content-Type": "application/json" } : {},
  }).catch((e) => {
    if (signal?.aborted) throw e;
    throw Error(
      timeout.aborted
        ? "Máy chủ phản hồi quá lâu. Hãy thử lại."
        : "Mất kết nối với TerraWing. Kiểm tra kết nối rồi thử lại.",
    );
  });
  const data = await response.json().catch(() => {
    throw Error("Máy chủ chưa sẵn sàng. Hãy thử lại.");
  });
  if (!response.ok || (data === null && path !== "me"))
    throw Error(
      typeof data?.detail === "string"
        ? data.detail
        : "Vui lòng kiểm tra thông tin đã nhập.",
    );
  if (
    path.startsWith("catalog") &&
    !["areas", "skills", "places", "jobs", "courses", "sectors"].every((k) =>
      Array.isArray(data[k]),
    )
  ) {
    throw Error("Danh mục không đầy đủ. Vui lòng thử lại.");
  }
  return data;
}
export type Translate = (vi: string, en: string) => string;
export const AppContext = createContext<{
  t: Translate;
  en: boolean;
  user: User | null;
  loading: boolean;
  setUser: (v: User | null) => void;
  login: (register?: boolean, draft?: Profile) => void;
  notice: (m: string) => void;
}>({
  t: (v) => v,
  en: false,
  user: null,
  loading: true,
  setUser: () => {},
  login: () => {},
  notice: () => {},
});
export const useApp = () => useContext(AppContext);
export function useData<T>(url: string, version = 0, keepPrevious = false) {
  const [state, set] = useState<{ key: string; data?: T; error?: string }>({
    key: "",
  });
  const key = url + ":" + version;
  useEffect(() => {
    if (!url) return;
    const ac = new AbortController();
    api<T>(url, undefined, "GET", ac.signal)
      .then((data) => {
        if (!ac.signal.aborted) set({ key, data });
      })
      .catch((e) => {
        if (!ac.signal.aborted) set({ key, error: e.message });
      });
    return () => ac.abort();
  }, [url, key]);
  return state.key === key
    ? { ...state, pending: false }
    : {
        data: keepPrevious ? state.data : undefined,
        error: undefined,
        pending: true,
      };
}
export const useCatalog = (demo = false) =>
  useData<Catalog>("catalog" + (demo ? "?demo=true" : ""));
