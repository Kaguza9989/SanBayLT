# Kế hoạch & Kết quả Tinh gọn Website (03_FEATURE_CLEANUP.md)

Áp dụng nguyên lý **First Principles (Delete/Simplify First)** theo mục 06 Prompt 8+9: giữ trọn 5 năng lực cốt lõi cho người dân vùng sân bay Long Thành, không xóa API backend gây vỡ tương thích, không tạo thêm trang thừa hay hệ thống quản trị mới.

## 1. Phân loại toàn bộ route & chức năng hiện có

| Hạng mục / Route | Phân loại | Quyết định cụ thể ở V9 | Lý do & Kiểm tra phụ thuộc |
|---|---|---|---|
| Logo → `/` | **KEEP + SIMPLIFY** | Bỏ mục chữ `"Trang chủ"` trùng lặp trên thanh điều hướng; dùng Logo dẫn về `/`. Rút gọn trang chủ còn 4 khối chặt: Hero 5 giây → Hành trình 7 bước tương tác → Giả thuyết nghiên cứu ShiftWay/Policy Lab → Việc làm quanh sân bay mẫu. | Giảm chiều dài trang chủ từ 4.413 px xuống gọn, giúp người dân và giám khảo hiểu sản phẩm trong 5 giây. |
| `/career` (AI Matching) | **KEEP + MERGE** | Đổi nhãn menu thành **`Chọn nghề`**. Tích hợp thẳng **Voice-to-Career** và **Opportunity Gap** vào trong `/career` (không mở trang mới). | Giữ 1 luồng liên tục từ kể kinh nghiệm → xác nhận kỹ năng → xem nghề, rào cản, lộ trình, ca làm & thu nhập. |
| `/jobs` | **KEEP** | Giữ nhãn menu chính **`Việc làm`**. | Phục vụ người dân tra cứu 40 nghề mẫu quanh Long Thành. |
| `/courses` | **KEEP** | Đổi nhãn menu chính thành **`Khóa học`**. | Phục vụ tra cứu 31 khóa mẫu bổ sung kỹ năng. |
| `/shiftway` (ShiftWay + Income + Policy + What If + Passport) | **KEEP + MERGE** | Đổi nhãn menu chính thành **`Ca làm & thu nhập`**. Tích hợp gọn 5 tab: `ShiftWay 24h` (có bật/tắt Leaflet), `What If`, `Thu nhập`, `Policy Lab`, `Passport & QR`. | Gom đúng trọng tâm nghiên cứu & trình diễn vào một không gian thống nhất, không trùng dashboard. |
| `/demo` | **KEEP (Nổi bật riêng)** | Đưa nút **`Demo 90s`** thành nút nổi bật riêng trên header (cạnh nút Tài khoản cục bộ hoặc thay thế trên bản public). | Giúp giám khảo vào thẳng hành trình trình diễn 90 giây/30 giây trong 1 cú bấm. |
| `/map` | **MOVE (Menu phụ)** | Đặt trong menu phụ **`Khám phá`** (`Bản đồ việc làm`) và tái sử dụng bản đồ nền Leaflet ODbL ngay trong ShiftWay 24h. | Tránh dàn trải thanh điều hướng chính mà vẫn giữ nguyên route `/map` và toàn bộ test Playwright. |
| `/shield` | **MOVE + SIMPLIFY** | Chuyển từ thanh điều hướng chính vào menu phụ **`Khám phá`** (`Kiểm tra tin tuyển dụng`), giữ vai trò công cụ bảo vệ gọn nhẹ trong hành trình tìm việc. | Đúng mục 06 & 18: không biến Shield thành đề tài riêng lấn át trọng tâm chuyển nghề. |
| `/sources` | **MOVE + UPGRADE** | Đặt trong menu phụ **`Khám phá`** (`Nguồn & minh chứng`) và chân trang; nâng cấp thành Trung tâm minh chứng + Mô hình vận hành/nhân rộng. | Dễ truy cập cho hội đồng kiểm chứng mọi con số. |
| `/simulation` | **MOVE (Khu nghiên cứu)** | Giữ route & API cho thực nghiệm 1.000 hồ sơ đa ngành; đặt ở nhóm `Nghiên cứu & tổ chức` trong `Khám phá` (không nằm trên menu người dân). | Bảo toàn bằng chứng khoa học V3/V5 và bài kiểm thử `platform.spec.ts`. |
| `/dashboard` & `/workspace` | **MOVE (Nội bộ cục bộ)** | Giữ nguyên backend/API phân quyền tổ chức ở bản Windows cục bộ (đã tắt trên bản public `NEXT_PUBLIC_SAMPLE=1`); đặt ở nhóm `Cổng tổ chức (cục bộ)` trong `Khám phá`, ẩn khỏi thanh điều hướng người dân. | Không phá vỡ phân quyền tổ chức hay bài test quản trị cục bộ, đồng thời làm sạch 100% giao diện cho người dân. |
| Thẻ giới thiệu lặp & carousel 7 thẻ trên `/` | **REMOVE / SIMPLIFY** | Thay 8 khối `StoryArc` dài dòng + carousel 7 thẻ trùng lặp menu bằng 1 dải hành trình 7 bước tương tác gọn + 1 khối Giả thuyết nghiên cứu trực tiếp nối ShiftWay, Policy Lab và Nguồn. | Loại bỏ nội dung giới thiệu lặp và giảm cuộn thừa trên cả máy chiếu lẫn điện thoại. |

## 2. Cấu trúc điều hướng mới sau tinh gọn

- **Logo TerraWing Đồng Nai** → `/`
- **Menu chính (4 mục cho người dân):** `Chọn nghề` (`/career`) · `Việc làm` (`/jobs`) · `Khóa học` (`/courses`) · `Ca làm & thu nhập` (`/shiftway`)
- **Điểm truy cập trình diễn riêng:** Nút nổi bật `Demo 90s` (`/demo`)
- **Menu phụ (`Khám phá`):**
  - Nhóm người dân & minh chứng: `Bản đồ việc làm` (`/map`), `Kiểm tra tin tuyển dụng` (`/shield`), `Nguồn & minh chứng` (`/sources`)
  - Nhóm nghiên cứu & tổ chức (chỉ hiện mục quản trị khi chạy cục bộ): `Mô phỏng đa ngành` (`/simulation`), `Cổng tổ chức` (`/workspace`), `Phân tích nhân lực` (`/dashboard`)
