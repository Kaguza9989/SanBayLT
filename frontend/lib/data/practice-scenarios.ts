import type { SkillId } from "@/lib/data/dongnai-ecosystem";

export type PracticeTrackId =
  | "warehouse"
  | "passenger"
  | "catering"
  | "cabin"
  | "landscape"
  | "dispatch";

export type WarehouseRow = {
  id: string;
  itemName: string;
  slipCode: string;
  actualCode: string;
  slipQty: number;
  actualQty: number;
  isError: boolean;
  reason: string;
};

export type PassengerStep = {
  id: string;
  situation: string;
  options: Array<{
    id: string;
    text: string;
    correct: boolean;
    feedback: string;
  }>;
};

export type CateringTray = {
  id: string;
  seat: string;
  orderSpec: string;
  trayLabel: string;
  qty: string;
  tempAndSeal: string;
  isDefect: boolean;
  reason: string;
};

export type CabinData = {
  correctOrder: Array<{ id: string; label: string }>;
  initialOrder: string[];
  zones: Array<{
    id: string;
    label: string;
    note: string;
    isMissed: boolean;
    reason: string;
  }>;
};

export type LandscapeTask = {
  id: string;
  zone: string;
  action: string;
  costK: number;
  hours: number;
  mandatory: boolean;
  reason: string;
};

export type DispatchOrder = {
  id: string;
  code: string;
  cargo: string;
  cutoff: string;
  priorityNote: string;
  idealRank: number;
  reason: string;
};

export type PracticeTrackMeta = {
  id: PracticeTrackId;
  title: string;
  shortTitle: string;
  durationLabel: string;
  summary: string;
  relatedCareerId: string;
  relatedCourseIds: string[];
  skillsTested: SkillId[];
  skillsToPracticeFallback: string[];
};

export const PRACTICE_TRACKS: PracticeTrackMeta[] = [
  {
    id: "warehouse",
    title: "1. Kho vận Logistics — Đối chiếu phiếu nhập kho",
    shortTitle: "Kho vận Logistics",
    durationLabel: "60–90 giây",
    summary:
      "So sánh phiếu nhập kho với bảng hàng thực tế vừa quét, bấm chọn đúng các dòng bị thiếu số lượng hoặc sai mã hàng.",
    relatedCareerId: "forklift_logistics",
    relatedCourseIds: ["course-warehouse-vcmi", "course-forklift-lilama"],
    skillsTested: ["warehouse", "basic_it"],
    skillsToPracticeFallback: ["Đối chiếu mã hàng (SKU)", "Kiểm đếm nhập kho chính xác"],
  },
  {
    id: "passenger",
    title: "2. Dịch vụ hành khách — Xử lý tình huống tại nhà ga",
    shortTitle: "Dịch vụ hành khách",
    durationLabel: "60–90 giây",
    summary:
      "Xử lý 3 tình huống hành khách cần hỗ trợ khẩn tại nhà ga theo hướng bình tĩnh, rõ ràng và đúng quy trình phối hợp.",
    relatedCareerId: "terminal_service",
    relatedCourseIds: ["course-english-dntu", "course-retail-dvvl"],
    skillsTested: ["communication", "teamwork"],
    skillsToPracticeFallback: ["Giao tiếp trấn an hành khách", "Báo cáo đúng đầu mối nhà ga"],
  },
  {
    id: "catering",
    title: "3. Suất ăn hàng không — Kiểm tra khay, nhãn & số lượng",
    shortTitle: "Suất ăn hàng không",
    durationLabel: "60–90 giây",
    summary:
      "Kiểm tra 5 khay suất ăn mẫu chuẩn bị giao lên tàu bay, chọn ra những khay sai nhãn suất đặc biệt, thiếu suất hoặc lỗi niêm phong.",
    relatedCareerId: "inflight_catering",
    relatedCourseIds: ["course-catering-haccp"],
    skillsTested: ["cooking", "cleaning"],
    skillsToPracticeFallback: ["Kiểm soát nhãn dị ứng & suất đặc biệt", "Tuân thủ chuỗi lạnh HACCP"],
  },
  {
    id: "cabin",
    title: "4. Vệ sinh & Chuẩn bị khoang — Sắp xếp quy trình & soi lỗi bỏ sót",
    shortTitle: "Vệ sinh khoang tàu bay",
    durationLabel: "90–120 giây",
    summary:
      "Sắp xếp đúng thứ tự 4 bước chuẩn bị khoang (bằng phím/chạm) và bấm chọn các vị trí còn sót vật thể lạ (FOD) hoặc chưa hoàn thành.",
    relatedCareerId: "aircraft_cabin",
    relatedCourseIds: ["course-cabin-clean", "course-ground-ops"],
    skillsTested: ["cleaning", "discipline"],
    skillsToPracticeFallback: ["Thứ tự quy trình vệ sinh khoang", "Kiểm soát vật thể lạ (FOD)"],
  },
  {
    id: "landscape",
    title: "5. Cảnh quan đô thị sân bay — Lập kế hoạch nguồn lực & ngân sách",
    shortTitle: "Cảnh quan đô thị",
    durationLabel: "90–120 giây",
    summary:
      "Chọn tổ hợp công việc chăm sóc mảng xanh ưu tiên an toàn & tưới tiêu sao cho không vượt quá ngân sách và quỹ giờ công cho trước.",
    relatedCareerId: "aerotropolis_landscape",
    relatedCourseIds: ["course-landscape-vcmi"],
    skillsTested: ["gardening", "machinery"],
    skillsToPracticeFallback: ["Ưu tiên an toàn cảnh quan", "Cân đối ngân sách & giờ công"],
  },
  {
    id: "dispatch",
    title: "6. Điều phối đơn hàng — Sắp xếp thứ tự ưu tiên theo hạn giao",
    shortTitle: "Điều phối đơn hàng",
    durationLabel: "60–90 giây",
    summary:
      "Sắp xếp 4 kiện hàng cần giao ra kho sân bay theo đúng thứ tự ưu tiên dựa trên giờ đóng cửa (cut-off) và yêu cầu bảo quản lạnh.",
    relatedCareerId: "ground_handling",
    relatedCourseIds: ["course-ground-ops", "course-warehouse-vcmi"],
    skillsTested: ["teamwork", "warehouse", "discipline"],
    skillsToPracticeFallback: ["Ưu tiên theo giờ cut-off", "Phân loại hàng chuỗi lạnh & ưu tiên"],
  },
];

export const WAREHOUSE_VARIANTS: WarehouseRow[][] = [
  [
    {
      id: "w1",
      itemName: "Thùng linh kiện đóng gói A1",
      slipCode: "LT-104A",
      actualCode: "LT-104A",
      slipQty: 20,
      actualQty: 20,
      isError: false,
      reason: "Khớp hoàn toàn cả mã hàng và số lượng (20 thùng).",
    },
    {
      id: "w2",
      itemName: "Kiện nông sản xuất khẩu (kho lạnh)",
      slipCode: "LT-208C",
      actualCode: "LT-208C",
      slipQty: 35,
      actualQty: 32,
      isError: true,
      reason: "Thiếu 3 kiện (phiếu ghi 35 nhưng thực tế chỉ nhận 32) — cần lập biên bản thiếu hàng ngay.",
    },
    {
      id: "w3",
      itemName: "Hộp vật tư nhãn hành lý",
      slipCode: "LT-319B",
      actualCode: "LT-391B",
      slipQty: 12,
      actualQty: 12,
      isError: true,
      reason: "Sai mã SKU (phiếu LT-319B nhưng kiện thực tế là LT-391B) — dễ gây nhầm lô nếu nhập kho ngay.",
    },
    {
      id: "w4",
      itemName: "Pallet màng bọc chống ẩm",
      slipCode: "LT-405D",
      actualCode: "LT-405D",
      slipQty: 8,
      actualQty: 8,
      isError: false,
      reason: "Đúng mã LT-405D và đủ 8 pallet.",
    },
    {
      id: "w5",
      itemName: "Thùng găng tay bảo hộ kho",
      slipCode: "LT-512E",
      actualCode: "LT-512E",
      slipQty: 15,
      actualQty: 14,
      isError: true,
      reason: "Thiếu 1 thùng (phiếu 15, thực nhận 14).",
    },
  ],
  [
    {
      id: "w1b",
      itemName: "Kiện phụ tùng xe kéo sân đỗ",
      slipCode: "DN-881K",
      actualCode: "DN-818K",
      slipQty: 6,
      actualQty: 6,
      isError: true,
      reason: "Lệch mã kiện (DN-881K vs DN-818K) — bắt buộc giữ riêng để đối chiếu chứng từ.",
    },
    {
      id: "w2b",
      itemName: "Thùng nước đóng chai nhà ga",
      slipCode: "DN-112M",
      actualCode: "DN-112M",
      slipQty: 40,
      actualQty: 40,
      isError: false,
      reason: "Khớp đúng mã và đủ 40 thùng.",
    },
    {
      id: "w3b",
      itemName: "Cuộn băng keo niêm phong an ninh",
      slipCode: "DN-304S",
      actualCode: "DN-304S",
      slipQty: 25,
      actualQty: 22,
      isError: true,
      reason: "Thiếu 3 cuộn vật tư niêm phong (25 vs 22) — cần ghi nhận ngay vì liên quan kiểm soát kho.",
    },
    {
      id: "w4b",
      itemName: "Kiện giấy in thẻ lên tàu bay",
      slipCode: "DN-550P",
      actualCode: "DN-550P",
      slipQty: 10,
      actualQty: 10,
      isError: false,
      reason: "Đúng mã và đủ số lượng.",
    },
    {
      id: "w5b",
      itemName: "Thùng áo phản quang khu bay",
      slipCode: "DN-609V",
      actualCode: "DN-609V",
      slipQty: 18,
      actualQty: 18,
      isError: false,
      reason: "Đủ 18 thùng đúng mã.",
    },
  ],
];

export const PASSENGER_VARIANTS: PassengerStep[][] = [
  [
    {
      id: "p1",
      situation:
        "Một bác lớn tuổi lần đầu đi máy bay cầm vé giấy đứng lo lắng giữa sảnh vì còn 35 phút nữa là đóng cửa ra tàu bay (Gate 14).",
      options: [
        {
          id: "a",
          text: "Chỉ tay đại khái về cuối hành lang rồi tiếp tục việc khác.",
          correct: false,
          feedback: "Dễ khiến hành khách đi nhầm cửa và trễ chuyến.",
        },
        {
          id: "b",
          text: "Chào lịch sự, kiểm tra nhanh số cửa trên thẻ lên tàu, hướng dẫn đường ngắn nhất và báo nhân viên hỗ trợ di chuyển nếu bác đi chậm.",
          correct: true,
          feedback: "Chính xác! Vừa trấn an hành khách vừa phối hợp đúng đầu mối hỗ trợ tại nhà ga.",
        },
        {
          id: "c",
          text: "Bảo bác tự xem màn hình điện tử vì mình đang bận quầy bán hàng.",
          correct: false,
          feedback: "Không phù hợp tiêu chuẩn phục vụ hành khách tại sân bay.",
        },
      ],
    },
    {
      id: "p2",
      situation:
        "Khách quốc tế nói tiếng Anh cơ bản hỏi chỗ nhận hành lý ký gửi bị thất lạc nhưng bạn chỉ nghe hiểu được từ 'Lost baggage'.",
      options: [
        {
          id: "a",
          text: "Giữ thái độ thân thiện, ra hiệu mời khách đợi 1 phút và dẫn đến quầy Lost & Found hoặc gọi đồng nghiệp trực hỗ trợ ngoại ngữ.",
          correct: true,
          feedback: "Rất tốt! Khi gặp giới hạn ngoại ngữ, giữ lịch sự và chuyển đúng đầu mối chuyên trách là cách xử lý chuẩn.",
        },
        {
          id: "b",
          text: "Lắc đầu bỏ đi để tránh trả lời sai.",
          correct: false,
          feedback: "Gây trải nghiệm xấu và không giải quyết được vấn đề cho hành khách.",
        },
        {
          id: "c",
          text: "Tự đoán đại 1 băng chuyền bất kỳ để khách tự tìm.",
          correct: false,
          feedback: "Hành lý thất lạc phải được lập biên bản tại quầy Lost & Found.",
        },
      ],
    },
    {
      id: "p3",
      situation:
        "Khách phàn nàn giá nước uống tại cửa hàng nhà ga cao hơn bên ngoài và nói lớn tiếng tại quầy thu ngân.",
      options: [
        {
          id: "a",
          text: "Tranh cãi lại ngay để bảo vệ cửa hàng.",
          correct: false,
          feedback: "Tranh cãi làm căng thẳng leo thang trước mặt các hành khách khác.",
        },
        {
          id: "b",
          text: "Lắng nghe bình tĩnh, chỉ rõ bảng giá niêm yết công khai trước khi thanh toán và gợi ý sản phẩm dung tích nhỏ/phù hợp hơn hoặc mời quản lý ca hỗ trợ nếu khách yêu cầu.",
          correct: true,
          feedback: "Chuẩn mực dịch vụ: giữ bình tĩnh, minh bạch bảng giá niêm yết và giải quyết nhẹ nhàng.",
        },
        {
          id: "c",
          text: "Tự ý giảm giá bằng tiền túi cho xong chuyện.",
          correct: false,
          feedback: "Sai quy trình thu ngân và không giải quyết minh bạch về giá niêm yết.",
        },
      ],
    },
  ],
  [
    {
      id: "p1b",
      situation:
        "Hành khách phát hiện bỏ quên túi xách nhỏ tại khu vực ghế chờ khi vừa sắp xếp hàng qua cửa kiểm tra.",
      options: [
        {
          id: "a",
          text: "Báo ngay nhân viên an ninh/điều phối khu vực để hỗ trợ kiểm tra theo quy trình, không tự ý mở đồ hành khách.",
          correct: true,
          feedback: "Chính xác! Đồ bỏ quên tại sân bay luôn phải thông báo bộ phận an ninh để đảm bảo an toàn.",
        },
        {
          id: "b",
          text: "Tự cầm túi xách chạy theo đưa khách mà không báo ai.",
          correct: false,
          feedback: "Không tuân thủ quy trình kiểm soát vật phẩm bỏ quên trong nhà ga.",
        },
      ],
    },
    {
      id: "p2b",
      situation:
        "Gia đình có trẻ nhỏ mệt mỏi vì chuyến bay chậm 45 phút đến hỏi thông tin giờ cất cánh mới.",
      options: [
        {
          id: "a",
          text: "Nói đại 'chắc 10 phút nữa bay' cho khách yên tâm.",
          correct: false,
          feedback: "Tuyệt đối không tự đoán giờ bay gây bức xúc khi sai thông tin.",
        },
        {
          id: "b",
          text: "Tra cứu đúng bảng hiển thị chuyến bay chính thức của hãng, thông báo rõ giờ cập nhật hiện tại và chỉ chỗ ghế ngồi/nước uống gần nhất cho gia đình.",
          correct: true,
          feedback: "Chính xác: thông tin phải dựa trên nguồn chính thức, kèm sự quan tâm tinh tế.",
        },
      ],
    },
  ],
];

export const CATERING_VARIANTS: CateringTray[][] = [
  [
    {
      id: "c1",
      seat: "Hàng 12A",
      orderSpec: "VGML (Suất ăn chay, không thịt/trứng)",
      trayLabel: "Nhãn VGML · Cơm rau củ hấp",
      qty: "Đủ 1 suất chính + trái cây",
      tempAndSeal: "4°C · Tem niêm phong còn nguyên",
      isDefect: false,
      reason: "Đúng nhãn VGML, đủ phần và đạt nhiệt độ bảo quản lạnh.",
    },
    {
      id: "c2",
      seat: "Hàng 14C",
      orderSpec: "NLML / Không đậu phộng (dị ứng hạt)",
      trayLabel: "Nhãn NLML · Gỏi gà sốt ĐẬU PHỘNG",
      qty: "Đủ 1 suất",
      tempAndSeal: "4°C · Tem nguyên",
      isDefect: true,
      reason: "NGUY HIỂM DỊ ỨNG: Đơn yêu cầu không đậu phộng nhưng khay lại có sốt đậu phộng — bắt buộc loại bỏ ngay!",
    },
    {
      id: "c3",
      seat: "Hàng 18B",
      orderSpec: "MOML (Suất Halal tiêu chuẩn)",
      trayLabel: "Nhãn MOML · Gà nướng Halal",
      qty: "Đủ 1 suất",
      tempAndSeal: "11°C · Tem niêm phong bị rách góc",
      isDefect: true,
      reason: "LỖI CHUỖI LẠNH & NIÊM PHONG: Nhiệt độ 11°C vượt ngưỡng an toàn (≤5°C) và tem rách — không được giao lên tàu bay.",
    },
    {
      id: "c4",
      seat: "Hàng 20F (Nhóm 3 khách)",
      orderSpec: "3 suất thường (Cơm cá kho)",
      trayLabel: "Nhãn STD · Cơm cá kho",
      qty: "Chỉ xếp 2 khay vào xe đẩy",
      tempAndSeal: "4°C · Tem nguyên",
      isDefect: true,
      reason: "THIẾU SỐ LƯỢNG: Đơn 3 suất nhưng mới có 2 khay — phải bổ sung đủ trước khi niêm phong xe.",
    },
    {
      id: "c5",
      seat: "Hàng 22D",
      orderSpec: "CHML (Suất trẻ em)",
      trayLabel: "Nhãn CHML · Mì Ý sốt cà chua",
      qty: "Đủ 1 suất + sữa hộp còn hạn",
      tempAndSeal: "4°C · Tem nguyên",
      isDefect: false,
      reason: "Khớp hoàn toàn yêu cầu suất trẻ em và tiêu chuẩn vệ sinh.",
    },
  ],
  [
    {
      id: "c1b",
      seat: "Hàng 08B",
      orderSpec: "DBML (Suất ít đường cho khách tiểu đường)",
      trayLabel: "Nhãn DBML · Kèm bánh kem ngọt có đường",
      qty: "1 suất",
      tempAndSeal: "4°C · Tem nguyên",
      isDefect: true,
      reason: "SAI THÀNH PHẦN: Suất ít đường nhưng kèm bánh kem ngọt — cần đổi phần tráng miệng đúng chuẩn.",
    },
    {
      id: "c2b",
      seat: "Hàng 10A",
      orderSpec: "STD (Suất tiêu chuẩn)",
      trayLabel: "Nhãn STD · Cơm gà rô-ti",
      qty: "1 suất · Hạn dùng in hôm nay",
      tempAndSeal: "3°C · Tem nguyên",
      isDefect: false,
      reason: "Đạt chuẩn nhãn, hạn dùng và nhiệt độ.",
    },
    {
      id: "c3b",
      seat: "Hàng 15D",
      orderSpec: "VGML (Suất ăn chay)",
      trayLabel: "Chưa dán nhãn mã suất ăn lên nắp khay",
      qty: "1 suất",
      tempAndSeal: "4°C · Tem nguyên",
      isDefect: true,
      reason: "THIẾU NHÃN MÃ SUẤT: Tiếp viên không thể phân biệt suất chay khi phát — phải dán đúng nhãn VGML.",
    },
    {
      id: "c4b",
      seat: "Hàng 19E",
      orderSpec: "STD (Suất tiêu chuẩn)",
      trayLabel: "Nhãn STD · Mì xào rau củ",
      qty: "1 suất",
      tempAndSeal: "4°C · Tem nguyên",
      isDefect: false,
      reason: "Đạt chuẩn kiểm tra trước khi xếp lên xe nâng suất ăn.",
    },
  ],
];

export const CABIN_VARIANTS: CabinData[] = [
  {
    correctOrder: [
      { id: "step-1", label: "Kiểm tra an toàn, bàn giao đồ khách bỏ quên & thu gom rác túi ghế" },
      { id: "step-2", label: "Lau khử khuẩn bàn ăn, tay vịn, cửa sổ và nhà vệ sinh khoang" },
      { id: "step-3", label: "Hút bụi sàn, sắp xếp dây an toàn chữ X & bổ sung tạp chí/áo phao" },
      { id: "step-4", label: "Kiểm tra chốt cuối toàn khoang (soát FOD) & ký bàn giao tổ trưởng" },
    ],
    initialOrder: ["step-2", "step-1", "step-4", "step-3"],
    zones: [
      {
        id: "z1",
        label: "Hàng ghế 05A–05C",
        note: "Dây an toàn xếp gọn, bàn ăn sạch, túi ghế chỉ có thẻ an toàn bay.",
        isMissed: false,
        reason: "Đã hoàn thành đúng chuẩn.",
      },
      {
        id: "z2",
        label: "Hộc hành lý trên đầu 09D",
        note: "Còn sót 1 chai nước nhựa rỗng lăn góc trong hộc.",
        isMissed: true,
        reason: "Chưa dọn hết rác / vật thể bỏ sót trong hộc hành lý trên đầu.",
      },
      {
        id: "z3",
        label: "Khu vực lối đi giữa",
        note: "Sàn sạch, đã hút bụi, không có vật sắc nhọn.",
        isMissed: false,
        reason: "Đạt yêu cầu.",
      },
      {
        id: "z4",
        label: "Nhà vệ sinh sau khoang",
        note: "Bồn rửa sạch nhưng hộp giấy lau tay đã hết, chưa châm mới.",
        isMissed: true,
        reason: "Thiếu vật phẩm tiêu chuẩn (giấy lau tay) cần bổ sung trước khi đón khách.",
      },
      {
        id: "z5",
        label: "Dưới ghế 14F",
        note: "Phát hiện 1 chiếc điện thoại khách để quên nằm sát chân ghế.",
        isMissed: true,
        reason: "Bắt buộc bàn giao ngay cho tổ trưởng/an ninh theo quy trình đồ thất lạc!",
      },
      {
        id: "z6",
        label: "Hàng ghế 18A–18C",
        note: "Đã thay bọc tựa đầu mới, bàn ăn đã khóa chốt an toàn.",
        isMissed: false,
        reason: "Hoàn thành chuẩn.",
      },
    ],
  },
  {
    correctOrder: [
      { id: "step-1", label: "Nhận phân công khoang, kiểm tra đồ bỏ quên & thu rác" },
      { id: "step-2", label: "Vệ sinh bề mặt tiếp xúc (bàn gập, tay vịn, khoang vệ sinh)" },
      { id: "step-3", label: "Hút bụi lối đi, gập dây an toàn & bổ sung vật phẩm tiêu chuẩn" },
      { id: "step-4", label: "Soát lại vật dụng vệ sinh (không để quên khăn/chai xịt) & ký bàn giao" },
    ],
    initialOrder: ["step-3", "step-2", "step-1", "step-4"],
    zones: [
      {
        id: "z1b",
        label: "Bàn gập ghế 03B",
        note: "Bàn ăn chưa gập chốt khóa (còn mở lơ lửng).",
        isMissed: true,
        reason: "Chưa khóa chốt bàn ăn — vi phạm yêu cầu chuẩn bị đón khách.",
      },
      {
        id: "z2b",
        label: "Túi ghế 07E",
        note: "Đủ thẻ hướng dẫn an toàn, không có rác.",
        isMissed: false,
        reason: "Đạt yêu cầu.",
      },
      {
        id: "z3b",
        label: "Khu vực bếp sau",
        note: "Còn để quên 1 bình xịt vệ sinh trên kệ bếp.",
        isMissed: true,
        reason: "Vật tư vệ sinh bỏ quên trên tàu bay (lỗi an toàn FOD/dụng cụ nghiêm trọng).",
      },
      {
        id: "z4b",
        label: "Hàng ghế 12D–12F",
        note: "Dây an toàn gọn, sàn sạch, tựa đầu ngay ngắn.",
        isMissed: false,
        reason: "Đạt chuẩn.",
      },
    ],
  },
];

export const LANDSCAPE_VARIANTS: Array<{
  budgetK: number;
  maxHours: number;
  tasks: LandscapeTask[];
}> = [
  {
    budgetK: 1200,
    maxHours: 14,
    tasks: [
      {
        id: "l1",
        zone: "Trục vào nhà ga T1",
        action: "Cắt tỉa cành cây che khuất biển báo & đèn tín hiệu giao thông",
        costK: 400,
        hours: 4,
        mandatory: true,
        reason: "Ưu tiên số 1 về an toàn tầm nhìn giao thông trục sân bay.",
      },
      {
        id: "l2",
        zone: "Vành đai Khu TĐC Lộc An",
        action: "Kiểm tra & sửa rò rỉ đường ống tưới nhỏ giọt mùa nắng",
        costK: 350,
        hours: 4,
        mandatory: true,
        reason: "Tránh chết thảm cỏ diện rộng và lãng phí nước trong mùa khô Đồng Nai.",
      },
      {
        id: "l3",
        zone: "Bãi cỏ khu hậu cần",
        action: "Cắt cỏ cao & dọn vật rác nhẹ ngăn chim/vật bay vào khu bay",
        costK: 400,
        hours: 5,
        mandatory: true,
        reason: "Bắt buộc để giảm rủi ro chim hoang dã & FOD gần vùng phụ cận sân bay.",
      },
      {
        id: "l4",
        zone: "Tiểu cảnh cổng phụ (không khẩn)",
        action: "Thay mới toàn bộ chậu hoa trang trí đắt tiền",
        costK: 700,
        hours: 6,
        mandatory: false,
        reason: "Chi phí cao (700k) và chưa cấp thiết bằng 3 hạng mục an toàn – tưới tiêu; chọn vào sẽ vượt ngân sách 1.200k.",
      },
    ],
  },
  {
    budgetK: 1000,
    maxHours: 12,
    tasks: [
      {
        id: "l1b",
        zone: "Rãnh thoát nước trục ĐT769",
        action: "Khơi thông lá cây tắc cống trước mưa lớn đầu mùa",
        costK: 300,
        hours: 4,
        mandatory: true,
        reason: "Ngăn ngập cục bộ tuyến ra vào khu dân cư & KCN.",
      },
      {
        id: "l2b",
        zone: "Hàng cây xanh đại lộ sân bay",
        action: "Chống cọc gia cố 25 cây mới trồng dễ nghiêng khi gió mạnh",
        costK: 400,
        hours: 4,
        mandatory: true,
        reason: "Bảo vệ cây mới trồng và tránh gãy đổ gây mất an toàn.",
      },
      {
        id: "l3b",
        zone: "Vườn ươm nội bộ",
        action: "Bảo dưỡng lưỡi máy cắt cỏ & kiểm tra bảo hộ lao động",
        costK: 250,
        hours: 3,
        mandatory: true,
        reason: "Đảm bảo an toàn lao động và độ bền thiết bị cơ giới.",
      },
      {
        id: "l4b",
        zone: "Khu đất dự trữ xa trục chính",
        action: "Sơn lại hàng rào trang trí cũ",
        costK: 550,
        hours: 5,
        mandatory: false,
        reason: "Không khẩn cấp và sẽ làm vượt cả ngân sách 1.000k lẫn quỹ 12 giờ công.",
      },
    ],
  },
];

export const DISPATCH_VARIANTS: DispatchOrder[][] = [
  [
    {
      id: "d-regular",
      code: "ORD-404",
      cargo: "Văn phòng phẩm & thùng carton khô",
      cutoff: "16:30 hôm nay",
      priorityNote: "Hàng thường, còn nhiều thời gian",
      idealRank: 4,
      reason: "Giờ cut-off muộn nhất (16:30), không yêu cầu lạnh → xếp thứ 4.",
    },
    {
      id: "d-cold",
      code: "ORD-101",
      cargo: "Vắc-xin & mẫu y tế chuỗi lạnh (2–8°C)",
      cutoff: "10:15 hôm nay",
      priorityNote: "KHẨN · Cut-off sớm nhất + Yêu cầu lạnh",
      idealRank: 1,
      reason: "Cut-off sớm nhất (10:15) lại là hàng y tế chuỗi lạnh → ưu tiên số 1.",
    },
    {
      id: "d-perish",
      code: "ORD-209",
      cargo: "Trái cây tươi Đồng Nai xuất khẩu (kho lạnh)",
      cutoff: "11:30 hôm nay",
      priorityNote: "Cần giữ lạnh, cut-off trưa",
      idealRank: 2,
      reason: "Cut-off 11:30 và là hàng tươi sống → ưu tiên số 2.",
    },
    {
      id: "d-parts",
      code: "ORD-312",
      cargo: "Linh kiện điện tử đóng kiện chống sốc",
      cutoff: "13:45 hôm nay",
      priorityNote: "Hàng dễ vỡ, giao đầu giờ chiều",
      idealRank: 3,
      reason: "Cut-off 13:45 sớm hơn đơn 16:30 → xếp thứ 3.",
    },
  ],
  [
    {
      id: "d2-std",
      code: "CARGO-88",
      cargo: "Đồng phục nhân viên nhà ga (kiện khô)",
      cutoff: "18:00 hôm nay",
      priorityNote: "Hàng khô tiêu chuẩn",
      idealRank: 4,
      reason: "Cut-off muộn nhất 18:00 → xếp thứ 4.",
    },
    {
      id: "d2-aog",
      code: "CARGO-01",
      cargo: "Phụ tùng kỹ thuật khẩn (AOG) cho tàu bay",
      cutoff: "09:30 hôm nay",
      priorityNote: "KHẨN CẤP NHẤT · Trễ sẽ ảnh hưởng lịch bay",
      idealRank: 1,
      reason: "Phụ tùng AOG + cut-off 09:30 sớm nhất → ưu tiên số 1.",
    },
    {
      id: "d2-mail",
      code: "CARGO-33",
      cargo: "Bưu kiện chuyển phát nhanh nội địa",
      cutoff: "14:00 hôm nay",
      priorityNote: "Giao chuyến chiều",
      idealRank: 3,
      reason: "Cut-off 14:00 sau chuyến 11:00 → xếp thứ 3.",
    },
    {
      id: "d2-fresh",
      code: "CARGO-15",
      cargo: "Suất ăn đóng hộp lạnh tiếp tế",
      cutoff: "11:00 hôm nay",
      priorityNote: "Chuỗi lạnh, đóng cửa 11:00",
      idealRank: 2,
      reason: "Chuỗi lạnh + cut-off 11:00 → ưu tiên số 2.",
    },
  ],
];
