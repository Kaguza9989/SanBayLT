# Báo cáo Khả năng Tiếp cận & Di động · TerraWing Đồng Nai V4.6

**Ngày kiểm tra:** 31/12/2026<br>
**Chuẩn đối chiếu:** WCAG 2.0 / 2.1 mức A và AA, vùng chạm 44×44 px (`pointer: coarse`), tương phản chế độ sáng/tối, điều hướng bàn phím, giảm chuyển động (`prefers-reduced-motion`) và phương án dự phòng khi không có WebGL/Canvas.

## 1. Kiểm thử tự động (axe-core & Lighthouse)

- **Playwright `@axe-core/playwright` (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`):**
  - Toàn bộ 8 màn hình công khai chính (`/`, `/career`, `/jobs`, `/courses`, `/shield`, `/demo`, `/simulation`, `/sources`) trong `platform.spec.ts`: **0 vi phạm**.
  - `/demo` chế độ tối 1366×768 kèm luồng quản lý trong `competition.spec.ts`: **0 vi phạm** (đã phát hiện và sửa ngay lỗi tương phản chữ trắng trên nền xanh sáng của thanh `.segOut` / `.segBack` trong vòng kiểm đầu, nâng tỷ lệ tương phản lên 7,1:1 và 5,8:1).
  - `/shiftway` ở cả chế độ sáng (`shiftway.spec.ts`) và chế độ tối (`v46-design.spec.ts`): **0 vi phạm**.
- **Lighthouse 13.9.1 Accessibility:** Đạt **100/100** ở toàn bộ 30 lượt đo (5 trang × mobile & desktop × 3 lượt).

## 2. Kiểm tra 8 độ rộng màn hình × 2 chế độ màu

Quét tự động qua Chromium (`.runtime/v46/capture-after.mjs`) tại đủ 8 kích thước **360 px, 390 px, 430 px, 768 px, 1024 px, 1366 px, 1440 px, 1920 px** trên 6 trang trọng tâm (`/`, `/career`, `/shiftway`, `/demo`, `/sources`, `/simulation`) ở cả **Sáng** và **Tối** (tổng **96 cấu hình**):

- **Tràn ngang toàn trang (`scrollWidth > innerWidth + 1`):** `0 / 96`.
- **Chuỗi lỗi `NaN` / `undefined`:** `0 / 96`.
- **Lỗi console / uncaught exception:** `0 / 96`.
- **Kiểm tra trực quan ảnh chụp (đã mở và rà trực tiếp):** Không cắt dấu tiếng Việt, không nút bị che, không modal vượt màn hình; các bảng rộng cuộn ngang an toàn trong vùng `.table`.

## 3. Điều hướng bàn phím, Focus, Screen Reader & Reduced Motion

- **Skip link:** Có liên kết *Bỏ qua điều hướng* dẫn thẳng tới `<main id="main-content">`.
- **Focus visible:** Vòng nét `3px solid var(--blue)` với `outline-offset: 3px` trên toàn bộ nút, liên kết, ô nhập, `<summary>` và nút đồ thị.
- **Điều khiển bằng bàn phím đã kiểm chứng bằng Playwright:**
  - Trang chủ `#journey`: phím `Enter` chuyển 5 điểm dừng và giữ tiêu điểm (`v4-motion.spec.ts`).
  - Đồ thị kỹ năng `SkillGraph`: phím mũi tên di chuyển nút, đặt lại đồ thị (`controls.spec.ts`).
  - Biểu đồ phân bổ `AllocationChart`: focus mở tooltip, `Escape` đóng và giữ tiêu điểm (`v4-motion.spec.ts`).
  - Chế độ trình diễn `/demo`: phím `←/→`, `Space`, `1–6`, `R`, `F`, `P`, `Enter` bật/tắt toàn màn hình và máy chiếu (`v4-motion.spec.ts`, `shiftway.spec.ts`, `v46-design.spec.ts`).
  - Hộp thoại Radix Dialog: trap focus và đóng bằng `Escape` (`motion.spec.ts`).
- **Nhãn trình đọc màn hình:** Toàn bộ SVG minh họa đều có `role="img"` kèm `aria-label` rõ nghĩa (hoặc `aria-hidden="true"` nếu trang trí); các thanh trượt đều có `aria-label` và `aria-valuetext` theo đơn vị giờ/tiền; thông báo cập nhật dùng `aria-live="polite"` và lỗi dùng `role="alert"`.
- **Giảm chuyển động (`prefers-reduced-motion: reduce`) & Chế độ tĩnh (`data-still`):**
  - Tắt thanh tiến độ cuộn, parallax mây, hoạt ảnh cất cánh `.jet`, vẽ đường bay `.sky-line`, xe buýt chạy `.bus`, vòng sáng bản đồ Leaflet; giữ đầy đủ thông tin cuối cùng và không làm giật màn hình.
- **Chế độ chữ lớn (`119%`) & Chế độ Máy chiếu (`data-projector="true"`):** Đã kiểm thử tự động và chụp ảnh đối chiếu.
- **Dự phòng khi thiết bị không hỗ trợ WebGL / Canvas 2D:**
  - `GeoMap` tự kiểm tra `canvas.getContext("2d")`; nếu không khả dụng tự chuyển sang renderer SVG (`preferCanvas: false`).
  - Bài kiểm thử `shiftway.spec.ts` chạy với `HTMLCanvasElement.prototype.getContext = () => null` xác nhận hành trình 90 giây và bản đồ ShiftWay vẫn hoạt động đầy đủ 100% bằng SVG thuần.

## 4. Hạn chế trợ năng cần kiểm thêm trước triển khai thực tế

- Kiểm thử tự động chỉ phát hiện một phần rào cản WCAG; chưa thử nghiệm trực tiếp với trình đọc màn hình NVDA/VoiceOver/TalkBack trên thiết bị thật và chưa phỏng vấn người dân lớn tuổi trên điện thoại vật lý.
