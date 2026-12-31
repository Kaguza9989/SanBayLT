# Báo cáo Hệ thống Animation & Chuyển động V9 (05_ANIMATION_REPORT.md)

## 1. Nguyên tắc thiết kế chuyển động

- **Chỉ dùng thuộc tính compositor (`transform`, `opacity`)** cho toàn bộ thanh tiến trình, đường đo điểm, chuyển tab (`layoutId="primary-nav"` & `layoutId="demo-tab"`), nút điều hướng và quỹ đạo phương tiện — tránh layout thrashing và tránh CLS.
- **Mọi animation đều phản ánh dữ liệu thật**, không dùng thời gian chờ giả để làm màu AI, không khóa cuộn (`scroll hijacking`), không ép người dùng chờ animation xong mới được bấm.
- **Tôn trọng `prefers-reduced-motion` và thiết bị yếu:** Bọc toàn bộ ứng dụng trong `<MotionConfig reducedMotion="user">`, hỗ trợ nút **`Bỏ qua chuyển động`** (`SkipMotion`) trên `/demo`, tắt pan động Leaflet khi bật giảm chuyển động và dừng animation ngoài viewport (`useInView`).

## 2. Danh mục các chuyển động có chức năng trong sản phẩm

| STT | Chuyển động | Thành phần | Chức năng giải thích cho người dùng / giám khảo |
|---:|---|---|---|
| 1 | Phối cảnh sân bay Long Thành & đường bay cong | `components/airport.tsx` | Mở đầu thị giác *"Từ cánh đồng đến cánh bay"* có chiều sâu nhẹ. |
| 2 | Đường bay SVG vẽ dần theo hành trình | `components/journey.tsx` | Dẫn hướng từ kinh nghiệm hiện tại → cơ hội việc làm. |
| 3 | Thanh đo mức đáp ứng điểm AI & kỹ năng (`scaleX`) | `components/career.tsx`, `transition.tsx` | Trực quan hóa đóng góp từng tiêu chí / 100 điểm. |
| 4 | Gợi ý kỹ năng xuất hiện theo bậc nhẹ + lọc mượt | `components/career.tsx` | Tách biệt giai đoạn suy đoán với xác nhận của con người. |
| 5 | Phương tiện chạy dọc tuyến 2D & đồng bộ đồng hồ 24h | `components/transit.tsx`, `shiftway-map.tsx` | Cho thấy chuyển động đi–về theo thời gian thực trong ngày (`00:00→23:59` + ca đêm `(+1)`). |
| 6 | Chuyển trạng thái tức thì (đỏ đứt nét ↔ xanh liền mạch) | `components/transit.tsx` | Khi kéo giờ xe `+5p → +10p → +30p`, tuyến đổi ngay theo kết quả thật `/api/shiftway`. |
| 7 | Biểu đồ tích lũy 12/24 tháng & điểm cắt hòa vốn | `components/planner.tsx` | So sánh trực quan đường "Tiếp tục nghề cũ" vs "Chuyển nghề" ở 3 dải 90%/100%/110%. |
| 8 | Thanh so sánh 4 kịch bản A–D & 3 thuật toán CP-SAT | `components/transit.tsx` (`Policy`) | Thể hiện biến đổi suất hỗ trợ và nguyên nhân bị loại trước–sau phối hợp lịch. |
| 9 | Hộp Passport A4 & phóng to mã QR cuối hành trình 90s | `components/planner.tsx`, `transition.tsx` | Chốt hành trình bằng kế hoạch hành động 30–60–90 ngày có QR quét thật. |
