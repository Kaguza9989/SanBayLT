# Báo cáo Hiệu năng & Core Web Vitals V9 (13_PERFORMANCE_REPORT.md)

**Phương pháp đo:** 3 lần chạy độc lập (clean context, tắt Service Worker cache, `networkidle` + 450ms settle) qua Playwright Chromium CDP trên bản production build (`next build` + `next start`, Next.js 16.5.3 Turbopack) tại `http://127.0.0.1:3000`.
**Lưu ý trung thực về Lighthouse CLI:** Môi trường cục bộ không cài sẵn `lighthouse` CLI toàn cục hoặc trong `frontend/package.json` (`Get-Command lighthouse` trống). Do đó nhóm **không tự chấm điểm Lighthouse 0–100 giả**, mà đo trực tiếp chỉ số Core Web Vitals thực (`TTFB`, `FCP`, `LCP`, `CLS`, `DOMContentLoaded`, `load`, dung lượng truyền tải `transferKB` và số nút DOM) qua `PerformanceObserver` + CDP `Network.loadingFinished` trên cả Desktop (`1366×768`) và Mobile mô phỏng CPU giảm 4 lần (`390×844`, `CPU 4× throttle`). Dữ liệu thô lưu tại [perf_a11y_audit.json](file:///c:/SanBayLT/docs/qa/v9/perf_a11y_audit.json).

## 1. Bảng kết quả đo trung vị 3 lần lặp (Desktop & Mobile 4× CPU)

| Tuyến đường | Chế độ đo | TTFB (ms) | FCP (ms) | LCP (ms) | CLS | DCL (ms) | Load (ms) | Transfer (KB) | Nút DOM |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `/` (Trang chủ) | Desktop `1366×768` | 3 | 152 | **268** | **0.0014** | 92 | 122 | 671 | 415 |
| `/` (Trang chủ) | Mobile `390×844` (CPU 4×) | 2 | 200 | **728** | **0.2230** *(ghi nhận P2)* | 217 | 401 | 462 | 415 |
| `/shiftway` | Desktop `1366×768` | 2 | 76 | **124** | **0.0009** | 20 | 110 | 478 | 365 |
| `/shiftway` | Mobile `390×844` (CPU 4×) | 2 | 276 | **624** | **0.0001** | 62 | 508 | 478 | 365 |
| `/demo` | Desktop `1366×768` | 2 | 76 | **76** | **0.0004** | 21 | 112 | 496 | 410 |
| `/demo` | Mobile `390×844` (CPU 4×) | 2 | 264 | **264** | **0.0104** | 63 | 539 | 496 | 410 |

## 2. Chi tiết từng lần chạy (3/3 run)

- **`/` Desktop:** LCP `[268, 280, 268] ms`, CLS `[0, 0.0014, 0.0014]`, Transfer `671 KB` (`28` requests).
- **`/` Mobile (CPU 4×):** LCP `[576, 728, 768] ms`, CLS `[0.1101, 0.223, 0.223]`, Transfer `462 KB` (`26` requests).
- **`/shiftway` Desktop:** LCP `[116, 124, 128] ms`, CLS `[0.0009, 0.0009, 0.001]`, Transfer `478 KB` (`29` requests).
- **`/shiftway` Mobile (CPU 4×):** LCP `[616, 624, 624] ms`, CLS `[0.0001, 0.0001, 0.0001]`, Transfer `478 KB` (`29` requests).
- **`/demo` Desktop:** LCP `[80, 68, 76] ms`, CLS `[0.0003, 0.0004, 0.0004]`, Transfer `496 KB` (`28` requests).
- **`/demo` Mobile (CPU 4×):** LCP `[240, 264, 288] ms`, CLS `[0.0104, 0.0104, 0.0104]`, Transfer `496 KB` (`28` requests).

## 3. Tối ưu tài nguyên & Lazy-loading đã triển khai

1. **Lazy-loading bản đồ Leaflet trong ShiftWay:** `ShiftWayMap` (`frontend/components/shiftway-map.tsx`) chỉ được tải động qua `next/dynamic({ ssr: false })` khi người dùng chủ động nhấn nút `"Bản đồ Long Thành"`. Khi mới mở `/shiftway` hoặc `/demo`, mặc định dùng sơ đồ tuyến 2D SVG siêu nhẹ (không tải Leaflet tile hay render canvas thừa).
2. **Không dùng WebGL nặng hay video tự chạy:** Hero sử dụng một ảnh WebP tối ưu có `<link rel="preload" as="image" fetchPriority="high">` (`terminal.webp`) + lớp SVG đường bay nhẹ dừng tự động qua `IntersectionObserver` khi ra khỏi viewport.
3. **QR tạo 100% cục bộ không tốn mạng:** `frontend/lib/qr.ts` dựng trực tiếp ma trận SVG ISO/IEC 18004 (< 5 KB), không phụ thuộc API bên thứ ba.
4. **Thời gian biên dịch production (`next build`):** `1.0s` biên dịch Turbopack, prerender `17/17` tuyến trong `< 0.85s`.

## 4. Điểm cần tiếp tục tối ưu (Ghi nhận trung thực)

- **Mobile `/` CLS = `0.223` dưới CPU 4× throttle:** Trên desktop và trên toàn bộ `/shiftway`, `/demo` (cả mobile lẫn desktop), CLS đều `< 0.011` (đạt ngưỡng Tốt `< 0.1`). Riêng `/` trên mobile 390px dưới giả lập CPU yếu 4× ghi nhận `CLS = 0.223` do hoán đổi phông `@fontsource/be-vietnam-pro` trên tiêu đề lớn `<h1>` và độ co giãn phần hero. Khuyến nghị tối ưu tiếp ở đợt sau bằng `font-display: optional` hoặc `size-adjust` cho fallback phông tiếng Việt.
- **Đo Lighthouse chính thức trên bản public:** Sau khi đội chọn deploy preview lên Vercel (không làm trong phiên này), cần chạy Chrome DevTools Lighthouse 3 lượt trên URL thực tế để ghi bổ sung điểm Mobile/Desktop trên mạng thật.
