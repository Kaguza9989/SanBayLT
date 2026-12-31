# Báo cáo Hiệu năng · TerraWing Đồng Nai V4.6

**Công cụ đo:** Lighthouse 13.9.1 chạy qua Chromium cục bộ (Playwright), 3 lượt độc lập cho mỗi trang ở mỗi chế độ (tổng 30 lượt đo trên bản build production Next.js 16.5.3 + QA API cục bộ, không chia sẻ dữ liệu chính).<br>
**Dữ liệu thô:** `docs/qa/v4.6/lighthouse/summary.json` và 30 tệp JSON từng lượt đo.

## 1. Kết quả đo thực tế (Trung vị 3 lượt)

| Trang | Chế độ | Perf (3 lượt) | A11y | Best Practices | SEO | LCP (s) | FCP (s) | CLS | TBT (ms) |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `/` | Di động | **100** (100, 100, 100) | 100 | 100 | 100 | 1,056 | 1,056 | 0,02174 | 10 |
| `/` | Desktop | **100** (100, 100, 100) | 100 | 100 | 100 | 0,731 | 0,285 | 0,00300 | 0 |
| `/demo` | Di động | **100** (100, 100, 100) | 100 | 100 | 100 | 1,654 | 0,904 | 0,00022 | 0 |
| `/demo` | Desktop | **100** (100, 100, 100) | 100 | 100 | 100 | 0,365 | 0,245 | 0,00034 | 0 |
| `/shiftway` | Di động | **100** (100, 100, 100) | 100 | 100 | 100 | 0,905 | 0,905 | 0,00703 | 2 |
| `/shiftway` | Desktop | **100** (100, 100, 100) | 100 | 100 | 100 | 0,244 | 0,244 | 0,00198 | 0 |
| `/career` | Di động | **100** (100, 100, 100) | 100 | 100 | 100 | 0,904 | 0,904 | 0,00009 | 0 |
| `/career` | Desktop | **100** (100, 100, 100) | 100 | 100 | 100 | 0,245 | 0,245 | 0,00200 | 0 |
| `/sources` | Di động | **100** (100, 100, 100) | 100 | 100 | 100 | 0,904 | 0,904 | 0,00000 | 0 |
| `/sources` | Desktop | **100** (100, 100, 100) | 100 | 100 | 100 | 0,245 | 0,245 | 0,02787 | 0 |

## 2. Những tối ưu kỹ thuật đã thực hiện & bằng chứng tác động

1. **Khắc phục triệt để điểm yếu V4.5 tại `/career` di động (89 → 100):**
   - Tách động (`next/dynamic`) `SkillGraph`, `CareerCompare` và `Transition` khỏi gói tải ban đầu của `/career` vì chỉ cần sau khi người dùng phân tích xong.
   - Đưa khung giới thiệu 3 bước tĩnh vào SSR HTML để LCP sơn ngay ở `0,904 s` (giảm 2,867 s so với V4.5).
   - Phát hiện lỗi tế nhị của Next.js `<Suspense>` chèn nút `<template>` giữa `.career-intro` và `.skeleton` khiến selector `.career-intro + .skeleton` không khớp, làm chân trang dịch chuyển (CLS 0,116 ở vòng thử đầu). Chuyển sang `.career-intro ~ .skeleton { min-height: 98svh }` đưa CLS xuống **0,00009**.
2. **Xử lý lỗi hydration React #418 trên `/` (vòng thử đầu 85 → 100):**
   - Trong vòng đo đầu của V4.6, `StoryArc` nhánh điều kiện theo `useReducedMotion()` gây khác biệt SSR/Client (React error #418), làm LCP tăng lên 4,366 s và Best Practices còn 96.
   - Chuyển sang HTML ngữ nghĩa thuần kết hợp `@media (prefers-reduced-motion: reduce)` trong CSS và `<MotionConfig reducedMotion="user">` đã đưa `/` về **100/100/100/100** với LCP di động **1,056 s** (nhanh hơn V4.5 0,6 s dù trang chủ có thêm 8 chương nội dung).
3. **Tải lười bản đồ Leaflet (`GeoMap`):**
   - Chuyển `GeoMap` sang `next/dynamic(..., { ssr: false })` tại `listings.tsx`, `simulation.tsx` và `dashboard/page.tsx`, tránh tải mã bản đồ khi người dùng đang xem danh sách hoặc bảng phân bổ.
4. **Không thêm thư viện nặng:**
   - Không cài thêm gói 3D/video/icon mới; toàn bộ sơ đồ ShiftWay, biểu đồ dòng tiền và huy hiệu dùng SVG nhẹ nội bộ và `Be Vietnam Pro` đóng gói sẵn.

## 3. Giới hạn đo đạc

- Đây là kết quả đo phòng thí nghiệm (lab) trên máy Windows cục bộ qua mô phỏng mạng/CPU của Lighthouse 13.9.1.
- Chưa có dữ liệu thực địa (CrUX/RUM), chưa đo INP trên điện thoại vật lý tầm trung và chưa đo trên Safari/Firefox.
