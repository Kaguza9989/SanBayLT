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
  Map,
  Compass,
  GraduationCap,
  ShieldCheck,
  BriefcaseBusiness,
  SlidersHorizontal,
  Bus,
  CheckCircle2,
  Cpu,
} from "lucide-react";
import { useReveal } from "@/lib/use-reveal";
import { Button } from "@/components/ui/button";
import { useApp, useCatalog } from "@/lib/client";
import { money } from "@/lib/types";
import { Loading } from "@/components/common";

import { Airport, terminal } from "@/components/airport";
import { StoryArc } from "@/components/story";
import { Journey } from "@/components/journey";

export default function Home() {
  const { t } = useApp(),
    track = useReveal<HTMLDivElement>(".feature");
  const { data, error } = useCatalog();
  const items = [
    {
      href: "/career",
      title: t("Lộ trình nghề nghiệp", "Career roadmap"),
      sub: t("Từ kỹ năng đến nghề mới", "Build on your existing skills"),
      tag: t("Tư vấn AI", "AI Match"),
      tone: "wing",
      Icon: Compass,
    },
    {
      href: "/shiftway",
      title: "ShiftWay · Policy Lab",
      sub: t("Kiểm tra giờ ca, xe về & quỹ hỗ trợ", "Check shifts, return buses & budgets"),
      tag: t("Điểm nhấn", "Spotlight"),
      tone: "signal",
      Icon: Bus,
    },
    {
      href: "/map",
      title: t("Bản đồ việc làm", "Job map"),
      sub: t("Tìm việc gần nơi bạn sống", "Find work close to home"),
      tag: t("Địa bàn", "Spatial"),
      tone: "terra",
      Icon: Map,
    },
    {
      href: "/courses",
      title: t("Khóa đào tạo", "Training courses"),
      sub: t("Bổ sung kỹ năng còn thiếu", "Close your skill gaps"),
      tag: t("31 khóa mẫu", "31 courses"),
      tone: "terra",
      Icon: GraduationCap,
    },
    {
      href: "/shield",
      title: "TerraWing Shield",
      sub: t("Kiểm tra tin tuyển dụng", "Review job announcements"),
      tag: t("Bảo vệ", "Safety"),
      tone: "signal",
      Icon: ShieldCheck,
    },
    {
      href: "/jobs",
      title: t("Cơ hội việc làm", "Openings"),
      sub: t("Khám phá theo ngành", "Discover job categories"),
      tag: t("40 nghề mẫu", "40 roles"),
      tone: "wing",
      Icon: BriefcaseBusiness,
    },
    {
      href: "/simulation",
      title: t("Mô phỏng số", "Simulation"),
      sub: t("Tối ưu ngân sách đào tạo", "Optimize training budgets"),
      tag: "CP-SAT",
      tone: "wing",
      Icon: SlidersHorizontal,
    },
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
              : el.scrollLeft +
                d *
                  (el.children[0].clientWidth +
                    parseFloat(getComputedStyle(el).columnGap)),
      });
  }
  return (
    <>
      <link rel="preload" as="image" fetchPriority="high" href={terminal} />
      <section className="hero">
        <Airport />
        <div className="wrap">
          <div className="hero-copy">
            <span className="location">
              <MapPin size={16} aria-hidden="true" />
              {t(
                "Long Thành · Đồng Nai  |  DNTU SKYROOTS",
                "Long Thành · Đồng Nai  |  DNTU SKYROOTS",
              )}
            </span>
            <h1>
              {t("Từ cánh đồng", "From Fields")}
              <br />
              {t("đến ", "to ")}
              <em>{t("cánh bay.", "Flight.")}</em>
            </h1>
            <p>
              {t(
                "Đồng hành cùng người dân vùng đô thị sân bay Long Thành nhận diện kỹ năng sẵn có, lập lộ trình học nghề, kiểm tra chuyến xe đi–về theo ca và tối ưu ngân sách hỗ trợ bằng dữ liệu mô phỏng minh bạch.",
                "Supporting Long Thành Airport residents with AI skill recognition, training roadmaps, shift-aware return transit checks, and transparent budget optimization.",
              )}
            </p>
            <div className="row">
              <Button size="lg" asChild>
                <Link prefetch={false} href="/career">
                  <Sparkles />
                  {t("Khám phá lộ trình chuyển nghề", "Explore career roadmap")}
                  <ArrowRight />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link prefetch={false} href="/demo">
                  <CirclePlay />
                  {t("Xem demo 90 giây", "View 90-second demo")}
                </Link>
              </Button>
            </div>
            <div className="hero-proof">
              <span>
                <CheckCircle2 size={15} color="var(--green)" aria-hidden="true" />
                {t("40 nghề & 31 khóa mô phỏng", "40 roles & 31 sample courses")}
              </span>
              <span>
                <Bus size={15} color="var(--orange)" aria-hidden="true" />
                {t("Kiểm tra ca làm & xe về 2 chiều", "Two-way shift & bus check")}
              </span>
              <span>
                <Cpu size={15} color="var(--blue)" aria-hidden="true" />
                {process.env.NEXT_PUBLIC_SAMPLE === "1"
                  ? t("Tối ưu CP-SAT · dữ liệu mẫu", "CP-SAT · sample data")
                  : t("Tối ưu CP-SAT · 100% cục bộ", "CP-SAT optimization · Local-first")}
              </span>
            </div>
          </div>
          <a
            href="#story"
            className="down"
            aria-label={t("Khám phá câu chuyện", "Explore story")}
          >
            <ArrowDown />
          </a>
        </div>
      </section>
      <StoryArc />
      <Journey />
      <section id="explore" className="wrap home-section">
        <div className="between">
          <div>
            <h2>{t("Khám phá hệ sinh thái TerraWing", "Explore TerraWing")}</h2>
            <p>
              {t(
                "Các công cụ nối liền từ nhận diện kỹ năng cá nhân đến hoạch định ngân sách đô thị.",
                "Connected tools from personal skill discovery to urban workforce planning.",
              )}
            </p>
          </div>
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
          {items.map(({ href, title, sub, tag, tone, Icon }) => (
            <Link prefetch={false} className="feature" key={href} href={href}>
              <div className="feature-head">
                <span className="feature-emblem" data-tone={tone} aria-hidden="true">
                  <Icon size={24} />
                </span>
                <span className="feature-tag">{tag}</span>
              </div>
              <ArrowUpRight className="feature-arrow" aria-hidden="true" />
              <h3>{title}</h3>
              <p>{sub}</p>
            </Link>
          ))}
        </div>
      </section>
      <section className="wrap home-section">
        <div className="between">
          <div>
            <h2>{t("Việc làm quanh sân bay", "Airport area jobs")}</h2>
            <p>
              {t(
                "Danh mục thử nghiệm · Dữ liệu mô phỏng quanh vùng đô thị sân bay Long Thành",
                "Sample catalog · Simulated listings around Long Thành Airport",
              )}
            </p>
          </div>
          <Link prefetch={false} href="/jobs" className="link">
            {t("Xem tất cả", "Browse all")} <ArrowRight size={17} />
          </Link>
        </div>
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
