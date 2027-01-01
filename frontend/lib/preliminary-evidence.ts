// Keep public references separate from the simulated job and course catalog.
const province = {
  label: "Đồng Nai · Đề án đào tạo trong và ngoài sân bay",
  url: "https://dongnai.gov.vn/vi/news/San-bay-Long-Thanh/ho-tro-dao-tao-viec-lam-phuc-vu-san-bay-long-thanh-51051.html",
};
const skills = {
  label: "Đồng Nai · Kỹ năng phục vụ hành khách",
  url: "https://dongnai.gov.vn/vi/news/San-bay-Long-Thanh/nang-chat-nguon-nhan-luc-don-lan-song-phat-trien-moi-55438.html",
};
const equipment = {
  label: "Phường Trảng Dài · Đợt tuyển đã hết hạn ngày 22/08/2026",
  url: "https://trangdai.dongnai.gov.vn/vi/news/cong-khai-thong-tin/cang-hang-khong-quoc-te-long-thanh-tiep-tuc-tuyen-dung-nam-2026-570.html",
};
const logistics = {
  label: "DNTU · Logistics và quản lý chuỗi cung ứng",
  url: "https://dntu.edu.vn/logistics-va-quan-ly-chuoi-cung-ung",
};
const freight = {
  label: "Sở Xây dựng Đồng Nai · Kết nối vận chuyển hàng hóa",
  url: "https://sxd.dongnai.gov.vn/vi/news/Quan-ly-Ha-tang-ky-thuat/san-bay-long-thanh-kich-hoat-giao-thong-da-phuong-thuc-12870.html",
};

export const careerFamilies = [
  {
    id: "airport",
    title: "Trực tiếp tại sân bay",
    connection:
      "Đề án nhân lực cho Long Thành đề cập đến dịch vụ mặt đất, từ hỗ trợ hành khách và xếp dỡ hành lý đến vận hành thiết bị.",
    examples: ["Phục vụ hành khách", "Xếp dỡ hành lý", "Bảo trì thiết bị"],
    requirements:
      "Giao tiếp tiếng Anh hữu ích khi phục vụ khách quốc tế. Với từng vị trí, hãy kiểm tra bậc học, chứng chỉ, yêu cầu ngoại ngữ và khóa huấn luyện chuyên môn trước khi nhận việc.",
    sources: [province, skills, equipment],
  },
  {
    id: "supply",
    title: "Kho vận và giao nhận",
    connection:
      "Long Thành được định hướng làm đầu mối logistics hàng không cho hàng cần giao nhanh, như linh kiện điện tử. Khâu lưu kho và giao nhận có thể diễn ra ngoài sân bay.",
    examples: ["Kiểm kê hàng hóa", "Điều phối vận tải", "Giao nhận"],
    requirements:
      "Xem kỹ thao tác tại kho. Biết kiểm kê chưa đủ để vận hành xe nâng. Hỏi nơi tuyển về kinh nghiệm và loại chứng chỉ họ chấp nhận.",
    sources: [freight, logistics],
  },
  {
    id: "services",
    title: "Dịch vụ quanh sân bay",
    connection:
      "Đề án đào tạo của Đồng Nai có cả thương mại, lưu trú và ăn uống ngoài sân bay, nơi có thể phục vụ khách đi lại và người làm việc quanh Long Thành.",
    examples: ["Bán lẻ", "Lễ tân", "Phục vụ nhà hàng"],
    requirements:
      "Đối chiếu từng tin về ca làm, kỹ năng giao tiếp, ngoại ngữ hoặc yêu cầu an toàn thực phẩm. Hỏi rõ địa điểm và chuyến về trước khi chọn ca.",
    sources: [province],
  },
] as const;

export const sampleJourney = {
  title: "Từ làm nông đến kho vận",
  steps: [
    {
      title: "Nhận ra kỹ năng đã có",
      text: "Trong ví dụ, người làm nông từng kiểm đếm vật tư và sử dụng máy. Có thể thử hướng quản lý hàng trong kho. Kỹ năng lái xe nâng cần xác nhận riêng.",
    },
    {
      title: "Đọc kỹ tin tại Long Thành",
      text: "Bản tin tháng 11/2026 từng nêu vị trí kho kiêm xe nâng tại Optima, KCN Lộc An – Bình Sơn. Chưa rõ hạn nộp, lịch làm hay loại chứng chỉ cần có.",
    },
    {
      title: "Đối chiếu điều kiện",
      text: "Tin của Yong Miao tại Đồng Nai yêu cầu một năm kinh nghiệm, chứng chỉ lái xe nâng và tiếng Trung cơ bản. Tin đã hết hạn ngày 25/07/2026. Các yêu cầu này chỉ áp dụng cho tin đó.",
    },
    {
      title: "Hỏi trước khi đăng ký học",
      text: "LILAMA 2 giới thiệu nội dung lái xe nâng an toàn và xếp dỡ hàng. Hãy hỏi về đầu vào, lịch thực hành, tổng phí và chứng chỉ được cấp, rồi kiểm tra lại với nơi tuyển.",
    },
  ],
  limit:
    "Đây là ví dụ về nghề trong vùng. Chưa xác minh hai doanh nghiệp cung ứng cho sân bay, đang tuyển hoặc có liên kết với khóa học. Lịch, phí và lương trong mô phỏng đều là giả định.",
  sources: [
    {
      label: "Việc làm Đồng Nai · Bản tin 19–25/11/2026",
      url: "https://vieclamdongnai.gov.vn/tu-van/tong-hop-tuyen-dung-thang-11-2026-tu-19-11-2026-25-11-2026-21702.html",
    },
    {
      label: "Việc làm Đồng Nai · Tin kho đã hết hạn",
      url: "https://vieclamdongnai.gov.vn/viec-lam/nhan-vien-kho-biet-lai-xe-nang-44833.html",
    },
    {
      label: "LILAMA 2 · Vận hành xe nâng",
      url: "https://dtec.lilama2.edu.vn/san-pham/co-khi-dong-luc/van-hanh-xe-nang-23.html",
    },
  ],
} as const;

export const evidenceLayers = [
  {
    title: "Nguồn công khai",
    text: "Đề án của tỉnh cho biết hướng đào tạo. Các tin cũ giúp đọc điều kiện từng nghề. Cần hỏi lại nơi tuyển và trường về đợt hiện tại.",
  },
  {
    title: "Nghề và khóa học mẫu",
    text: "40 nghề và 31 khóa dùng để thử ghép kỹ năng. Tên đơn vị, mức lương, học phí và số chỗ trong danh mục là dữ liệu mô phỏng.",
  },
  {
    title: "Hồ sơ mô phỏng",
    text: "Nhóm 12 hồ sơ trong phần so sánh lịch là một ví dụ riêng. Các thí nghiệm bên dưới sử dụng những bộ hồ sơ khác.",
  },
  {
    title: "Lịch giả định",
    text: "Giờ học, giờ làm, chuyến đi và về, giá vé và số ghế đều do kịch bản đặt ra. Hãy kiểm tra lịch thực tế với đơn vị vận chuyển.",
  },
  {
    title: "Kết quả tính toán",
    text: "Điểm nghề biểu thị mức khớp với dữ liệu đầu vào. Một suất hỗ trợ là một phương án đáp ứng các ràng buộc đã xét. Cả hai đều chưa xác nhận việc làm.",
  },
  {
    title: "Khảo sát",
    text: "Chưa có kết quả khảo sát đã xác minh để công bố. Phản hồi qua biểu mẫu không tự động đi vào mô phỏng.",
  },
  {
    title: "Tác động dự kiến",
    text: "Phát hiện sớm rào cản có thể giúp người dân cân nhắc trước khi đóng học phí. Cần theo dõi việc đi học, hoàn thành và giữ việc để kiểm chứng.",
  },
] as const;

const policyResults = {
  label: "Tải kết quả phân bổ · 1.530 dòng CSV",
  url: "/paired-policy.csv",
};

export const researchFindings = [
  {
    id: "cohort",
    title: "Dời giờ học và xe về có giúp thêm người tham gia?",
    objective: "Đo số suất thay đổi khi phối hợp lịch.",
    input:
      "Quỹ 68 triệu đồng, 60 chỗ học, 36 ghế mỗi chuyến và tối đa 32 suất mỗi vùng.",
    scale: "30 bộ, mỗi bộ 120 hồ sơ mô phỏng.",
    method:
      "So bốn lịch trên từng bộ. Bộ giải CP-SAT ưu tiên số suất, sau đó chọn tổng chi thấp nhất.",
    result:
      "Từ 30,70 lên 36 suất trung bình khi lớp và chuyến về sau ca cùng lùi 30 phút.",
    comparison:
      "Giữ nguyên hồ sơ và nguồn lực. Chỉ dời xe đạt 35,93 suất. Ở lịch phối hợp, ưu tiên gói rẻ cũng đạt 36 suất.",
    limit:
      "Chuyến chung giới hạn ở 36 ghế. Chưa tính chi phí đổi lịch. Đây là thí nghiệm riêng, khác ví dụ 12 hồ sơ.",
    sources: [
      { label: "Tải kết quả 120 hồ sơ · 360 dòng CSV", url: "/paired45.csv" },
    ],
  },
  {
    id: "schedule",
    title: "Khi quy mô lớn hơn, lịch phối hợp thay đổi được gì?",
    objective:
      "So lịch gốc với lịch dời cả lớp và xe về 30 phút ở từng quy mô.",
    input:
      "Quỹ lần lượt 40, 200 và 400 triệu đồng. Mỗi hồ sơ giả định học 12 tuần, học phí 2,5 triệu đồng, vé 12.000 đồng mỗi lượt.",
    scale: "100, 500 và 1.000 hồ sơ mô phỏng. Mỗi cỡ xét 30 bộ.",
    method: "Dùng CP-SAT cho hai lịch, lấy trung bình số suất riêng ở từng cỡ.",
    result:
      "Với 500 hồ sơ, trung bình tăng từ 108,67 lên 150 suất. Chênh lệch là 41,33 suất.",
    comparison:
      "Giữ quỹ và sức chứa trong từng cặp. Mức tăng là 8,40 suất ở cỡ 100 và 82,73 suất ở cỡ 1.000.",
    limit:
      "Bộ nhỏ là một phần của bộ lớn. Chưa đo chi phí vận hành thêm, khả năng tự chi của từng hộ hay kết quả tuyển dụng.",
    sources: [policyResults],
  },
  {
    id: "solver",
    title: "Khi nào cách chọn gói rẻ đã đủ?",
    objective: "Tách hiệu quả phối hợp lịch khỏi đóng góp của thuật toán.",
    input:
      "Cùng hồ sơ, lịch, quỹ, trần mỗi vùng, số chỗ học và ghế xe trong từng cặp.",
    scale: "510 cặp ở ba cỡ, gồm cả các lần thay đổi giả định.",
    method:
      "So cách chọn gói rẻ trước với CP-SAT theo hai tiêu chí là số suất và tổng chi.",
    result:
      "Hai cách cho cùng số suất và tổng chi ở 510/510 cặp có chung chuyến về.",
    comparison:
      "Trong một phép thử riêng có xung đột chỗ trên xe, xét cả 64 cách chọn từ 6 hồ sơ cho kết quả tốt nhất là 3 suất. CP-SAT đạt 3, chọn gói rẻ đạt 2.",
    limit:
      "Phép thử nhỏ có quỹ 500 đơn vị, mỗi chuyến một ghế. Gói 100 cần cả A và B nên chặn hai gói 120 chỉ cần A hoặc B. Hai gói 140 và 150 cùng cần C, gói 300 cần D. Kết quả tùy vào các xung đột này.",
    sources: [policyResults],
  },
  {
    id: "fairness",
    title: "Nhóm nào có thể bị bỏ lại?",
    objective: "Kiểm tra cơ hội tiếp cận của nhóm cần mức hỗ trợ cao.",
    input:
      "Lịch phối hợp, quỹ 200 triệu đồng, 150 ghế mỗi chuyến. Bốn mức hỗ trợ giả định tính trên học phí và vé đi học.",
    scale:
      "30 bộ, mỗi bộ 500 hồ sơ mô phỏng. Đếm lượt đủ điều kiện trước khi phân bổ.",
    method:
      "Với từng mức hỗ trợ, đối chiếu số lượt được chọn với số lượt đủ điều kiện.",
    result:
      "CP-SAT và cách chọn gói rẻ đều cấp 0/2.631 lượt ở mức 75% và 0/2.630 lượt ở mức 100%.",
    comparison:
      "Cùng điều kiện, mỗi cách cấp 2.606/2.606 lượt ở mức 25% và 1.894/2.684 lượt ở mức 50%.",
    limit:
      "Tối đa số suất có thể bất lợi cho nhóm cần hỗ trợ cao. Cần thống nhất tiêu chí ưu tiên và có người xét duyệt trước khi phân bổ thực tế.",
    sources: [
      {
        label: "Tải bảng theo mức hỗ trợ · 12 dòng CSV",
        url: "/support-groups.csv",
      },
    ],
  },
] as const;

export const pilot = {
  offer:
    "Đề xuất cho người dân dùng miễn phí các chức năng tìm nghề, so lịch, tính chi phí và in lộ trình.",
  roles: [
    {
      title: "Người dân",
      text: "Tự xác nhận kinh nghiệm, đối chiếu kỹ năng còn thiếu và thử xem có đủ thời gian, chi phí đi học và đi làm.",
    },
    {
      title: "Cơ sở đào tạo và doanh nghiệp",
      text: "Trường xác nhận đầu vào, học phí, lịch và chỗ trống. Nơi tuyển cập nhật chứng chỉ, ca làm và hạn nộp để giảm các giới thiệu sai điều kiện.",
    },
    {
      title: "Đơn vị hỗ trợ việc làm",
      text: "Điều phối điểm tư vấn, cùng nhà xe kiểm tra chuyến hai chiều, gỡ tin hết hạn và theo dõi nhóm khó tiếp cận. Đội kỹ thuật bảo trì và xử lý lỗi.",
    },
  ],
  costs:
    "Dự toán cho một điểm trong 6 tuần là 5,94 triệu đồng, gồm 2,4 triệu công kỹ thuật, 2,1 triệu đối soát và hỗ trợ, 0,9 triệu đi lại và in ấn, cộng 10% dự phòng.",
  trial:
    "Đề xuất mời 20 người lớn tự nguyện ở Lộc An – Bình Sơn thử tình huống giả định. So với tư vấn thường về thời gian hoàn thành và khả năng nhận ra rào cản.",
  scale:
    "Trước khi mở rộng, cần xác minh hai lớp, một vị trí, hai ca và xe hai chiều. Chỉ thêm địa bàn khi có đầu mối cập nhật, kinh phí và quy trình bảo vệ dữ liệu.",
  limit:
    "Giả định có sẵn phòng, máy tính và Internet. Chưa tính trợ cấp hay thuê xe. Cần thỏa thuận chia sẻ chi phí với các bên. Chưa có báo giá hoặc đối tác cam kết.",
} as const;
