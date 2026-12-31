# Báo cáo Kiểm thử Tổng hợp · TerraWing Đồng Nai V4.6

**Ngày chạy:** 31/12/2026<br>
**Môi trường:** Windows x64 cục bộ, Python 3.12 (`.venv`), Node.js 26.7.0, Next.js 16.5.3 (Turbopack), PostgreSQL QA tách biệt cổng **55433** (`AEROLINK_QA=1`, không ghi vào CSDL chính 55432).

## 1. Bảng kết quả toàn bộ các lớp kiểm thử

| Lớp kiểm thử | Lệnh chạy | Kết quả thực tế | Ghi chú |
|---|---|---|---|
| **Python Lint (Ruff)** | `.venv\Scripts\python.exe -m ruff check backend tests research scripts --exclude node_modules` | **Đạt (0 lỗi)** | Không thay đổi backend/thuật toán |
| **Python Unit & API (Pytest)** | `.venv\Scripts\python.exe -m pytest -q tests` | **96 / 96 đạt** (11,73 s) | Bao gồm ShiftWay, CP-SAT, MiniLM/LSA, Shield, Evidence 4.5 |
| **Frontend ESLint** | `npm.cmd run lint --prefix frontend` | **Đạt (0 lỗi, 0 cảnh báo)** | Sửa dứt điểm cảnh báo React 19 `set-state-in-effect` bằng `useSyncExternalStore` |
| **TypeScript Strict** | `npm.cmd run typecheck --prefix frontend` | **Đạt (0 lỗi)** | `tsc --noEmit` |
| **Production Build** | `npm.cmd run build --prefix frontend` | **Đạt (16/16 trang)** | Biên dịch 1,04 s, xuất trang tĩnh 0,47 s |
| **Smoke Test API & Web** | `.venv\Scripts\python.exe -X utf8 scripts/smoke.py` | **TerraWing smoke OK** | Xác nhận MiniLM ONNX, CP-SAT 524/1000, `/shiftway`, `/api/shiftway` |
| **Playwright E2E & A11y** | `npm.cmd test --prefix frontend` | **46 / 46 đạt** (1,8 phút) | 43 bài V4.5 nguyên gốc (không sửa để che lỗi) + 3 bài mới `v46-design.spec.ts` |
| **Responsive & Console Sweep** | `node .runtime/v46/capture-after.mjs` | **96 / 96 tổ hợp đạt** | 8 cỡ (360–1920 px) × 2 màu × 6 trang; 0 tràn ngang, 0 lỗi JS/console |
| **Lighthouse Mobile & Desktop** | `node .runtime/v46/lighthouse-v46.mjs` | **30 / 30 lượt đạt 100** | 100/100/100/100 trên cả 5 trang chính ở cả Mobile và Desktop |
| **Video Demo MP4** | `record-demo.mjs` + `ffmpeg` + `ffprobe` | **Hợp lệ (H.264 1440×900)** | 23,80 s, 25 fps, 2,13 MB tại `docs/qa/v4.6/TerraWing-V4.6-Demo.mp4` |

## 2. Chi tiết các kịch bản đã được kiểm chứng trong Playwright (46 bài)

- **Hành trình đầy đủ người dân → quản lý → đặt lại:** 390 px, 768 px, 1366 px (chế độ tối + kiểm toán axe + phiên admin cô lập), 1920 px (`competition.spec.ts`).
- **Mạng chậm, mất kết nối & ngoại tuyến:** Giữ bản nháp khi mất kết nối rồi thử lại thành công (`competition.spec.ts`), phản hồi 503/JSON lỗi và thử lại (`competition.spec.ts`), chậm API 800 ms + chặn mọi kết nối ngoài + tắt WebGL/Canvas (`shiftway.spec.ts`), bản đồ và demo chạy ngoại tuyến không cần Internet (`files.spec.ts`).
- **Phân quyền & bảo mật:** Chặn cookie trên `/demo`, giới hạn endpoint demo, từ chối dữ liệu lạ 422 không phản chiếu, chặn ghi chéo nguồn 403 (`shiftway.spec.ts`), quy trình đa vai trò Doanh nghiệp – Nhà trường – Quản lý qua PostgreSQL QA (`workspace.spec.ts`), TerraWing Shield không bao giờ truy cập URL người dùng nhập (`platform.spec.ts`).
- **Nâng cấp V4.6 (`v46-design.spec.ts`):**
  1. Trang chủ đủ 8 chặng kể chuyện, 7 huy hiệu hệ sinh thái, 0 tràn ngang tại 8 kích thước 360–1920 px và 0 lỗi console.
  2. ShiftWay hiển thị dòng thời gian ca, so sánh Trước/Sau `A ↔ D`, nút thử nhanh cập nhật kết quả thật từ `/api/shiftway`, biểu đồ hoàn vốn 12 tháng tại *Thu nhập*, biểu đồ thuật toán & nguyên nhân loại tại *Policy Lab*, và 0 vi phạm axe ở chế độ tối.
  3. `/demo` hỗ trợ nút **Chế độ máy chiếu** độc lập và giữ nguyên giá trị slider đã chỉnh sửa khi chuyển qua lại giữa các bước trong hành trình 90 giây.

## 3. Các lỗi đã phát hiện trong quá trình kiểm thử & đã sửa triệt để

1. **Vòng kiểm đầu Playwright (`44/46`):**
   - `axe` phát hiện chữ trắng trên thanh `.segOut` / `.segBack` thiếu tương phản ở chế độ tối (2,2 và 1,77). Đã cố định màu thanh tương phản cao (`#0a56c2` và `#0a7256` với chữ `#ffffff`) đạt 7,1:1 và 5,8:1 ở cả hai chế độ màu.
2. **Vòng kiểm trực quan ảnh chụp đầu:**
   - Rule `.diagram svg` làm 2 biểu tượng `CheckCircle2` ở Chương 03 phóng to; sửa thành `.diagram > svg`.
   - `content-visibility: auto` trên `.features` làm thẻ ẩn trong ảnh chụp toàn trang; đã gỡ bỏ.
   - Nhãn `Hòa vốn Th.3` trong biểu đồ dòng tiền chạm đường kẻ và chữ `Lớp nghề` hơi chạm mép hộp SVG; đã bọc pill riêng gọn gàng và rút gọn tên vùng hiển thị.
3. **Vòng đo Lighthouse đầu:**
   - Phát hiện lỗi hydration React #418 trên `/` do nhánh `useReducedMotion()` ở `StoryArc` (làm `/` di động chỉ đạt 85, BP 96) và lỗi `<template>` của React Suspense chặn selector `.career-intro + .skeleton` trên `/career` (gây CLS 0,116). Đã sửa triệt để → toàn bộ 30 lượt đo đạt **100/100/100/100**.
