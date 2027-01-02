"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Calculator,
  Cpu,
  ExternalLink,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Modal } from "@/components/common";
import { useApp } from "@/lib/client";
import {
  DONGNAI_OFFICIAL_HIGHLIGHTS,
  OFFICIAL_CHANNELS,
  POLICY_TIERS,
  SCHOOLS,
} from "@/lib/data/dongnai-ecosystem";

type TabId = "ai" | "formulas" | "architecture" | "sources";

export function TransparencyModal({ close }: { close: () => void }) {
  const { t } = useApp();
  const [tab, setTab] = useState<TabId>("ai");

  return (
    <Modal
      wide
      title={t(
        "Minh bạch Công nghệ, Thuật toán, Dữ liệu & Quyền riêng tư",
        "Technology, Algorithms, Data Sources & Privacy Transparency",
      )}
      close={close}
    >
      <div className="tab-strip" role="tablist">
        <button
          role="tab"
          aria-selected={tab === "ai"}
          className={tab === "ai" ? "active" : ""}
          onClick={() => setTab("ai")}
        >
          <Cpu size={16} />
          {t("AI, Luật & Tối ưu hóa", "AI, Rules & Optimization")}
        </button>
        <button
          role="tab"
          aria-selected={tab === "formulas"}
          className={tab === "formulas" ? "active" : ""}
          onClick={() => setTab("formulas")}
        >
          <Calculator size={16} />
          {t("Tài chính & Shield", "Finance & Shield")}
        </button>
        <button
          role="tab"
          aria-selected={tab === "architecture"}
          className={tab === "architecture" ? "active" : ""}
          onClick={() => setTab("architecture")}
        >
          <Users size={16} />
          {t("Kiến trúc 2 chế độ & RBAC", "Dual-Mode & RBAC")}
        </button>
        <button
          role="tab"
          aria-selected={tab === "sources"}
          className={tab === "sources" ? "active" : ""}
          onClick={() => setTab("sources")}
        >
          <BookOpen size={16} />
          {t("Nguồn & Giới hạn", "Sources & Limits")}
        </button>
      </div>

      {tab === "ai" && (
        <div className="stack">
          <div className="callout">
            <h3>{t("Phân định rõ: Đâu là AI, đâu là thuật toán luật, đâu là tối ưu hóa?", "Clear Separation: AI vs Rules vs Optimization")}</h3>
            <ul className="plain-list">
              <li>
                <b>AI ngữ nghĩa (Backend ONNX/LSA — `/api/demo/match`):</b> Dùng mô hình vector câu tiếng Việt <code>paraphrase-multilingual-MiniLM-L12-v2</code> (hoặc TF-IDF + SVD LSA dự phòng) để đối chiếu mô tả nghề nghiệp đời thường với danh mục công việc.
              </li>
              <li>
                <b>Thuật toán chấm điểm minh bạch (0–100 điểm, không phạt tuổi/giới tính):</b> 50 điểm khớp kỹ năng <i>đã xác nhận & thực hành</i> (không tự tính kỹ năng AI đoán chưa xác nhận) + 20 điểm khả năng ngân sách + 12 điểm quỹ thời gian + 10 điểm mức độ sẵn sàng + 8 điểm khoảng cách ước tính. Điểm phù hợp KHÔNG phải xác suất trúng tuyển.
              </li>
              <li>
                <b>Tối ưu hóa lựa chọn khóa học & ngân sách:</b> Tìm 3 phương án khóa học (<i>Chi phí thấp nhất / Thời gian ngắn nhất / Lấp khoảng trống kỹ năng tốt nhất</i>) và chạy bộ giải toán học <b>Google OR-Tools CP-SAT</b> (`/api/simulate`) tại Cổng Cơ quan quản lý để so sánh với phân bổ thông thường (Greedy).
              </li>
              <li>
                <b>Lưu ý đánh giá định lượng:</b> Nhóm thực hiện kiểm thử đối chứng độ nhạy & so sánh với phương pháp đối chiếu kỹ năng đơn giản (`research/v13_validation.py`). Không công bố Accuracy/Precision/Recall/F1 vì chưa có tập dữ liệu gán nhãn độc lập từ chuyên gia.
              </li>
            </ul>
          </div>
        </div>
      )}

      {tab === "formulas" && (
        <div className="stack">
          <div className="callout">
            <h3>{t("1. Một hàm tính tài chính thống nhất trên toàn bộ website", "1. Single Unified Finance Formula")}</h3>
            <ul className="plain-list">
              <li>
                <b>Tiền mặt trực tiếp cần chuẩn bị:</b>{" "}
                <code>max(0, Học phí gốc − Hỗ trợ dự kiến) + Chi phí hồ sơ theo đặc thù nghề + Chi phí phát sinh</code>. Dùng chung một hàm duy nhất cho Trang chủ, Tìm nghề, Tài chính và Hồ sơ để không bao giờ mâu thuẫn số liệu giữa các trang.
              </li>
              <li>
                <b>3 kịch bản (Thận trọng / Cơ sở / Thuận lợi):</b> Cho phép chỉnh sửa mọi giả định (lương hiện tại, lương dự kiến, tháng học, tháng tìm việc, % thu nhập giữ lại khi học, mức hỗ trợ). Nếu lương mới ≤ lương cũ hoặc chưa hòa vốn trong 24 tháng, hệ thống ghi nhận trung thực.
              </li>
            </ul>
          </div>

          <div className="callout">
            <h3>
              <ShieldCheck size={17} /> {t("2. Phương pháp đánh giá TerraWing Shield", "2. TerraWing Shield Methodology")}
            </h3>
            <ul className="plain-list">
              <li>
                Dùng 3 mức trung thực: <b>Chưa phát hiện dấu hiệu nổi bật</b> (không khẳng định chắc chắn an toàn 100%), <b>Cần xác minh</b> và <b>Rủi ro cao</b>.
              </li>
              <li>
                Xử lý ngữ cảnh phủ định (ví dụ <i>&quot;Không thu phí tuyển dụng&quot;</i> không bị đánh dấu nhầm) và tách bạch việc kiểm tra cấu trúc tên miền với nội dung URL chưa đọc.
              </li>
              <li>
                Báo cáo cộng đồng tự động ẩn SĐT/email/CCCD trên máy chủ và ở trạng thái chờ kiểm duyệt trước khi hiển thị công khai.
              </li>
            </ul>
          </div>
        </div>
      )}

      {tab === "architecture" && (
        <div className="stack">
          <div className="callout">
            <h3>{t("Kiến trúc Full-Stack 2 chế độ tách biệt (PostgreSQL + FastAPI + Next.js)", "Dual-Mode Full-Stack Architecture")}</h3>
            <ul className="plain-list">
              <li>
                <b>Chế độ Trải nghiệm (Demo):</b> Mở ngay không cần mật khẩu, cách ly theo từng mã phiên 6 ký tự có hạn 4 giờ lưu trên PostgreSQL (`v13_demo_sessions`) giúp thử đồng bộ đa thiết bị (Điện thoại A ↔ Máy tính B) mà không ảnh hưởng người dùng khác.
              </li>
              <li>
                <b>Chế độ Vận hành thực tế:</b> Xác thực cookie HttpOnly (`Argon2`) và kiểm soát quyền phía server (`401`/`403`). Nút đổi vai trên giao diện không thể cấp quyền thật. Hỗ trợ chống ghi trùng (`idempotency_key`), lưu lịch sử trạng thái hồ sơ và kiểm soát quyền chia sẻ CV (`shared_with_employer`).
              </li>
              <li>
                <b>Nguyên tắc con người quyết định:</b> Doanh nghiệp không bị tự động loại ứng viên theo điểm AI; Cổng Cơ quan quản lý mặc định chỉ hiển thị số liệu tổng hợp, không công khai thông tin cá nhân ứng viên.
              </li>
            </ul>
          </div>
          <div className="table">
            <table>
              <thead>
                <tr>
                  <th>Chức năng / Dữ liệu</th>
                  <th>Người dân / Ứng viên</th>
                  <th>Doanh nghiệp & Trường nghề</th>
                  <th>Cơ quan quản lý</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Tìm nghề, Thử nghề, Tài chính, Bản đồ, Hồ sơ cá nhân</td>
                  <td><span className="tag ok">Toàn quyền</span></td>
                  <td><span className="tag">Xem</span></td>
                  <td><span className="tag">Xem</span></td>
                </tr>
                <tr>
                  <td>Nộp CV & theo dõi lịch sử trạng thái cá nhân</td>
                  <td><span className="tag ok">Tạo & kiểm soát chia sẻ</span></td>
                  <td><span className="tag">Chỉ đọc CV được chia sẻ</span></td>
                  <td><span className="tag">Chỉ số tổng hợp</span></td>
                </tr>
                <tr>
                  <td>Mời phỏng vấn, cập nhật trạng thái & đăng tin qua Shield</td>
                  <td><span className="tag warn">403 (Chặn server)</span></td>
                  <td><span className="tag ok">Đã xác minh</span></td>
                  <td><span className="tag warn">403</span></td>
                </tr>
                <tr>
                  <td>Tối ưu hóa ngân sách đào tạo & duyệt cảnh báo cộng đồng</td>
                  <td><span className="tag warn">403</span></td>
                  <td><span className="tag">Duyệt cảnh báo</span></td>
                  <td><span className="tag ok">Toàn quyền tổng hợp</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "sources" && (
        <div className="stack">
          <div className="callout">
            <h3>{t("Cập nhật bộ máy & văn bản Đồng Nai đã đối chiếu (02/01/2027)", "Verified Dong Nai Legal & Admin Facts")}</h3>
            <ul className="plain-list">
              <li><b>Cơ quan quản lý hiện hành:</b> {DONGNAI_OFFICIAL_HIGHLIGHTS.authorityCurrent}.</li>
              <li><b>Sắp xếp đơn vị hành chính:</b> {DONGNAI_OFFICIAL_HIGHLIGHTS.adminReformNote}</li>
              {POLICY_TIERS.slice(0, 4).map((p) => (
                <li key={p.id}>
                  <b>{p.label}:</b> {p.legalBasis} — {p.summary}
                </li>
              ))}
            </ul>
          </div>
          <div className="grid2">
            <div className="callout">
              <h3>4 cơ sở đào tạo & kết nối</h3>
              <ul className="plain-list">
                {SCHOOLS.map((s) => (
                  <li key={s.id}>
                    <a href={s.url} target="_blank" rel="noreferrer" className="link">
                      {s.shortName} <ExternalLink size={13} />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div className="callout">
              <h3>Kênh tuyển dụng chính thống</h3>
              <ul className="plain-list">
                {OFFICIAL_CHANNELS.map((c) => (
                  <li key={c.domain}>
                    <a href={c.url} target="_blank" rel="noreferrer" className="link">
                      {c.domain} <ExternalLink size={13} />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="note">
            <b>Hạn chế trung thực:</b> Học phí từng đợt, khung lương tham khảo và tin tuyển dụng nội bộ đánh dấu <i>Mô phỏng / Ước tính</i> cần đối chiếu với cơ sở đào tạo và doanh nghiệp thực tế. Khảo sát thực địa hiện chưa có tệp phản hồi xác minh trong kho mã nguồn.
          </div>
          <Link prefetch={false} href="/sources" className="link" onClick={close}>
            {t("Mở trang Nguồn dữ liệu & Khảo sát đầy đủ →", "Open full Data Sources & Survey page →")}
          </Link>
        </div>
      )}
    </Modal>
  );
}
