# Báo cáo Khả năng Tiếp cận & Responsive V9 (14_ACCESSIBILITY_REPORT.md)

**Tiêu chuẩn kiểm tra:** WCAG 2.0 A/AA, WCAG 2.1 AA, WCAG 2.2 AA (`@axe-core/playwright` với bộ tag `wcag2a`, `wcag2aa`, `wcag21aa`, `wcag22aa`), kiểm tra tràn ngang 12 độ rộng màn hình, kiểm tra điều hướng bàn phím, chế độ tối, chữ lớn, máy chiếu và `prefers-reduced-motion`.
**Dữ liệu đo thực tế:** [perf_a11y_audit.json](file:///c:/SanBayLT/docs/qa/v9/perf_a11y_audit.json) và [after_audit.json](file:///c:/SanBayLT/docs/qa/v9/after_audit.json).

## 1. Kết quả quét tự động Axe-core WCAG 2.2 AA (24/24 lượt quét = 0 lỗi)

8 tuyến công khai cốt lõi (`/`, `/career`, `/jobs`, `/courses`, `/shiftway`, `/shield`, `/sources`, `/demo`) được quét đầy đủ ở **3 chế độ hiển thị** (`Sáng`, `Tối`, `Chữ lớn`):

| Tuyến đường | Chế độ Sáng (lỗi / đạt) | Chế độ Tối (lỗi / đạt) | Chế độ Chữ lớn (lỗi / đạt) |
|---|---:|---:|---:|
| `/` | **0** / 24 | **0** / 24 | **0** / 24 |
| `/career` | **0** / 27 | **0** / 27 | **0** / 27 |
| `/jobs` | **0** / 24 | **0** / 24 | **0** / 24 |
| `/courses` | **0** / 25 | **0** / 25 | **0** / 25 |
| `/shiftway` | **0** / 25 | **0** / 25 | **0** / 25 |
| `/shield` | **0** / 22 | **0** / 22 | **0** / 22 |
| `/sources` | **0** / 31 | **0** / 31 | **0** / 31 |
| `/demo` | **0** / 27 | **0** / 27 | **0** / 27 |
| **Tổng cộng (24 lượt)** | **0 lỗi** | **0 lỗi** | **0 lỗi** |

## 2. Ma trận Responsive trên 12 kích thước màn hình (0 tràn ngang)

Kiểm tra `document.documentElement.scrollWidth <= window.innerWidth + 1` trên **12 độ rộng** (`320, 360, 375, 390, 412, 430, 768, 1024, 1280, 1366, 1440, 1920 px`):

| Tuyến đường | Số độ rộng đã đo | Số điểm tràn ngang | Bằng chứng |
|---|---:|---:|---|
| `/` | 12/12 | **0** | `perf_a11y_audit.json`, `v9-final.spec.ts` |
| `/career` | 12/12 | **0** | `perf_a11y_audit.json` |
| `/shiftway` | 12/12 | **0** | `perf_a11y_audit.json` |
| `/demo` | 12/12 | **0** | `perf_a11y_audit.json` |
| Tất cả 12 route (`1366×768` & `390×844`) | 24/24 ảnh AFTER | **0** | `after_audit.json`, `screenshots/after/` |

## 3. Kiểm chứng tiếp cận cho người dân ít dùng công nghệ & máy chiếu

1. **Không chỉ dựa vào màu sắc:** Bảng `Opportunity Gap` (9 nhóm rào cản) luôn kết hợp **biểu tượng (`CheckCircle2`, `AlertTriangle`, `XCircle`, `HelpCircle`) + nhãn chữ rõ ràng** (`Đáp ứng`, `Có thể khắc phục`, `Chưa đáp ứng`, `Chưa đủ dữ liệu`).
2. **Hỗ trợ nhập giọng nói cho người lớn tuổi:** Nút `"Bắt đầu nói"` tiếng Việt (`vi-VN`) kích thước lớn trong `/career` và `/demo`, có nút Dừng, Hủy, Nghe lại, Sửa văn bản và 2 mẫu dự phòng khi trình duyệt không hỗ trợ hoặc mất mạng.
3. **Chế độ chữ lớn & máy chiếu:** Hỗ trợ bật chữ lớn (`data-size="large"`), chế độ tối (`data-theme="dark"`), và chế độ máy chiếu (`P` / `"Chế độ máy chiếu"`) trên `/demo` với nút `"Phân tích kỹ năng"` nằm trọn trong khung hình `1280×720` (đã khóa bằng test `v4-motion.spec.ts`).
4. **Điều hướng bàn phím & Reduced Motion:**
   - Có `skip-link` `"Bỏ qua điều hướng"` dẫn tới `#main-content`.
   - Phím `Tab`, `Enter`, `Escape` điều khiển trọn vẹn dialog, biểu đồ thanh ngân sách, trình diễn `/demo` (khóa bởi `motion.spec.ts`, `v4-motion.spec.ts`, `controls.spec.ts`).
   - Khi `prefers-reduced-motion: reduce`, toàn bộ animation CSS tắt về `none` và Framer Motion tuân thủ `<MotionConfig reducedMotion="user">`.
5. **Tiêu đề ngữ nghĩa & metadata:** Tất cả trang đều có `<html lang="vi">`, tiêu đề `<h1>` rõ ràng (đã bổ sung `<h1>` cho trạng thái chưa đăng nhập trên `/dashboard` trong V9), `title`, `description`, `og:title`, `og:description` và `icon.svg`.

## 4. Hạn chế còn tồn tại

- Chưa thử nghiệm trực tiếp với người dùng thực tế dùng trình đọc màn hình NVDA/VoiceOver hoặc người lao động lớn tuổi tại Long Thành (quy trình kiểm thử người thật nằm trong `docs/field/` và `22_HUMAN_VALIDATION_CHECKLIST.md`).
