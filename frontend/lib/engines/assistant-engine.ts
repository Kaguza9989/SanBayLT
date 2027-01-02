import {
  CAREER_ROLE_MAP,
  CAREER_ROLES,
  POLICY_TIER_MAP,
  SEED_COURSES,
  SKILL_LABEL_MAP,
  type EcosystemCourse,
  type PolicyTierId,
  type SkillId,
} from "@/lib/data/dongnai-ecosystem";
import { analyzeJobNotice } from "@/lib/engines/shield-engine";

export type AssistantUserContext = {
  enabled: boolean;
  areaName: string;
  confirmedSkills: SkillId[];
  budgetVnd: number;
  policyTierId: PolicyTierId;
  targetCareerId: string;
  courses: EcosystemCourse[];
};

export type AssistantAction = {
  label: string;
  href: string;
  prefillCareerBudget?: number;
  prefillJobText?: string;
};

export type AssistantReply = {
  text: string;
  actions?: AssistantAction[];
  note?: string;
};

export const ASSISTANT_QUICK_PROMPTS = [
  "Tôi làm vườn thì có thể chuyển sang nghề gì?",
  "Tôi có 2 triệu đồng thì học nghề gì?",
  "Tôi cần chuẩn bị hồ sơ gì để xin việc quanh sân bay?",
  "Có khóa học nào phù hợp với kỹ năng của tôi?",
  "Tin tuyển dụng này có dấu hiệu lừa đảo không?",
  "Tôi nên bắt đầu từ đâu trên TerraWing?",
];

export function replyToAssistant(
  rawQuestion: string,
  ctx?: AssistantUserContext,
): AssistantReply {
  const q = rawQuestion.trim();
  const lower = q.toLowerCase();
  const courses = ctx?.courses?.length ? ctx.courses : SEED_COURSES;

  const ctxPrefix =
    ctx?.enabled && ctx.confirmedSkills.length > 0
      ? `[Dựa trên ngữ cảnh bạn cho phép: ${ctx.areaName}, ngân sách ${ctx.budgetVnd.toLocaleString("vi-VN")} ₫, ${ctx.confirmedSkills.length} kỹ năng đã xác nhận]\n`
      : "";

  // 1. Direct scam snippet pasted into chat
  if (
    q.length > 42 &&
    /(cọc|phí đồng phục|chạy suất|telegram|otp|tuyển gấp|lương\s*\d{2})/i.test(q)
  ) {
    const check = analyzeJobNotice(q);
    return {
      text: `${ctxPrefix}Kết quả quét nhanh TerraWing Shield: ${check.levelLabel} (${check.score}/100).\n${check.summary}${
        check.reasons.length
          ? `\n• ${check.reasons.slice(0, 3).join("\n• ")}`
          : ""
      }`,
      actions: [{ label: "Mở Khiên Shield xem tô sáng chi tiết", href: "/shield" }],
      note: "Công cụ tra cứu quy tắc nội bộ — không gửi nội dung ra bên ngoài.",
    };
  }

  // 2. Budget-based query ("Tôi có 2 triệu đồng thì học nghề gì?")
  const budgetMatch = lower.match(/(\d+(?:[.,]\d+)?)\s*(?:triệu|tr)\b/);
  if (budgetMatch || /(ngân sách|tiền|học phí|hỗ trợ|chính sách|hoàn vốn)/i.test(lower)) {
    const askedBudget = budgetMatch
      ? Math.round(Number(budgetMatch[1].replace(",", ".")) * 1_000_000)
      : ctx?.enabled
        ? ctx.budgetVnd
        : 2_000_000;

    const grant = ctx?.enabled
      ? (POLICY_TIER_MAP[ctx.policyTierId]?.defaultGrantVnd ?? 0)
      : 0;

    const affordable = courses
      .filter((c) => Math.max(0, c.costVnd - grant) <= askedBudget + 800_000)
      .sort((a, b) => a.costVnd - b.costVnd)
      .slice(0, 3);

    const lines = affordable.map(
      (c) =>
        `• ${c.title} (${c.providerName}, ~${c.weeks} tuần, ước tính ${c.costVnd.toLocaleString("vi-VN")} ₫)`,
    );

    return {
      text:
        `${ctxPrefix}Với ngân sách khoảng ${askedBudget.toLocaleString("vi-VN")} ₫` +
        `${grant > 0 ? ` (chưa kể mức hỗ trợ tham khảo ${grant.toLocaleString("vi-VN")} ₫ nếu hồ sơ diện chính sách được duyệt)` : ""}:\n` +
        (lines.length
          ? `Các khóa ngắn hạn có chi phí gần nhất trong danh mục tham khảo:\n${lines.join("\n")}\n`
          : "Các khóa sơ cấp hiện có ước tính từ 1,8 – 6,5 triệu ₫. ") +
        "Lưu ý: nếu bạn thuộc hộ thu hồi đất dự án sân bay (QĐ 12/2024 & QĐ 46/2015: tối đa 3 triệu ₫) hoặc bộ đội xuất ngũ (NĐ 27/2016: Thẻ học nghề), số tiền tự chi có thể giảm đáng kể.",
      actions: [
        {
          label: `Điền sẵn ngân sách ${(askedBudget / 1_000_000).toFixed(1)}tr vào Tìm nghề`,
          href: "/career",
          prefillCareerBudget: askedBudget,
        },
        { label: "Tính hoàn vốn 3 kịch bản", href: "/finance" },
      ],
      note: "Học phí là mức ước tính minh họa; cần hỏi trực tiếp trường nghề khi đăng ký.",
    };
  }

  // 2b. Skill-matched courses recommendation ("Có khóa học nào phù hợp với kỹ năng của tôi?")
  if (/(khóa học nào|học khóa nào|phù hợp với kỹ năng)/i.test(lower)) {
    const owned = new Set(ctx?.enabled ? ctx.confirmedSkills : []);
    const ranked = [...courses]
      .map((c) => {
        const missing = c.skillsCovered.filter((sk) => !owned.has(sk));
        const overlap = c.skillsCovered.filter((sk) => owned.has(sk));
        return { course: c, missing, overlap };
      })
      .sort(
        (a, b) =>
          b.missing.length - a.missing.length ||
          a.course.costVnd - b.course.costVnd,
      )
      .slice(0, 3);

    const lines = ranked.map(
      ({ course, missing }) =>
        `• ${course.title} (${course.providerName}, ~${course.weeks} tuần, ${course.costVnd.toLocaleString("vi-VN")} ₫)` +
        (missing.length
          ? ` — bổ sung: ${missing.map((s) => SKILL_LABEL_MAP[s]).join(", ")}`
          : " — củng cố chứng chỉ sơ cấp"),
    );

    return {
      text:
        `${ctxPrefix}Dựa trên kỹ năng bạn đã xác nhận${
          owned.size > 0
            ? ` (${Array.from(owned).map((s) => SKILL_LABEL_MAP[s]).join(", ")})`
            : ""
        }, đây là 3 khóa ngắn hạn bổ sung khoảng trống kỹ năng sát nhất:\n${lines.join("\n")}`,
      actions: [
        { label: "Xem toàn bộ khóa học Đồng Nai", href: "/jobs?tab=courses" },
        { label: "Xem 3 phương án tối ưu tại Tìm nghề", href: "/career" },
      ],
      note: "Học phí là ước tính tham khảo; bấm liên kết chính thức trường nghề để xác nhận lịch khai giảng.",
    };
  }

  // 3. Gardening / farming / driving / skill career question
  if (/(làm vườn|nông|trồng|xe tải|tài xế|kho|hợp nghề|chuyển sang nghề|kỹ năng của tôi)/i.test(lower)) {
    const careerHint = /(vườn|nông|trồng)/i.test(lower)
      ? [
          CAREER_ROLE_MAP.aerotropolis_landscape,
          CAREER_ROLE_MAP.forklift_logistics,
          CAREER_ROLE_MAP.aircraft_cabin,
        ]
      : [
          CAREER_ROLE_MAP.forklift_logistics,
          CAREER_ROLE_MAP.ground_handling,
          CAREER_ROLE_MAP.aerotropolis_landscape,
        ];

    const listText = careerHint
      .filter(Boolean)
      .map(
        (c, i) =>
          `${i + 1}. ${c.title} — đào tạo khoảng ${c.trainingWeeks} tuần, học phí ước tính ${c.tuitionEstimate.toLocaleString("vi-VN")} ₫.`,
      )
      .join("\n");

    const skillNote =
      ctx?.enabled && ctx.confirmedSkills.length > 0
        ? `\nKỹ năng bạn đã xác nhận: ${ctx.confirmedSkills.map((s) => SKILL_LABEL_MAP[s]).join(", ")}.`
        : "";

    return {
      text:
        `${ctxPrefix}Từ kinh nghiệm thực tế đó, 3 hướng chuyển nghề gần gũi nhất quanh Long Thành để bạn tìm hiểu:\n${listText}${skillNote}\n` +
        "Bạn nên làm thử 1 bài mô phỏng công việc ngắn (60–120 giây) trước khi quyết định đóng học phí.",
      actions: [
        {
          label: "Mở Tìm nghề & điền sẵn nghề làm vườn",
          href: "/career",
          prefillJobText: /(vườn|nông|trồng)/i.test(lower)
            ? "Làm vườn / trồng tiêu"
            : undefined,
        },
        { label: "Thử nghề 90 giây trước khi học", href: "/practice" },
      ],
    };
  }

  // 4. Documents / Judicial Record #2 / health certificate
  if (/(hồ sơ|giấy tờ|lý lịch|tư pháp|vneid|khám sức khỏe|chuẩn bị gì)/i.test(lower)) {
    const target = ctx?.enabled ? CAREER_ROLE_MAP[ctx.targetCareerId] : undefined;
    return {
      text:
        `${ctxPrefix}Tùy vị trí làm việc trong khu vực sân bay hay ngoài KCN, hồ sơ cần chuẩn bị khác nhau:\n` +
        "1. Việc làm trong khu vực hạn chế sân bay (Phục vụ mặt đất, An ninh, Vệ sinh tàu bay, Bán hàng nhà ga): thường yêu cầu Phiếu Lý lịch tư pháp số 2 (nộp qua VNeID hoặc Sở Tư pháp Đồng Nai, mất 10–15 ngày làm việc) và Giấy khám sức khỏe.\n" +
        "2. Việc làm kho vận / cảnh quan tại KCN lân cận: thường chỉ cần Giấy khám sức khỏe lao động và Chứng chỉ sơ cấp nghề (như chứng chỉ xe nâng hoặc thẻ ATVSLĐ).\n" +
        (target
          ? `Với nghề bạn đang chọn (${target.title}): ước tính chi phí hồ sơ khoảng ${target.docAndHealthFeeVnd.toLocaleString("vi-VN")} ₫ (${target.docFeeBreakdown}).`
          : ""),
      actions: [
        { label: "Xem Kế hoạch chuyển nghề cá nhân", href: "/profile" },
        { label: "Tạo CV nhanh & In PDF A4", href: "/jobs?tab=applications" },
      ],
    };
  }

  // 5. Anti-scam guidance
  if (/(lừa đảo|cọc|shield|kiểm tra tin|chạy suất|zalo|telegram)/i.test(lower)) {
    return {
      text:
        "Để kiểm tra tin tuyển dụng có dấu hiệu lừa đảo hay không, bạn có thể dán thẳng nội dung tin vào ô chat này hoặc mở trang Khiên chống lừa đảo.\n" +
        "Các dấu hiệu rủi ro cao thường gặp: yêu cầu đặt cọc giữ chỗ, đóng phí đồng phục trước, cam kết 'chạy suất sân bay bao đậu', hứa lương 25–30 triệu không cần kinh nghiệm, dẫn sang Telegram hoặc hỏi mã OTP.\n" +
        "Các kênh chính thống để tự đối chiếu: vieclamdongnai.gov.vn, acv.vn, viags.vn, sags.vn.",
      actions: [{ label: "Mở trang Khiên chống lừa đảo", href: "/shield" }],
    };
  }

  // 7. Where to start
  if (/(bắt đầu từ đâu|hướng dẫn)/i.test(lower)) {
    return {
      text:
        `${ctxPrefix}Lộ trình 4 bước gọn nhất cho người mới trên TerraWing:\n` +
        "1. Vào Tìm nghề phù hợp: xác nhận những kỹ năng đời thường bạn thực sự có.\n" +
        "2. Vào Thử nghề: trải nghiệm công việc mẫu 60–120 giây trước khi quyết định học.\n" +
        "3. Vào Tính tài chính: xem tổng tiền cần chuẩn bị theo 3 kịch bản Thận trọng / Cơ sở / Thuận lợi.\n" +
        "4. Vào Hồ sơ cá nhân & Việc làm: in Kế hoạch chuyển nghề A4 mang tới Trung tâm DVVL Đồng Nai hoặc tạo CV nộp đúng kênh.",
      actions: [
        { label: "Bước 1: Tìm nghề phù hợp", href: "/career" },
        { label: "Bước 2: Thử nghề trước khi học", href: "/practice" },
        { label: "Xem danh mục khóa học Đồng Nai", href: "/jobs?tab=courses" },
      ],
    };
  }

  return {
    text:
      `${ctxPrefix}Tôi là trợ lý tra cứu nội bộ của TerraWing Đồng Nai (hoạt động trực tiếp trên dữ liệu hệ thống, không gửi dữ liệu cá nhân ra ngoài).\n` +
      `Hiện hệ thống có ${CAREER_ROLES.length} nhóm nghề quanh sân bay Long Thành và ${courses.length} khóa học ngắn hạn tham khảo. Bạn có thể chọn 1 câu hỏi gợi ý bên trên hoặc dán tin tuyển dụng cần kiểm tra.`,
    actions: [
      { label: "Tìm nghề phù hợp", href: "/career" },
      { label: "Thử nghề 90 giây", href: "/practice" },
      { label: "Kiểm tra tin tuyển dụng", href: "/shield" },
    ],
    note: "Giới hạn: trợ lý dùng bộ luật tra cứu cục bộ và dữ liệu hệ thống, chưa kết nối mô hình AI đám mây.",
  };
}
