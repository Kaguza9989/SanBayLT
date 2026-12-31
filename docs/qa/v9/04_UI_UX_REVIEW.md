# Đánh giá UI/UX & Hệ thống Thiết kế V9 (04_UI_UX_REVIEW.md)

## 1. Hệ thống Design Tokens & Bản sắc TerraWing

- **Bảng màu bản sắc Đồng Nai – Hàng không:** Giữ và chuẩn hóa 3 trụ màu có tương phản cao (WCAG AA) trong `frontend/app/globals.css`:
  - Xanh dương đường băng (`--blue: #0760df` / dark `#58a6ff`) — hành động chính & tuyến đi.
  - Xanh ngọc cánh đồng (`--green: #007d67` / dark `#4fd8b6`) — trạng thái khả thi, hoàn vốn & xác nhận kỹ năng.
  - Cam tín hiệu (`--orange` / `--signal: #f88828`) — điểm nhấn chuyển đổi, phương tiện & cảnh báo cần kiểm tra.
- **Typography tiếng Việt (`@fontsource/be-vietnam-pro`):** Đóng gói cục bộ không phụ thuộc CDN mạng, dấu tiếng Việt sắc nét ở cả 3 chế độ hiển thị: **Sáng**, **Tối**, **Chữ lớn (`data-size="large"`)** và **Chế độ máy chiếu tương phản cao (`data-projector="true"`, phím `P`)**.
- **Tinh gọn điều hướng & giảm nhiễu (V6 → V9):**
  - Thanh điều hướng chính giảm từ 6 mục + `Khám phá` xuống đúng **4 mục cho người dân** (`Chọn nghề`, `Việc làm`, `Khóa học`, `Ca làm & thu nhập`) + **Logo → `/`** + nút **`Demo 90s`** nổi bật riêng.
  - Trang chủ rút gọn chiều dài, đưa đủ thông điệp 5 giây (`Tìm nghề phù hợp`, `Trải nghiệm 90 giây`), hành trình 7 bước tương tác (tab chọn không phải cuộn 8 khối dài) và khối Giả thuyết nghiên cứu ngay phía trên.
  - Sửa lỗi pill địa danh sát viền trên mobile `390px` và bổ sung `<h1>` cho trạng thái chưa đăng nhập của `/dashboard`.
- **Trạng thái giao diện đầy đủ:** Mọi màn hình có rõ Skeleton/Loading (`Loading`, `Đang cập nhật lịch và phân bổ…`), Empty state (`0 vị trí`, `Không tìm thấy nguồn`, `Chưa nhận diện được kỹ năng`), Error state (`role="alert"` + nút `Tính lại` / `Thử lại`), và không chỉ dùng màu sắc để biểu đạt trạng thái (Opportunity Gap dùng đủ 4 biểu tượng + nhãn chữ `Đáp ứng`, `Có thể khắc phục`, `Chưa đáp ứng`, `Chưa đủ dữ liệu`).
