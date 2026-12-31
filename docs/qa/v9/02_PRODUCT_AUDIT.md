# Kiểm toán Sản phẩm Trước khi Sửa (02_PRODUCT_AUDIT.md — Baseline V6)

**Thời điểm kiểm toán:** 31/12/2026 trên bản cục bộ `http://127.0.0.1:3000` (commit `033c554`) bằng trình duyệt thật Chromium (Playwright) tại `1366×768` (máy chiếu) và `390×844` (di động).
**Bộ ảnh chụp BEFORE:** [docs/qa/v9/screenshots/before/](file:///c:/SanBayLT/docs/qa/v9/screenshots/before/) (24 ảnh) và nhật ký JSON [before_audit.json](file:///c:/SanBayLT/docs/qa/v9/before_audit.json).

## 1. Kết quả kiểm tra 12 route hiện có (BEFORE)

| Route | HTTP | Desktop 1366 (scrollH / overflowX) | Mobile 390 (scrollH / overflowX) | Lỗi Console/Page | Đánh giá trực quan & UX |
|---|---:|---|---|---:|---|
| `/` | 200 | 4.413 px / 0 | 7.745 px / 0 | 0 | **Quá dài**: 8 chương `StoryArc` + `Journey` + carousel 7 thẻ + 5 việc làm; pill vị trí trên mobile chạm sát viền phải; thanh menu 7 mục hơi dàn trải. |
| `/career` | 200 | 1.204 px / 0 | 1.968 px / 0 | 0 | Rõ ràng, có xác nhận kỹ năng. **Thiếu** Voice-to-Career cho người lớn tuổi & thiếu bảng Opportunity Gap 9 nhóm rào cản. |
| `/jobs` | 200 | 1.300 px / 0 | 1.763 px / 0 | 0 | Gọn, lọc ngành tốt, có nhãn mô phỏng. |
| `/courses` | 200 | 5.213 px / 0 | 12.763 px / 0 | 0 | Danh sách 31 khóa mẫu hoạt động tốt, tìm kiếm nhanh. |
| `/map` | 200 | 1.748 px / 0 | 2.389 px / 0 | 0 | Bản đồ Leaflet + `/roads.json` ODbL ngoại tuyến mượt, nhưng chưa gắn trực tiếp vào ShiftWay 24h. |
| `/shiftway` | 200 | 1.791 px / 0 | 2.857 px / 0 | 0 | Điểm nhấn mạnh, sơ đồ 2D rõ. **Thiếu** thanh thời gian 24h (`00:00→23:59`), chuyển đổi bản đồ Leaflet, nút nhanh `+5/+10/+15/+30p`, What If tìm thay đổi nhỏ nhất, phí chứng chỉ/thời gian chờ ở Income Planner và mã QR trên Passport. |
| `/shield` | 200 | 1.011 px / 0 | 1.475 px / 0 | 0 | Hoạt động đúng (tô sáng dấu hiệu, không tự mở URL). Có thể bổ sung chỉ báo quy tắc 0–100 minh bạch. |
| `/simulation` | 200 | 1.673 px / 0 | 2.635 px / 0 | 0 | Giá trị nghiên cứu đa ngành tốt; nên đặt trong menu phụ `Khám phá` thay vì chen ngang luồng người dân. |
| `/dashboard` | 200 | 789 px / 0 | 870 px / 0 | 0 | Khi chưa đăng nhập thiếu thẻ `<h1>` (lỗi a11y nhỏ P2); cần giữ cho phân quyền tổ chức/quản trị nội bộ nhưng không đưa ra menu người dân. |
| `/workspace` | 200 | 789 px / 0 | 870 px / 0 | 0 | Đúng phạm vi cổng tổ chức cục bộ (đã tắt trên bản public). |
| `/sources` | 200 | 5.191 px / 0 | 8.913 px / 0 | 0 | Tốt và trung thực. **Thiếu** 2 nguồn Đồng Nai mới xác minh (>121 tỷ đồng & 16 tuyến xe buýt) và khung mô hình vận hành 5 bên / nhân rộng 3 giai đoạn. |
| `/demo` | 200 | 1.112 px / 0 | 2.088 px / 0 | 0 | Tốt (6 bước + phím P máy chiếu). **Thiếu** bản rút gọn 30s, bước Voice mẫu, nút nhanh `+5/+10/+15/+30p`, Passport + QR phóng to ở cuối hành trình 90 giây. |

## 2. Kiểm thử nền tảng trước khi sửa

- `pytest -q`: **146 passed** (27,83s, 0 lỗi).
- `tsc --noEmit`: **0 lỗi**.
- Khởi động `START.bat` / `scripts/local.ps1`: sạch, sẵn sàng tại `http://localhost:3000`.

## 3. Quan sát công khai đối chứng theo tiêu chí BTC (chỉ-đọc)

Quan sát trang công khai [aerotransit-dongnai-ai.vercel.app](https://aerotransit-dongnai-ai.vercel.app/) (HTTP 200 ngày 31/12/2026; chỉ đọc giao diện công khai, không sao chép mã hay tài sản thiết kế, không suy đoán phần chưa thấy). Không tìm thấy đường dẫn GateOut đã xác minh nên ghi nhận **chưa đối chiếu GateOut**.

| Tiêu chí BTC | AeroTransit DongNai AI (quan sát công khai) | TerraWing Đồng Nai (V6 → V9) | Điểm khác biệt rõ rệt |
|---|---|---|---|
| **Đối tượng & bài toán Long Thành (10đ SK / 5đ CK)** | Hành khách quá cảnh tại nhà ga T1 (`15–45 phút`, đồng bộ giờ bay GMT+7, dự phòng 60p, ống kính ẩm thực, quà OCOP). | Người dân vùng đô thị & tái định cư Lộc An – Bình Sơn cần chuyển đổi nghề nghiệp, học nghề, đi làm theo ca và duy trì sinh kế. | Hai bài toán hoàn toàn khác nhau: khách quá cảnh/du lịch vs sinh kế dài hạn của cư dân địa phương. |
| **Cơ sở khoa học & thuật toán (15đ / 10đ)** | Tập trung trải nghiệm lịch trình ngắn & dịch vụ hành khách (chưa thấy công khai mô hình tối ưu ngân sách hay bảng kiểm định thực nghiệm công khai trên màn hình mở đầu). | AI MiniLM/LSA minh bạch 9 trọng số + ShiftWay hai chiều theo ca + Income Planner + OR-Tools CP-SAT tối ưu ngân sách có thực nghiệm 30 seed, 1.530 dòng CSV và đối soát độc lập `review.py`. | TerraWing có chuỗi kiểm định thuật toán, kiểm thử biên và Trung tâm minh chứng truy xuất được từng công thức. |
| **Giá trị cộng đồng địa phương (15đ / 10đ)** | Quảng bá ẩm thực, di sản và sản phẩm OCOP địa phương tới khách quốc tế (VI/EN/KO/JA). | Trực tiếp giải quyết bài toán mất đất/chuyển sinh kế của người dân Đồng Nai, có Voice-to-Career, chữ lớn, Passport in giấy và cảnh báo công bằng cho nhóm cần hỗ trợ 75%–100%. | Tác động trực tiếp lên thu nhập và khả năng tiếp cận việc làm thực tế của cư dân địa phương. |

## 4. Phân loại lỗi & khoảng trống cần xử lý ở V9

- **P0:** (1) Hai mâu thuẫn + thiếu mẫu chính thức trong văn bản BTC → ghi rõ cho đội xác nhận; (2) Cần bộ test 19 biên ShiftWay + `Asia/Ho_Chi_Minh` + 12 tình huống người dùng + 1 tình huống từ chối thiếu dữ liệu; (3) Cần cập nhật 2 nguồn Đồng Nai mới xác minh (>121 tỷ đ & 16 tuyến buýt) kèm nhãn rạch ròi kế hoạch ≠ kết quả.
- **P1:** (1) Tinh gọn menu người dân còn 4 mục + Demo nổi bật và rút gọn trang chủ hiểu trong 5 giây; (2) Bổ sung Voice-to-Career (`vi-VN` + 2 mẫu + fallback); (3) Bổ sung Opportunity Gap 9 nhóm rào cản + 4 trạng thái; (4) Nâng cấp ShiftWay 24h (`00:00→23:59`, bản đồ Leaflet ↔ 2D, `+5/+10/+15/+30p`) + What If tìm thay đổi nhỏ nhất + hoàn tác/đặt lại; (5) Nâng cấp Income Planner (phí chứng chỉ, thời gian chờ, 2 đường tiếp tục vs chuyển nghề 12/24 tháng); (6) Nâng cấp Passport (30–60–90 ngày + QR quét thật + phóng to QR); (7) Mở rộng AI tiếng Việt đời thường & phủ định; (8) Nâng cấp `/demo` 90s + 30s; (9) Hoàn thiện bộ khảo sát & chấm AI độc lập trống.
- **P2:** Pill địa danh tràn sát viền trên mobile 390px; thiếu `<h1>` trên trạng thái chưa đăng nhập của `/dashboard`; bổ sung chỉ báo quy tắc 0–100 cho Shield; rà soát cảnh báo Pillow cục bộ.
- **P3:** Kiểm toán bảo mật độc lập, đo tải thực trên nhiều thiết bị, thu thập khảo sát cư dân thật và nhãn chấm chuyên gia sau khi được phép triển khai thực địa.
