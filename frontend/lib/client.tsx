"use client";
import { createContext, useContext } from "react";

export async function api<T>(
  path: string,
  body?: unknown,
  method = body ? "POST" : "GET",
  signal?: AbortSignal,
): Promise<T> {
  const multipart = body instanceof FormData;
  const timeout = AbortSignal.timeout(12_000);
  const response = await fetch("/api/" + path, {
    method,
    cache: "no-store",
    credentials: "same-origin",
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    body: multipart ? body : body !== undefined ? JSON.stringify(body) : undefined,
    headers: body && !multipart ? { "Content-Type": "application/json" } : {},
  }).catch((e) => {
    if (signal?.aborted) throw e;
    throw Error("Không kết nối được máy chủ cục bộ — hệ thống đang dùng chế độ dữ liệu tức thì.");
  });
  const data = await response.json().catch(() => {
    throw Error("Máy chủ chưa sẵn sàng.");
  });
  if (!response.ok) {
    throw Error(
      typeof data?.detail === "string"
        ? data.detail
        : "Không thể xử lý yêu cầu từ máy chủ.",
    );
  }
  return data;
}

export type Translate = (vi: string, en: string) => string;

export const AppContext = createContext<{
  t: Translate;
  en: boolean;
  notice: (m: string) => void;
  openTransparency: () => void;
}>({
  t: (v) => v,
  en: false,
  notice: () => {},
  openTransparency: () => {},
});

export const useApp = () => useContext(AppContext);
