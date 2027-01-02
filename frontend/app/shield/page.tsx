"use client";

import { Fragment, useState } from "react";
import {
  AlertOctagon,
  AlertTriangle,
  ExternalLink,
  Flag,
  Info,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { Heading } from "@/components/common";
import { Button } from "@/components/ui/button";
import { useApp } from "@/lib/client";
import { OFFICIAL_CHANNELS } from "@/lib/data/dongnai-ecosystem";
import {
  analyzeJobNotice,
  SHIELD_SAMPLES,
  type ShieldHighlight,
} from "@/lib/engines/shield-engine";
import { useTerraWingStore } from "@/lib/store";

function HighlightedNotice({
  text,
  highlights,
}: {
  text: string;
  highlights: ShieldHighlight[];
}) {
  if (!text.trim()) return null;
  if (!highlights.length) {
    return (
      <div className="shield-highlight-box" data-testid="shield-highlighted-text">
        {text}
      </div>
    );
  }

  const chunks: Array<React.ReactNode> = [];
  let cursor = 0;
  highlights.forEach((h, i) => {
    if (h.start > cursor) {
      chunks.push(<Fragment key={`t-${i}`}>{text.slice(cursor, h.start)}</Fragment>);
    }
    chunks.push(
      <mark
        key={`m-${i}`}
        className={h.severity === "high" ? "trap-mark" : "trap-mark-medium"}
        title={`${h.label}: ${h.reason}`}
      >
        {text.slice(h.start, h.end)}
      </mark>,
    );
    cursor = h.end;
  });
  if (cursor < text.length) {
    chunks.push(<Fragment key="tail">{text.slice(cursor)}</Fragment>);
  }

  return (
    <div className="shield-highlight-box" data-testid="shield-highlighted-text">
      {chunks}
    </div>
  );
}

export default function ShieldPage() {
  const { t, notice } = useApp();
  const { state, addScamReport } = useTerraWingStore();

  const [text, setText] = useState(SHIELD_SAMPLES.scam.text);
  const [url, setUrl] = useState(SHIELD_SAMPLES.scam.url);
  const [reportChannel, setReportChannel] = useState("Nhóm Facebook / Zalo");
  const [reportExcerpt, setReportExcerpt] = useState("");

  const assessment = analyzeJobNotice(text, url);

  const loadSample = (key: keyof typeof SHIELD_SAMPLES) => {
    const sample = SHIELD_SAMPLES[key];
    setText(sample.text);
    setUrl(sample.url);
  };

  const handleCommunityReport = async (e: React.FormEvent) => {
    e.preventDefault();
    const content = (reportExcerpt.trim() || text.trim()).slice(0, 480);
    if (!content) return;
    await addScamReport(reportChannel, content);
    setReportExcerpt("");
    notice(
      t(
        "Đã ghi nhận báo cáo vào hàng chờ kiểm duyệt (SĐT, email và số định danh đã được tự động ẩn).",
        "Report submitted to moderation queue with personal contact info redacted.",
      ),
    );
  };

  const levelMeta =
    assessment.level === "high"
      ? {
          title: t("Rủi ro cao — Không chuyển tiền, không gửi mã OTP", "High Risk — Do not pay or share OTP"),
          cls: "risk-banner risk-scam",
          icon: <AlertOctagon size={22} />,
        }
      : assessment.level === "verify"
        ? {
            title: t("Cần xác minh — Kiểm tra thêm trên kênh chính thống", "Needs Verification — Check official channels"),
            cls: "risk-banner risk-verify",
            icon: <AlertTriangle size={22} />,
          }
        : {
            title: t("Chưa phát hiện dấu hiệu nổi bật (vẫn cần tự xác minh)", "No Prominent Risk Signals Detected (Verify Independently)"),
            cls: "risk-banner risk-safe",
            icon: <ShieldCheck size={22} />,
          };

  return (
    <div className="stack">
      <Heading
        badge="TerraWing Shield"
        title={t(
          "Kiểm tra tin tuyển dụng & Phòng tránh lừa đảo việc làm",
          "Recruitment Notice Safety Check (TerraWing Shield)",
        )}
        lead={t(
          "Dán tin từ Facebook, Zalo, TikTok để phát hiện dấu hiệu thu cọc, phí đồng phục, chạy suất, OTP hoặc mạo danh thương hiệu. Xử lý đúng câu phủ định và không tự ý kết luận an toàn tuyệt đối.",
          "Scan recruitment ads for deposit traps, OTP requests, and impersonation with negation awareness and honest 3-level guidance.",
        )}
      />

      <div className="grid2">
        <section className="panel stack">
          <h2>{t("Dán nội dung tin tuyển dụng hoặc thử 3 mẫu", "Paste Notice or Try 3 Samples")}</h2>

          <div className="row" role="group" aria-label="3 tin mẫu kiểm tra">
            <Button size="sm" variant="outline" onClick={() => loadSample("scam")}>
              <ShieldAlert size={15} />
              {t(SHIELD_SAMPLES.scam.label, SHIELD_SAMPLES.scam.enLabel)}
            </Button>
            <Button size="sm" variant="outline" onClick={() => loadSample("verify")}>
              <AlertTriangle size={15} />
              {t(SHIELD_SAMPLES.verify.label, SHIELD_SAMPLES.verify.enLabel)}
            </Button>
            <Button size="sm" variant="outline" onClick={() => loadSample("safe")}>
              <ShieldCheck size={15} />
              {t(SHIELD_SAMPLES.safe.label, SHIELD_SAMPLES.safe.enLabel)}
            </Button>
          </div>

          <label>
            {t("Nội dung tin tuyển dụng", "Job notice content")}
            <textarea
              rows={6}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={t("Dán nguyên văn tin tuyển dụng vào đây…", "Paste job notice text…")}
            />
          </label>

          <label>
            {t("Đường dẫn đính kèm (chỉ kiểm tra cấu trúc tên miền, không tự mở link)", "Attached URL (domain check only)")}
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://vieclamdongnai.gov.vn/..."
            />
          </label>

          <div className="note" style={{ fontSize: "0.83rem" }}>
            <Info size={14} style={{ display: "inline", marginRight: 5 }} />
            {assessment.urlInspectionNote}
          </div>
        </section>

        <section className="panel stack">
          <div className={levelMeta.cls} role="status">
            <div className="between">
              <div className="row" style={{ gap: 8 }}>
                {levelMeta.icon}
                <strong style={{ color: "inherit" }}>{levelMeta.title}</strong>
              </div>
              <span className="tag" style={{ fontWeight: 800 }}>
                {assessment.score}/100
              </span>
            </div>
            <p style={{ color: "inherit", fontSize: "0.9rem" }}>
              {assessment.summary}
            </p>
          </div>

          <div className="stack" style={{ gap: 8 }}>
            <h3>
              {t(
                `Đoạn văn đã phân tích (${assessment.highlights.length} cụm từ cần chú ý)`,
                `Analyzed Text (${assessment.highlights.length} flagged phrases)`,
              )}
            </h3>
            <HighlightedNotice text={text} highlights={assessment.highlights} />
          </div>

          {assessment.reasons.length > 0 && (
            <div className="callout">
              <h3>{t("Lý do đánh dấu", "Flag Explanations")}</h3>
              <ul className="plain-list">
                {assessment.reasons.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>

      <div className="grid2">
        <section className="panel stack">
          <h2>{t("Kênh tuyển dụng chính thống tại Đồng Nai", "Verified Official Channels")}</h2>
          <div className="stack" style={{ gap: 10 }}>
            {OFFICIAL_CHANNELS.map((ch) => (
              <div key={ch.domain} className="callout">
                <div className="between">
                  <strong>{ch.name}</strong>
                  <a href={ch.url} target="_blank" rel="noreferrer" className="link">
                    {ch.domain} <ExternalLink size={14} />
                  </a>
                </div>
                <small>{ch.role}</small>
              </div>
            ))}
          </div>
        </section>

        <section className="panel stack">
          <h2>
            <Flag size={19} style={{ display: "inline", marginRight: 6 }} />
            {t("Gửi báo cáo cảnh báo cộng đồng (Có kiểm duyệt & ẩn thông tin cá nhân)", "Community Scam Report (Moderated & PII-Redacted)")}
          </h2>
          <small>
            {t(
              "Mọi số điện thoại, email và số định danh sẽ được tự động che trước khi lưu. Báo cáo ở trạng thái chờ kiểm duyệt trước khi hiển thị công khai.",
              "Phone numbers, emails, and IDs are automatically redacted. Reports require moderation before public display.",
            )}
          </small>

          <form className="stack" onSubmit={handleCommunityReport}>
            <label>
              {t("Nơi gặp tin đáng ngờ", "Source channel")}
              <input
                type="text"
                value={reportChannel}
                onChange={(e) => setReportChannel(e.target.value)}
              />
            </label>
            <label>
              {t("Mô tả thủ đoạn (không nhập tên cá nhân thật)", "Describe tactic (avoid real names)")}
              <textarea
                rows={3}
                value={reportExcerpt}
                onChange={(e) => setReportExcerpt(e.target.value)}
                placeholder="VD: Yêu cầu đặt cọc 1 triệu qua nhóm Telegram…"
              />
            </label>
            <Button type="submit" size="sm">
              <Flag size={15} />
              {t("Gửi vào hàng chờ kiểm duyệt", "Submit for Moderation")}
            </Button>
          </form>

          {state.pendingScamReports.length > 0 && (
            <div className="note">
              {t(
                `Hiện có ${state.pendingScamReports.length} báo cáo đang chờ kiểm duyệt (có thể duyệt tại Cổng Doanh nghiệp hoặc Cơ quan quản lý).`,
                `${state.pendingScamReports.length} report(s) pending moderation.`,
              )}
            </div>
          )}

          <h3>{t("Cảnh báo đã kiểm duyệt", "Approved Community Warnings")} ({state.scamReports.length})</h3>
          <div className="stack" style={{ gap: 8 }}>
            {state.scamReports.map((rep) => (
              <div key={rep.id} className="callout">
                <div className="between">
                  <strong>{rep.sourceChannel}</strong>
                  <span className="tag warn">{rep.score}/100 · {rep.reportedAt}</span>
                </div>
                <p style={{ fontSize: "0.86rem" }}>{rep.excerpt}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
