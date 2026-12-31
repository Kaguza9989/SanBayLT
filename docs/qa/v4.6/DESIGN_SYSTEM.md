# TerraWing Đồng Nai · Design System V4.6

**Chủ đề thị giác:** *Cánh đồng → Chuyển đổi → Đường băng → Cánh bay* (`From Fields to Flight`)<br>
**Định danh kỹ thuật:** Token định nghĩa tập trung tại `frontend/app/globals.css`, `frontend/app/motion.css` và các CSS Modules theo từng phân hệ.

## 1. Hệ màu ngữ nghĩa (Color Tokens)

Thiết kế tránh bảng màu tím-xanh AI đại trà, lấy cảm hứng trực tiếp từ đất phù sa và đồng ruộng Đồng Nai kết hợp đường băng và bầu trời hàng không Long Thành.

| Token | Sáng (Daylight Đồng Nai) | Tối (Cockpit Dusk) | Vai trò & tương phản (WCAG) |
|---|---|---|---|
| `--bg` | `#f6f7f2` | `#07131f` | Nền trang chính (sáng phù sa ấm / đêm đường băng) |
| `--surface` | `#eef2ea` | `#0d1d2e` | Bề mặt phụ, hộp biểu đồ, vùng nhóm thông số |
| `--paper` | `#ffffff` | `#112336` | Thẻ nội dung chính, panel thao tác, modal |
| `--ink` | `#0b2239` | `#f1f6fb` | Chữ chính (tương phản 16,0:1 sáng · 14,3:1 tối — AAA) |
| `--muted` | `#4a5d70` | `#a9bed3` | Chữ phụ, chú thích (6,7:1 sáng · 8,0:1 tối — AA/AAA) |
| `--line` | `#d6dfd8` | `#253c54` | Đường viền mảnh và đường lưới |
| `--blue` | `#0a56c2` | `#6db3ff` | Wing Cobalt — hành động chính, tuyến bay (7,1:1 · 7,3:1) |
| `--green` | `#0a7256` | `#4ad9b0` | Field Emerald — gốc nông nghiệp, khả thi, CP-SAT (5,8:1 · 9,5:1) |
| `--orange` | `#a84608` | `#ffb372` | Runway Amber — cảnh báo, kỹ năng cần bổ sung (6,0:1 · 9,4:1) |
| `--signal` | `#ea6c15` | `#ff8c38` | Đèn tín hiệu đường băng, mốc bay, xe trung chuyển |
| `--cyan` | `#087a91` | `#52cfe0` | Hành lang kết nối, đường dẫn học nghề |
| `--red` | `#b8242e` | `#ff8a93` | Lỗi, rào cản giao thông, lỡ chuyến về (6,3:1 · 6,8:1) |
| `--runway` | `#102a43` | `#0b1b2c` | Dải nền máy chiếu, thanh ca làm việc, băng rôn nổi bật |

## 2. Bảng màu biểu đồ (Chart Palette)

6 màu phân biệt rõ trên máy chiếu và an toàn với người giảm nhạy sắc:

| Token | Sáng | Tối | Ý nghĩa nhất quán |
|---|---|---|---|
| `--chart-1` | `#0a56c2` | `#6db3ff` | Chỉ số cơ sở / Kịch bản 100% / Tham lam |
| `--chart-2` | `#0a7256` | `#4ad9b0` | Kết quả tối ưu CP-SAT / Kịch bản thuận lợi / Đã đạt |
| `--chart-3` | `#d96412` | `#ff9c4a` | Chi phí / Thiếu hụt kỹ năng / Kịch bản thận trọng |
| `--chart-4` | `#087a91` | `#52cfe0` | Chuỗi phụ / Vé đi học / Hành lang trung chuyển |
| `--chart-5` | `#5e6d7e` | `#9db2c7` | Phương pháp đối chiếu FIFO / Lịch gốc A |
| `--chart-6` | `#b8242e` | `#ff8a93` | Rào cản giao thông / Khoảng thời gian bị thiếu |

## 3. Typography tiếng Việt

- **Phông chữ duy nhất:** `Be Vietnam Pro` (`@fontsource/be-vietnam-pro`, lưu cục bộ, không tải qua CDN ngoài), các độ đậm `400, 500, 600, 700, 800`.
- **Thang kích cỡ linh hoạt (`clamp`):**
  - Hero Display `h1`: `clamp(2.85rem, 4.35vw, 4.8rem)` · `line-height: 1.22` · `letter-spacing: -0.042em`
  - Trang chức năng `h1`: `clamp(1.8rem, 3vw, 2.6rem)` · `line-height: 1.3`
  - Tiêu đề mục `h2`: `clamp(1.28rem, 1.9vw, 1.65rem)`
  - Tiêu đề thẻ `h3`: `1.08rem` – `1.2rem`
  - Thân văn bản: `0.94rem` (`15px`), `line-height: 1.65`, tối đa `65–68ch`
  - Chế độ Chữ lớn (`data-size="large"`): tăng tỷ lệ gốc lên `119%`.
  - Chế độ Máy chiếu (`data-projector="true"`): nâng thân chữ lên `1.12rem` và tăng cường độ tương phản viền.
- **Số liệu & đồng hồ:** Áp dụng `font-variant-numeric: tabular-nums` trên toàn bộ bảng, KPI, slider, timeline và biểu đồ để số không rung khi cập nhật.

## 4. Khoảng cách, Lưới, Bo góc và Độ nổi

- **Hệ khoảng cách gốc 8px:** `--space-1` (4px), `--space-2` (8px), `--space-3` (12px), `--space-4` (16px), `--space-6` (24px), `--space-8` (32px), `--space-12` (48px), `--gap: clamp(16px, 1.65vw, 26px)`.
- **Khung nội dung (`.wrap`):** `min(86%, 1380px)` trên desktop, `90%` trên mobile; `min(94%, 1600px)` ở chế độ máy chiếu.
- **Lưới phản hồi:** `.grid2`, `.grid3`, `.split` (`30% / 70%`), tự động chuyển 1 cột sạch sẽ tại `<= 920px` và `<= 700px`.
- **Bo góc:** `--radius-sm: 8px`, `--radius: 12px`, `--radius-lg: 18px`, `--radius-pill: 999px`.
- **Độ nổi:** `--shadow-sm`, `--shadow`, `--raised` (tự điều chỉnh độ đậm trong chế độ tối).

## 5. Phân cấp nút, Biểu tượng & Trạng thái thành phần

- **Button hierarchy (`components/ui/button.tsx`):**
  - `default` (`.primary`): Hành động chính duy nhất mỗi vùng (Aviation Cobalt `#0a56c2`).
  - `outline` (`.outline-btn`): Hành động phụ quan trọng, nút chuyển chế độ, đặt lại.
  - `ghost`: Thao tác phụ trong thanh công cụ và hộp thoại.
  - `destructive`: Hành động xóa dữ liệu có xác nhận.
- **Biểu tượng:** `lucide-react` đồng nhất nét `2px`, kết hợp SVG minh họa nội bộ (bản đồ ShiftWay, hành trình Cánh đồng → Sân bay, biểu đồ dòng tiền).
- **Trạng thái bắt buộc trên mọi module:** Focus ring `3px solid var(--blue)` (`outline-offset: 3px`), `aria-pressed` cho bộ chọn, `disabled` rõ ràng, Loading (`skeleton` có chiều cao dự trữ chống CLS), Empty state và Error state (`role="alert"` kèm nút thử lại).

## 6. Motion Tokens & Trợ năng chuyển động

- `--quick: 160ms` (phản hồi hover/chọn), `--settle: 320ms` (chuyển trạng thái/bảng), `--dramatic: 560ms` (hành trình chính), `--ease-arrive: cubic-bezier(0.22, 1, 0.36, 1)`.
- Chỉ animate thuộc tính GPU compositor (`transform`, `opacity`, `stroke-dashoffset`, `offset-distance`).
- Tôn trọng tuyệt đối `prefers-reduced-motion: reduce` và nút `[data-still="true"]`: tắt toàn bộ parallax, trượt lớn, vẽ tuyến và vòng sáng; giữ nguyên nội dung cuối cùng và phản hồi rõ ràng.

## 7. Danh sách Skills đã chọn áp dụng thực tế

Trong 36 skill đã cài tại `.agents/skills`, V4.6 chọn lọc và vận dụng trực tiếp các skill tạo giá trị cao nhất cho Next.js + Framer Motion + CSS:
- `frontend-design`, `design-system-patterns`, `visual-design-foundations`, `responsive-design`: Kiến trúc token TerraWing, phá mẫu SaaS xanh-tím, lưới 8 điểm, kiểm soát 8 độ rộng.
- `60fps-animation`, `accessible-animation`, `interaction-design`, `svg-animation`, `framer-motion-scroll`: Chuyển động GPU-only, phân tầng reduced-motion, đường bay & sơ đồ SVG, thanh tiến độ cuộn không khóa cuộn.
- `chart-animation`, `accessibility`, `core-web-vitals`, `vercel-react-best-practices`: Thiết kế biểu đồ trả lời đúng câu hỏi, chuẩn WCAG 2.1 AA, lazy loading bản đồ/đồ thị, sửa lỗi hydration React #418 và tối ưu CLS/LCP.
