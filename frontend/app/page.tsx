"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Briefcase,
  Calculator,
  ChevronDown,
  ClipboardCheck,
  Compass,
  MapPin,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { Airport } from "@/components/airport";
import { Button } from "@/components/ui/button";
import { useApp } from "@/lib/client";
import {
  HOME_PERSONAS,
  POLICY_TIER_MAP,
  type PersonaPreset,
} from "@/lib/data/dongnai-ecosystem";
import { evaluateCareerMatches } from "@/lib/engines/career-engine";
import { useTerraWingStore } from "@/lib/store";
import { money } from "@/lib/types";

export default function HomePage() {
  const { t } = useApp();
  const router = useRouter();
  const { state, applyPersona } = useTerraWingStore();
  const [activePersonaId, setActivePersonaId] = useState<PersonaPreset["id"]>(
    HOME_PERSONAS[0].id,
  );

  const selectedPersona =
    HOME_PERSONAS.find((p) => p.id === activePersonaId) ?? HOME_PERSONAS[0];

  const previewGrant =
    POLICY_TIER_MAP[selectedPersona.policyTierId]?.defaultGrantVnd ?? 0;

  // Uses the EXACT SAME career + unified finance engine as /career, /finance & /profile!
  const previewMatches = evaluateCareerMatches(
    {
      currentJob: selectedPersona.currentJob,
      areaId: selectedPersona.areaId,
      confirmedSkills: selectedPersona.suggestedSkills,
      rejectedSuggestedSkills: [],
      practicedSkills: [],
      budgetVnd: selectedPersona.budgetVnd,
      freeHoursPerWeek: selectedPersona.freeHoursPerWeek,
      policyTierId: selectedPersona.policyTierId,
      confirmedGrantVnd: previewGrant,
      currentMonthlyIncome: selectedPersona.currentIncomeVnd,
    },
    state.courses,
  ).slice(0, 2);

  const handleSelectPersona = (persona: PersonaPreset) => {
    setActivePersonaId(persona.id);
    applyPersona(persona);
  };

  return (
    <>
      {/* Preserved 100% original TerraWing airplane hero, flight arc & motion.css */}
      <section className="hero">
        <Airport />
        <div className="wrap">
          <div className="hero-copy">
            <span className="location">
              <MapPin size={16} />
              {t(
                "Vùng đô thị sân bay Long Thành, Đồng Nai",
                "Long Thanh Airport Region, Dong Nai",
              )}
            </span>
            <h1>
              {t("Từ cánh đồng đến ", "From fields to ")}
              <em>{t("cánh bay.", "flight.")}</em>
            </h1>
            <p>
              {t(
                "Giúp người dân Long Thành tìm nghề mới phù hợp với kỹ năng sẵn có, làm thử công việc trước khi đóng học phí, tính rõ chi phí hoàn vốn và tránh bẫy lừa đảo tuyển dụng.",
                "Helping Long Thanh residents discover realistic airport-area jobs, try tasks before paying tuition, calculate costs transparently, and avoid recruitment scams.",
              )}
            </p>
            <div className="row">
              <Button size="lg" className="big" asChild>
                <Link prefetch={false} href="/career">
                  <Compass />
                  {t("Tìm nghề phù hợp với tôi", "Find My Best Career")}
                  <ArrowRight />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="big" asChild>
                <Link prefetch={false} href="/practice">
                  <ClipboardCheck />
                  {t("Thử nghề trước khi đăng ký học", "Try Work Before Training")}
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="big" asChild>
                <Link prefetch={false} href="/jobs">
                  <Briefcase />
                  {t("Tìm việc và tạo hồ sơ", "Jobs & Quick CV")}
                </Link>
              </Button>
            </div>
            <div className="hero-proof">
              <span>
                <UserCheck size={16} />
                {t(
                  "Dễ dùng trên điện thoại · Không cần kinh nghiệm viết CV",
                  "Mobile-friendly · No resume writing experience needed",
                )}
              </span>
              <span>
                <ShieldCheck size={16} />
                {t(
                  "Đối chiếu chính sách hỗ trợ học nghề Đồng Nai & kiểm tra tin lừa đảo",
                  "Grounded in Dong Nai vocational policies & scam screening",
                )}
              </span>
            </div>
          </div>
          <a
            href="#quick-start"
            className="down"
            aria-label={t("Cuộn xuống chọn nhóm đối tượng nhanh", "Scroll to quick start")}
          >
            <ChevronDown size={22} />
          </a>
        </div>
      </section>

      {/* 4 Resident Personas — Instant Unified Preview */}
      <section id="quick-start" className="quick-start">
        <div className="wrap">
          <span className="eyebrow">
            <Sparkles size={13} />
            {t("Bắt đầu nhanh trong 1 phút", "Quick start in 1 minute")}
          </span>
          <h2>
            {t(
              "Công việc hiện tại của bạn gần giống nhóm nào nhất?",
              "Which group best matches your current situation?",
            )}
          </h2>
          <p>
            {t(
              "Chọn 1 nhóm bên dưới để điền sẵn gợi ý khởi đầu (bạn có thể sửa lại bất cứ lúc nào) và xem ngay tổng chi phí trực tiếp dự kiến.",
              "Pick a starting group (fully editable) to preview realistic airport-area paths and transparent upfront costs.",
            )}
          </p>

          <div
            className="persona-grid"
            role="group"
            aria-label={t("Chọn nhanh 4 nhóm đối tượng", "Select 1 of 4 resident groups")}
          >
            {HOME_PERSONAS.map((persona) => (
              <button
                key={persona.id}
                type="button"
                className="persona-card"
                aria-pressed={activePersonaId === persona.id}
                onClick={() => handleSelectPersona(persona)}
              >
                <strong>{t(persona.label, persona.enLabel)}</strong>
                <small>{persona.subtitle}</small>
                <span className="tag ok" style={{ width: "fit-content", marginTop: 4 }}>
                  {t("Tiết kiệm mẫu:", "Sample savings:")} {money(persona.budgetVnd)}
                </span>
              </button>
            ))}
          </div>

          <div className="quick-preview stack">
            <div className="between">
              <div>
                <h3>
                  {t("Gợi ý khởi đầu cho:", "Starting preview for:")}{" "}
                  {t(selectedPersona.label, selectedPersona.enLabel)}
                </h3>
                <small>
                  {t(
                    "Tổng tiền mặt trực tiếp bên dưới đã tính gộp học phí sau hỗ trợ dự kiến + chi phí hồ sơ theo từng nghề + chi phí phát sinh — đồng nhất với trang Tài chính và Hồ sơ.",
                    "Direct upfront cost includes net tuition + career-specific document fees + incidentals — identical across all pages.",
                  )}
                </small>
              </div>
              <div className="row">
                <Button
                  size="sm"
                  onClick={() => {
                    applyPersona(selectedPersona);
                    router.push("/career");
                  }}
                >
                  {t("Xem chi tiết & xác nhận kỹ năng", "Review & confirm skills")}{" "}
                  <ArrowRight size={15} />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    applyPersona(selectedPersona);
                    router.push("/practice");
                  }}
                >
                  {t("Làm thử việc 90 giây", "Try 90s work task")}
                </Button>
              </div>
            </div>

            <div className="grid2">
              {previewMatches.map((m) => (
                <div key={m.career.id} className="callout">
                  <div className="between">
                    <strong>{t(m.career.title, m.career.enTitle)}</strong>
                    <span className="tag ok">
                      {m.matchScore}/100 {t("điểm phù hợp", "fit")}
                    </span>
                  </div>
                  <small>{m.whyRecommended}</small>
                  <div className="row" style={{ gap: 8 }}>
                    <span className="tag">
                      {t("Tiền mặt cần chuẩn bị:", "Direct upfront:")}{" "}
                      <b>{money(m.finance.directUpfrontVnd)}</b>
                    </span>
                    <span className="tag">
                      {t("Học khoảng:", "Training:")} ~{m.weeksUntilApply}{" "}
                      {t("tuần", "wks")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Focused 4-Step Citizen Flow (Zero Tech Jargon) */}
      <section className="home-section">
        <div className="wrap stack">
          <div>
            <h2>
              {t(
                "Bốn bước rõ ràng để chuyển nghề an toàn quanh sân bay Long Thành",
                "Four Clear Steps to Transition Safely Around Long Thanh Airport",
              )}
            </h2>
            <p>
              {t(
                "Mỗi công cụ giải quyết đúng một nỗi lo thực tế: học nghề gì, có hợp không, tốn bao nhiêu tiền và tìm việc chính thống ở đâu.",
                "Each step answers one real concern: which job fits, whether you enjoy it, what it really costs, and where to apply safely.",
              )}
            </p>
          </div>

          {/* Qiaomu UI Learn Bento Grid Showcase (Asymmetric 12-col Editorial Layout) */}
          <div className="bento-grid">
            <Link prefetch={false} href="/career" className="module-card bento-wide bento-sky">
              <div className="between">
                <span className="feature-emblem" data-tone="blue"><Compass size={22} /></span>
                <span className="tag">{t("Bước 1 · Gợi ý công bằng", "Step 1 · Fair Matching")}</span>
              </div>
              <h3>{t("1. Tìm nghề & Lộ trình học", "1. Find Career & Courses")}</h3>
              <p>
                {t(
                  "Xác nhận kỹ năng đời thường, xem 3 phương án khóa học (rẻ nhất, nhanh nhất, lấp kỹ năng tốt nhất) và điều kiện bắt buộc — không trừ điểm theo tuổi.",
                  "Confirm your skills, compare 3 optimized training pathways, and check mandatory prerequisites.",
                )}
              </p>
              <span className="link">{t("Bắt đầu tìm nghề", "Start matching")} <ArrowRight size={14} /></span>
            </Link>

            <Link prefetch={false} href="/practice" className="module-card bento-narrow bento-emerald">
              <div className="between">
                <span className="feature-emblem" data-tone="terra"><ClipboardCheck size={22} /></span>
                <span className="tag ok">{t("60–120 giây", "60–120s")}</span>
              </div>
              <h3>{t("2. Thử nghề trước khi học", "2. Try Real Tasks First")}</h3>
              <p>
                {t(
                  "Làm thử 6 công việc thực tế (kho vận, hành khách, suất ăn, khoang tàu bay, cảnh quan, điều phối) trước khi đóng học phí.",
                  "Test yourself on 6 realistic short airport tasks before spending money on courses.",
                )}
              </p>
              <span className="link">{t("Thử nghề ngay", "Try a task")} <ArrowRight size={14} /></span>
            </Link>

            <Link prefetch={false} href="/finance" className="module-card bento-narrow bento-amber">
              <div className="between">
                <span className="feature-emblem" data-tone="signal"><Calculator size={22} /></span>
                <span className="tag warn">{t("3 kịch bản", "3 Scenarios")}</span>
              </div>
              <h3>{t("3. Tính chi phí & Hoàn vốn", "3. Calculate Costs & Payback")}</h3>
              <p>
                {t(
                  "Tự chỉnh mọi giả định thu nhập, chính sách hỗ trợ Đồng Nai và xem biểu đồ dòng tiền 24 tháng rõ từng đồng.",
                  "Customize every financial assumption and compare Conservative, Base, and Optimistic 24-month projections.",
                )}
              </p>
              <span className="link">{t("Tính tài chính", "Open calculator")} <ArrowRight size={14} /></span>
            </Link>

            <Link prefetch={false} href="/shield" className="module-card bento-wide bento-aqua">
              <div className="between">
                <span className="feature-emblem" data-tone="blue"><ShieldCheck size={22} /></span>
                <span className="tag">{t("Khiên Shield & Bản đồ", "Shield & Map")}</span>
              </div>
              <h3>{t("4. Kiểm tra tin lừa đảo & Bản đồ Long Thành", "4. Check Job Ads & Map")}</h3>
              <p>
                {t(
                  "Tô sáng cụm từ bẫy cọc suất, phí đồng phục, Telegram/OTP và xem khoảng cách đi lại thực tế tới 4 trường nghề, KCN và khu tái định cư Đồng Nai.",
                  "Spot recruitment traps inline and check estimated distances to real Dong Nai schools and industrial parks.",
                )}
              </p>
              <span className="link">{t("Kiểm tra tin ngay", "Scan a job notice")} <ArrowRight size={14} /></span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
