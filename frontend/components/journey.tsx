"use client";

import Link from "next/link";
import { useState, useRef } from "react";
import { useInView } from "framer-motion";
import {
  NotebookPen,
  ScanSearch,
  Compass,
  GraduationCap,
  BriefcaseBusiness,
  ArrowRight,
} from "lucide-react";
import { useApp } from "@/lib/client";
import s from "./journey.module.css";

export function Journey() {
  const { t } = useApp();
  const [current, setCurrent] = useState(0);
  const route = useRef<HTMLDivElement>(null);
  const visible = useInView(route, { once: true, amount: 0.15 });
  const stops = [
    [
      NotebookPen,
      t("Kinh nghiệm hiện tại", "Experience"),
      t(
        "Bạn từng làm công việc gì? Hãy kể một ngày làm việc của bạn, kể cả những việc chưa có chứng chỉ.",
        "Describe a typical working day, including tasks without formal certificates.",
      ),
      t("Kể về công việc", "Describe my work"),
      "/career",
    ],
    [
      ScanSearch,
      t("Nhận diện kỹ năng", "Identify skills"),
      t(
        "Chọn “Phân tích kỹ năng”, rồi xác nhận từng việc bạn đã làm hoặc loại gợi ý chưa đúng.",
        "Analyze your experience, confirm skills you use and reject incorrect suggestions.",
      ),
      t("Thử với hồ sơ mẫu", "Try an example"),
      "/demo",
    ],
    [
      Compass,
      t("Khám phá nghề nghiệp", "Explore careers"),
      t(
        "Đối chiếu kỹ năng của bạn với yêu cầu của từng nghề. Xem cả thu nhập và quãng đường đi làm.",
        "Compare the skills, pay and location of different jobs.",
      ),
      t("Tìm hiểu các nghề", "Explore roles"),
      "/jobs",
    ],
    [
      GraduationCap,
      t("Đào tạo bổ sung", "Further training"),
      t(
        "Tìm lớp dạy kỹ năng còn thiếu. So sánh học phí, thời lượng và ca học phù hợp với bạn.",
        "Find courses for missing skills. Compare tuition, duration and schedules.",
      ),
      t("Tìm khóa học", "Browse courses"),
      "/courses",
    ],
    [
      BriefcaseBusiness,
      t("Tiếp cận cơ hội việc làm", "Find opportunities"),
      t(
        "Xem vị trí việc làm trên bản đồ mô phỏng. Kiểm tra thông tin với đơn vị tuyển dụng trước khi ứng tuyển.",
        "Explore the simulated map. Verify postings directly with employers before applying.",
      ),
      t("Mở bản đồ", "Open map"),
      "/map",
    ],
  ] as const;
  const [, name, description, action, href] = stops[current];
  return (
    <section id="journey" className={"wrap home-section " + s.journey}>
      <h2>
        {t(
          "Bạn đang ở đâu trên hành trình chuyển nghề?",
          "Where are you on your career journey?",
        )}
      </h2>
      <div className={s.route} ref={route} data-ready={visible}>
        <svg
          viewBox="0 0 1000 80"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            pathLength="1"
            d="M100 53 C200 53 200 27 300 27 S400 53 500 53 S600 27 700 27 S800 53 900 53"
          />
        </svg>
        {stops.map(([Icon, label], i) => (
          <div key={i} className={s.stop}>
            <button
              aria-controls="flight-detail"
              aria-pressed={current === i}
              onClick={() => setCurrent(i)}
            >
              <span>
                <Icon size={23} />
              </span>
              {label}
            </button>
            {current === i && (
              <div id="flight-detail" className={s.detail}>
                <p aria-live="polite">
                  <b>{name}</b>
                  {description}
                </p>
                <Link href={href} prefetch={false} className="link">
                  {action} <ArrowRight size={18} />
                </Link>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
