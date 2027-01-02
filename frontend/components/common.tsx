"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { Button } from "./ui/button";
import { useApp } from "@/lib/client";

export function Modal({
  title,
  close,
  wide = false,
  children,
}: {
  title: string;
  close: () => void;
  wide?: boolean;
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
          className={`modal panel stack${wide ? " modal-wide" : ""}`}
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

export function Heading({
  title,
  lead,
  badge,
  children,
}: {
  title: string;
  lead: string;
  badge?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="between heading">
      <div>
        {badge && <span className="eyebrow">{badge}</span>}
        <h1>{title}</h1>
        <p>{lead}</p>
      </div>
      {children}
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
  options: Array<string | { value: string; label: string }>;
  change: (v: string) => void;
  all?: string;
}) {
  return (
    <label>
      {label}
      <select value={value} onChange={(e) => change(e.target.value)}>
        {all !== undefined && <option value="">{all}</option>}
        {options.map((opt) => {
          const v = typeof opt === "string" ? opt : opt.value;
          const lbl = typeof opt === "string" ? opt : opt.label;
          return (
            <option key={v} value={v}>
              {lbl}
            </option>
          );
        })}
      </select>
    </label>
  );
}

export function Metric({
  label,
  value,
  hint,
  tone,
}: {
  label: string;
  value: React.ReactNode;
  hint?: string;
  tone?: "blue" | "green" | "orange";
}) {
  return (
    <div className={`metric${tone ? ` metric-${tone}` : ""}`}>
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
