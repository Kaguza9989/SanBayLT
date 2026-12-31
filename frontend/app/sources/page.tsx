"use client";
import { Center } from "./center";
import { useState } from "react";
import { ArrowUpRight, Database, BookOpenCheck } from "lucide-react";
import { useApp, useCatalog } from "@/lib/client";
import { Heading, Metric, Loading } from "@/components/common";
import { Pathway, Research } from "./research";
import LocalRecords from "./local-records";
import sources from "@/lib/sources.json";
export default function Sources() {
  const { t } = useApp();
  const { data, error } = useCatalog(true);
  const [query, set] = useState("");
  const matching = sources.filter((x) =>
    (x.title + x.url + x.status)
      .toLowerCase()
      .includes(query.toLowerCase().trim()),
  );
  return (
    <>
      <Heading
        title={t("Nguồn và phạm vi dữ liệu", "Sources and scope")}
        lead={t(
          "Dữ liệu mô phỏng được lưu riêng với tài liệu khảo cứu. Các nguồn công khai không xác nhận tin tuyển dụng hay mức phí trong bản thử nghiệm.",
          "The simulation is separate from the bibliography. Public sources do not endorse demo jobs, salaries or fees.",
        )}
      />
      <div className="stack">
        <nav className="row" aria-label="Đi đến minh chứng">
          <a className="link" href="#local">
            Hồ sơ nguồn ↓
          </a>
          <a className="link" href="#pathway">
            Chuyển nghề ↓
          </a>
          <a className="link" href="#research">
            Thực nghiệm và thí điểm ↓
          </a>
        </nav>
        <Center />
        <LocalRecords />
        <Pathway />
        <Research />
        <section className="panel stack">
          <div className="row">
            <Database color="var(--blue)" />
            <h2>{t("Danh mục gốc của bản trình diễn", "Base demo catalog")}</h2>
          </div>
          {data ? (
            <div className="metrics">
              <Metric
                label={t("Nghề mô phỏng", "Sample jobs")}
                value={data.jobs.length}
              />
              <Metric
                label={t("Kỹ năng", "Skills")}
                value={data.skills.length}
              />
              <Metric
                label={t("Khóa học giả lập", "Sample courses")}
                value={data.courses.length}
              />
              <Metric
                label={t("Nhóm ngành", "Sectors")}
                value={data.sectors.length}
              />
            </div>
          ) : (
            <Loading error={error} />
          )}
          <small>
            {t(
              "Bản tin và khóa học do tài khoản tổ chức thêm vào không làm thay đổi bộ mẫu này. Bản đồ dùng vị trí minh họa trên nền OpenStreetMap. Không có liên kết hợp tác chính thức.",
              "Organization edits leave this sample unchanged. Illustrative points appear on OpenStreetMap. No official partnership is claimed.",
            )}
          </small>
          <details>
            <summary>{t("Vì sao chọn Long Thành?", "Why Long Thành?")}</summary>
            <p>
              {t(
                "Đề án được Cổng thông tin Đồng Nai giới thiệu đặt mục tiêu hỗ trợ đào tạo và tìm việc cho khoảng 4.800 người đến năm 2030. Logistics và dịch vụ ngoài sân bay nằm trong phạm vi đề án. Đây là bối cảnh chọn bài toán. Mô phỏng của TerraWing không dùng chỉ tiêu này làm đầu vào hay kết quả.",
                "Đồng Nai describes a training and job search support target of about 4,800 people by 2030, including off-airport logistics and services. This is policy context only. The target does not enter the simulation.",
              )}
            </p>
            <a
              target="_blank"
              rel="noreferrer"
              className="link"
              href={sources[0].url}
            >
              {sources[0].title} <ArrowUpRight size={16} />
            </a>
          </details>
        </section>
        <section className="panel stack">
          <div className="between">
            <div className="row">
              <BookOpenCheck color="var(--green)" />
              <h2>
                {t("Nhật ký khảo cứu", "Source register")} · {matching.length}
              </h2>
            </div>
            <input
              aria-label={t("Tìm nguồn", "Find a source")}
              type="search"
              value={query}
              onChange={(e) => set(e.target.value)}
              placeholder={t(
                "Tìm đơn vị, tài liệu…",
                "Find an organization or article…",
              )}
              style={{ maxWidth: "340px" }}
            />
          </div>
          {!matching.length && (
            <p>{t("Không tìm thấy nguồn.", "No matching sources.")}</p>
          )}
          {matching.map((x) => (
            <article
              className="stack border-t pt-4"
              style={{ borderColor: "var(--line)", gap: 7 }}
              key={x.url}
            >
              <a className="link" href={x.url} rel="noreferrer" target="_blank">
                {x.title}
                <ArrowUpRight size={16} />
              </a>
              <small>
                {new URL(x.url).hostname} · {t("Thu thập", "Retrieved")}{" "}
                {x.retrieved} · {t("Cập nhật", "Updated")} {x.updated}
              </small>
              <p>
                {x.expiry} · {x.status}
              </p>
            </article>
          ))}
        </section>
      </div>
    </>
  );
}
