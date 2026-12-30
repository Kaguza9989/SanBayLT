"use client";
import { useState } from "react";
import { Original } from "./local-records";
import e from "@/lib/evidence.json";
import { useApp } from "@/lib/client";
import { useReveal } from "@/lib/use-reveal";
import styles from "./research.module.css";
const fmt = (n: number) =>
  n.toLocaleString("vi-VN", { maximumFractionDigits: 5 });
const names: Record<string, string> = {
  equal: "Chia đều",
  random: "Ngẫu nhiên",
  greedy: "Tham lam",
  cp_sat: "CP-SAT",
  keyword: "Từ khóa",
  tfidf: "TF-IDF",
  semantic: "MiniLM",
  hybrid: "Kết hợp",
};
const total = e.grid.reduce((n, r) => n + r.wins + r.ties + r.losses, 0);
const wins = e.grid.reduce((n, r) => n + r.wins, 0);
const ties = e.grid.reduce((n, r) => n + r.ties, 0);

export function Pathway() {
  const { t } = useApp();
  return (
    <section id="pathway" className="panel stack">
      <div className="between">
        <h2>
          {t("Từ làm nông đến kho vận", "From farming to warehouse work")}
        </h2>
        <span className="tag">
          {t(
            "Hồ sơ giả lập · Nguồn công khai",
            "Sample profile · Public sources",
          )}
        </span>
      </div>
      <ol className={styles.steps}>
        <li>
          <b>01　Việc đã làm</b>
          <p>
            Người làm nông trong demo xác nhận quản lý vật tư và vận hành thiết
            bị. Thao tác với máy nông nghiệp chưa chứng minh biết lái xe nâng.
          </p>
          <a className="link" href="/demo">
            Thử với hồ sơ mẫu →
          </a>
        </li>
        <li>
          <b>02　Tin tại Long Thành</b>
          <p>
            Optima từng nêu vị trí kho – xe nâng tại KCN Lộc An – Bình Sơn. Chưa
            rõ hạn nộp và yêu cầu chứng chỉ. Cần hỏi lại trước khi dự tuyển.
          </p>
          <Original id="DN01" />
        </li>
        <li>
          <b>03　Nội dung cần học</b>
          <p>
            Xem kỹ thuật lái an toàn và xếp dỡ tại LILAMA 2. Hỏi học phí, lịch
            thực hành và loại giấy tờ được cấp trước khi trả tiền.
          </p>
          <Original id="DT01" />
        </li>
        <li>
          <b>04　Điều kiện khác nhau</b>
          <p>
            Tin Yong Miao đã hết hạn còn yêu cầu chứng chỉ, kinh nghiệm và tiếng
            Trung. Không áp các yêu cầu này cho Optima. Học xong chưa bảo đảm có
            việc.
          </p>
          <Original id="DN05" />
        </li>
      </ol>
    </section>
  );
}

export function Research() {
  const { t } = useApp();
  const [view, set] = useState("budget");
  const chart = useReveal<HTMLElement>("." + styles.track, view);
  const [visits, change] = useState("300");
  const cost = 1000000 + 300000 + 40 * 80000 + 12 * 150000;
  return (
    <section id="research" className="panel stack" ref={chart}>
      <div className="between">
        <h2>{t("Minh chứng nghiên cứu", "Research evidence")}</h2>
        <span className="tag">V3 · 30/12/2026</span>
      </div>
      <div className={styles.options}>
        {[
          ["budget", "Suất đào tạo"],
          ["skill", "Gợi ý nghề"],
          ["pilot", "Thí điểm đề xuất"],
        ].map(([key, label]) => (
          <button
            key={key}
            aria-pressed={view === key}
            onClick={() => set(key)}
          >
            {label}
          </button>
        ))}
      </div>
      {view === "budget" ? (
        <>
          <h3>
            CP-SAT bố trí thêm suất ở {wins}/{total} lượt giả lập
          </h3>
          <p>
            {ties} lượt bằng tham lam. Mỗi quy mô dùng 3 hạt giống × 11 cấu
            hình, thay đổi trần chi, nhu cầu, học phí, thời lượng, số lớp tối
            hoặc sức chứa. So cùng đầu vào, trần mặc định 1 tỷ đồng.
          </p>
          <div className={styles.legend}>
            <b>Thêm suất</b>
            <span>Bằng nhau</span>
            <span>Thời gian CP-SAT trung vị</span>
          </div>
          {e.grid.map((r) => (
            <div key={r.population} className={styles.row}>
              <strong>{fmt(r.population)} người</strong>
              <div className={styles.track}>
                <div
                  style={{
                    width: (100 * r.wins) / (r.wins + r.ties + r.losses) + "%",
                  }}
                />
              </div>
              <span>
                {r.wins} tăng · {r.ties} hòa · {fmt(r.median_ms)} ms
              </span>
            </div>
          ))}
          <p>
            Chạy lại khớp {e.replay}/{e.history} cấu hình cũ khi bỏ thời gian.
            Trong loạt mới,{" "}
            {Object.entries(e.statuses)
              .map(([k, v]) => v + " " + k)
              .join(", ")}
            . Có {e.cost_higher} lượt tổng chi tăng và {e.fit_lower} lượt độ phù
            hợp ban đầu giảm so với tham lam. Suất học không đo việc làm.
          </p>
          <details>
            <summary>Đối chiếu 1.000 hồ sơ · hạt giống 2026</summary>
            {e.base.map((r) => (
              <p key={r.method} className={styles.line}>
                <b>
                  {names[r.method]} · {r.seats} suất
                </b>{" "}
                — Chi {fmt(r.cost)} đ, bình quân {fmt(r.average)} đ/suất. Kỹ
                năng đã có {fmt(r.fit)}%. Phân bổ trong {fmt(r.ms)} ms.
              </p>
            ))}
            <small>
              Độ phù hợp tính trung bình phần kỹ năng bắt buộc đã có của người
              được chọn. Thời gian loại bước dựng dữ liệu. Nguồn nội bộ ·
              research/policy_v3.csv và JSON cùng tên.
            </small>
          </details>
        </>
      ) : view === "skill" ? (
        <>
          <h3>{e.profiles} hồ sơ giả lập giữ riêng · 40 nghề</h3>
          <p>
            Cùng lời kể và kỹ năng cho trước. Ba nghề đầu được so với nhãn do
            người dựng tình huống đặt. Precision đo phần gợi ý đúng nhãn, Recall
            đo phần nhãn tìm lại được. NDCG ưu tiên nghề đúng ở đầu danh sách.
            Thanh biểu diễn NDCG@3 trên thang 0–1.
          </p>
          {e.ranking.map((r) => (
            <div key={r.method} className={styles.row}>
              <strong>{names[r.method]}</strong>
              <div className={styles.track}>
                <div style={{ width: 100 * r["ndcg@3"] + "%" }} />
              </div>
              <span>
                {fmt(r["ndcg@3"])} · P {fmt(r["precision@3"])} · R{" "}
                {fmt(r["recall@3"])}
              </span>
            </div>
          ))}
          <p>
            H4 mô tả bốc vác ở bến. Cách kết hợp xếp đóng gói đầu tiên, bỏ sót
            kho vận. Tập nhỏ, nhãn nội bộ, chưa có người dùng thật. Điểm nghề
            không phải xác suất được tuyển.
          </p>
          <p>
            Thử riêng cách diễn đạt, số câu đạt các điều kiện đã đặt tăng từ{" "}
            {e.before} lên {e.after}/{e.probes}. Vẫn bỏ sót “đếm số thùng” và
            “ecxel”.
          </p>
          <small>
            Nguồn nội bộ · research/holdout_v3.json, baseline_v3.json và
            validation_v3.json. Không sử dụng lời kể cá nhân.
          </small>
        </>
      ) : (
        <>
          <h3>12 tuần tại khu tái định cư Lộc An – Bình Sơn</h3>
          <p>
            Tuần 1–4 xin đồng thuận và đối chiếu với trường, doanh nghiệp. Tuần
            5–6 thử trên máy riêng. Tuần 7–10 so sánh tin gốc và công cụ, đảo
            thứ tự. Tuần 11–12 kiểm tra và công bố kết quả tổng hợp.
          </p>
          <div className={styles.cost}>
            <div>
              <b>{fmt(cost)} đ/tháng · giả định</b>
              <p>
                Máy chủ 1.000.000 + sao lưu 300.000 + hỗ trợ 40 giờ × 80.000 +
                kỹ thuật 12 giờ × 150.000. Chưa gồm học phí, thiết bị và đi lại.
              </p>
            </div>
            <label>
              Lượt hoàn tất / tháng
              <input
                type="number"
                min="1"
                max="100000"
                value={visits}
                onChange={(ev) => change(ev.target.value)}
              />
            </label>
            <strong aria-live="polite">
              {Number.isInteger(+visits) && +visits > 0 && +visits <= 100000
                ? fmt(Math.round(cost / +visits)) + " đ/lượt"
                : "Nhập 1–100.000 lượt"}
            </strong>
          </div>
          <p>
            Đo tỷ lệ xác định đúng bước tiếp theo trên tổng lượt bắt đầu, trung
            vị thời gian hoàn thành và số lượt cần trợ giúp. Theo dõi riêng việc
            làm có xác nhận sau 3 và 6 tháng nếu có đồng ý. Chưa có người tham
            gia hoặc cam kết đối tác.
          </p>
          <small>
            Chỉ mở rộng sau khi xác nhận nguồn tại địa bàn mới, thử lại lịch học
            và đánh giá sai lệch giữa nhóm cần hỗ trợ và nhóm tự dùng. Căn cứ dự
            toán · docs/CHI_PHI.md.
          </small>
        </>
      )}
    </section>
  );
}
