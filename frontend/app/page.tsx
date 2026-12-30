"use client";
import Link from "next/link";
import {
  MapPin,
  ArrowRight,
  Sparkles,
  CirclePlay,
  ArrowUpRight,
  ChevronRight,
  ChevronLeft,
  ArrowDown,
} from "lucide-react";
import { useReveal } from "@/lib/use-reveal";
import { Button } from "@/components/ui/button";
import { useApp, useCatalog } from "@/lib/client";
import { money } from "@/lib/types";
import { Loading } from "@/components/common";

// Decorative only. The curve follows the crop of the airport photograph.
function Sky() {
  const arc = "M381 108 Q467 71 538 62 C657 47 734 73 854 43 Q956 18 1020 -20";
  return (
    <div className="sky" aria-hidden="true">
      <svg viewBox="0 0 1000 385" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="sky-light">
            <stop stopColor="white" stopOpacity="0" />
            <stop offset=".26" stopColor="white" stopOpacity=".9" />
            <stop offset=".74" stopColor="white" stopOpacity=".75" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </linearGradient>
        </defs>
        <g fill="none" strokeLinecap="round" stroke="url(#sky-light)">
          <path className="sky-line" d={arc} pathLength="1" strokeWidth="1.1" />
          <path className="sky-glint" d={arc} pathLength="1" strokeWidth="4" />
        </g>
        <g className="waypoint">
          <circle cx="538" cy="62" r="7" fill="white" fillOpacity=".23" />
          <circle cx="538" cy="62" r="3" fill="white" />
        </g>
        <g className="waypoint">
          <circle cx="854" cy="43" r="9" fill="white" fillOpacity=".23" />
          <circle
            cx="854"
            cy="43"
            r="4"
            fill="#ff962f"
            stroke="white"
            strokeWidth="1.6"
          />
        </g>
      </svg>
    </div>
  );
}

export default function Home() {
  const { t } = useApp(),
    track = useReveal<HTMLDivElement>(".feature");
  const { data, error } = useCatalog();
  const items = [
    [
      "/map",
      t("Bản đồ việc làm", "Job map"),
      t("Tìm việc gần nơi bạn sống", "Find work close to home"),
      0,
    ],
    [
      "/career",
      t("Lộ trình nghề nghiệp", "Career roadmap"),
      t("Từ kỹ năng đến nghề mới", "Build on your existing skills"),
      1,
    ],
    [
      "/courses",
      t("Khóa đào tạo", "Training courses"),
      t("Bổ sung kỹ năng còn thiếu", "Close your skill gaps"),
      4,
    ],
    [
      "/shield",
      "AeroShield",
      t("Kiểm tra tin tuyển dụng", "Review job announcements"),
      2,
    ],
    [
      "/jobs",
      t("Cơ hội việc làm", "Openings"),
      t("Khám phá theo ngành", "Discover job categories"),
      3,
    ],
    [
      "/simulation",
      t("Mô phỏng số", "Simulation"),
      t("Tối ưu ngân sách đào tạo", "Optimize training budgets"),
      5,
    ],
  ] as const;
  function scroll(d: number) {
    const el = track.current;
    if (el)
      el.scrollTo({
        left:
          d < 0 && el.scrollLeft < 1
            ? el.scrollWidth
            : d > 0 && el.scrollLeft + el.clientWidth >= el.scrollWidth - 1
              ? 0
              : el.scrollLeft + d * (el.children[0].clientWidth + 20),
      });
  }
  return (
    <>
      <section className="hero">
        <Sky />
        <div className="wrap">
          <div className="hero-copy">
            <span className="location">
              <MapPin size={17} />
              {t("Long Thành, Đồng Nai", "Long Thành, Đồng Nai")}
            </span>
            <h1>
              {t("Từ nhường đất", "From land transition")}
              <br />
              {t("đến ", "to ")}
              <em>{t("cơ hội việc làm.", "new careers.")}</em>
            </h1>
            <p>
              {t(
                "Từ công việc bạn từng làm, tìm nghề phù hợp quanh sân bay Long Thành và xem cần học thêm gì. Hãy thử với dữ liệu mô phỏng.",
                "Discover your skills, plan your training and explore jobs around Long Thành International Airport.",
              )}
            </p>
            <div className="row">
              <Button size="lg" asChild>
                <Link prefetch={false} href="/career">
                  <Sparkles />
                  {t("Tư vấn nghề với AI", "Get AI guidance")}
                  <ArrowRight />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link prefetch={false} href="/demo">
                  <CirclePlay />
                  {t("Xem demo · 90 giây", "View demo · 90 sec")}
                </Link>
              </Button>
            </div>
          </div>
          <a
            href="#explore"
            className="down"
            aria-label={t("Khám phá", "Explore")}
          >
            <ArrowDown />
          </a>
        </div>
      </section>
      <section id="explore" className="wrap home-section">
        <div className="between">
          <h2>{t("Khám phá AeroLink", "Explore AeroLink")}</h2>
          <div className="row">
            <Button
              variant="outline"
              size="icon"
              aria-label={t("Trước", "Previous")}
              onClick={() => scroll(-1)}
            >
              <ChevronLeft />
            </Button>
            <Button
              size="icon"
              variant="outline"
              aria-label={t("Sau", "Next")}
              onClick={() => scroll(1)}
            >
              <ChevronRight />
            </Button>
          </div>
        </div>
        <div ref={track} className="features">
          {items.map(([href, title, sub, i]) => (
            <Link
              prefetch={false}
              className={"feature color" + i}
              key={href}
              href={href}
            >
              <span
                className="art"
                style={{
                  backgroundPosition:
                    (i % 3) * 50 + "% " + Math.floor(i / 3) * 100 + "%",
                }}
              />
              <ArrowUpRight />
              <h3>{title}</h3>
              <p>{sub}</p>
            </Link>
          ))}
        </div>
      </section>
      <section className="wrap home-section">
        <div className="between">
          <h2>{t("Việc làm quanh sân bay", "Airport area jobs")}</h2>
          <Link prefetch={false} href="/jobs" className="link">
            {t("Xem tất cả", "Browse all")} <ArrowRight size={17} />
          </Link>
        </div>
        <p>
          {t(
            "Danh mục thử nghiệm · Dữ liệu mô phỏng",
            "Sample catalog · Simulated data",
          )}
        </p>
        {data && !data.jobs.some((j) => j.simulated) ? (
          <p>
            {t("Chưa có tin mẫu để hiển thị.", "No sample jobs available.")}
          </p>
        ) : data ? (
          <div className="joblines">
            {data.jobs
              .filter((j) => j.simulated)
              .slice(0, 5)
              .map((j) => (
                <Link prefetch={false} href={"/jobs?id=" + j.id} key={j.id}>
                  <strong>{j.title}</strong>
                  <span>{j.area}</span>
                  <b>{money(j.salary)}</b>
                  <ArrowUpRight />
                </Link>
              ))}
          </div>
        ) : (
          <Loading error={error} />
        )}
      </section>
    </>
  );
}
