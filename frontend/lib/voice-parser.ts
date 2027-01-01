/**
 * Deterministic Vietnamese Voice-to-Career parser.
 * Never invents licences/certificates or writes unconfirmed skills directly.
 */

export type TimeConstraintKind =
  | "no_work_after_22"
  | "home_before_22"
  | "no_start_at_22"
  | "none";

export type VoiceExtracted = {
  transcript: string;
  area: string;
  occupation: string;
  experience: string;
  interests: string;
  budget: number | null;
  availability: string;
  timeConstraint: TimeConstraintKind;
  timeNote: string;
  licenceWarning: string;
  clarification: string;
  constraints: string[];
};

export const VOICE_SAMPLES = [
  {
    id: "V1",
    label: "Mẫu mô phỏng 1 · Cư dân Lộc An làm vườn, chạy xe tải nhỏ",
    transcript:
      "Chú ở Lộc An, trước làm vườn, từng chạy xe tải nhỏ, có khoảng ba triệu để học nghề, không làm ca đêm sau 22 giờ.",
  },
  {
    id: "V2",
    label: "Mẫu mô phỏng 2 · Lao động đóng gói, phải về nhà trước 22 giờ",
    transcript:
      "Chị ở Long Thành, trước làm phụ kho và đóng gói nông sản, có khoảng hai triệu rưỡi học nghề, muốn làm kho vận và phải về nhà trước 22 giờ.",
  },
] as const;

function norm(s: string) {
  return s
    .normalize("NFD")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

const WORD_NUM: Record<string, number> = {
  mot: 1,
  hai: 2,
  ba: 3,
  bon: 4,
  tu: 4,
  nam: 5,
  sau: 6,
  bay: 7,
  tam: 8,
  chin: 9,
  muoi: 10,
};

export function parseBudgetVnd(clean: string): number | null {
  // Numeric millions: "3,5 trieu", "3.5 tr", "3 trieu ruoi"
  const numMil = clean.match(/(\d+(?:[.,]\d{1,2})?)\s*(?:trieu|tr)\b(?:\s*ruoi)?/);
  if (numMil) {
    const base = parseFloat(numMil[1].replace(",", "."));
    const hasHalf = /ruoi/.test(numMil[0]) && !/[.,]/.test(numMil[1]);
    return Math.round((base + (hasHalf ? 0.5 : 0)) * 1_000_000);
  }
  // Spoken Vietnamese millions: "ba trieu", "hai trieu ruoi", "ba trieu nam tram"
  const wordMil = clean.match(
    /\b(mot|hai|ba|bon|tu|nam|sau|bay|tam|chin|muoi)\s*(?:trieu|tr)\b(?:\s*(ruoi|(mot|hai|ba|bon|nam|sau|bay|tam|chin)\s*tram))?/,
  );
  if (wordMil) {
    let val = WORD_NUM[wordMil[1]] * 1_000_000;
    if (wordMil[2] === "ruoi") val += 500_000;
    else if (wordMil[3]) val += WORD_NUM[wordMil[3]] * 100_000;
    return val;
  }
  const hundreds = clean.match(/\b([1-9]|mot|hai|ba|bon|nam|sau|bay|tam|chin)\s+tram\s+(?:nghin|ngan)\b/);
  if (hundreds) return (WORD_NUM[hundreds[1]] ?? Number(hundreds[1])) * 100_000;
  // Numeric thousands: "500 nghin", "800 ngan", "500k"
  const numK = clean.match(/(\d{2,4})\s*(?:nghin|ngan|k)\b/);
  if (numK) return parseInt(numK[1], 10) * 1_000;
  return null;
}

export function parseVoiceTranscript(raw: string): VoiceExtracted {
  const transcript = raw.trim();
  const c = norm(transcript);

  // A list following a denial stays negative up to a new positive
  // statement. Don't treat a goal as an occupation or a certificate.
  const affirmed = c.split(/[.!?;]|\b(?:nhung|tuy nhien)\b|,(?=\s*(?:(?:toi|chu|chi|em|minh)\s+)?(?:da|tung|muon|co|o|hien|dang|truoc)\b)/)
    .map(clause => clause.split(/\b(?:khong|chua|ko|chang)\b/)[0]).join(" ");
  const history = affirmed.split(/\b(?:muon|dinh|mong|tim viec|du kien|du dinh)\b/)[0];
  // 1. Area extraction
  let area = "";
  if (affirmed.includes("loc an") || affirmed.includes("binh son")) area = "Lộc An – Bình Sơn";
  else if (affirmed.includes("nhon trach")) area = "Nhơn Trạch";
  else if (affirmed.includes("trang bom")) area = "Trảng Bom";
  else if (affirmed.includes("bien hoa")) area = "Biên Hòa";
  else if (affirmed.includes("long thanh")) area = "Long Thành";
  else if (affirmed.includes("cam my")) area = "Cẩm Mỹ";

  // 2. Occupation & interests
  let occupation = "";
  if (/\b(lam vuon|trong tieu|lam nong)\b/.test(history))
    occupation = "Làm vườn / Nông nghiệp";
  else if (/\b(phu kho|dong goi)\b/.test(history))
    occupation = "Phụ kho / Đóng gói nông sản";
  else if (/\b(xe tai|cho hang|tai xe)\b/.test(history))
    occupation = "Chở hàng / Lái xe tải nhỏ";
  else if (/\b(ban hang|tap hoa)\b/.test(history)) occupation = "Bán hàng";
  else if (/\bcong nhan\b/.test(history)) occupation = "Công nhân sản xuất";

  let interests = "";
  if (/\b(kho van|kho|xe tai|cho hang)\b/.test(affirmed)) interests = "Kho vận";
  else if (/\b(mat dat|nha ga|hanh khach)\b/.test(affirmed)) interests = "Dịch vụ mặt đất";
  else if (/\b(ky thuat|bao tri)\b/.test(affirmed)) interests = "Kỹ thuật hàng không";

  // 3. Budget
  const budget = parseBudgetVnd(affirmed);

  // 4. Three distinct 22:00 / shift constraints (Section 10)
  let timeConstraint: TimeConstraintKind = "none";
  let timeNote = "";
  let availability = "";
  const constraints: string[] = [];

  if (/(?:phai )?ve(?: den)? nha truoc 22\s*(?:gio|h)|ve truoc 22\s*(?:gio|h)/.test(c)) {
    timeConstraint = "home_before_22";
    timeNote = "Phải về đến nhà trước 22:00 (chặt hơn giờ tan ca — cần cộng thời gian đi bộ và xe về).";
    availability = "Ban ngày";
    constraints.push("Về nhà trước 22:00");
  } else if (/(?:khong|ko)\s*(?:the )?(?:bat dau|vao|nhan)\s*ca(?:\s*luc)?\s*22\s*(?:gio|h)/.test(c)) {
    timeConstraint = "no_start_at_22";
    timeNote = "Không thể bắt đầu ca lúc 22:00 (tránh ca đêm 22:00–06:00).";
    availability = "Ban ngày";
    constraints.push("Không vào ca lúc 22:00");
  } else if (/(?:khong|ko)\s*(?:muon )?lam(?:\s*viec|\s*ca dem)?\s*(?:sau\s*22|ca dem|ban dem)/.test(c)) {
    timeConstraint = "no_work_after_22";
    timeNote = "Không muốn làm việc sau 22:00 (ưu tiên ca ngày hoặc ca kết thúc trước 22:00).";
    availability = "Ban ngày";
    constraints.push("Không làm sau 22:00");
  } else if (affirmed.includes("buoi toi")) {
    availability = "Buổi tối";
  } else if (affirmed.includes("cuoi tuan")) {
    availability = "Cuối tuần";
  } else if (affirmed.includes("ban ngay") || affirmed.includes("buoi sang")) {
    availability = "Ban ngày";
  }

  // 5. Explicit licence caution (NEVER grant driving licence automatically!)
  let licenceWarning = "";
  if (/(?:khong|ko|chua)\s*(?:co )?(?:bang lai|giay phep)/.test(c)) {
    licenceWarning = "Đã ghi nhận: chưa có bằng lái / giấy phép — hệ thống sẽ giữ điều kiện bắt buộc này khi xét nghề.";
    constraints.push("Chưa có bằng lái");
  } else if (/(?:chay|lai)\s*xe/.test(c)) {
    licenceWarning = "Lưu ý xác minh: từng chạy xe tải nhỏ KHÔNG tự khẳng định đã có bằng lái hay chứng chỉ xe nâng. Hãy tự nhập chứng chỉ nếu đã được cấp.";
    constraints.push("Cần tự xác nhận bằng lái");
  }

  // 6. Short clarification question if key constraints are ambiguous
  let clarification = "";
  if (!area && budget === null) {
    clarification = "Bạn ở khu vực nào quanh Long Thành và có thể dành khoảng bao nhiêu tiền để học nghề?";
  } else if (c.includes("22") && timeConstraint === "none") {
    clarification = "Mốc 22 giờ bạn nêu là không muốn làm việc sau 22:00, phải về đến nhà trước 22:00, hay không thể bắt đầu ca lúc 22:00?";
  } else if (!availability && c.includes("ca")) {
    clarification = "Bạn thuận tiện đi học vào buổi sáng, buổi tối hay cuối tuần?";
  }

  return {
    transcript,
    area,
    occupation,
    experience: transcript,
    interests,
    budget,
    availability,
    timeConstraint,
    timeNote,
    licenceWarning,
    clarification,
    constraints,
  };
}
