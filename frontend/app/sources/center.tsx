import sources from "@/lib/evidence45.json";
import Link from "next/link";
import styles from "./evidence.module.css";

export function Center() {
  return (
    <section id="proof" className="panel stack">
      <div className="between">
        <div>
          <span className="tag ok" style={{ marginBottom: 8, display: "inline-block" }}>
            DNTU SKYROOTS · Trường Đại học Công nghệ Đồng Nai
          </span>
          <h2>Trung tâm minh chứng · TerraWing Đồng Nai</h2>
        </div>
        <span className="tag">Tách bạch nguồn công khai & mô phỏng</span>
      </div>
      <p>
        TerraWing Đồng Nai – Nền tảng ứng dụng trí tuệ nhân tạo và thuật toán
        tối ưu hóa hỗ trợ chuyển đổi nghề nghiệp, phát triển nguồn nhân lực và
        kiến tạo sinh kế bền vững cho người dân vùng đô thị sân bay Long Thành.
      </p>
      <div className="note">
        <strong>Một người hợp nghề liệu có thể học và đi làm đúng ca?</strong>
        <p style={{ marginTop: 4, color: "var(--ink)" }}>
          Chưa có dữ liệu nhóm khảo sát trực tiếp, đối tác xác nhận hoặc nhãn
          độc lập. Các nguồn công khai bên dưới cung cấp bối cảnh. Nhân vật,
          lớp, lương và xe trong trình diễn là mô phỏng. Giá vé, giờ, sức chứa
          và tỷ lệ hỗ trợ là giả định có thể thay đổi theo kịch bản.
        </p>
      </div>

      <details className={styles.proofCard} open>
        <summary className="link">
          Phương pháp và kết quả mới · 30 seed ghép cặp (360 dòng CSV)
        </summary>
        <div className="stack" style={{ marginTop: 10 }}>
          <div className="metrics">
            <div className="metric">
              <span>Quy mô thí nghiệm</span>
              <strong>30 × 120</strong>
              <small>Hồ sơ giả lập / seed 4501–4530</small>
            </div>
            <div className="metric">
              <span>CP-SAT lịch gốc (A)</span>
              <strong>30,70</strong>
              <small>Độ lệch chuẩn 3,70 · quỹ 68 triệu ₫</small>
            </div>
            <div className="metric">
              <span>CP-SAT phối hợp (D)</span>
              <strong style={{ color: "var(--green)" }}>36,00</strong>
              <small>Dời lớp & xe +30 phút · bão hòa trần ghế</small>
            </div>
          </div>
          <p>
            120 hồ sơ mô phỏng mỗi seed 4501–4530. Mỗi phương pháp có 68 triệu
            đồng, 60 suất học, 36 ghế mỗi chuyến, tối đa 32 người mỗi vùng. Kiểm
            tra học, làm và về rồi tối đa số suất, sau đó giảm chi phí. Không sử
            dụng dữ liệu người dùng.
          </p>
          <p>
            CP-SAT tăng từ trung bình 30,70 (độ lệch chuẩn 3,70) lên 36,00
            (0,00) khi dời lớp và xe về 30 phút. Hai seed không tăng. Ở lịch
            mới, ưu tiên chi phí thấp cũng đạt 36,00 và thứ tự đạt 32,27. Giới
            hạn ghế làm kết quả bão hòa. Đây là phép tính trên mẫu tổng hợp,
            chưa đo việc làm hay tác động nhân quả.
          </p>
          <p>
            Học phí 2,5 triệu, học 12 tuần và vé 12.000 đồng/lượt là giả định
            thí nghiệm. Hành trình trên màn hình dùng nhóm 12 người riêng. AI
            hiển thị mô hình thực chạy trên từng kết quả. Kiểm định cũ bên dưới
            thuộc V3.
          </p>
          <div className="row">
            <a href="/paired45.csv" download className="link">
              Tải 360 dòng kết quả CSV ↓
            </a>
            <Link className="link" href="/shiftway">
              Thử ShiftWay →
            </Link>
          </div>
        </div>
      </details>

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
    </section>
  );
}
