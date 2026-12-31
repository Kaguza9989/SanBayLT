"use client";
import Link from "next/link";
import {
  MapPin,
  ArrowRight,
  Sparkles,
  CirclePlay,
  ArrowUpRight,
  ArrowDown,
  Bus,
  CheckCircle2,
  Cpu,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useApp, useCatalog } from "@/lib/client";
import { money } from "@/lib/types";
import { Loading } from "@/components/common";

import { Airport, terminal } from "@/components/airport";
import { StoryArc } from "@/components/story";
import { Journey } from "@/components/journey";

export default function Home() {
  const { t } = useApp();
  const { data, error } = useCatalog();
  return (
    <>
      <link rel="preload" as="image" fetchPriority="high" href={terminal} />
      <section className="hero">
        <Airport />
        <div className="wrap">
          <div className="hero-copy">
            <span className="location" style={{ maxWidth: "100%", whiteSpace: "normal", lineHeight: 1.35 }}>
              <MapPin size={16} aria-hidden="true" style={{ flexShrink: 0 }} />
              {t(
                "Long Thành · Đồng Nai · DNTU SKYROOTS",
                "Long Thành · Đồng Nai · DNTU SKYROOTS",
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
                "Tìm nghề phù hợp với kỹ năng của bạn, biết cần học gì và liệu bạn có thể đi làm rồi trở về sau mỗi ca quanh sân bay Long Thành.",
                "Find careers that match your skills, see what training you need, and verify whether you can commute both ways for every shift around Long Thành Airport.",
              )}
            </p>
            <div className="row">
              <Button size="lg" asChild>
                <Link prefetch={false} href="/career">
                  <Sparkles />
                  {t("Tìm nghề phù hợp", "Find suitable careers")}
                  <ArrowRight />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link prefetch={false} href="/demo">
                  <CirclePlay />
                  {t("Trải nghiệm 90 giây", "90-second experience")}
                </Link>
              </Button>
            </div>
            <div className="hero-proof">
              <span>
                <CheckCircle2 size={15} color="var(--green)" aria-hidden="true" />
                {t("AI gợi ý kỹ năng · 40 nghề mẫu", "AI skill match · 40 sample roles")}
              </span>
              <span>
                <Bus size={15} color="var(--orange)" aria-hidden="true" />
                {t("ShiftWay 24h kiểm tra xe hai chiều", "ShiftWay 24h two-way transit check")}
              </span>
              <span>
                <Cpu size={15} color="var(--blue)" aria-hidden="true" />
                {process.env.NEXT_PUBLIC_SAMPLE === "1"
                  ? t("CP-SAT · dữ liệu mô phỏng minh bạch", "CP-SAT · transparent simulation")
                  : t("CP-SAT · dữ liệu mô phỏng cục bộ", "CP-SAT · local-first simulation")}
              </span>
            </div>
          </div>
          <a
            href="#story"
            className="down"
            aria-label={t("Xem hành trình chuyển nghề", "Explore transition journey")}
          >
            <ArrowDown />
          </a>
        </div>
      </section>
      <StoryArc />
      <Journey />
      <section className="wrap home-section">
        <div className="between">
          <div>
            <h2>{t("Việc làm mẫu quanh sân bay", "Sample airport area jobs")}</h2>
            <p>
              {t(
                "Dữ liệu mô phỏng quanh vùng đô thị sân bay Long Thành · Dùng để khám phá lộ trình, không phải tin tuyển dụng xác nhận.",
                "Simulated catalog around Long Thành Airport · For transition exploration only, not confirmed openings.",
              )}
            </p>
          </div>
          <Link prefetch={false} href="/jobs" className="link">
            {t("Xem tất cả 40 nghề mẫu", "Browse all 40 roles")} <ArrowRight size={17} />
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
