export type DataType =
  | "verified"
  | "reference"
  | "estimate"
  | "simulated"
  | "expired";

export type ProvenanceMeta = {
  sourceUrl: string;
  publisher: string;
  publishedAt: string;
  checkedAt: string;
  expiresAt?: string;
  region: string;
  verificationStatus: string;
  dataType: DataType;
};

export const DATA_TYPE_LABELS: Record<
  DataType,
  { vi: string; en: string; tone: string }
> = {
  verified: { vi: "Đã xác minh", en: "Verified", tone: "ok" },
  reference: { vi: "Tham khảo", en: "Reference", tone: "" },
  estimate: { vi: "Ước tính", en: "Estimate", tone: "warn" },
  simulated: { vi: "Mô phỏng", en: "Simulated", tone: "warn" },
  expired: { vi: "Hết hạn", en: "Expired", tone: "warn" },
};

export type AreaId =
  | "loc-an-binh-son"
  | "long-thanh"
  | "nhon-trach"
  | "long-duc"
  | "tam-phuoc"
  | "bien-hoa";

export type AreaInfo = {
  id: AreaId;
  name: string;
  enName: string;
  shortName: string;
  adminNote: string;
  lat: number;
  lng: number;
  note: string;
};

export const AREAS: AreaInfo[] = [
  {
    id: "loc-an-binh-son",
    name: "Khu TĐC Lộc An – Bình Sơn (xã Long Thành)",
    enName: "Loc An – Binh Son Resettlement (Long Thanh)",
    shortName: "Lộc An – Bình Sơn",
    adminNote:
      "Theo NQ 1662/NQ-UBTVQH15 (hiệu lực 01/07/2025), xã Lộc An, xã Bình Sơn, xã Long An và TT. Long Thành sắp xếp thành xã Long Thành.",
    lat: 10.8185,
    lng: 107.0085,
    note: "Khu tái định cư trọng điểm của người dân vùng dự án sân bay Long Thành (~282 ha).",
  },
  {
    id: "long-thanh",
    name: "Trung tâm xã Long Thành (khu vực thị trấn cũ)",
    enName: "Central Long Thanh",
    shortName: "Long Thành",
    adminNote: "Trung tâm xã Long Thành mới theo NQ 1662/NQ-UBTVQH15.",
    lat: 10.7875,
    lng: 106.9565,
    note: "Khu vực trục QL51, tập trung dịch vụ và kết nối về cảng hàng không.",
  },
  {
    id: "nhon-trach",
    name: "Cụm KCN Nhơn Trạch",
    enName: "Nhon Trach Industrial Cluster",
    shortName: "Nhơn Trạch",
    adminNote: "Khu vực các KCN Nhơn Trạch 1–6, tỉnh Đồng Nai.",
    lat: 10.7185,
    lng: 106.9055,
    note: "Vùng công nghiệp phụ trợ và kho vận lớn phía Tây Nam sân bay.",
  },
  {
    id: "long-duc",
    name: "KCN Long Đức (khu vực Long Thành)",
    enName: "Long Duc Industrial Park",
    shortName: "Long Đức",
    adminNote: "KCN vệ tinh phía Tây Bắc Cảng HKQT Long Thành.",
    lat: 10.831,
    lng: 106.976,
    note: "Tập trung doanh nghiệp logistics, kho lạnh và công nghiệp sạch.",
  },
  {
    id: "tam-phuoc",
    name: "KCN Tam Phước (trục QL51)",
    enName: "Tam Phuoc Industrial Park",
    shortName: "Tam Phước",
    adminNote: "Phường Tam Phước, tỉnh Đồng Nai (trục QL51 Biên Hòa – Long Thành).",
    lat: 10.8695,
    lng: 106.9325,
    note: "Cửa ngõ thương mại và vận tải giữa Biên Hòa và Long Thành.",
  },
  {
    id: "bien-hoa",
    name: "Khu vực trung tâm Biên Hòa",
    enName: "Central Bien Hoa",
    shortName: "Biên Hòa",
    adminNote: "Trung tâm hành chính – giáo dục tỉnh Đồng Nai.",
    lat: 10.946,
    lng: 106.824,
    note: "Nơi đặt nhiều trường đại học, cao đẳng và Trung tâm Dịch vụ việc làm Đồng Nai.",
  },
];

export const AREA_MAP: Record<AreaId, AreaInfo> = Object.fromEntries(
  AREAS.map((a) => [a.id, a]),
) as Record<AreaId, AreaInfo>;

export type CommuteEstimate = {
  straightKm: number;
  estimatedRoadKm: number;
  estimatedMotorbikeMin: number;
  isEstimate: true;
};

/**
 * Clearly separates straight-line Haversine distance from estimated road distance.
 * No live routing API is called; road factor 1.28 and ~34 km/h suburban motorbike speed are transparent estimates.
 */
export function estimateCommute(
  fromLat: number,
  fromLng: number,
  toLat: number,
  toLng: number,
): CommuteEstimate {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(toLat - fromLat);
  const dLng = toRad(toLng - fromLng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(fromLat)) *
      Math.cos(toRad(toLat)) *
      Math.sin(dLng / 2) ** 2;
  const straightRaw = 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const straightKm = Math.max(0.5, Math.round(straightRaw * 10) / 10);
  const estimatedRoadKm = Math.max(0.8, Math.round(straightRaw * 1.28 * 10) / 10);
  const estimatedMotorbikeMin = Math.max(
    4,
    Math.round((estimatedRoadKm / 34) * 60),
  );
  return {
    straightKm,
    estimatedRoadKm,
    estimatedMotorbikeMin,
    isEstimate: true,
  };
}

export function motorbikeDistance(
  fromLat: number,
  fromLng: number,
  toLat: number,
  toLng: number,
): { km: number; straightKm: number; minutes: number } {
  const est = estimateCommute(fromLat, fromLng, toLat, toLng);
  return {
    km: est.estimatedRoadKm,
    straightKm: est.straightKm,
    minutes: est.estimatedMotorbikeMin,
  };
}

export type SchoolId = "lilama2" | "vcmi" | "dntu" | "dvvl";

export type SchoolInfo = {
  id: SchoolId;
  name: string;
  shortName: string;
  address: string;
  areaId: AreaId;
  lat: number;
  lng: number;
  url: string;
  focus: string;
  provenance: ProvenanceMeta;
};

export const SCHOOLS: SchoolInfo[] = [
  {
    id: "lilama2",
    name: "Trường CĐ Công nghệ Quốc tế LILAMA 2",
    shortName: "CĐ Quốc tế LILAMA 2",
    address: "Km 32, QL51, xã Long Phước, Đồng Nai",
    areaId: "long-thanh",
    lat: 10.742,
    lng: 106.989,
    url: "https://dtec.lilama2.edu.vn",
    focus: "Vận hành xe nâng, kỹ thuật hàng không, cơ khí – bảo trì",
    provenance: {
      sourceUrl: "https://dtec.lilama2.edu.vn/san-pham/co-khi-dong-luc/van-hanh-xe-nang-23.html",
      publisher: "Trường CĐ Công nghệ Quốc tế LILAMA 2 (D-TEC)",
      publishedAt: "2024–2026",
      checkedAt: "02/01/2027",
      region: "Đồng Nai (trục QL51 gần Long Thành)",
      verificationStatus: "Đã xác minh cơ sở đào tạo và danh mục ngành; học phí từng đợt cần hỏi trực tiếp nhà trường.",
      dataType: "verified",
    },
  },
  {
    id: "vcmi",
    name: "Trường CĐ Cơ giới & Thủy lợi (VCMI)",
    shortName: "CĐ Cơ giới & Thủy lợi",
    address: "QL1A, Hố Nai 3, Đồng Nai",
    areaId: "bien-hoa",
    lat: 10.9675,
    lng: 106.9685,
    url: "https://vcmi.edu.vn",
    focus: "Logistics, quản lý kho bãi, xếp dỡ cơ giới, vận hành thiết bị nâng & cảnh quan",
    provenance: {
      sourceUrl: "https://vcmi.edu.vn",
      publisher: "Trường CĐ Cơ giới & Thủy lợi (VCMI)",
      publishedAt: "2025–2026",
      checkedAt: "02/01/2027",
      region: "Đồng Nai",
      verificationStatus: "Đã xác minh cơ sở công lập; lịch khai giảng từng khóa sơ cấp cần xác nhận trực tiếp.",
      dataType: "verified",
    },
  },
  {
    id: "dntu",
    name: "Trường Đại học Công nghệ Đồng Nai (DNTU)",
    shortName: "ĐH Công nghệ Đồng Nai (DNTU)",
    address: "Đường Nguyễn Khuyến, KP5, Trảng Dài, Biên Hòa, Đồng Nai",
    areaId: "bien-hoa",
    lat: 10.9852,
    lng: 106.8548,
    url: "https://dntu.edu.vn",
    focus: "Logistics & quản lý chuỗi cung ứng, tiếng Anh dịch vụ, tin học ứng dụng, ATTP",
    provenance: {
      sourceUrl: "https://dntu.edu.vn/logistics-va-quan-ly-chuoi-cung-ung",
      publisher: "Trường Đại học Công nghệ Đồng Nai (DNTU)",
      publishedAt: "2025–2026",
      checkedAt: "02/01/2027",
      region: "Đồng Nai",
      verificationStatus: "Đã xác minh trang giới thiệu ngành; các lớp bồi dưỡng ngắn hạn mang tính tham khảo.",
      dataType: "verified",
    },
  },
  {
    id: "dvvl",
    name: "Trung tâm Dịch vụ việc làm tỉnh Đồng Nai",
    shortName: "Trung tâm DVVL Đồng Nai",
    address: "KP5, Tân Hiệp, Biên Hòa & điểm sàn kết nối Long Thành",
    areaId: "bien-hoa",
    lat: 10.9585,
    lng: 106.8588,
    url: "https://vieclamdongnai.gov.vn",
    focus: "Tư vấn nghề nghiệp, phiên giao dịch việc làm sân bay và hướng dẫn chính sách QĐ 366",
    provenance: {
      sourceUrl: "https://vieclamdongnai.gov.vn",
      publisher: "Trung tâm DVVL Đồng Nai (trực thuộc Sở Nội vụ tỉnh Đồng Nai từ 03/2025)",
      publishedAt: "2025–2026",
      checkedAt: "02/01/2027",
      region: "Toàn tỉnh Đồng Nai",
      verificationStatus: "Đã xác minh kênh công lập chính thức kết nối lao động tại Đồng Nai.",
      dataType: "verified",
    },
  },
];

export const SCHOOL_MAP: Record<SchoolId, SchoolInfo> = Object.fromEntries(
  SCHOOLS.map((s) => [s.id, s]),
) as Record<SchoolId, SchoolInfo>;

export type PolicyTierId =
  | "land_recovery"
  | "veteran"
  | "near_poor"
  | "rural_worker"
  | "general";

export type PolicyTier = {
  id: PolicyTierId;
  label: string;
  enLabel: string;
  defaultGrantVnd: number;
  editableNote: string;
  legalBasis: string;
  summary: string;
  extraBenefits: string;
  eligibilityCheck: string;
  provenance: ProvenanceMeta;
};

export const POLICY_TIERS: PolicyTier[] = [
  {
    id: "land_recovery",
    label: "Hộ thu hồi đất dự án sân bay Long Thành",
    enLabel: "Long Thanh land-recovery household",
    defaultGrantVnd: 3_000_000,
    editableNote:
      "Mức trần tham khảo đào tạo sơ cấp/dưới 3 tháng (QĐ 46/2015 & QĐ 12/2024). Người dân cần xác minh điều kiện thực tế tại UBND xã Long Thành / Sở Nội vụ Đồng Nai.",
    legalBasis:
      "QĐ 12/2024/QĐ-TTg (hiệu lực 01/08/2024), QĐ 46/2015/QĐ-TTg Điều 4 & QĐ 366/QĐ-UBND (07/02/2025)",
    summary:
      "Hỗ trợ chi phí đào tạo sơ cấp/dưới 3 tháng tối đa 3.000.000 ₫ trong thời hạn 5 năm kể từ ngày có quyết định thu hồi đất.",
    extraBenefits:
      "Có thể được hỗ trợ thêm tiền ăn, tiền đi lại theo mức quy định của tỉnh và vay vốn HS-SV qua Ngân hàng CSXH.",
    eligibilityCheck:
      "Cần bản sao Quyết định thu hồi đất còn trong thời hạn 5 năm và xác nhận hộ khẩu/cư trú tại địa phương.",
    provenance: {
      sourceUrl:
        "https://dongnai.gov.vn/vi/news/San-bay-Long-Thanh/ho-tro-dao-tao-viec-lam-phuc-vu-san-bay-long-thanh-51051.html",
      publisher: "Chính phủ & UBND tỉnh Đồng Nai",
      publishedAt: "07/02/2025",
      checkedAt: "02/01/2027",
      expiresAt: "Giai đoạn 2024–2026, định hướng 2030",
      region: "Tỉnh Đồng Nai (vùng dự án Long Thành)",
      verificationStatus: "Đã xác minh văn bản công bố; mức chi trả thực tế từng hồ sơ do cơ quan chức năng thẩm định.",
      dataType: "verified",
    },
  },
  {
    id: "veteran",
    label: "Bộ đội xuất ngũ (Thẻ học nghề)",
    enLabel: "Discharged military personnel (Vocational card)",
    defaultGrantVnd: 6_000_000,
    editableNote:
      "Mặc định tham khảo 6.000.000 ₫ cho khóa sơ cấp ngắn hạn; người dùng tự chỉnh đúng giá trị ghi trên Thẻ học nghề (tối đa 12 tháng lương cơ sở theo NĐ 27/2016 & 61/2015).",
    legalBasis: "Nghị định 27/2016/NĐ-CP & Nghị định 61/2015/NĐ-CP",
    summary:
      "Thanh toán chi phí học nghề trình độ sơ cấp qua Thẻ học nghề (hạn sử dụng 12 tháng từ ngày cấp, tối đa 12 tháng lương cơ sở tùy chi phí thực tế khóa học).",
    extraBenefits:
      "Miễn phí tư vấn hướng nghiệp và kết nối việc làm tại Trung tâm DVVL Đồng Nai.",
    eligibilityCheck:
      "Cần Thẻ học nghề bản gốc còn hạn 12 tháng và Quyết định xuất ngũ.",
    provenance: {
      sourceUrl: "https://chinhphu.vn",
      publisher: "Chính phủ Việt Nam",
      publishedAt: "2015–2016 (còn hiệu lực)",
      checkedAt: "02/01/2027",
      region: "Toàn quốc / áp dụng tại Đồng Nai",
      verificationStatus: "Đã xác minh khung chính sách; con số 6.000.000 ₫ là mức ước tính khóa sơ cấp có thể tự chỉnh.",
      dataType: "verified",
    },
  },
  {
    id: "near_poor",
    label: "Hộ cận nghèo tại Đồng Nai",
    enLabel: "Near-poor household in Dong Nai",
    defaultGrantVnd: 2_500_000,
    editableNote:
      "Mức tối đa theo QĐ 46/2015/QĐ-TTg Điều 4; cần giấy xác nhận hộ cận nghèo còn hiệu lực.",
    legalBasis: "QĐ 46/2015/QĐ-TTg Điều 4",
    summary:
      "Hỗ trợ chi phí đào tạo nghề trình độ sơ cấp/dưới 3 tháng tối đa 2.500.000 ₫/người/khóa.",
    extraBenefits:
      "Hỗ trợ tiền ăn và đi lại nếu cơ sở đào tạo cách nơi cư trú từ 15 km trở lên theo quy định.",
    eligibilityCheck: "Cần giấy chứng nhận hộ cận nghèo do UBND cấp xã xác nhận.",
    provenance: {
      sourceUrl: "https://chinhphu.vn",
      publisher: "Thủ tướng Chính phủ",
      publishedAt: "28/09/2015",
      checkedAt: "02/01/2027",
      region: "Toàn quốc / áp dụng tại Đồng Nai",
      verificationStatus: "Đã xác minh mức trần theo văn bản; điều kiện duyệt do địa phương xác nhận.",
      dataType: "verified",
    },
  },
  {
    id: "rural_worker",
    label: "Lao động nông thôn chuyển đổi nghề",
    enLabel: "Rural worker transitioning careers",
    defaultGrantVnd: 2_000_000,
    editableNote:
      "Áp dụng cho lao động nông thôn không thuộc hộ thu hồi đất/hộ nghèo/cận nghèo theo QĐ 46/2015/QĐ-TTg.",
    legalBasis: "QĐ 46/2015/QĐ-TTg Điều 4 & Đề án QĐ 366/QĐ-UBND",
    summary:
      "Hỗ trợ chi phí đào tạo nghề trình độ sơ cấp/dưới 3 tháng tối đa 2.000.000 ₫/người/khóa.",
    extraBenefits:
      "Được tham gia miễn phí các phiên giao dịch việc làm tại Trung tâm DVVL Đồng Nai.",
    eligibilityCheck: "Cư trú khu vực nông thôn, trong độ tuổi lao động, có nhu cầu học nghề sơ cấp.",
    provenance: {
      sourceUrl: "https://chinhphu.vn",
      publisher: "Thủ tướng Chính phủ & UBND tỉnh Đồng Nai",
      publishedAt: "2015 / 2025",
      checkedAt: "02/01/2027",
      region: "Tỉnh Đồng Nai",
      verificationStatus: "Đã xác minh mức trần; ngân sách phân bổ theo chỉ tiêu hằng năm.",
      dataType: "verified",
    },
  },
  {
    id: "general",
    label: "Tự túc học phí (chưa xác nhận diện hỗ trợ)",
    enLabel: "Self-funded (no confirmed grant)",
    defaultGrantVnd: 0,
    editableNote:
      "Có thể nhập số tiền hỗ trợ nếu được doanh nghiệp tài trợ hoặc đang hưởng Bảo hiểm thất nghiệp (tối đa 1.500.000 ₫/tháng theo Luật Việc làm).",
    legalBasis: "Luật Việc làm (nếu đủ điều kiện quỹ Bảo hiểm thất nghiệp)",
    summary:
      "Tự chuẩn bị toàn bộ học phí hoặc kiểm tra điều kiện hỗ trợ học nghề từ quỹ Bảo hiểm thất nghiệp.",
    extraBenefits:
      "Ưu tiên chọn phương án học phí thấp nhất hoặc thời gian ngắn nhất để giảm gánh nặng tài chính.",
    eligibilityCheck: "Không yêu cầu hồ sơ diện ưu tiên.",
    provenance: {
      sourceUrl: "https://vieclamdongnai.gov.vn",
      publisher: "Trung tâm DVVL Đồng Nai",
      publishedAt: "Hiện hành",
      checkedAt: "02/01/2027",
      region: "Tỉnh Đồng Nai",
      verificationStatus: "Phương án thận trọng mặc định khi chưa có quyết định hỗ trợ.",
      dataType: "reference",
    },
  },
];

export const POLICY_TIER_MAP: Record<PolicyTierId, PolicyTier> =
  Object.fromEntries(POLICY_TIERS.map((p) => [p.id, p])) as Record<
    PolicyTierId,
    PolicyTier
  >;

export type SkillId =
  | "driving"
  | "warehouse"
  | "stamina"
  | "communication"
  | "cooking"
  | "basic_it"
  | "machinery"
  | "discipline"
  | "cleaning"
  | "gardening"
  | "basic_english"
  | "teamwork";

export type EverydaySkill = {
  id: SkillId;
  label: string;
  enLabel: string;
  hint: string;
};

export const EVERYDAY_SKILLS: EverydaySkill[] = [
  {
    id: "driving",
    label: "Lái xe tải nhỏ / có bằng lái",
    enLabel: "Light truck driving / license",
    hint: "Từng chở hàng, lái xe ô tô hoặc có bằng B2/C",
  },
  {
    id: "warehouse",
    label: "Kho bãi, bốc xếp & kiểm hàng",
    enLabel: "Warehouse & inventory",
    hint: "Phụ kho, đóng gói hàng hóa, đối chiếu phiếu xuất nhập",
  },
  {
    id: "stamina",
    label: "Sức khỏe phù hợp công việc di chuyển nhiều",
    enLabel: "Physical mobility readiness",
    hint: "Tự đánh giá đáp ứng được việc đứng/đi lại ngoài trời hoặc nhà kho",
  },
  {
    id: "communication",
    label: "Giao tiếp thân thiện, hỗ trợ khách",
    enLabel: "Friendly customer communication",
    hint: "Từng bán hàng, tiếp khách hoặc lắng nghe xử lý tình huống",
  },
  {
    id: "cooking",
    label: "Nấu ăn, sơ chế & giữ vệ sinh bếp",
    enLabel: "Cooking & food hygiene",
    hint: "Quen chia suất ăn, làm bếp gia đình hoặc bếp tập thể",
  },
  {
    id: "basic_it",
    label: "Tin học cơ bản / dùng máy quét mã",
    enLabel: "Basic IT / barcode scanner",
    hint: "Biết dùng điện thoại thông minh, nhập bảng tính cơ bản",
  },
  {
    id: "machinery",
    label: "Sửa chữa nhỏ / vận hành máy móc",
    enLabel: "Small repairs & machinery",
    hint: "Quen máy nông nghiệp, thiết bị cơ giới nhẹ, điện nước cơ bản",
  },
  {
    id: "discipline",
    label: "Tác phong kỷ luật, trực gác cẩn thận",
    enLabel: "Discipline & vigilance",
    hint: "Quen làm việc tuân thủ quy trình nghiêm ngặt, đúng giờ",
  },
  {
    id: "cleaning",
    label: "Dọn dẹp tỉ mỉ, kiểm tra chi tiết",
    enLabel: "Detailed cleaning & inspection",
    hint: "Quen vệ sinh buồng phòng, công nghiệp hoặc kiểm tra danh mục",
  },
  {
    id: "gardening",
    label: "Làm vườn, chăm cây & cảnh quan",
    enLabel: "Gardening & landscaping",
    hint: "Trồng trọt, cắt tỉa cây xanh, vận hành hệ thống tưới",
  },
  {
    id: "basic_english",
    label: "Tiếng Anh giao tiếp cơ bản",
    enLabel: "Basic spoken English",
    hint: "Đọc hiểu biển báo nhà ga hoặc giao tiếp câu ngắn",
  },
  {
    id: "teamwork",
    label: "Phối hợp nhóm theo quy trình",
    enLabel: "Teamwork & procedures",
    hint: "Quen làm việc theo tổ đội và bàn giao công việc rõ ràng",
  },
];

export const SKILL_LABEL_MAP: Record<SkillId, string> = Object.fromEntries(
  EVERYDAY_SKILLS.map((s) => [s.id, s.label]),
) as Record<SkillId, string>;

export type CareerRoadmapStep = {
  month: number;
  title: string;
  enTitle: string;
  tasks: string[];
};

export type MandatoryCondition = {
  requirement: string;
  basis: string;
};

export type CareerRole = {
  id: string;
  title: string;
  enTitle: string;
  sector: string;
  summary: string;
  salaryMin: number;
  salaryMax: number;
  salaryTypical: number;
  tuitionEstimate: number;
  docAndHealthFeeVnd: number;
  docFeeBreakdown: string;
  trainingWeeks: number;
  practiceTrackId: string;
  skills: SkillId[];
  bonusSkills: SkillId[];
  mandatoryConditions: MandatoryCondition[];
  recommendedCourseIds: string[];
  roadmap3Months: CareerRoadmapStep[];
  firstStepToday: string;
  provenance: ProvenanceMeta;
};

export const CAREER_ROLES: CareerRole[] = [
  {
    id: "ground_handling",
    title: "Nhân viên Phục vụ mặt đất & Hành lý",
    enTitle: "Ground Handling & Baggage Staff",
    sector: "Dịch vụ mặt đất",
    summary:
      "Bốc xếp, phân loại hành lý, điều phối băng chuyền và hỗ trợ thiết bị mặt đất tại nhà ga sân bay Long Thành.",
    salaryMin: 10_500_000,
    salaryMax: 14_500_000,
    salaryTypical: 12_200_000,
    tuitionEstimate: 4_200_000,
    docAndHealthFeeVnd: 650_000,
    docFeeBreakdown: "Phiếu Lý lịch tư pháp số 2 (~200k), khám sức khỏe khu bay (~350k), ảnh/hồ sơ (~100k)",
    trainingWeeks: 8,
    practiceTrackId: "dispatch",
    skills: ["stamina", "warehouse", "teamwork", "driving"],
    bonusSkills: ["discipline", "basic_it"],
    mandatoryConditions: [
      {
        requirement: "Tốt nghiệp THPT (12/12) trở lên (tùy vị trí bốc xếp/điều phối)",
        basis: "Đối chiếu thông báo tuyển dụng phục vụ hành lý của VIAGS/SAGS",
      },
      {
        requirement: "Phiếu Lý lịch tư pháp số 2 trong sạch để cấp thẻ kiểm soát an ninh",
        basis: "Quy định cấp thẻ kiểm soát an ninh cảng hàng không (Bộ GTVT / Cục HKVN)",
      },
      {
        requirement: "Giấy khám sức khỏe đủ điều kiện làm việc ngoài trời/khu bay",
        basis: "Tiêu chuẩn tuyển dụng đơn vị phục vụ mặt đất",
      },
    ],
    recommendedCourseIds: ["course-ground-ops", "course-forklift-lilama"],
    roadmap3Months: [
      {
        month: 1,
        title: "Tháng 1: Chuẩn bị Lý lịch tư pháp số 2 & khóa nền an toàn",
        enTitle: "Month 1: Background check & safety basics",
        tasks: [
          "Nộp yêu cầu cấp Phiếu Lý lịch tư pháp số 2 qua VNeID hoặc Sở Tư pháp Đồng Nai (dự kiến 10–15 ngày làm việc).",
          "Kiểm tra điều kiện hỗ trợ học phí theo QĐ 366/QĐ-UBND tại xã Long Thành / Trung tâm DVVL.",
          "Khám sức khỏe tổng quát trước khi đóng học phí.",
        ],
      },
      {
        month: 2,
        title: "Tháng 2: Học quy trình hành lý, băng chuyền & an toàn sân đỗ",
        enTitle: "Month 2: Baggage procedures & ramp safety",
        tasks: [
          "Thực hành phân loại mã thẻ hành lý, xếp dỡ an toàn và kiểm soát vật thể lạ (FOD).",
          "Hoàn tất bài kiểm tra cuối khóa lấy giấy chứng nhận hoàn thành.",
        ],
      },
      {
        month: 3,
        title: "Tháng 3: Tạo hồ sơ chuẩn & theo dõi đợt tuyển chính thức",
        enTitle: "Month 3: Build CV & apply via official channels",
        tasks: [
          "Tạo CV chuẩn trên TerraWing và đối chiếu đợt tuyển trực tiếp trên acv.vn, viags.vn, sags.vn, vieclamdongnai.gov.vn.",
          "Tuyệt đối không nộp tiền qua môi giới chạy suất.",
        ],
      },
    ],
    firstStepToday:
      "Thử bài mô phỏng Điều phối đơn hàng 90 giây trên TerraWing và kiểm tra lại bằng THPT / tình trạng Lý lịch tư pháp số 2.",
    provenance: {
      sourceUrl: "https://www.viags.vn",
      publisher: "Tham khảo mô tả vị trí VIAGS / SAGS (mức lương & học phí là ước tính minh họa)",
      publishedAt: "2025–2026",
      checkedAt: "02/01/2027",
      region: "Cảng HKQT Long Thành, Đồng Nai",
      verificationStatus: "Yêu cầu đầu vào tham khảo tin lịch sử VIAGS; lương & học phí ước tính, cần đối chiếu đợt tuyển thực tế.",
      dataType: "estimate",
    },
  },
  {
    id: "forklift_logistics",
    title: "Vận hành xe nâng & Kho Logistics",
    enTitle: "Forklift Operator & Logistics Warehouse",
    sector: "Logistics & Kho vận",
    summary:
      "Vận hành xe nâng điện/dầu, xếp dỡ pallet và kiểm kê xuất nhập hàng tại kho vệ tinh Long Thành – Long Đức – Nhơn Trạch.",
    salaryMin: 10_000_000,
    salaryMax: 13_500_000,
    salaryTypical: 11_500_000,
    tuitionEstimate: 3_800_000,
    docAndHealthFeeVnd: 350_000,
    docFeeBreakdown: "Khám sức khỏe lao động (~250k) và ảnh/hồ sơ (~100k); không bắt buộc Lý lịch tư pháp số 2 ở kho KCN ngoài sân bay",
    trainingWeeks: 6,
    practiceTrackId: "warehouse",
    skills: ["warehouse", "driving", "machinery", "stamina"],
    bonusSkills: ["basic_it", "teamwork"],
    mandatoryConditions: [
      {
        requirement: "Chứng chỉ sơ cấp Vận hành xe nâng do cơ sở được cấp phép cấp (như LILAMA 2, VCMI)",
        basis: "Quy định an toàn thiết bị nâng (ATVSLĐ nhóm 3) & tin tuyển dụng Đồng Nai DN04/DN05",
      },
      {
        requirement: "Đủ 18 tuổi và sức khỏe đạt chuẩn vận hành thiết bị",
        basis: "Bộ luật Lao động & yêu cầu tuyển dụng doanh nghiệp kho vận",
      },
    ],
    recommendedCourseIds: ["course-forklift-lilama", "course-warehouse-vcmi"],
    roadmap3Months: [
      {
        month: 1,
        title: "Tháng 1: Đăng ký khóa sơ cấp Vận hành xe nâng",
        enTitle: "Month 1: Enroll in Forklift training",
        tasks: [
          "Liên hệ D-TEC LILAMA 2 hoặc CĐ Cơ giới & Thủy lợi hỏi lịch khai giảng và xác nhận hồ sơ hỗ trợ học phí.",
          "Học cấu tạo xe nâng, quy tắc an toàn nâng hạ tải trọng và thực hành lái sa hình.",
        ],
      },
      {
        month: 2,
        title: "Tháng 2: Thi chứng chỉ sơ cấp & bổ sung kỹ năng kiểm kho",
        enTitle: "Month 2: Certification & WMS inventory check",
        tasks: [
          "Thi sát hạch nhận Chứng chỉ sơ cấp Vận hành xe nâng.",
          "Thực hành đối chiếu phiếu nhập kho và quét mã vạch.",
        ],
      },
      {
        month: 3,
        title: "Tháng 3: Ứng tuyển quanh KCN Lộc An – Bình Sơn, Long Đức & Nhơn Trạch",
        enTitle: "Month 3: Apply to nearby industrial parks",
        tasks: [
          "Nộp hồ sơ qua Trung tâm DVVL Đồng Nai hoặc doanh nghiệp đã xác minh trên TerraWing.",
          "Kiểm tra mọi tin mạng xã hội bằng Khiên Shield trước khi đi phỏng vấn.",
        ],
      },
    ],
    firstStepToday:
      "Làm thử bài Đối chiếu phiếu nhập kho (60–90 giây) tại mục Thử nghề để kiểm tra độ phù hợp trước khi đăng ký lớp xe nâng.",
    provenance: {
      sourceUrl: "https://vieclamdongnai.gov.vn/viec-lam/nhan-vien-kho-biet-lai-xe-nang-44833.html",
      publisher: "Tham khảo tin kho vận Đồng Nai (DN05: 10–12 tr/tháng) & D-TEC LILAMA 2",
      publishedAt: "2026",
      checkedAt: "02/01/2027",
      region: "Long Thành – Long Đức – Nhơn Trạch, Đồng Nai",
      verificationStatus: "Mức lương tham khảo tin lịch sử trên vieclamdongnai.gov.vn; học phí là ước tính, cần hỏi trường.",
      dataType: "reference",
    },
  },
  {
    id: "aviation_security",
    title: "Nhân viên An ninh soi chiếu hàng không",
    enTitle: "Aviation Security Screener",
    sector: "An ninh hàng không",
    summary:
      "Kiểm tra an ninh hành khách, hành lý qua máy soi chiếu và kiểm soát khu vực hạn chế tại nhà ga sân bay.",
    salaryMin: 11_500_000,
    salaryMax: 16_000_000,
    salaryTypical: 13_500_000,
    tuitionEstimate: 6_500_000,
    docAndHealthFeeVnd: 750_000,
    docFeeBreakdown: "Phiếu Lý lịch tư pháp số 2 (~200k), khám sức khỏe & thị lực chuẩn hàng không (~450k), hồ sơ (~100k)",
    trainingWeeks: 12,
    practiceTrackId: "passenger",
    skills: ["discipline", "basic_it", "communication", "basic_english"],
    bonusSkills: ["stamina", "teamwork"],
    mandatoryConditions: [
      {
        requirement: "Tốt nghiệp THPT trở lên, lý lịch trong sạch (Phiếu Lý lịch tư pháp số 2 & xác minh thân nhân)",
        basis: "Quy định tuyển dụng nhân viên an ninh hàng không (Cục HKVN / ACV)",
      },
      {
        requirement: "Thị lực tốt, không mù màu; chiều cao, thể lực và độ tuổi dự tuyển theo từng thông báo chính thức của đơn vị tuyển dụng",
        basis: "Tiêu chuẩn sức khỏe & thông báo tuyển dụng từng đợt của ACV/cơ quan chức năng",
      },
      {
        requirement: "Chứng chỉ chuyên môn nhân viên an ninh hàng không do cơ sở được phê chuẩn cấp",
        basis: "Chương trình an ninh hàng không quốc gia",
      },
    ],
    recommendedCourseIds: ["course-security-prep", "course-english-dntu"],
    roadmap3Months: [
      {
        month: 1,
        title: "Tháng 1: Kiểm tra thị lực, lý lịch & tiếng Anh nền",
        enTitle: "Month 1: Vision, background & English check",
        tasks: [
          "Khám mắt (thị lực, kiểm tra mù màu) và làm Phiếu Lý lịch tư pháp số 2.",
          "Ôn tiếng Anh giao tiếp câu lệnh nhà ga (ưu tiên nếu có Thẻ học nghề bộ đội xuất ngũ).",
        ],
      },
      {
        month: 2,
        title: "Tháng 2: Học quy định vật phẩm hạn chế & kỹ năng giao tiếp tình huống",
        enTitle: "Month 2: Prohibited items & calm passenger handling",
        tasks: [
          "Nắm quy định vật phẩm cấm mang lên tàu bay và kỹ năng xử lý tình huống lịch sự.",
          "Chuẩn bị hồ sơ thi tuyển đầu vào hoặc khóa đào tạo chuyên ngành được công nhận.",
        ],
      },
      {
        month: 3,
        title: "Tháng 3: Theo dõi đợt tuyển chính thức trên acv.vn & vieclamdongnai.gov.vn",
        enTitle: "Month 3: Track official recruitment calls",
        tasks: [
          "Chỉ nộp hồ sơ trực tiếp theo thông báo công khai, cảnh giác tuyệt đối với lời mời 'chạy suất'.",
        ],
      },
    ],
    firstStepToday:
      "Kiểm tra điều kiện thị lực/lý lịch và thử bài Dịch vụ hành khách trên TerraWing để làm quen giao tiếp nhà ga.",
    provenance: {
      sourceUrl: "https://acv.vn",
      publisher: "Tham khảo điều kiện chuẩn ngành hàng không (lương & học phí là ước tính minh họa)",
      publishedAt: "2025–2026",
      checkedAt: "02/01/2027",
      region: "Cảng HKQT Long Thành, Đồng Nai",
      verificationStatus: "Tuyển dụng thực tế do ACV/đơn vị an ninh công bố theo từng đợt; tiêu chí cụ thể đối chiếu thông báo gốc.",
      dataType: "estimate",
    },
  },
  {
    id: "aircraft_cabin",
    title: "Nhân viên Vệ sinh & Chuẩn bị khoang tàu bay",
    enTitle: "Aircraft Cabin Servicing Staff",
    sector: "Dịch vụ mặt đất",
    summary:
      "Làm sạch khoang hành khách, bổ sung vật phẩm tiêu chuẩn và kiểm tra an toàn khoang tàu bay giữa các chuyến.",
    salaryMin: 8_500_000,
    salaryMax: 11_500_000,
    salaryTypical: 9_800_000,
    tuitionEstimate: 2_500_000,
    docAndHealthFeeVnd: 650_000,
    docFeeBreakdown: "Phiếu Lý lịch tư pháp số 2 (~200k), khám sức khỏe (~350k), ảnh/hồ sơ (~100k)",
    trainingWeeks: 4,
    practiceTrackId: "cabin",
    skills: ["cleaning", "teamwork", "stamina", "discipline"],
    bonusSkills: ["communication"],
    mandatoryConditions: [
      {
        requirement: "Phiếu Lý lịch tư pháp số 2 hợp lệ để cấp thẻ vào khu vực hạn chế",
        basis: "Quy định kiểm soát an ninh khu bay",
      },
      {
        requirement: "Cẩn thận, tuân thủ danh mục kiểm tra an toàn FOD và bàn giao đồ thất lạc",
        basis: "Quy trình chuẩn bị tàu bay của đơn vị dịch vụ mặt đất",
      },
    ],
    recommendedCourseIds: ["course-cabin-clean", "course-ground-ops"],
    roadmap3Months: [
      {
        month: 1,
        title: "Tháng 1: Xin Lý lịch tư pháp số 2 & học khóa vệ sinh chuẩn hàng không",
        enTitle: "Month 1: Background check & cabin course",
        tasks: [
          "Nộp hồ sơ Lý lịch tư pháp số 2 qua VNeID.",
          "Tham gia lớp tập huấn quy trình vệ sinh công nghiệp hàng không (4 tuần).",
        ],
      },
      {
        month: 2,
        title: "Tháng 2: Thực hành danh mục kiểm tra khoang & phối hợp nhóm",
        enTitle: "Month 2: Checklist drills & FOD safety",
        tasks: [
          "Luyện thao tác làm sạch nhanh theo đúng trình tự an toàn và bàn giao vật phẩm.",
        ],
      },
      {
        month: 3,
        title: "Tháng 3: Nộp hồ sơ tại đơn vị dịch vụ mặt đất & nhà ga",
        enTitle: "Month 3: Apply to cabin service employers",
        tasks: [
          "Xuất kế hoạch & CV từ TerraWing nộp qua Trung tâm DVVL Đồng Nai hoặc cổng chính thức.",
        ],
      },
    ],
    firstStepToday:
      "Thử bài Vệ sinh và chuẩn bị khoang trên trang Thử nghề để kiểm tra khả năng sắp xếp quy trình và phát hiện hạng mục bỏ sót.",
    provenance: {
      sourceUrl: "https://vieclamdongnai.gov.vn",
      publisher: "Ước tính thị trường dịch vụ vệ sinh hàng không – nhà ga",
      publishedAt: "2026",
      checkedAt: "02/01/2027",
      region: "Long Thành, Đồng Nai",
      verificationStatus: "Mức lương và học phí là ước tính minh họa; cần xác minh với đơn vị tuyển dụng khi mở đợt.",
      dataType: "estimate",
    },
  },
  {
    id: "inflight_catering",
    title: "Nhân viên Suất ăn hàng không (Catering)",
    enTitle: "In-flight Catering Staff",
    sector: "Suất ăn & Dịch vụ hàng không",
    summary:
      "Sơ chế, chia khẩu phần, dán nhãn suất ăn đặc biệt và kiểm soát vệ sinh an toàn thực phẩm HACCP.",
    salaryMin: 9_000_000,
    salaryMax: 12_500_000,
    salaryTypical: 10_600_000,
    tuitionEstimate: 3_200_000,
    docAndHealthFeeVnd: 550_000,
    docFeeBreakdown: "Khám sức khỏe chuyên biệt ngành thực phẩm (~450k) và hồ sơ (~100k)",
    trainingWeeks: 6,
    practiceTrackId: "catering",
    skills: ["cooking", "cleaning", "teamwork", "stamina"],
    bonusSkills: ["discipline"],
    mandatoryConditions: [
      {
        requirement: "Giấy khám sức khỏe đủ điều kiện tiếp xúc trực tiếp thực phẩm (không mắc bệnh truyền nhiễm)",
        basis: "Luật An toàn thực phẩm & Thông tư Bộ Y tế",
      },
      {
        requirement: "Giấy xác nhận kiến thức ATTP & nắm quy trình HACCP cơ bản",
        basis: "Yêu cầu dây chuyền chế biến suất ăn hàng không",
      },
    ],
    recommendedCourseIds: ["course-catering-haccp", "course-cabin-clean"],
    roadmap3Months: [
      {
        month: 1,
        title: "Tháng 1: Khám sức khỏe thực phẩm & học chứng nhận ATTP – HACCP",
        enTitle: "Month 1: Food health check & HACCP",
        tasks: [
          "Khám sức khỏe ngành thực phẩm tại bệnh viện tuyến khu vực/tỉnh.",
          "Học khóa Chế biến suất ăn công nghiệp & Tiêu chuẩn HACCP (6 tuần).",
        ],
      },
      {
        month: 2,
        title: "Tháng 2: Thực hành kiểm soát nhãn dị ứng, định lượng & chuỗi lạnh",
        enTitle: "Month 2: Allergen labels & cold-chain practice",
        tasks: [
          "Thực hành đối chiếu mã suất ăn đặc biệt (chay, dị ứng, Halal) và nhiệt độ bảo quản.",
        ],
      },
      {
        month: 3,
        title: "Tháng 3: Ứng tuyển đơn vị suất ăn hàng không & bếp công nghiệp KCN Long Đức",
        enTitle: "Month 3: Apply to catering centers",
        tasks: [
          "Nộp CV kèm giấy khám sức khỏe & chứng nhận ATTP qua các kênh chính thống.",
        ],
      },
    ],
    firstStepToday:
      "Thử bài Kiểm tra khay suất ăn hàng không trên trang Thử nghề để trải nghiệm kiểm soát nhãn dị ứng và số lượng.",
    provenance: {
      sourceUrl: "https://vieclamdongnai.gov.vn",
      publisher: "Ước tính nhóm ngành chế biến suất ăn hàng không & bếp công nghiệp",
      publishedAt: "2026",
      checkedAt: "02/01/2027",
      region: "Long Đức – Long Thành, Đồng Nai",
      verificationStatus: "Mức lương & học phí là ước tính minh họa; tiêu chuẩn sức khỏe thực phẩm theo quy định hiện hành.",
      dataType: "estimate",
    },
  },
  {
    id: "aerotropolis_landscape",
    title: "Kỹ thuật Cảnh quan & Hạ tầng đô thị sân bay",
    enTitle: "Aerotropolis Landscape & Grounds Technician",
    sector: "Cảnh quan & Hạ tầng đô thị",
    summary:
      "Chăm sóc mảng xanh vành đai sân bay, hệ thống tưới tự động và duy tu cảnh quan KCN – khu tái định cư.",
    salaryMin: 8_500_000,
    salaryMax: 11_200_000,
    salaryTypical: 9_600_000,
    tuitionEstimate: 2_800_000,
    docAndHealthFeeVnd: 350_000,
    docFeeBreakdown: "Khám sức khỏe lao động (~250k) và hồ sơ (~100k); không yêu cầu Lý lịch tư pháp số 2 ngoài khu bay",
    trainingWeeks: 5,
    practiceTrackId: "landscape",
    skills: ["gardening", "machinery", "stamina", "teamwork"],
    bonusSkills: ["driving", "cleaning"],
    mandatoryConditions: [
      {
        requirement: "Huấn luyện An toàn vệ sinh lao động khi vận hành máy cắt cỏ, máy tỉa cành",
        basis: "Luật An toàn vệ sinh lao động",
      },
      {
        requirement: "Đủ sức khỏe làm việc ngoài trời theo khung giờ quy định",
        basis: "Đặc thù công việc duy tu cảnh quan đô thị",
      },
    ],
    recommendedCourseIds: ["course-landscape-vcmi", "course-forklift-lilama"],
    roadmap3Months: [
      {
        month: 1,
        title: "Tháng 1: Chuyển kỹ năng làm vườn sang chuẩn cảnh quan đô thị",
        enTitle: "Month 1: Urban landscaping standards",
        tasks: [
          "Liên hệ xã Long Thành / Trung tâm DVVL kiểm tra hỗ trợ học phí theo QĐ 12/2024 hoặc QĐ 46/2015.",
          "Học khóa Kỹ thuật chăm sóc cây xanh đô thị & hệ thống tưới tự động (5 tuần).",
        ],
      },
      {
        month: 2,
        title: "Tháng 2: Thực hành vận hành thiết bị cơ giới nhẹ & thẻ ATVSLĐ",
        enTitle: "Month 2: Equipment & safety card",
        tasks: [
          "Thực hành bảo dưỡng máy cắt, lập kế hoạch chăm sóc theo mùa và nhận thẻ ATVSLĐ.",
        ],
      },
      {
        month: 3,
        title: "Tháng 3: Kết nối ban quản lý KCN Long Đức, khu TĐC & đô thị sân bay",
        enTitle: "Month 3: Connect with local employers",
        tasks: [
          "Ứng tuyển các đội duy tu hạ tầng xanh gần nhà, giảm chi phí đi lại.",
        ],
      },
    ],
    firstStepToday:
      "Thử bài Lập kế hoạch cảnh quan đô thị sân bay (phân bổ nhân lực & ngân sách) ngay trên trang Thử nghề.",
    provenance: {
      sourceUrl: "https://vcmi.edu.vn",
      publisher: "Tham khảo định hướng đào tạo nghề nông thôn chuyển đổi đô thị Đồng Nai",
      publishedAt: "2025–2026",
      checkedAt: "02/01/2027",
      region: "Xã Long Thành & KCN vệ tinh, Đồng Nai",
      verificationStatus: "Mức lương & học phí là ước tính minh họa, tận dụng cao kinh nghiệm trồng trọt địa phương.",
      dataType: "estimate",
    },
  },
  {
    id: "terminal_service",
    title: "Nhân viên Bán hàng & Dịch vụ nhà ga",
    enTitle: "Terminal Retail & Passenger Service",
    sector: "Thương mại & Dịch vụ nhà ga",
    summary:
      "Tư vấn, thanh toán POS và hỗ trợ hành khách tại cửa hàng dịch vụ, ăn uống và khu thương mại nhà ga.",
    salaryMin: 9_500_000,
    salaryMax: 13_500_000,
    salaryTypical: 11_200_000,
    tuitionEstimate: 3_500_000,
    docAndHealthFeeVnd: 650_000,
    docFeeBreakdown: "Phiếu Lý lịch tư pháp số 2 (~200k) cấp thẻ nhà ga, khám sức khỏe (~350k), hồ sơ (~100k)",
    trainingWeeks: 6,
    practiceTrackId: "passenger",
    skills: ["communication", "basic_english", "basic_it", "teamwork"],
    bonusSkills: ["cleaning", "discipline"],
    mandatoryConditions: [
      {
        requirement: "Tốt nghiệp THPT trở lên, giao tiếp lịch sự và tiếng Anh giao tiếp cơ bản",
        basis: "Tham khảo mô tả tuyển dụng nhân viên bán hàng nhà ga (SASCO)",
      },
      {
        requirement: "Phiếu Lý lịch tư pháp số 2 khi làm việc trong khu cách ly nhà ga",
        basis: "Quy định cấp thẻ an ninh cảng hàng không",
      },
    ],
    recommendedCourseIds: ["course-english-dntu", "course-retail-dvvl"],
    roadmap3Months: [
      {
        month: 1,
        title: "Tháng 1: Luyện tiếng Anh giao tiếp nhà ga & làm Lý lịch tư pháp",
        enTitle: "Month 1: Airport English & background check",
        tasks: [
          "Tham gia khóa Tiếng Anh giao tiếp dịch vụ sân bay (6 tuần) tại DNTU hoặc trung tâm uy tín.",
          "Nộp yêu cầu cấp Phiếu Lý lịch tư pháp số 2 song song.",
        ],
      },
      {
        month: 2,
        title: "Tháng 2: Thực hành máy POS, thanh toán & chăm sóc khách",
        enTitle: "Month 2: POS billing & passenger care",
        tasks: [
          "Hoàn tất thực hành thanh toán, đổi trả và giao tiếp tình huống với hành khách.",
        ],
      },
      {
        month: 3,
        title: "Tháng 3: Ứng tuyển khối thương mại – dịch vụ nhà ga",
        enTitle: "Month 3: Apply to terminal retail",
        tasks: [
          "Chuẩn bị CV rõ kỹ năng ngoại ngữ cơ bản và tham gia phỏng vấn tình huống.",
        ],
      },
    ],
    firstStepToday:
      "Thử bài Xử lý tình huống hành khách trên trang Thử nghề để kiểm tra phản xạ giao tiếp dịch vụ nhà ga.",
    provenance: {
      sourceUrl: "https://www.sasco.com.vn",
      publisher: "Tham khảo vị trí bán hàng nhà ga SASCO (mức lương & học phí là ước tính minh họa)",
      publishedAt: "2026",
      checkedAt: "02/01/2027",
      region: "Nhà ga Long Thành & Tam Phước, Đồng Nai",
      verificationStatus: "Tham khảo yêu cầu vị trí bán hàng sân bay; mức lương cụ thể tùy đơn vị và doanh số.",
      dataType: "reference",
    },
  },
];

export const CAREER_ROLE_MAP: Record<string, CareerRole> = Object.fromEntries(
  CAREER_ROLES.map((c) => [c.id, c]),
);

export type PersonaPreset = {
  id: "farmer" | "factory" | "driver" | "student";
  label: string;
  enLabel: string;
  subtitle: string;
  currentJob: string;
  areaId: AreaId;
  /** Starting skills are explicitly presented as editable suggestions, never forced facts */
  suggestedSkills: SkillId[];
  budgetVnd: number;
  freeHoursPerWeek: number;
  policyTierId: PolicyTierId;
  currentIncomeVnd: number;
};

export const HOME_PERSONAS: PersonaPreset[] = [
  {
    id: "farmer",
    label: "Nông dân tái định cư",
    enLabel: "Resettled farmer",
    subtitle: "Khu TĐC Lộc An – Bình Sơn · Làm vườn, trồng tiêu, cây ăn trái",
    currentJob: "Làm vườn / trồng tiêu vùng tái định cư",
    areaId: "loc-an-binh-son",
    suggestedSkills: ["gardening", "machinery"],
    budgetVnd: 3_000_000,
    freeHoursPerWeek: 14,
    policyTierId: "land_recovery",
    currentIncomeVnd: 6_200_000,
  },
  {
    id: "factory",
    label: "Công nhân chuyển nghề",
    enLabel: "Factory worker",
    subtitle: "KCN Long Đức / Nhơn Trạch · Chuyền sản xuất, kiểm hàng",
    currentJob: "Công nhân sản xuất / kiểm hàng",
    areaId: "long-duc",
    suggestedSkills: ["warehouse", "teamwork"],
    budgetVnd: 4_000_000,
    freeHoursPerWeek: 12,
    policyTierId: "rural_worker",
    currentIncomeVnd: 7_500_000,
  },
  {
    id: "driver",
    label: "Tài xế & Lao động tự do",
    enLabel: "Driver & freelance worker",
    subtitle: "Long Thành · Chở hàng xe tải nhỏ / bộ đội xuất ngũ",
    currentJob: "Chạy xe tải nhỏ / giao hàng",
    areaId: "long-thanh",
    suggestedSkills: ["driving", "warehouse"],
    budgetVnd: 5_000_000,
    freeHoursPerWeek: 14,
    policyTierId: "veteran",
    currentIncomeVnd: 8_000_000,
  },
  {
    id: "student",
    label: "Sinh viên & Thanh niên",
    enLabel: "Student & young graduate",
    subtitle: "Biên Hòa · Mới ra trường, tìm chứng chỉ ngắn hạn",
    currentJob: "Sinh viên mới ra trường",
    areaId: "bien-hoa",
    suggestedSkills: ["basic_it", "basic_english"],
    budgetVnd: 4_000_000,
    freeHoursPerWeek: 18,
    policyTierId: "general",
    currentIncomeVnd: 5_500_000,
  },
];

export type EcosystemCourse = {
  id: string;
  title: string;
  schoolId: SchoolId;
  providerName: string;
  areaId: AreaId;
  lat: number;
  lng: number;
  weeks: number;
  costVnd: number;
  schedule: string;
  certificate: string;
  skillsCovered: SkillId[];
  targetCareerIds: string[];
  policyEligible: boolean;
  partnerPosted?: boolean;
  sourceUrl: string;
  provenance: ProvenanceMeta;
};

export const SEED_COURSES: EcosystemCourse[] = [
  {
    id: "course-forklift-lilama",
    title: "Sơ cấp Vận hành xe nâng & An toàn kho vận",
    schoolId: "lilama2",
    providerName: "CĐ Công nghệ Quốc tế LILAMA 2 (D-TEC)",
    areaId: "long-thanh",
    lat: 10.742,
    lng: 106.989,
    weeks: 6,
    costVnd: 3_800_000,
    schedule: "Thực hành cuối tuần hoặc buổi tối (cần xác nhận lịch khai giảng)",
    certificate: "Chứng chỉ sơ cấp Vận hành xe nâng",
    skillsCovered: ["driving", "warehouse", "machinery"],
    targetCareerIds: ["forklift_logistics", "ground_handling"],
    policyEligible: true,
    sourceUrl:
      "https://dtec.lilama2.edu.vn/san-pham/co-khi-dong-luc/van-hanh-xe-nang-23.html",
    provenance: {
      sourceUrl:
        "https://dtec.lilama2.edu.vn/san-pham/co-khi-dong-luc/van-hanh-xe-nang-23.html",
      publisher: "D-TEC LILAMA 2",
      publishedAt: "2025–2026",
      checkedAt: "02/01/2027",
      region: "Long Thành, Đồng Nai",
      verificationStatus: "Khóa học có công bố nội dung trên website trường; thời lượng 6 tuần & học phí 3,8 triệu là ước tính minh họa.",
      dataType: "reference",
    },
  },
  {
    id: "course-ground-ops",
    title: "Nghiệp vụ Phục vụ mặt đất, Hành lý & An toàn sân đỗ",
    schoolId: "lilama2",
    providerName: "CĐ Công nghệ Quốc tế LILAMA 2 (chương trình tham khảo)",
    areaId: "long-thanh",
    lat: 10.742,
    lng: 106.989,
    weeks: 8,
    costVnd: 4_200_000,
    schedule: "3 buổi/tuần + mô phỏng quy trình hành lý (dự kiến)",
    certificate: "Chứng nhận hoàn thành bồi dưỡng nghiệp vụ mặt đất",
    skillsCovered: ["warehouse", "teamwork", "discipline"],
    targetCareerIds: ["ground_handling", "aircraft_cabin"],
    policyEligible: true,
    sourceUrl: "https://lilama2.edu.vn",
    provenance: {
      sourceUrl: "https://lilama2.edu.vn",
      publisher: "Tham khảo định hướng đào tạo hàng không LILAMA 2",
      publishedAt: "2024–2026",
      checkedAt: "02/01/2027",
      region: "Long Thành, Đồng Nai",
      verificationStatus: "Học phí và thời lượng là ước tính minh họa; hỏi trực tiếp trường khi mở đợt.",
      dataType: "estimate",
    },
  },
  {
    id: "course-warehouse-vcmi",
    title: "Quản lý kho bãi, Xếp dỡ cơ giới & Quét mã WMS",
    schoolId: "vcmi",
    providerName: "CĐ Cơ giới & Thủy lợi (VCMI)",
    areaId: "bien-hoa",
    lat: 10.9675,
    lng: 106.9685,
    weeks: 5,
    costVnd: 2_900_000,
    schedule: "Buổi tối 2-4-6 hoặc Thứ 7 – Chủ nhật (tham khảo)",
    certificate: "Chứng nhận kiểm kê & quản lý kho logistics",
    skillsCovered: ["warehouse", "basic_it", "teamwork"],
    targetCareerIds: ["forklift_logistics", "ground_handling"],
    policyEligible: true,
    sourceUrl: "https://vcmi.edu.vn",
    provenance: {
      sourceUrl: "https://vcmi.edu.vn",
      publisher: "Trường CĐ Cơ giới & Thủy lợi (VCMI)",
      publishedAt: "2025–2026",
      checkedAt: "02/01/2027",
      region: "Đồng Nai",
      verificationStatus: "Cơ sở đào tạo thật; lịch học và mức học phí là ước tính minh họa.",
      dataType: "estimate",
    },
  },
  {
    id: "course-landscape-vcmi",
    title: "Kỹ thuật Cảnh quan đô thị, Hệ thống tưới & An toàn máy cắt",
    schoolId: "vcmi",
    providerName: "CĐ Cơ giới & Thủy lợi (VCMI)",
    areaId: "bien-hoa",
    lat: 10.9675,
    lng: 106.9685,
    weeks: 5,
    costVnd: 2_800_000,
    schedule: "Thực hành ban ngày hoặc cuối tuần (tham khảo)",
    certificate: "Chứng chỉ sơ cấp Kỹ thuật cảnh quan & Thẻ ATVSLĐ",
    skillsCovered: ["gardening", "machinery", "teamwork"],
    targetCareerIds: ["aerotropolis_landscape"],
    policyEligible: true,
    sourceUrl: "https://vcmi.edu.vn",
    provenance: {
      sourceUrl: "https://vcmi.edu.vn",
      publisher: "Trường CĐ Cơ giới & Thủy lợi (VCMI)",
      publishedAt: "2025–2026",
      checkedAt: "02/01/2027",
      region: "Đồng Nai",
      verificationStatus: "Ước tính khóa sơ cấp ngắn hạn theo diện QĐ 46/2015.",
      dataType: "estimate",
    },
  },
  {
    id: "course-english-dntu",
    title: "Tiếng Anh giao tiếp Dịch vụ nhà ga & Sân bay (cơ bản)",
    schoolId: "dntu",
    providerName: "ĐH Công nghệ Đồng Nai (DNTU)",
    areaId: "bien-hoa",
    lat: 10.9852,
    lng: 106.8548,
    weeks: 6,
    costVnd: 2_400_000,
    schedule: "Tối 3-5-7 (trực tiếp hoặc kết hợp trực tuyến — tham khảo)",
    certificate: "Chứng nhận Tiếng Anh giao tiếp dịch vụ sân bay",
    skillsCovered: ["basic_english", "communication"],
    targetCareerIds: ["terminal_service", "aviation_security", "ground_handling"],
    policyEligible: true,
    sourceUrl: "https://dntu.edu.vn/logistics-va-quan-ly-chuoi-cung-ung",
    provenance: {
      sourceUrl: "https://dntu.edu.vn/logistics-va-quan-ly-chuoi-cung-ung",
      publisher: "Trường ĐH Công nghệ Đồng Nai (DNTU)",
      publishedAt: "2025–2026",
      checkedAt: "02/01/2027",
      region: "Biên Hòa, Đồng Nai",
      verificationStatus: "Cơ sở đào tạo thật; chương trình bồi dưỡng ngắn hạn 6 tuần là gói đề xuất ước tính.",
      dataType: "estimate",
    },
  },
  {
    id: "course-catering-haccp",
    title: "Chế biến suất ăn công nghiệp & Tiêu chuẩn ATTP – HACCP",
    schoolId: "dntu",
    providerName: "ĐH Công nghệ Đồng Nai (DNTU)",
    areaId: "bien-hoa",
    lat: 10.9852,
    lng: 106.8548,
    weeks: 6,
    costVnd: 3_200_000,
    schedule: "4 buổi/tuần, kèm hướng dẫn hồ sơ sức khỏe thực phẩm (tham khảo)",
    certificate: "Chứng nhận tập huấn ATTP & Quy trình HACCP cơ bản",
    skillsCovered: ["cooking", "cleaning", "teamwork"],
    targetCareerIds: ["inflight_catering"],
    policyEligible: true,
    sourceUrl: "https://dntu.edu.vn",
    provenance: {
      sourceUrl: "https://dntu.edu.vn",
      publisher: "Đề xuất khóa ngắn hạn Đồng Nai",
      publishedAt: "2026",
      checkedAt: "02/01/2027",
      region: "Đồng Nai",
      verificationStatus: "Học phí & lịch học ước tính minh họa; xác minh trước khi đăng ký.",
      dataType: "estimate",
    },
  },
  {
    id: "course-cabin-clean",
    title: "Quy trình Vệ sinh tàu bay, Nhà ga & Kiểm soát FOD",
    schoolId: "dvvl",
    providerName: "Trung tâm DVVL Đồng Nai (liên kết đào tạo doanh nghiệp)",
    areaId: "long-thanh",
    lat: 10.793,
    lng: 106.961,
    weeks: 4,
    costVnd: 2_500_000,
    schedule: "Tập huấn ngắn hạn 4 tuần tại điểm kết nối Long Thành (tham khảo)",
    certificate: "Chứng nhận quy trình vệ sinh công nghiệp hàng không",
    skillsCovered: ["cleaning", "discipline", "teamwork"],
    targetCareerIds: ["aircraft_cabin"],
    policyEligible: true,
    sourceUrl: "https://vieclamdongnai.gov.vn",
    provenance: {
      sourceUrl: "https://vieclamdongnai.gov.vn",
      publisher: "Trung tâm DVVL Đồng Nai (mô hình liên kết đề xuất)",
      publishedAt: "2026",
      checkedAt: "02/01/2027",
      region: "Long Thành, Đồng Nai",
      verificationStatus: "Gói đào tạo ngắn hạn ước tính minh họa.",
      dataType: "estimate",
    },
  },
  {
    id: "course-security-prep",
    title: "Định hướng An ninh hàng không & Hồ sơ thi tuyển",
    schoolId: "dvvl",
    providerName: "Trung tâm DVVL Đồng Nai (phối hợp cơ sở chuyên ngành)",
    areaId: "bien-hoa",
    lat: 10.9585,
    lng: 106.8588,
    weeks: 10,
    costVnd: 6_500_000,
    schedule: "Học tập trung kết hợp rèn thể lực và quy trình an ninh (tham khảo)",
    certificate: "Hồ sơ dự thi chứng chỉ nhân viên an ninh hàng không",
    skillsCovered: ["discipline", "basic_it", "communication"],
    targetCareerIds: ["aviation_security"],
    policyEligible: true,
    sourceUrl: "https://vieclamdongnai.gov.vn",
    provenance: {
      sourceUrl: "https://vieclamdongnai.gov.vn",
      publisher: "Đề xuất liên kết đào tạo Đồng Nai",
      publishedAt: "2026",
      checkedAt: "02/01/2027",
      region: "Đồng Nai",
      verificationStatus: "Ước tính minh họa; chứng chỉ an ninh hàng không chính thức do đơn vị được Cục HKVN phê chuẩn cấp.",
      dataType: "estimate",
    },
  },
  {
    id: "course-retail-dvvl",
    title: "Kỹ năng Bán hàng nhà ga, Máy POS & Chăm sóc hành khách",
    schoolId: "dvvl",
    providerName: "Trung tâm Dịch vụ việc làm tỉnh Đồng Nai",
    areaId: "bien-hoa",
    lat: 10.9585,
    lng: 106.8588,
    weeks: 4,
    costVnd: 1_800_000,
    schedule: "3 buổi/tuần, kèm giới thiệu phiên giao dịch việc làm (tham khảo)",
    certificate: "Chứng nhận kỹ năng bán hàng & thanh toán POS",
    skillsCovered: ["communication", "basic_it"],
    targetCareerIds: ["terminal_service"],
    policyEligible: true,
    sourceUrl: "https://vieclamdongnai.gov.vn",
    provenance: {
      sourceUrl: "https://vieclamdongnai.gov.vn",
      publisher: "Trung tâm DVVL Đồng Nai",
      publishedAt: "2026",
      checkedAt: "02/01/2027",
      region: "Đồng Nai",
      verificationStatus: "Ước tính khóa kỹ năng ngắn hạn.",
      dataType: "estimate",
    },
  },
];

export type JobChannelType = "partner_demo" | "external_reference";

export type EcosystemJob = {
  id: string;
  title: string;
  company: string;
  careerId: string;
  sector: string;
  areaId: AreaId;
  address: string;
  lat: number;
  lng: number;
  salaryText: string;
  salaryMin: number | null;
  salaryMax: number | null;
  requiredSkills: SkillId[];
  requirements: string[];
  courseIds: string[];
  slots: number;
  verifiedByShield: boolean;
  channelType: JobChannelType;
  partnerPosted?: boolean;
  postedAt: string;
  deadlineAt: string;
  description: string;
  provenance: ProvenanceMeta;
};

export const SEED_JOBS: EcosystemJob[] = [
  {
    id: "job-forklift-locan",
    title: "Nhân viên Kho & Vận hành xe nâng (KCN Lộc An – Bình Sơn)",
    company: "Đơn vị Kho vận Vệ tinh Long Thành (Đối tác thử nghiệm)",
    careerId: "forklift_logistics",
    sector: "Logistics & Kho vận",
    areaId: "loc-an-binh-son",
    address: "KCN Lộc An – Bình Sơn, xã Long Thành, Đồng Nai",
    lat: 10.8102,
    lng: 107.015,
    salaryText: "10,5 – 13 triệu ₫/tháng (ước tính mẫu)",
    salaryMin: 10_500_000,
    salaryMax: 13_000_000,
    requiredSkills: ["warehouse", "driving", "machinery"],
    requirements: [
      "Chứng chỉ sơ cấp vận hành xe nâng",
      "Sức khỏe đáp ứng công việc nhà kho",
      "Không thu bất kỳ khoản phí tuyển dụng nào",
    ],
    courseIds: ["course-forklift-lilama", "course-warehouse-vcmi"],
    slots: 18,
    verifiedByShield: true,
    channelType: "partner_demo",
    postedAt: "2026-12-28",
    deadlineAt: "2027-02-28",
    description:
      "Tin mẫu trong hệ thống thử nghiệm: vận hành xe nâng điện xếp dỡ kiện hàng, kiểm đếm bằng máy quét mã vạch. Hỗ trợ nộp CV trực tiếp để kiểm tra luồng kết nối với doanh nghiệp.",
    provenance: {
      sourceUrl: "https://vieclamdongnai.gov.vn",
      publisher: "Dữ liệu mẫu TerraWing (mô phỏng doanh nghiệp tham gia hệ thống)",
      publishedAt: "28/12/2026",
      checkedAt: "02/01/2027",
      expiresAt: "28/02/2027",
      region: "KCN Lộc An – Bình Sơn, Đồng Nai",
      verificationStatus: "Tin thử nghiệm nội bộ (mô phỏng) để kiểm chứng luồng nộp CV & mời phỏng vấn.",
      dataType: "simulated",
    },
  },
  {
    id: "job-landscape-lt",
    title: "Kỹ thuật viên Cảnh quan & Cây xanh Đô thị sân bay",
    company: "Đơn vị Quản lý Hạ tầng Xanh Long Thành (Đối tác thử nghiệm)",
    careerId: "aerotropolis_landscape",
    sector: "Cảnh quan & Hạ tầng đô thị",
    areaId: "loc-an-binh-son",
    address: "Trục vành đai Khu TĐC Lộc An – Bình Sơn, xã Long Thành",
    lat: 10.816,
    lng: 107.022,
    salaryText: "8,8 – 11 triệu ₫/tháng (ước tính mẫu)",
    salaryMin: 8_800_000,
    salaryMax: 11_000_000,
    requiredSkills: ["gardening", "machinery", "teamwork"],
    requirements: [
      "Kinh nghiệm làm vườn, chăm cây hoặc sẵn sàng học lớp cảnh quan 5 tuần",
      "Chứng nhận huấn luyện ATVSLĐ",
      "Ưu tiên người dân sống tại xã Long Thành",
    ],
    courseIds: ["course-landscape-vcmi"],
    slots: 24,
    verifiedByShield: true,
    channelType: "partner_demo",
    postedAt: "2026-12-27",
    deadlineAt: "2027-03-15",
    description:
      "Tin mẫu trong hệ thống thử nghiệm: chăm sóc mảng xanh, thảm cỏ và hệ thống tưới tự động quanh đô thị sân bay.",
    provenance: {
      sourceUrl: "https://dongnai.gov.vn",
      publisher: "Dữ liệu mẫu TerraWing (mô phỏng doanh nghiệp tham gia hệ thống)",
      publishedAt: "27/12/2026",
      checkedAt: "02/01/2027",
      expiresAt: "15/03/2027",
      region: "Xã Long Thành, Đồng Nai",
      verificationStatus: "Tin thử nghiệm nội bộ (mô phỏng) cho phép nộp CV mẫu trực tiếp.",
      dataType: "simulated",
    },
  },
  {
    id: "job-catering-longduc",
    title: "Nhân viên Chế biến & Kiểm tra khay Suất ăn (KCN Long Đức)",
    company: "Trung tâm Suất ăn Công nghiệp Long Đức (Đối tác thử nghiệm)",
    careerId: "inflight_catering",
    sector: "Suất ăn & Dịch vụ hàng không",
    areaId: "long-duc",
    address: "KCN Long Đức, Đồng Nai",
    lat: 10.833,
    lng: 106.979,
    salaryText: "9,2 – 12,2 triệu ₫/tháng (ước tính mẫu)",
    salaryMin: 9_200_000,
    salaryMax: 12_200_000,
    requiredSkills: ["cooking", "cleaning", "teamwork"],
    requirements: [
      "Giấy khám sức khỏe tiếp xúc thực phẩm",
      "Chứng nhận tập huấn ATTP & HACCP cơ bản",
    ],
    courseIds: ["course-catering-haccp"],
    slots: 22,
    verifiedByShield: true,
    channelType: "partner_demo",
    postedAt: "2026-12-29",
    deadlineAt: "2027-03-10",
    description:
      "Tin mẫu trong hệ thống thử nghiệm: sơ chế, chia suất ăn theo khẩu phần và kiểm soát nhãn dị ứng/hạn dùng.",
    provenance: {
      sourceUrl: "https://vieclamdongnai.gov.vn",
      publisher: "Dữ liệu mẫu TerraWing (mô phỏng doanh nghiệp tham gia hệ thống)",
      publishedAt: "29/12/2026",
      checkedAt: "02/01/2027",
      expiresAt: "10/03/2027",
      region: "KCN Long Đức, Đồng Nai",
      verificationStatus: "Tin thử nghiệm nội bộ (mô phỏng) cho phép nộp CV mẫu.",
      dataType: "simulated",
    },
  },
  {
    id: "job-cabin-lt",
    title: "Nhân viên Vệ sinh & Chuẩn bị khoang tàu bay",
    company: "Đơn vị Dịch vụ Mặt đất (Đối tác thử nghiệm)",
    careerId: "aircraft_cabin",
    sector: "Dịch vụ mặt đất",
    areaId: "long-thanh",
    address: "Khu hậu cần Cảng HKQT Long Thành, xã Long Thành",
    lat: 10.8015,
    lng: 107.052,
    salaryText: "8,5 – 11,5 triệu ₫/tháng (ước tính mẫu)",
    salaryMin: 8_500_000,
    salaryMax: 11_500_000,
    requiredSkills: ["cleaning", "teamwork", "discipline"],
    requirements: [
      "Phiếu Lý lịch tư pháp số 2 trong sạch",
      "Chứng nhận tập huấn vệ sinh tàu bay & an toàn FOD",
    ],
    courseIds: ["course-cabin-clean", "course-ground-ops"],
    slots: 30,
    verifiedByShield: true,
    channelType: "partner_demo",
    postedAt: "2026-12-30",
    deadlineAt: "2027-03-20",
    description:
      "Tin mẫu trong hệ thống thử nghiệm: làm sạch khoang hành khách, kiểm tra vật thể lạ và chuẩn bị khoang theo quy trình.",
    provenance: {
      sourceUrl: "https://www.viags.vn",
      publisher: "Dữ liệu mẫu TerraWing (mô phỏng doanh nghiệp tham gia hệ thống)",
      publishedAt: "30/12/2026",
      checkedAt: "02/01/2027",
      expiresAt: "20/03/2027",
      region: "Long Thành, Đồng Nai",
      verificationStatus: "Tin thử nghiệm nội bộ (mô phỏng).",
      dataType: "simulated",
    },
  },
  // EXTERNAL VERIFIED REFERENCE CHANNELS — NEVER fake internal submission!
  {
    id: "ext-dvvl-portal",
    title: "Cổng Tuyển dụng Kho vận, Xe nâng & Lao động KCN Đồng Nai",
    company: "Trung tâm Dịch vụ việc làm tỉnh Đồng Nai (Kênh công lập ngoài hệ thống)",
    careerId: "forklift_logistics",
    sector: "Logistics & Kho vận",
    areaId: "bien-hoa",
    address: "KCN Lộc An – Bình Sơn, Long Đức, Nhơn Trạch (tra cứu trên vieclamdongnai.gov.vn)",
    lat: 10.9585,
    lng: 106.8588,
    salaryText: "Chưa công bố chung (tùy từng doanh nghiệp trên cổng)",
    salaryMin: null,
    salaryMax: null,
    requiredSkills: ["warehouse", "driving"],
    requirements: [
      "Nộp hồ sơ trực tiếp qua Cổng Trung tâm DVVL Đồng Nai hoặc tại phiên giao dịch việc làm",
      "Miễn phí hoàn toàn dịch vụ giới thiệu việc làm công lập",
    ],
    courseIds: ["course-forklift-lilama", "course-warehouse-vcmi"],
    slots: 0,
    verifiedByShield: true,
    channelType: "external_reference",
    postedAt: "2026-12-31",
    deadlineAt: "Cập nhật liên tục trên cổng gốc",
    description:
      "Kênh công lập chính thức đăng tin tuyển dụng từ các doanh nghiệp thực tế tại Đồng Nai. Bấm 'Mở trang tuyển dụng chính thức' để ứng tuyển đúng kênh — TerraWing không giả lập việc đã gửi hồ sơ.",
    provenance: {
      sourceUrl: "https://vieclamdongnai.gov.vn",
      publisher: "Trung tâm Dịch vụ việc làm tỉnh Đồng Nai",
      publishedAt: "Liên tục",
      checkedAt: "02/01/2027",
      region: "Toàn tỉnh Đồng Nai",
      verificationStatus: "Đã xác minh tên miền công lập chính thức (.gov.vn).",
      dataType: "verified",
    },
  },
  {
    id: "ext-acv-portal",
    title: "Cổng Thông báo Tuyển dụng Cảng HKQT Long Thành (ACV)",
    company: "Tổng Công ty Cảng hàng không Việt Nam — ACV (Kênh chính thức ngoài hệ thống)",
    careerId: "aviation_security",
    sector: "An ninh hàng không",
    areaId: "long-thanh",
    address: "Cảng HKQT Long Thành, xã Long Thành, Đồng Nai",
    lat: 10.8089,
    lng: 107.0684,
    salaryText: "Chưa công bố cố định (theo từng thông báo đợt tuyển của ACV)",
    salaryMin: null,
    salaryMax: null,
    requiredSkills: ["discipline", "basic_it", "basic_english"],
    requirements: [
      "Đọc kỹ từng phụ lục điều kiện tuyển dụng khi ACV mở đợt",
      "Nộp hồ sơ đúng địa chỉ/cổng quy định trên acv.vn — tuyệt đối không qua môi giới",
    ],
    courseIds: ["course-security-prep", "course-english-dntu"],
    slots: 0,
    verifiedByShield: true,
    channelType: "external_reference",
    postedAt: "2026-12-31",
    deadlineAt: "Theo từng đợt công bố trên acv.vn",
    description:
      "Trang thông báo tuyển dụng chính thức của ACV cho các chức danh kỹ thuật, khai thác và an ninh hàng không tại Long Thành. Hệ thống chuyển thẳng sang trang chính thức để bạn đối chiếu trực tiếp.",
    provenance: {
      sourceUrl: "https://acv.vn",
      publisher: "Tổng Công ty Cảng hàng không Việt Nam (ACV)",
      publishedAt: "Theo đợt",
      checkedAt: "02/01/2027",
      region: "Cảng HKQT Long Thành, Đồng Nai",
      verificationStatus: "Đã xác minh tên miền chính thức acv.vn; không tạo tin giả dưới tên ACV.",
      dataType: "verified",
    },
  },
  {
    id: "ext-viags-portal",
    title: "Kênh Tuyển dụng Dịch vụ Mặt đất & Hành lý (VIAGS)",
    company: "Công ty Dịch vụ Mặt đất Sân bay Việt Nam — VIAGS (Ngoài hệ thống)",
    careerId: "ground_handling",
    sector: "Dịch vụ mặt đất",
    areaId: "long-thanh",
    address: "Theo thông báo mở đợt phục vụ mặt đất trên viags.vn",
    lat: 10.8065,
    lng: 107.061,
    salaryText: "Chưa công bố (theo từng đợt tuyển chính thức)",
    salaryMin: null,
    salaryMax: null,
    requiredSkills: ["stamina", "warehouse", "teamwork"],
    requirements: [
      "Theo dõi đợt tuyển trực tiếp tại viags.vn",
      "Chuẩn bị sẵn THPT và Phiếu Lý lịch tư pháp số 2 khi có thông báo mở tuyển",
    ],
    courseIds: ["course-ground-ops"],
    slots: 0,
    verifiedByShield: true,
    channelType: "external_reference",
    postedAt: "2026-12-31",
    deadlineAt: "Theo thông báo trên viags.vn",
    description:
      "Kênh tuyển dụng chính thức của VIAGS. Các tin cũ năm 2026 tại Nội Bài đã hết hạn nên TerraWing dẫn thẳng tới trang tuyển dụng gốc để tránh gây hiểu lầm.",
    provenance: {
      sourceUrl: "https://www.viags.vn",
      publisher: "VIAGS",
      publishedAt: "Theo đợt",
      checkedAt: "02/01/2027",
      region: "Các cảng hàng không Việt Nam",
      verificationStatus: "Đã xác minh tên miền chính thức; không dùng tin hết hạn làm tin đang tuyển.",
      dataType: "verified",
    },
  },
];

export type MapLayerId = "airport" | "schools" | "resettlement";

export type MapPoint = {
  id: string;
  name: string;
  layer: MapLayerId;
  lat: number;
  lng: number;
  areaId: AreaId;
  subtitle: string;
  detail: string;
  href?: string;
  dataType: DataType;
};

export const MAP_POINTS: MapPoint[] = [
  {
    id: "pt-ltia",
    name: "Cảng HKQT Long Thành (Trung tâm dự án)",
    layer: "airport",
    lat: 10.8089,
    lng: 107.0684,
    areaId: "long-thanh",
    subtitle: "Xã Long Thành, Đồng Nai · Công suất GĐ1 thiết kế 25 triệu khách/năm",
    detail: "Tâm điểm tạo việc làm mặt đất, kỹ thuật, an ninh, dịch vụ nhà ga & logistics (QĐ 366/QĐ-UBND).",
    href: "/jobs",
    dataType: "verified",
  },
  {
    id: "pt-kcn-longduc",
    name: "KCN Long Đức",
    layer: "airport",
    lat: 10.831,
    lng: 106.976,
    areaId: "long-duc",
    subtitle: "KCN vệ tinh phía Tây Bắc sân bay Long Thành",
    detail: "Tập trung doanh nghiệp kho lạnh, suất ăn công nghiệp và logistics sạch.",
    href: "/jobs?area=long-duc",
    dataType: "verified",
  },
  {
    id: "pt-kcn-locan",
    name: "KCN Lộc An – Bình Sơn",
    layer: "airport",
    lat: 10.8102,
    lng: 107.015,
    areaId: "loc-an-binh-son",
    subtitle: "KCN liền kề Khu TĐC Lộc An – Bình Sơn (xã Long Thành)",
    detail: "Cụm kho vận, xe nâng và sản xuất gần khu dân cư tái định cư.",
    href: "/jobs?area=loc-an-binh-son",
    dataType: "verified",
  },
  {
    id: "pt-kcn-nhontrach",
    name: "Cụm KCN Nhơn Trạch 1–3",
    layer: "airport",
    lat: 10.7285,
    lng: 106.912,
    areaId: "nhon-trach",
    subtitle: "Vùng công nghiệp phụ trợ phía Tây Nam",
    detail: "Nhiều vị trí kho vận, vận hành xe nâng và kiểm hàng.",
    href: "/jobs?area=nhon-trach",
    dataType: "verified",
  },
  {
    id: "pt-kcn-tamphuoc",
    name: "KCN Tam Phước (QL51)",
    layer: "airport",
    lat: 10.8695,
    lng: 106.9325,
    areaId: "tam-phuoc",
    subtitle: "Cửa ngõ kết nối Biên Hòa – Long Thành trên QL51",
    detail: "Cụm dịch vụ thương mại, đóng gói và vận tải hàng hóa.",
    href: "/jobs?area=tam-phuoc",
    dataType: "verified",
  },
  ...SCHOOLS.map((s) => ({
    id: `pt-school-${s.id}`,
    name: s.name,
    layer: "schools" as const,
    lat: s.lat,
    lng: s.lng,
    areaId: s.areaId,
    subtitle: s.address,
    detail: s.focus,
    href: "/jobs?tab=courses",
    dataType: "verified" as DataType,
  })),
  {
    id: "pt-tdc-locan",
    name: "Khu TĐC Lộc An – Bình Sơn",
    layer: "resettlement",
    lat: 10.8185,
    lng: 107.0085,
    areaId: "loc-an-binh-son",
    subtitle: "Thuộc xã Long Thành mới theo NQ 1662/NQ-UBTVQH15 (~282 ha)",
    detail: "Khu tái định cư trọng điểm của người dân vùng dự án sân bay Long Thành.",
    href: "/career",
    dataType: "verified",
  },
  {
    id: "pt-cum-longthanh",
    name: "Trung tâm xã Long Thành (khu vực thị trấn cũ)",
    layer: "resettlement",
    lat: 10.7875,
    lng: 106.9565,
    areaId: "long-thanh",
    subtitle: "Trục QL51 · Điểm kết nối phiên giao dịch việc làm",
    detail: "Cụm dịch vụ, thương mại và điểm kết nối đào tạo nghề.",
    href: "/jobs?area=long-thanh",
    dataType: "verified",
  },
];

export type OfficialChannel = {
  name: string;
  domain: string;
  url: string;
  role: string;
  checkedAt: string;
};

export const OFFICIAL_CHANNELS: OfficialChannel[] = [
  {
    name: "Trung tâm Dịch vụ việc làm tỉnh Đồng Nai",
    domain: "vieclamdongnai.gov.vn",
    url: "https://vieclamdongnai.gov.vn",
    role: "Kênh công lập trực thuộc Sở Nội vụ tỉnh Đồng Nai đăng tin tuyển dụng, phiên giao dịch việc làm và tư vấn học nghề miễn phí.",
    checkedAt: "02/01/2027",
  },
  {
    name: "Tổng Công ty Cảng hàng không Việt Nam (ACV)",
    domain: "acv.vn",
    url: "https://acv.vn",
    role: "Thông báo tuyển dụng chính thức cho Cảng HKQT Long Thành.",
    checkedAt: "02/01/2027",
  },
  {
    name: "Công ty Dịch vụ Mặt đất Sân bay Việt Nam (VIAGS)",
    domain: "viags.vn",
    url: "https://www.viags.vn",
    role: "Đơn vị phục vụ mặt đất, hành lý và chuẩn bị tàu bay chính thức.",
    checkedAt: "02/01/2027",
  },
  {
    name: "Công ty CP Phục vụ Mặt đất Sài Gòn (SAGS)",
    domain: "sags.vn",
    url: "https://sags.vn",
    role: "Đơn vị dịch vụ mặt đất hàng không công bố lịch thi tuyển minh bạch không thu phí.",
    checkedAt: "02/01/2027",
  },
  {
    name: "Cổng Thông tin Điện tử tỉnh Đồng Nai",
    domain: "dongnai.gov.vn",
    url: "https://dongnai.gov.vn",
    role: "Công bố văn bản chính sách, Đề án QĐ 366/QĐ-UBND và thông tin sắp xếp bộ máy, đơn vị hành chính.",
    checkedAt: "02/01/2027",
  },
];

export const GOVERNANCE_SECTOR_DEMAND = [
  { sector: "Dịch vụ mặt đất & Hành lý", targetWorkers: 1450, simulatedCapacity: 420, priority: "Cao" },
  { sector: "Logistics, Kho bãi & Xe nâng", targetWorkers: 1180, simulatedCapacity: 490, priority: "Cao" },
  { sector: "An ninh soi chiếu & Kiểm soát", targetWorkers: 620, simulatedCapacity: 185, priority: "Cao" },
  { sector: "Vệ sinh tàu bay & Suất ăn", targetWorkers: 580, simulatedCapacity: 260, priority: "Trung bình" },
  { sector: "Thương mại & Dịch vụ nhà ga", targetWorkers: 540, simulatedCapacity: 210, priority: "Trung bình" },
  { sector: "Cảnh quan & Hạ tầng đô thị", targetWorkers: 430, simulatedCapacity: 235, priority: "Ổn định" },
];

export const DONGNAI_OFFICIAL_HIGHLIGHTS = {
  decisionCode: "QĐ 366/QĐ-UBND (07/02/2025)",
  authorityCurrent:
    "Sở Nội vụ tỉnh Đồng Nai (hợp nhất Sở LĐ-TB&XH từ 01/03/2025) phối hợp Sở Giáo dục và Đào tạo",
  adminReformNote:
    "Nghị quyết 1662/NQ-UBTVQH15 (hiệu lực 01/07/2025): thị trấn Long Thành, xã Lộc An, xã Bình Sơn và xã Long An sắp xếp thành xã Long Thành.",
  targetWorkers: 4800,
  stage1Workers: 1600,
  stage2Workers: 3200,
  totalBudgetBillionVnd: 121,
  loanPoolBillionVnd: 72,
  note: "Mục tiêu 4.800 lao động và kinh phí >121 tỷ đồng trích từ Đề án QĐ 366/QĐ-UBND đăng trên dongnai.gov.vn. Cơ cấu phân bổ theo từng nhóm ngành bên dưới là phân rã mô phỏng phục vụ chạy thuật toán tối ưu, không phải số liệu thống kê thực tế đã hoàn thành.",
};

export const SURVEY_META = {
  formUrl: "https://forms.gle/Kmvwy9Giiq8DvqGb9",
  verifiedResponsesInRepo: 0,
  statusNote:
    "Khảo sát trực tuyến của đội thi đã tạo tại Google Forms, hiện chưa có tệp phản hồi đã ẩn danh và xác minh nào được lưu trong kho mã nguồn. Hệ thống không tự tạo phản hồi giả và cung cấp công cụ nhập CSV ẩn danh ngay tại trang Nguồn để đội tổng hợp khi thu thập xong dữ liệu thực địa.",
};
