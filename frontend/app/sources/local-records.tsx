"use client";
import { useState } from "react";
import {
  ArrowUpRight,
  BookOpen,
  BriefcaseBusiness,
  MapPin,
} from "lucide-react";
import records from "@/lib/dongnai.json";
import { useApp } from "@/lib/client";
import styles from "./evidence.module.css";

function date(value: string | null) {
  return value?.split("-").reverse().join("/") ?? "Chưa rõ";
}
export function Original({ id }: { id: string }) {
  const item = records.find((x) => x.id === id)!;
  return (
    <a href={item.url} target="_blank" rel="noreferrer" className="link">
      {item.provider} · {id}
      <ArrowUpRight size={16} />
    </a>
  );
}

export default function LocalRecords() {
  const { t } = useApp();
  const [filter, choose] = useState("all");
  const [query, search] = useState("");
  const [selected, select] = useState(records[0].id);
  const fold = (v: string) =>
    v
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .toLowerCase()
      .replaceAll("đ", "d")
      .trim();
  const list = records.filter(
    (r) =>
      (filter === "all" || filter === r.category) &&
      fold(
        [r.title, r.provider, r.location, r.id, r.skills].join(" "),
      ).includes(fold(query)),
  );
  const record = list.find((r) => r.id === selected) ?? list[0];
  const categories: Record<string, string> = {
    all: t("Tất cả", "All"),
    historical: t("Tin lịch sử", "Past postings"),
    documented: t("Chương trình có nguồn", "Documented programs"),
    unverified: t("Chưa đối chiếu", "Unverified"),
  };
  return (
    <section className="panel stack" id="local">
      <div className="between">
        <h2>{t("Hồ sơ nguồn Đồng Nai", "Đồng Nai records")}</h2>
        <input
          type="search"
          className={styles.search}
          aria-label={t("Tra cứu hồ sơ", "Search records")}
          value={query}
          onChange={(e) => search(e.target.value)}
          placeholder={t(
            "Nhập nghề, đơn vị hoặc địa bàn…",
            "Role, organization or area…",
          )}
        />
      </div>
      <div className={styles.filters}>
        {Object.entries(categories).map(([key, label]) => (
          <button
            key={key}
            aria-pressed={filter === key}
            onClick={() => choose(key)}
          >
            {label} ·{" "}
            {key === "all"
              ? records.length
              : records.filter((x) => x.category === key).length}
          </button>
        ))}
      </div>
      {record ? (
        <div className={styles.grid}>
          <div className={styles.list} aria-label="Hồ sơ khớp" role="group">
            {list.map((r) => (
              <button
                key={r.id}
                aria-pressed={r.id === record.id}
                onClick={() => select(r.id)}
              >
                {r.type === "job" ? (
                  <BriefcaseBusiness size={19} />
                ) : (
                  <BookOpen size={19} />
                )}
                <span>
                  {r.title}
                  <small>
                    {r.id} · {r.provider}
                  </small>
                </span>
              </button>
            ))}
          </div>
          <article className={styles.card} aria-live="polite">
            <div className="row">
              <b>{categories[record.category]}</b>
              <strong style={{ color: "var(--orange)" }}>
                {record.status === "expired"
                  ? t("Đã hết hạn", "Expired")
                  : t("Hiệu lực chưa xác minh", "Availability unknown")}
              </strong>
            </div>
            <h3 className="scene" key={record.id}>
              {record.title}
            </h3>
            <span>
              <MapPin size={16} className="inline" /> {record.location}
            </span>
            <dl>
              {[
                [
                  record.type === "job" ? "Kỹ năng / nhiệm vụ" : "Nội dung học",
                  record.skills,
                ],
                ["Điều kiện ghi nhận", record.conditions],
                [record.type === "job" ? "Thu nhập" : "Học phí", record.price],
                ["Hạn hồ sơ", record.deadline ? date(record.deadline) : null],
              ].map(([key, v]) => (
                <div key={key}>
                  <dt>{key}</dt>
                  <dd>{v ?? "Chưa rõ từ nguồn đã đọc"}</dd>
                </div>
              ))}
            </dl>
            <Original id={record.id} />
            <small>{record.locator}</small>
            <small>
              Công bố lần đầu · {date(record.published)}{" "}
              {record.updated &&
                " • Cập nhật / làm mới · " + date(record.updated)}{" "}
              • Kiểm tra · {date(record.checked)}
            </small>
          </article>
        </div>
      ) : (
        <p role="status">{t("Không có hồ sơ khớp.", "No matching records.")}</p>
      )}
      <small>
        {t(
          "Đối chiếu nội dung công khai, chưa xác nhận với đơn vị. Không có tin nào ở đây được dùng để nhận hồ sơ, tính điểm nghề hay phân bổ ngân sách.",
          "Public references only. No applications, job scoring or budget allocation use these records.",
        )}
      </small>
    </section>
  );
}
