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
          <a className="link" href="#feasibility">
            Mô hình vận hành & nhân rộng ↓
          </a>
        </nav>
        <Center />
        <LocalRecords />
        <Pathway />
        <Research />
        <section id="feasibility" className="panel stack">
          <div className="between">
            <h2>
              {t(
                "Phân tách 6 lớp dữ liệu & Mô hình triển khai thực tế",
                "6-tier data provenance & real-world operating model",
              )}
            </h2>
            <span className="tag">Chưa có đối tác ký kết chính thức</span>
          </div>
          <p>
            {t(
              "Mọi chỉ số trên TerraWing được phân tách rõ giữa: (1) Dữ liệu công khai đã kiểm (Đề án ~4.800 LĐ, kinh phí đề án >121 tỷ đồng gồm 72 tỷ vốn vay HS-SV, danh mục 16 tuyến xe buýt kết nối sân bay); (2) Khảo sát trực tiếp của đội (chưa thực hiện — bộ phiếu trống tại docs/field/); (3) Dữ liệu mô phỏng (40 nghề, 31 khóa, 100 kỹ năng, lịch xe minh họa); (4) Giả định người dùng nhập; (5) Kết quả thuật toán (tách rõ ví dụ 12 hồ sơ, thí nghiệm 120 hồ sơ V4.5 và bộ 100/500/1.000 hồ sơ V5); (6) Tác động việc làm thực tế (chưa xác nhận).",
              "Every number separates verified public policy records, direct field surveys (none yet), simulated catalogs, user assumptions, algorithm outputs (12 / 120 / 500 / 1,000 scales), and confirmed employment impact (unverified).",
            )}
          </p>
          <div className="table">
            <table>
              <caption>Vai trò 5 nhóm liên quan và trách nhiệm cập nhật dữ liệu khi triển khai</caption>
              <thead>
                <tr>
                  <th>Nhóm sử dụng</th>
                  <th>Giá trị nhận được</th>
                  <th>Trách nhiệm cập nhật / xác minh</th>
                  <th>Xử lý dữ liệu hết hạn</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Người dân vùng sân bay</strong></td>
                  <td>Kể kinh nghiệm bằng giọng nói, kiểm rào cản, dòng tiền, xe hai chiều & in Passport.</td>
                  <td>Tự xác nhận kỹ năng, không giao quyền quyết định cho AI.</td>
                  <td>Không lưu dữ liệu cá nhân trên bản công khai.</td>
                </tr>
                <tr>
                  <td><strong>Cơ sở đào tạo (vd: LILAMA 2, CĐ KT-CN)</strong></td>
                  <td>Kết nối đúng học viên có nhu cầu và lịch học phù hợp.</td>
                  <td>Xác nhận học phí trọn gói, lịch buổi học, sức chứa & chứng chỉ.</td>
                  <td>Tự động ẩn khỏi tư vấn thật khi quá ngày hiệu lực.</td>
                </tr>
                <tr>
                  <td><strong>Doanh nghiệp / Tuyển dụng</strong></td>
                  <td>Giảm tỷ lệ nghỉ việc do lệch ca làm và chuyến xe.</td>
                  <td>Xác nhận vị trí đang mở, yêu cầu bắt buộc, ca làm & hạn nộp.</td>
                  <td>Tin hết hạn gắn nhãn lịch sử, không dùng ứng tuyển.</td>
                </tr>
                <tr>
                  <td><strong>Đơn vị vận chuyển & Trung tâm DVVL</strong></td>
                  <td>Nhìn thấy điểm nghẽn khung giờ tan ca cần phối hợp chuyến.</td>
                  <td>Xác minh điểm đón, chuyến đầu/cuối hai chiều và giá vé thực.</td>
                  <td>Ghi ngày hiệu lực; thiếu xác minh thì quay về nhãn minh họa.</td>
                </tr>
                <tr>
                  <td><strong>Cơ quan địa phương</strong></td>
                  <td>So sánh phương án phân bổ ngân sách có xét tiêu chí công bằng.</td>
                  <td>Giám sát quyền riêng tư, tiêu chí ưu tiên nhóm hỗ trợ 75%–100%.</td>
                  <td>Rà soát định kỳ mỗi quý, dừng nếu có sự cố dữ liệu.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="grid3">
            <div className="note">
              <strong>Giai đoạn 1 · Thí điểm nhỏ (6 tuần)</strong>
              <p>1 điểm tại Lộc An – Bình Sơn, 20 người lớn tự nguyện, dự toán giả định 5,94 triệu ₫ (có sẵn máy, phòng, Internet; ~297k/lượt nếu đủ 20 lượt).</p>
            </div>
            <div className="note">
              <strong>Giai đoạn 2 · Phối hợp địa phương</strong>
              <p>Xin xác nhận chính thức ít nhất 2 lớp học, 1 vị trí tuyển, 2 ca làm và lịch xe hai chiều từ đơn vị vận hành thực tế; đánh giá AI bởi ≥ 2 chuyên gia độc lập.</p>
            </div>
            <div className="note">
              <strong>Giai đoạn 3 · Nhân rộng theo dữ liệu xác minh</strong>
              <p>Chỉ mở rộng thêm nhóm nghề và hành lang xe buýt khi có đầu mối chịu trách nhiệm cập nhật dữ liệu định kỳ và hoàn tất kiểm toán bảo mật độc lập.</p>
            </div>
          </div>
        </section>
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
