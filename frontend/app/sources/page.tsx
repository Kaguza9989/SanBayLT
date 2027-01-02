"use client";

import { useState } from "react";
import {
  ClipboardList,
  Download,
  ExternalLink,
  Scale,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { Heading, Select } from "@/components/common";
import { Button } from "@/components/ui/button";
import { useApp } from "@/lib/client";
import {
  CAREER_ROLES,
  DATA_TYPE_LABELS,
  DONGNAI_OFFICIAL_HIGHLIGHTS,
  OFFICIAL_CHANNELS,
  POLICY_TIERS,
  SCHOOLS,
  SEED_COURSES,
  SEED_JOBS,
  SURVEY_META,
  type DataType,
} from "@/lib/data/dongnai-ecosystem";
import sourcesData from "@/lib/sources.json";
import dongnaiRecords from "@/lib/dongnai.json";

type SurveySummary = {
  fileName: string;
  count: number;
  byGroup: Record<string, number>;
  topBarriers: Record<string, number>;
  avgBudgetVnd: number | null;
};

function sanitizeCell(raw: string): string {
  const s = raw.trim().replace(/^"|"$/g, "");
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function parseAnonymizedSurveyCsv(text: string, fileName: string): SurveySummary {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) {
    return { fileName, count: 0, byGroup: {}, topBarriers: {}, avgBudgetVnd: null };
  }
  const headers = lines[0].split(",").map((h) => sanitizeCell(h).toLowerCase());
  const grpIdx = headers.findIndex((h) => /(nhom|group|doi_tuong)/i.test(h));
  const barIdx = headers.findIndex((h) => /(kho_khan|barrier|rao_can)/i.test(h));
  const budIdx = headers.findIndex((h) => /(ngan_sach|budget)/i.test(h));

  const byGroup: Record<string, number> = {};
  const topBarriers: Record<string, number> = {};
  const budgets: number[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(",").map(sanitizeCell);
    if (grpIdx >= 0 && cols[grpIdx]) {
      byGroup[cols[grpIdx]] = (byGroup[cols[grpIdx]] || 0) + 1;
    }
    if (barIdx >= 0 && cols[barIdx]) {
      for (const b of cols[barIdx].split("|").map((x) => x.trim()).filter(Boolean)) {
        topBarriers[b] = (topBarriers[b] || 0) + 1;
      }
    }
    if (budIdx >= 0 && cols[budIdx]) {
      const n = Number(cols[budIdx].replace(/[^\d]/g, ""));
      if (Number.isFinite(n) && n >= 0) budgets.push(n);
    }
  }

  return {
    fileName,
    count: lines.length - 1,
    byGroup,
    topBarriers,
    avgBudgetVnd: budgets.length
      ? Math.round(budgets.reduce((a, b) => a + b, 0) / budgets.length)
      : null,
  };
}

export default function SourcesPage() {
  const { t, notice, openTransparency } = useApp();
  const [typeFilter, setTypeFilter] = useState<string>("");
  const [surveySummary, setSurveySummary] = useState<SurveySummary | null>(null);

  const catalogEntries = [
    ...POLICY_TIERS.map((p) => ({
      name: `Chính sách: ${p.label}`,
      ...p.provenance,
    })),
    ...SCHOOLS.map((s) => ({
      name: `Cơ sở đào tạo: ${s.name}`,
      ...s.provenance,
    })),
    ...CAREER_ROLES.map((c) => ({
      name: `Nhóm nghề: ${c.title}`,
      ...c.provenance,
    })),
    ...SEED_COURSES.map((c) => ({
      name: `Khóa học: ${c.title}`,
      ...c.provenance,
    })),
    ...SEED_JOBS.map((j) => ({
      name: `Việc làm: ${j.title}`,
      ...j.provenance,
    })),
  ].filter((e) => !typeFilter || e.dataType === typeFilter);

  const downloadSurveyTemplate = () => {
    const csv =
      "\uFEFFma_an_danh,nhom_doi_tuong,nhu_cau_chuyen_nghe,kho_khan_chinh,ngan_sach_vnd\r\n" +
      "RS-001,Nong dan tai dinh cu,Kho van / Xe nang,Thieu thong tin khoa hoc|Chi phi hoc phi,3000000\r\n";
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "mau-nhap-khao-sat-an-danh-terrawing.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="stack">
      <Heading
        badge={t("Nguồn dữ liệu & Minh chứng nghiên cứu", "Data Provenance & Research")}
        title={t(
          "Hệ thống Truy xuất Nguồn dữ liệu, Văn bản Đồng Nai & Khảo sát",
          "Verified Data Sources, Dong Nai Policies & Field Survey Hub",
        )}
        lead={t(
          "Mọi bản ghi trên TerraWing đều được phân loại minh bạch thành 5 trạng thái: Đã xác minh, Tham khảo, Ước tính, Mô phỏng hoặc Hết hạn. Tuyệt đối không trộn lẫn dữ liệu giả lập thành dữ liệu thực tế.",
          "Every record is explicitly classified across 5 provenance states: Verified, Reference, Estimate, Simulated, or Expired.",
        )}
      >
        <Button size="sm" variant="outline" onClick={openTransparency}>
          <ShieldCheck size={15} />
          {t("Mở Minh bạch Thuật toán & Kiến trúc", "Open Tech Transparency")}
        </Button>
      </Heading>

      {/* Updated Administrative & Legal Verification Box */}
      <section className="panel stack">
        <h2>
          <Scale size={20} style={{ display: "inline", marginRight: 8 }} />
          1. Cập nhật cơ quan quản lý & đơn vị hành chính Đồng Nai (đối chiếu 02/01/2027)
        </h2>
        <div className="grid2">
          <div className="callout">
            <strong>Cơ quan quản lý lao động & đào tạo nghề hiện hành</strong>
            <p style={{ fontSize: "0.88rem" }}>
              {DONGNAI_OFFICIAL_HIGHLIGHTS.authorityCurrent}. Các văn bản cũ ban hành trước tháng 3/2025 ghi tên Sở LĐ-TB&XH nay được theo dõi tại đầu mối mới này.
            </p>
          </div>
          <div className="callout">
            <strong>Sắp xếp đơn vị hành chính quanh sân bay Long Thành</strong>
            <p style={{ fontSize: "0.88rem" }}>
              {DONGNAI_OFFICIAL_HIGHLIGHTS.adminReformNote} Tên địa danh quen thuộc (Khu TĐC Lộc An – Bình Sơn) vẫn được hiển thị song song để người dân dễ nhận biết.
            </p>
          </div>
        </div>
      </section>

      {/* Section 15: Honest Survey Evidence + Anonymous CSV Importer */}
      <section className="panel stack">
        <div className="between">
          <div>
            <h2>
              <ClipboardList size={20} style={{ display: "inline", marginRight: 8 }} />
              2. Minh chứng Khảo sát Thực địa & Trình nhập CSV ẩn danh
            </h2>
            <p>{SURVEY_META.statusNote}</p>
          </div>
          <div className="row">
            <a
              href={SURVEY_META.formUrl}
              target="_blank"
              rel="noreferrer"
              className="btn outline-btn small"
            >
              Mở biểu mẫu Google Forms <ExternalLink size={14} />
            </a>
            <Button size="sm" variant="outline" onClick={downloadSurveyTemplate}>
              <Download size={14} /> Tải file CSV mẫu
            </Button>
          </div>
        </div>

        <div className="metrics" style={{ boxShadow: "none" }}>
          <div className="metric">
            <span>Phản hồi xác minh hiện có trong kho</span>
            <strong>{surveySummary ? surveySummary.count : SURVEY_META.verifiedResponsesInRepo}</strong>
            <small>
              {surveySummary
                ? `Tổng hợp tạm từ tệp ${surveySummary.fileName} trên trình duyệt`
                : "Chưa nhập tệp khảo sát thực địa đã ẩn danh"}
            </small>
          </div>
          <div className="metric">
            <span>Ngân sách học nghề bình quân (nếu đã nhập)</span>
            <strong>
              {surveySummary?.avgBudgetVnd !== null && surveySummary?.avgBudgetVnd !== undefined
                ? `${surveySummary.avgBudgetVnd.toLocaleString("vi-VN")} ₫`
                : "Chưa có dữ liệu"}
            </strong>
            <small>Chỉ tính từ tệp CSV ẩn danh đội thi tải lên</small>
          </div>
          <div className="metric">
            <span>Giới hạn đại diện mẫu</span>
            <strong>Chưa đại diện toàn vùng</strong>
            <small>Không suy rộng phản hồi nhỏ thành tỷ lệ toàn huyện/tỉnh</small>
          </div>
        </div>

        <div className="callout">
          <label className="btn outline-btn medium upload" style={{ width: "fit-content" }}>
            <Upload size={16} />
            Nhập tệp CSV khảo sát đã ẩn danh để tổng hợp cục bộ (không tải lên máy chủ)
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (!file) return;
                const text = await file.text();
                const parsed = parseAnonymizedSurveyCsv(text, file.name);
                setSurveySummary(parsed);
                notice(`Đã đọc ${parsed.count} dòng từ tệp khảo sát ẩn danh ${file.name}.`);
              }}
            />
          </label>
          {surveySummary && (
            <div className="grid2" style={{ marginTop: 8 }}>
              <div>
                <strong>Phân bố nhóm đối tượng:</strong>
                <ul className="plain-list">
                  {Object.entries(surveySummary.byGroup).map(([k, v]) => (
                    <li key={k}>{k}: {v} phản hồi</li>
                  ))}
                </ul>
              </div>
              <div>
                <strong>Khó khăn phổ biến ghi nhận:</strong>
                <ul className="plain-list">
                  {Object.entries(surveySummary.topBarriers).map(([k, v]) => (
                    <li key={k}>{k}: {v} lượt nêu</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Filterable Provenance Matrix */}
      <section className="panel stack">
        <div className="between">
          <div>
            <h2>3. Bảng truy xuất nguồn toàn bộ dữ liệu hệ thống ({catalogEntries.length} mục)</h2>
            <small>Phân loại rõ 5 nhóm dữ liệu: Đã xác minh · Tham khảo · Ước tính · Mô phỏng · Hết hạn.</small>
          </div>
          <div style={{ minWidth: 220 }}>
            <Select
              label="Lọc theo loại dữ liệu"
              value={typeFilter}
              all="Tất cả 5 loại"
              options={(Object.keys(DATA_TYPE_LABELS) as DataType[]).map((k) => ({
                value: k,
                label: DATA_TYPE_LABELS[k].vi,
              }))}
              change={setTypeFilter}
            />
          </div>
        </div>

        <div className="table">
          <table>
            <thead>
              <tr>
                <th>Hạng mục</th>
                <th>Loại dữ liệu</th>
                <th>Đơn vị phát hành</th>
                <th>Kiểm tra / Hạn</th>
                <th>Trạng thái xác minh</th>
              </tr>
            </thead>
            <tbody>
              {catalogEntries.map((item, i) => {
                const badge = DATA_TYPE_LABELS[item.dataType];
                return (
                  <tr key={`${item.name}-${i}`}>
                    <td>
                      <a href={item.sourceUrl} target="_blank" rel="noreferrer" className="link">
                        {item.name} <ExternalLink size={12} />
                      </a>
                      <small style={{ display: "block" }}>{item.region}</small>
                    </td>
                    <td>
                      <span className={`tag ${badge.tone}`}>{badge.vi}</span>
                    </td>
                    <td>{item.publisher}</td>
                    <td>
                      <small>
                        Kiểm tra: {item.checkedAt}
                        {item.expiresAt ? ` · Hạn: ${item.expiresAt}` : ""}
                      </small>
                    </td>
                    <td><small>{item.verificationStatus}</small></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Official Channels + Historical Verification Log */}
      <section className="panel stack">
        <h2>4. Danh mục tài liệu lịch sử đã đối chiếu (không dùng tin hết hạn làm tin đang tuyển)</h2>
        <div className="row" style={{ gap: 8 }}>
          {OFFICIAL_CHANNELS.map((c) => (
            <a key={c.domain} href={c.url} target="_blank" rel="noreferrer" className="tag">
              {c.domain} ↗
            </a>
          ))}
        </div>
        <div className="table">
          <table>
            <thead>
              <tr>
                <th>Nguồn lịch sử / Khoa học</th>
                <th>Ngày đọc</th>
                <th>Trạng thái & Phạm vi</th>
              </tr>
            </thead>
            <tbody>
              {sourcesData.map((s) => (
                <tr key={s.url}>
                  <td>
                    <a href={s.url} target="_blank" rel="noreferrer" className="link">
                      {s.title} <ExternalLink size={12} />
                    </a>
                  </td>
                  <td>{s.retrieved}</td>
                  <td><small>{s.status}</small></td>
                </tr>
              ))}
              {dongnaiRecords.map((r) => (
                <tr key={r.id}>
                  <td>
                    <a href={r.url} target="_blank" rel="noreferrer" className="link">
                      [{r.id}] {r.title} — {r.provider} <ExternalLink size={12} />
                    </a>
                  </td>
                  <td>
                    <span className="tag warn">{r.status === "expired" ? "Hết hạn" : "Lịch sử"}</span>
                  </td>
                  <td><small>{r.location}. {r.conditions}</small></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
