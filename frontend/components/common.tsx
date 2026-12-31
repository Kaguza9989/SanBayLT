"use client";
import { Button } from "./ui/button";
import { useApp } from "@/lib/client";
import { AlertTriangle, ArrowRight, UploadCloud, X } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import { useState } from "react";
import { api } from "@/lib/client";
export function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: React.ReactNode;
}) {
  const { t } = useApp();
  return (
    <Dialog.Root
      open
      onOpenChange={(v) => {
        if (!v) close();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="overlay" />
        <Dialog.Content
          aria-describedby={undefined}
          className="modal panel stack"
        >
          <div className="between">
            <Dialog.Title asChild>
              <h2>{title}</h2>
            </Dialog.Title>
            <Dialog.Close asChild>
              <Button
                size="icon"
                variant="ghost"
                aria-label={t("Đóng", "Close")}
              >
                <X />
              </Button>
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
export function Loading({ error }: { error?: string }) {
  const { t } = useApp();
  return error ? (
    <div className="alert" role="alert">
      <AlertTriangle />
      {error}{" "}
      <button onClick={() => location.reload()}>{t("Thử lại", "Retry")}</button>
    </div>
  ) : (
    <div
      className="skeleton"
      role="status"
      aria-label={t("Đang tải", "Loading")}
    />
  );
}
export function Heading({
  title,
  lead,
  children,
}: {
  title: string;
  lead: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="between heading">
      <div>
        <h1>{title}</h1>
        <p>{lead}</p>
      </div>
      {children}
    </div>
  );
}
export function Gate() {
  const { login, t, loading, user } = useApp();
  return loading ? (
    <Loading />
  ) : (
    <div className="panel stack">
      <h2>
        {user
          ? t("Tài khoản không có quyền truy cập", "Access restricted")
          : t("Đăng nhập để tiếp tục", "Sign in to continue")}
      </h2>
      <Button onClick={() => login()}>
        {t("Đăng nhập", "Sign in")} <ArrowRight />
      </Button>
    </div>
  );
}
export function Select({
  label,
  value,
  options,
  change,
  all,
}: {
  label: string;
  value: string;
  options: string[];
  change: (v: string) => void;
  all?: string;
}) {
  return (
    <label>
      {label}
      <select value={value} onChange={(e) => change(e.target.value)}>
        {all !== undefined && <option value="">{all}</option>}
        {options.map((v) => (
          <option key={v}>{v}</option>
        ))}
      </select>
    </label>
  );
}
export function Upload<T>({
  cv,
  done,
}: {
  cv?: boolean;
  done: (d: T) => void;
}) {
  const { t, notice } = useApp(),
    [busy, set] = useState(false);
  return (
    <label className="btn outline-btn medium upload">
      <UploadCloud />
      {busy
        ? t("Đang đọc…", "Reading…")
        : cv
          ? t("Nhập CV PDF, DOCX", "Import PDF, DOCX")
          : t("Tải ảnh hoặc PDF", "Upload photo or PDF")}
      <input
        type="file"
        disabled={busy}
        accept={cv ? ".pdf,.docx" : ".png,.jpg,.jpeg,.pdf"}
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (!f) return;
          if (f.size > 5242880)
            return notice(t("Tệp vượt quá 5 MB", "File exceeds 5 MB"));
          set(true);
          const data = new FormData();
          data.append("file", f);
          try {
            done(await api<T>(cv ? "cv" : "ocr", data));
          } catch (e) {
            notice((e as Error).message);
          } finally {
            set(false);
          }
        }}
      />
    </label>
  );
}
export function Metric({
  label,
  value,
  hint,
}: {
  label: string;
  value: React.ReactNode;
  hint?: string;
}) {
  return (
    <div className="metric">
      <span>{label}</span>
      <strong
        key={
          typeof value === "string" || typeof value === "number"
            ? value
            : undefined
        }
      >
        {value}
      </strong>
      {hint && <small>{hint}</small>}
    </div>
  );
}
export function Tags({ items, tone = "" }: { items: string[]; tone?: string }) {
  return items.length ? (
    <div className="row tags">
      {[...new Set(items)].map((v) => (
        <span className={"tag " + tone} key={v}>
          {v}
        </span>
      ))}
    </div>
  ) : (
    <span>—</span>
  );
}
