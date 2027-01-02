import sources from "@/lib/evidence45.json";
import { evidenceLayers, researchFindings } from "@/lib/preliminary-evidence";
import Link from "next/link";
import styles from "./evidence.module.css";

export function Center() {
  return (
    <section id="proof" className="panel stack">
      <div className="between">
        <div>
          <span
            className="tag ok"
            style={{ marginBottom: 8, display: "inline-block" }}
          >
            DNTU SKYROOTS · Trường Đại học Công nghệ Đồng Nai
          </span>
          <h2>Dời lịch có giúp người học đi làm được?</h2>
        </div>
        <span className="tag">Kết quả mô phỏng</span>
      </div>
      <p>
        Trong thí nghiệm 120 hồ sơ, lớp học và xe về cùng lùi 30 phút. Cùng quỹ
        68 triệu đồng, số suất trung bình tăng đến khi chạm trần 36 ghế. Chưa đo
        số người tìm được việc.
      </p>
      <div className="grid3" aria-label="Cách đọc minh chứng">
        <div className="note">
          <strong>1 · Nguồn công khai và tin cũ</strong>
          <p>
            Đề án tỉnh và các tin cũ cho thấy bối cảnh quanh Long Thành, không
            xác nhận vị trí hiện còn tuyển.{" "}
            <a className="link" href="#local">
              Tra hồ sơ địa phương ↓
            </a>
          </p>
        </div>
        <div className="note">
          <strong>2 · Thử điều kiện mô phỏng</strong>
          <p>
            Danh mục nghề, lịch xe và ví dụ 12 hồ sơ là dữ liệu giả lập để thử
            trước khi quyết định.{" "}
            <Link className="link" href="/shiftway#policy">
              Mở Policy Lab →
            </Link>
          </p>
        </div>
        <div className="note">
          <strong>3 · Tệp CSV và kiểm thử kỹ thuật</strong>
          <p>
            Mỗi thí nghiệm có bảng CSV tải về để tự kiểm. Phần cuối đối chiếu
            CP-SAT, xếp hạng nghề và dự toán thí điểm.{" "}
            <a className="link" href="#research">
              Xem kiểm tra kỹ thuật ↓
            </a>
          </p>
        </div>
      </div>
      <figure className={styles.compare}>
        <figcaption>
          Suất hỗ trợ trung bình trên 30 bộ hồ sơ · CP-SAT
        </figcaption>
        {(
          [
            ["Giờ ban đầu", 30.7],
            ["Chỉ dời xe về", 35.93],
            ["Dời cả lớp và xe", 36],
          ] as const
        ).map(([label, value]) => (
          <div key={label}>
            <span>{label}</span>
            <span aria-hidden="true">
              <i style={{ width: (value / 36) * 100 + "%" }} />
            </span>
            <b>
              {value.toLocaleString("vi-VN", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </b>
          </div>
        ))}
        <small>
          Với lịch phối hợp, cách chọn gói rẻ trước cũng đạt 36 suất. Hai trong
          30 bộ không tăng so với giờ ban đầu.
        </small>
      </figure>
      <div className="between">
        <h3>Đọc từng thí nghiệm</h3>
        <Link className="link" href="/shiftway#policy">
          Thử ví dụ riêng với 12 hồ sơ →
        </Link>
      </div>
      <div className={styles.studies}>
        {researchFindings.map((study, index) => (
          <details
            key={study.id}
            data-study={study.id}
            className={styles.proofCard}
            open={index === 0}
          >
            <summary>
              <span>{study.title}</span>
            </summary>
            <dl>
              {[
                ["Mục tiêu", study.objective],
                ["Đầu vào", study.input],
                ["Quy mô", study.scale],
                ["Phương pháp", study.method],
                ["Kết quả", study.result],
                ["So sánh", study.comparison],
                ["Giới hạn", study.limit],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            {study.id === "cohort" && (
              <p>
                Giá trị khởi tạo 4501–4530. Độ lệch chuẩn số suất giảm từ 3,70
                xuống 0,00. Nếu cấp theo thứ tự, lịch phối hợp đạt 32,27 suất
                trung bình.
              </p>
            )}
            {study.sources.map((x) => (
              <a key={x.url} href={x.url} download className="link">
                {x.label} ↓
              </a>
            ))}
          </details>
        ))}
      </div>
      <h3>Những con số này đến từ đâu?</h3>
      <ul className={styles.layers}>
        {evidenceLayers.map((layer) => (
          <li key={layer.title}>
            <b>{layer.title}</b> <p>{layer.text}</p>
          </li>
        ))}
      </ul>
      <details className={styles.proofCard}>
        <summary>Tên đề tài và nguồn tham khảo bối cảnh</summary>
        <p>
          TerraWing Đồng Nai – Nền tảng ứng dụng trí tuệ nhân tạo và thuật toán
          tối ưu hóa hỗ trợ chuyển đổi nghề nghiệp, phát triển nguồn nhân lực và
          kiến tạo sinh kế bền vững cho người dân vùng đô thị sân bay Long
          Thành.
        </p>
        <div className={styles.proofGrid}>
          {sources.map((x) => (
            <details key={x.url} className={styles.proofCard}>
              <summary className="link">{x.name}</summary>
              <p style={{ marginTop: 8 }}>
                {x.scope} {x.limit}
              </p>
              <div className="between" style={{ marginTop: 10 }}>
                <small>
                  {x.status} · Công bố {x.published} · Truy cập {x.accessed}
                </small>
                <a
                  href={x.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link"
                >
                  Đọc nguồn ↗
                </a>
              </div>
            </details>
          ))}
        </div>
      </details>
    </section>
  );
}
