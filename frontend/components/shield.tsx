"use client";
import { useRef, useState } from "react";
import {
  ArrowUpRight,
  FileCheck2,
  ScanLine,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { api, useApp, useData } from "@/lib/client";
import { Heading, Loading, Upload } from "./common";
import { Button } from "./ui/button";
type Sample = { text: string; original: string; url: string };
type Report = {
  status: "match" | "mismatch" | "unknown" | "risk";
  findings: { label: string; excerpt: string; expected: string }[];
  reference: { title: string; text: string; url: string } | null;
  risk_score?: number;
  score_rule?: string;
};
export function Shield({ demo = false }: { demo?: boolean }) {
  const { data, error } = useData<Sample>("shield/sample");
  return data ? (
    <Review sample={data} demo={demo} />
  ) : (
    <Loading error={error} />
  );
}
function Review({ sample, demo }: { sample: Sample; demo: boolean }) {
  const result = useRef<HTMLElement>(null);
  const { t, notice } = useApp();
  const [text, write] = useState(demo ? sample.text : ""),
    [url, set] = useState(""),
    [report, show] = useState<Report>(),
    [busy, wait] = useState(false);
  const status = {
    match: t("Thông tin đối chiếu trùng khớp", "Matches the reference"),
    mismatch: t("Có thông tin không trùng khớp", "Differences found"),
    risk: t("Có dấu hiệu rủi ro", "Risk indicators found"),
    unknown: t("Chưa đủ dữ liệu xác minh", "Insufficient evidence"),
  };
  const input = (v: string) => {
    write(v);
    show(undefined);
  };
  const fillExample = (v: string) => {
    input(v);
    set("");
  };
  async function check() {
    wait(true);
    try {
      show(await api<Report>(demo ? "demo/shield" : "shield", { text, url }));
      requestAnimationFrame(() => {
        result.current?.focus({ preventScroll: true });
        if (window.innerWidth <= 920)
          result.current?.scrollIntoView({ block: "start" });
      });
    } catch (e) {
      notice((e as Error).message);
    } finally {
      wait(false);
    }
  }
  const terms = [
    ...new Set(report?.findings.map((f) => f.excerpt).filter(Boolean)),
  ].sort((a, b) => b.length - a.length);
  function highlight(original: string) {
    let v = original;
    const out: React.ReactNode[] = [];
    let count = 0;
    while (v && count++ < 250) {
      const match = terms
        .map((s) => ({ s, i: v.indexOf(s) }))
        .filter((x) => x.i >= 0)
        .sort((a, b) => a.i - b.i)[0];
      if (!match) break;
      out.push(
        v.slice(0, match.i),
        <mark key={count} className="warn font-semibold">
          {match.s}
        </mark>,
      );
      v = v.slice(match.i + match.s.length);
    }
    return [...out, v];
  }
  return (
    <>
      {!demo && (
        <Heading
          title="TerraWing Shield"
          lead={t(
            "Kiểm tra nội dung tuyển dụng trước khi chia sẻ thông tin hoặc nộp hồ sơ.",
            "Check recruitment notices before sharing your information.",
          )}
        />
      )}
      <div className="grid2">
        <section className="panel stack">
          <div className="row">
            <ScanLine color="var(--blue)" />
            <h2>{t("Tin cần kiểm tra", "Check a notice")}</h2>
          </div>
          <div className="row">
            <Button
              disabled={busy}
              size="sm"
              variant="outline"
              onClick={() => fillExample(sample.text)}
            >
              {t("Mẫu đã chỉnh sửa", "Altered example")}
            </Button>
            <Button
              disabled={busy}
              size="sm"
              variant="outline"
              onClick={() => fillExample(sample.original)}
            >
              {t("Mẫu gốc", "Original example")}
            </Button>
          </div>
          <label>
            {t("Nội dung tuyển dụng", "Job notice")}
            <textarea
              className="min-h-48"
              disabled={busy}
              value={text}
              maxLength={20000}
              placeholder={t(
                "Dán thông báo tuyển dụng ở đây…",
                "Paste the job notice here…",
              )}
              onChange={(e) => input(e.target.value)}
            />
          </label>
          <label>
            {t("Đường dẫn nếu có", "Optional link")}
            <input
              value={url}
              disabled={busy}
              maxLength={2048}
              placeholder="https://…"
              onChange={(e) => {
                set(e.target.value);
                show(undefined);
              }}
            />
          </label>
          {process.env.NEXT_PUBLIC_SAMPLE !== "1" && !demo && (
            <Upload<{ text: string }> done={(v) => input(v.text)} />
          )}
          <small>
            {process.env.NEXT_PUBLIC_SAMPLE === "1"
              ? t(
                  "Máy chủ đối chiếu văn bản và đường dẫn mẫu, không mở URL. Không nhập thông tin cá nhân.",
                  "The server checks sample text and links without opening URLs. Do not enter personal information.",
                )
              : t(
                  "Kiểm tra tại máy, không truy cập URL đã nhập. Chỉ dùng ảnh PNG, JPG hoặc PDF tối đa 5 MB và không chứa dữ liệu nhạy cảm.",
                  "Local checks only. URLs are never opened. Use PNG, JPEG or PDF up to 5 MB, without sensitive information.",
                )}
          </small>
          <Button
            size="lg"
            disabled={busy || !(text.trim() || url.trim())}
            onClick={check}
          >
            <ShieldCheck />
            {busy
              ? t("Đang đối chiếu…", "Checking…")
              : t("Kiểm tra tin", "Check notice")}
          </Button>
        </section>
        <section
          className="panel stack shield-report"
          ref={result}
          tabIndex={-1}
          aria-live="polite"
          aria-busy={busy}
        >
          {!report ? (
            <>
              <span className="art" style={{ backgroundPosition: "100% 0" }} />
              <h2>
                {t(
                  "TerraWing Shield đối chiếu gì?",
                  "What does TerraWing Shield check?",
                )}
              </h2>
              <p>
                {t(
                  "Đối chiếu mức lương, yêu cầu học vấn, hạn nộp và liên hệ khi có nguồn tham chiếu. Tìm dấu hiệu yêu cầu chuyển tiền, đặt cọc hoặc cung cấp mã OTP.",
                  "Checks pay, education, deadlines and contacts against known sources. Flags suspicious deposits, transfers and requests for one-time passwords.",
                )}
              </p>
              <p className="note">
                {demo
                  ? t(
                      "Bản trình diễn chỉ đối chiếu mẫu giả lập AL-027.",
                      "The presentation only uses the fictional AL-027 reference.",
                    )
                  : t(
                      "Nguồn hiện có gồm mẫu giả lập AL-027 và một thông báo VIAGS đã hết hạn dành cho nghiên cứu.",
                      "References include the simulated AL-027 example and one expired VIAGS notice for research.",
                    )}
              </p>
            </>
          ) : (
            <>
              <div className="between" style={{ gap: 8 }}>
                <div className="row">
                  {report.status === "match" ? (
                    <FileCheck2 color="var(--green)" />
                  ) : (
                    <ShieldAlert color="var(--orange)" />
                  )}
                  <h2>{status[report.status]}</h2>
                </div>
                {typeof report.risk_score === "number" && (
                  <span
                    className={
                      report.risk_score >= 45
                        ? "tag warn"
                        : report.risk_score === 0
                          ? "tag ok"
                          : "tag"
                    }
                  >
                    {t("Chỉ báo quy tắc:", "Rule indicator:")}{" "}
                    <b>{report.risk_score}/100</b>
                  </span>
                )}
              </div>
              {report.score_rule && <small>{report.score_rule}</small>}
              <p className="whitespace-pre-wrap excerpt">
                {highlight(text)} {highlight(url)}
              </p>
              {report.findings.map((f, i) => (
                <div className="alert" key={i}>
                  <b>{f.label}</b> · {f.excerpt}
                  <br />
                  {f.expected}
                </div>
              ))}
              {report.reference && (
                <div className="stack reference">
                  <h3>{t("Nguồn đối chiếu", "Reference source")}</h3>
                  {demo ? (
                    <strong>{report.reference.title}</strong>
                  ) : (
                    <a
                      className="link"
                      target="_blank"
                      rel="noreferrer"
                      href={report.reference.url}
                    >
                      {report.reference.title}
                      <ArrowUpRight size={17} />
                    </a>
                  )}
                  <p>{report.reference.text}</p>
                </div>
              )}
            </>
          )}
          <hr />
          <small>
            {t(
              "Kết quả chỉ hỗ trợ kiểm tra. Hãy liên hệ trực tiếp đơn vị qua kênh chính thức trước khi quyết định.",
              "This check is advisory. Confirm details through the official employer channel.",
            )}
          </small>
        </section>
      </div>
    </>
  );
}
