import { OFFICIAL_CHANNELS } from "@/lib/data/dongnai-ecosystem";

/**
 * 3 honest risk levels: NEVER guarantees a job notice is 100% safe just because no keyword fired.
 */
export type ShieldRiskLevel = "low_signal" | "verify" | "high";

export type ShieldHighlight = {
  start: number;
  end: number;
  phrase: string;
  severity: "high" | "medium";
  label: string;
  reason: string;
};

export type ShieldAssessment = {
  level: ShieldRiskLevel;
  score: number;
  levelLabel: string;
  summary: string;
  highlights: ShieldHighlight[];
  reasons: string[];
  officialDomainDetected: string | null;
  urlInspectionNote: string;
};

type TrapRule = {
  pattern: RegExp;
  severity: "high" | "medium";
  weight: number;
  label: string;
  reason: string;
  checkNegation?: boolean;
};

const NEGATION_RE =
  /(?:không|chẳng|khong|miễn|tuyệt đối không|cam kết không|không bao giờ)(?:\s+(?:yêu cầu|phải|cần|thu|đóng|nộp|bắt buộc|có|đặt|nhận)){0,4}\s*$/i;

const PAYROLL_RE =
  /lương(?:\s+(?:trả|nhận|thanh toán|chuyển))?\s+(?:được|qua|bằng|bằng hình thức)\s*$/i;

const TRAP_RULES: TrapRule[] = [
  {
    pattern:
      /(?:đặt cọc|cọc suất|cọc tiền|đóng cọc|nộp cọc|tiền cọc|dat coc|phí giữ chỗ|giữ chỗ phỏng vấn|phí bảo đảm|ký quỹ)/gi,
    severity: "high",
    weight: 42,
    label: "Yêu cầu đặt cọc / giữ chỗ",
    reason: "Tuyển dụng chính thống không yêu cầu đặt cọc tiền hay đóng phí giữ chỗ phỏng vấn.",
    checkNegation: true,
  },
  {
    pattern:
      /(?:phí đồng phục|mua đồng phục|tiền đồng phục|phí hồ sơ|phí phỏng vấn|phí tuyển dụng|đóng phí|thu phí|nộp phí|chuyển khoản trước|chuyển tiền trước|ứng tiền|nạp tiền|dong phi|nop phi)/gi,
    severity: "high",
    weight: 38,
    label: "Thu phí đồng phục / hồ sơ / chuyển khoản trước",
    reason: "Không chuyển tiền mua đồng phục, lệ phí hồ sơ hay phí làm thẻ trước khi ký hợp đồng lao động hợp pháp.",
    checkNegation: true,
  },
  {
    pattern:
      /(?:chạy suất(?:\s+sân bay)?|suất nội bộ|lo lót|bao đậu(?:\s+100%)?|vào thẳng không cần thi|cửa sau sân bay)/gi,
    severity: "high",
    weight: 45,
    label: "Cam kết 'chạy suất sân bay' / bao đậu không căn cứ",
    reason: "Tuyển dụng hàng không phải xét duyệt hồ sơ, lý lịch tư pháp và thi tuyển công khai — không có suất chạy tiền.",
    checkNegation: true,
  },
  {
    pattern:
      /(?:lương\s*(?:từ\s*)?(?:2[2-9]|[3-9]\d)\s*(?:[-–đến]+\s*\d+\s*)?(?:triệu|tr)[^.!?\n]{0,45}(?:không cần kinh nghiệm|không cần bằng|ai cũng làm được)|việc nhẹ lương cao)/gi,
    severity: "high",
    weight: 36,
    label: "Hứa hẹn mức lương bất thường kèm điều kiện quá dễ",
    reason: "Cần đặc biệt cảnh giác với tin hứa thu nhập 25–30 triệu không cần kinh nghiệm hoặc 'việc nhẹ lương cao'.",
  },
  {
    pattern:
      /(?:telegram|t\.me\/|nhóm kín|tải app nhiệm vụ|làm nhiệm vụ nhận hoa hồng|hoa hồng theo đơn)/gi,
    severity: "high",
    weight: 38,
    label: "Dẫn dụ qua Telegram / ứng dụng làm nhiệm vụ",
    reason: "Doanh nghiệp uy tín không tuyển dụng lao động sân bay qua nhóm kín Telegram hay yêu cầu tải app làm nhiệm vụ.",
  },
  {
    pattern:
      /(?:(?:gửi|đọc|nhập|cung cấp|chụp)\s+(?:mã\s+)?(?:otp|mật khẩu|mã pin|thẻ ngân hàng|cccd 2 mặt kèm ảnh ngân hàng)|\bmã\s*otp\b|\botp\b)/gi,
    severity: "high",
    weight: 45,
    label: "Yêu cầu mã OTP / thông tin bảo mật ngân hàng",
    reason: "Tuyệt đối không chia sẻ mã OTP, mật khẩu hay thông tin thẻ ngân hàng cho bất kỳ tin tuyển dụng nào.",
    checkNegation: true,
  },
  {
    pattern:
      /(?:chỉ còn\s*\d+\s*suất|tuyển gấp trong ngày|nhắn zalo riêng|ib zalo gấp|inbox gấp|liên hệ zalo cá nhân)/gi,
    severity: "medium",
    weight: 18,
    label: "Tạo áp lực gấp / chỉ liên hệ Zalo cá nhân",
    reason: "Thiếu thông tin pháp nhân rõ ràng và thúc ép chuyển hồ sơ gấp qua tài khoản cá nhân cần được xác minh lại.",
  },
  {
    pattern: /(?:@gmail\.com|@yahoo\.com|bit\.ly\/|tinyurl\.com\/|forms\.gle\/)/gi,
    severity: "medium",
    weight: 15,
    label: "Email miễn phí hoặc đường dẫn rút gọn",
    reason: "Nên đối chiếu lại tên miền chính thức của đơn vị tuyển dụng (như acv.vn, viags.vn, sags.vn, vieclamdongnai.gov.vn).",
  },
];

const BRAND_IMPERSONATION_RE = /\b(acv|viags|sags|sân bay long thành)\b/i;

export const SHIELD_SAMPLES = {
  scam: {
    label: "Tin mẫu 1: Dấu hiệu cọc suất & OTP",
    enLabel: "Sample 1: Deposit & OTP risk",
    url: "https://bit.ly/tuyen-san-bay-lt-nhanh",
    text:
      "TUYỂN GẤP NHÂN VIÊN SÂN BAY LONG THÀNH — Lương 25–30 triệu không cần kinh nghiệm, không cần bằng cấp! Có suất nội bộ chạy suất sân bay bao đậu 100%. Ứng viên cần đặt cọc 1.500.000đ giữ chỗ và đóng phí đồng phục 600.000đ trước khi phỏng vấn. Tham gia nhóm Telegram t.me/sanbay_tuyennhanh và gửi mã OTP xác nhận hồ sơ ngay hôm nay!",
  },
  verify: {
    label: "Tin mẫu 2: Mập mờ, cần xác minh",
    enLabel: "Sample 2: Needs verification",
    url: "",
    text:
      "Tuyển gấp 10 nhân viên kho hàng gần sân bay Long Thành, thu nhập 16–20 triệu/tháng, chỉ còn 2 suất trong hôm nay. Không ghi rõ tên công ty và mã số thuế. Ai muốn đi làm ngay thì nhắn Zalo riêng hoặc gửi hồ sơ về tuyendungnhanh.lt@gmail.com.",
  },
  safe: {
    label: "Tin mẫu 3: Có câu phủ định 'không thu phí' & kênh chính thống",
    enLabel: "Sample 3: Negation & official channel",
    url: "https://vieclamdongnai.gov.vn",
    text:
      "Trung tâm Dịch vụ việc làm tỉnh Đồng Nai thông báo kết nối tuyển dụng Nhân viên kho vận & vận hành xe nâng tại KCN Lộc An – Bình Sơn. Lương trả qua chuyển khoản ngân hàng. Tuyệt đối không thu phí tuyển dụng, không đặt cọc, miễn phí đồng phục khi ký hợp đồng chính thức. Tra cứu tại https://vieclamdongnai.gov.vn.",
  },
};

export function redactPersonalInfo(raw: string): string {
  return raw
    .replace(/(?<!\d)(?:\+?84|0)(?:[\s.\-]?\d){8,10}(?!\d)/g, "[đã ẩn SĐT]")
    .replace(/[\w.+-]{1,64}@[\w-]+(?:\.[\w-]+)+/gi, "[đã ẩn email]")
    .replace(/\b\d{9,12}\b/g, "[đã ẩn số định danh]")
    .trim();
}

export function analyzeJobNotice(rawText: string, rawUrl = ""): ShieldAssessment {
  const text = rawText.normalize("NFC");
  const url = rawUrl.trim();
  const fullText = text.trim();

  if (!fullText && !url) {
    return {
      level: "verify",
      score: 0,
      levelLabel: "Chờ nhập nội dung",
      summary: "Dán nội dung tin tuyển dụng hoặc chọn một tin mẫu để kiểm tra.",
      highlights: [],
      reasons: [],
      officialDomainDetected: null,
      urlInspectionNote:
        "Hệ thống chỉ kiểm tra cấu trúc tên miền và văn bản bạn dán vào, không tự động truy cập trang web ngoài.",
    };
  }

  const rawHits: ShieldHighlight[] = [];
  let score = 0;
  const reasonMap = new Map<string, string>();

  for (const rule of TRAP_RULES) {
    rule.pattern.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = rule.pattern.exec(text)) !== null) {
      const start = match.index;
      const end = start + match[0].length;
      const before = text.slice(Math.max(0, start - 65), start);

      if (rule.checkNegation && NEGATION_RE.test(before)) {
        continue;
      }
      if (
        match[0].toLowerCase().startsWith("chuyển khoản") &&
        PAYROLL_RE.test(before)
      ) {
        continue;
      }

      rawHits.push({
        start,
        end,
        phrase: match[0],
        severity: rule.severity,
        label: rule.label,
        reason: rule.reason,
      });

      if (!reasonMap.has(rule.label)) {
        reasonMap.set(rule.label, rule.reason);
        score += rule.weight;
      } else {
        score += Math.round(rule.weight * 0.25);
      }
    }
  }

  const lowerCombined = `${fullText} ${url}`.toLowerCase();
  const officialChannel = OFFICIAL_CHANNELS.find((ch) =>
    lowerCombined.includes(ch.domain),
  );

  let urlInspectionNote =
    "Không có đường dẫn đính kèm — chỉ phân tích nội dung văn bản bạn đã dán.";

  if (url) {
    let host = "";
    try {
      const parsed = new URL(url.includes("://") ? url : `https://${url}`);
      host = parsed.hostname.toLowerCase();
    } catch {
      score += 25;
      reasonMap.set(
        "Cấu trúc đường dẫn không hợp lệ",
        "Đường dẫn đính kèm có cấu trúc bất thường — không nên bấm trực tiếp.",
      );
    }

    if (host) {
      if (/(bit\.ly|tinyurl\.com|t\.me|\.xyz$|\.top$)/.test(host)) {
        score += 24;
        reasonMap.set(
          "Tên miền rút gọn hoặc đáng ngờ",
          `Tên miền '${host}' không phải kênh tuyển dụng chính thức tại Đồng Nai.`,
        );
        urlInspectionNote = `Đã kiểm tra cấu trúc tên miền '${host}' (phát hiện dạng rút gọn/lạ). Lưu ý: TerraWing KHÔNG tự mở hoặc đọc nội dung bên trong đường dẫn này.`;
      } else if (
        officialChannel &&
        (host === officialChannel.domain ||
          host.endsWith("." + officialChannel.domain))
      ) {
        urlInspectionNote = `Tên miền '${host}' khớp danh mục kênh chính thống (${officialChannel.domain}). Lưu ý: TerraWing chỉ kiểm tra tên miền, chưa đọc nội dung trang đích — hãy tự đối chiếu hạn nộp trực tiếp.`;
      } else {
        if (BRAND_IMPERSONATION_RE.test(fullText)) {
          score += 22;
          reasonMap.set(
            "Nguy cơ mạo danh thương hiệu hàng không",
            `Nội dung nhắc đến thương hiệu/sân bay Long Thành nhưng đường dẫn '${host}' không thuộc tên miền chính thức (acv.vn, viags.vn, sags.vn, vieclamdongnai.gov.vn).`,
          );
        }
        urlInspectionNote = `Đã kiểm tra tên miền '${host}' (chưa thuộc danh sách kênh công lập/hàng không đã xác minh). Hệ thống không tự truy cập nội dung bên trong URL.`;
      }
    }
  } else if (
    !officialChannel &&
    BRAND_IMPERSONATION_RE.test(fullText) &&
    rawHits.length === 0 &&
    fullText.length > 20
  ) {
    score = Math.max(score, 22);
    reasonMap.set(
      "Chưa dẫn kênh tuyển dụng chính thức",
      "Tin có nhắc đến đơn vị hàng không/sân bay nhưng chưa ghi địa chỉ xác minh chính thức. Hãy đối chiếu trực tiếp trên vieclamdongnai.gov.vn hoặc acv.vn.",
    );
  }

  rawHits.sort((a, b) => a.start - b.start || b.end - a.end);
  const highlights: ShieldHighlight[] = [];
  for (const hit of rawHits) {
    const prev = highlights[highlights.length - 1];
    if (prev && hit.start < prev.end) {
      if (hit.end > prev.end) prev.end = hit.end;
      if (hit.severity === "high") prev.severity = "high";
      continue;
    }
    highlights.push({ ...hit });
  }

  const finalScore = Math.min(
    100,
    officialChannel && rawHits.length === 0 && score === 0 ? 0 : score,
  );
  const hasHigh = highlights.some((h) => h.severity === "high");

  const level: ShieldRiskLevel =
    hasHigh || finalScore >= 50
      ? "high"
      : finalScore >= 20 || highlights.length > 0
        ? "verify"
        : "low_signal";

  const levelLabel =
    level === "high"
      ? "Rủi ro cao"
      : level === "verify"
        ? "Cần xác minh"
        : "Chưa phát hiện dấu hiệu nổi bật";

  const summary =
    level === "high"
      ? "Phát hiện nhiều dấu hiệu rủi ro cao (thu tiền cọc, phí đồng phục, chạy suất, Telegram/OTP hoặc lương bất thường). Không chuyển tiền hay gửi mã OTP."
      : level === "verify"
        ? "Có chi tiết cần kiểm tra thêm hoặc chưa dẫn kênh chính thức. Hãy đối chiếu trực tiếp doanh nghiệp và hạn tuyển trước khi nộp hồ sơ."
        : "Chưa phát hiện cụm từ bẫy phổ biến trong văn bản vừa kiểm tra. Lưu ý: kết quả này KHÔNG khẳng định tin tuyển dụng chắc chắn an toàn 100% — vẫn cần xác minh địa chỉ doanh nghiệp và không đóng phí trước.";

  return {
    level,
    score: finalScore,
    levelLabel,
    summary,
    highlights,
    reasons: Array.from(reasonMap.entries()).map(([k, v]) => `${k}: ${v}`),
    officialDomainDetected: officialChannel?.domain ?? null,
    urlInspectionNote,
  };
}
