# Nhật ký Tiến độ TerraWing V9 (PROGRESS.md)

## Giai đoạn A · Tiếp quản, đối chiếu thể lệ, checkpoint và kiểm toán ban đầu (31/12/2026) — Hoàn thành

- Tạo sao lưu an toàn `.runtime/v9/checkpoint/repo_v6_base.bundle` (mốc `033c554`), bảo toàn nguyên vẹn `.runtime/pgdata` và lịch sử Git.
- Đọc trực tiếp 10 trang scan `THE_LE.pdf` & 7 trang scan `KE_HOACH_774.pdf`, ghi nhận 3 điểm cần hỏi BTC (`M1`–`M3`) tại `16_COMPETITION_COMPLIANCE.md`.
- Xác minh sống 3 nguồn Đồng Nai (`HTTP 200`): ~4.800 LĐ, >121 tỷ đồng (gồm 72 tỷ vốn vay HS-SV, 10/02/2025) và 16 tuyến xe buýt kết nối sân bay Long Thành (15/10/2026).
- Quan sát công khai chỉ-đọc `aerotransit-dongnai-ai.vercel.app` và chụp đủ **24 ảnh BEFORE** (`screenshots/before/`).

## Giai đoạn B · Tinh gọn điều hướng, nguồn dữ liệu xác minh & bộ thực địa trống — Hoàn thành

- Tinh gọn menu chính `shell.tsx` còn 4 mục người dân + nút `Demo 90s` nổi bật + menu phụ `Khám phá` (không xóa API hay route phụ).
- Đồng bộ `E07` (>121 tỷ) & `E08` (16 tuyến buýt) vào `evidence45.json` và `research/v5_sources/urls.csv` (đạt parity test).
- Hoàn thiện bộ phiếu trống khảo sát & quy trình chấm mù AI ≥2 người tại `docs/field/` (0 dữ liệu giả).

## Giai đoạn C · Nâng cấp Backend AI, Shield, Income Math & Kiểm định thuật toán — Hoàn thành

- Mở rộng từ điển tiếng Việt đời thường & luật không tự cấp bằng lái trong `backend/intelligence.py`; thêm `risk_score` quy tắc 0–100 minh bạch trong `backend/shield.py`.
- Mở rộng `frontend/lib/shiftway.ts` hỗ trợ `certCost`, `waitMonths`, đường so sánh 12/24 tháng Giữ nghề cũ vs Chuyển nghề, và `minGrantForZeroGap()`.
- Viết & chạy đạt `tests/test_shiftway_v9.py` (19 biên + `Asia/Ho_Chi_Minh` + vét cạn 6 người CP-SAT 3 vs Greedy 2) và `tests/test_personas_v9.py` (12+1 tình huống người dùng -> `personas_12_results.json`).

## Giai đoạn D · Nâng cấp UI/UX, Voice, Opportunity Gap, ShiftWay 24h, What If, Passport QR & Demo — Hoàn thành

- Triển khai `voice-parser.ts`, `voice.tsx`, `opportunity-gap.tsx`, `what-if.tsx`, `shiftway-map.tsx`, `qr.ts`, nâng cấp `transit.tsx`, `planner.tsx`, `transition.tsx`, `career.tsx`, `page.tsx`, `story.tsx`, `sources/page.tsx`, `dashboard/page.tsx`.
- Tinh chỉnh vị trí Voice trên `/demo` (giữ nút `"Phân tích kỹ năng"` nằm trọn trong khung hình máy chiếu `1280×720`) và padding mobile cho thẻ vị trí `.location`.

## Giai đoạn E · Kiểm thử toàn diện, QR thực, Ảnh AFTER, WCAG 2.2 AA & Hiệu năng — Hoàn thành

- `scripts/verify.ps1` (QA DB cô lập 55433) **đạt 100% (`Exit 0`, `3m14s`)**: `ruff check` sạch, **`166/166 pytest`**, `eslint .` 0 lỗi, `next build` 17/17 tuyến, `tsc --noEmit` 0 lỗi, `smoke.py` OK, **`55/55 Playwright`**.
- `zxingcpp` giải mã thành công mã QR chụp từ Passport thật ra đúng URL không PII: `https://aerolink-dntu.vercel.app/demo?ref=J01-D`.
- Chụp đủ **24 ảnh AFTER** + **5 ảnh mở rộng** (`home-1920`, `home-dark`, `shiftway-dark`, `shiftway-leaflet`, `demo-projector`) với 0 lỗi HTTP/console/overflow.
- Đo **3 lần lặp** Core Web Vitals (`perf_a11y_audit.json`), **24/24 lượt quét axe-core WCAG 2.2 AA = 0 lỗi**, **0 tràn ngang trên 12 độ rộng (`320–1920px`)**.

## Giai đoạn F & G · Đồng bộ `COMPETITION_FINAL/` & Hoàn tất 23 báo cáo `docs/qa/v9/` — Hoàn thành

- Sinh mới `TOM_TAT_SANG_KIEN_1_TRANG.pdf` (`1/1`), cập nhật `BAT_DAU_TU_DAY.pdf` (`2/2`) và `DANH_MUC_NGUON_VA_DU_LIEU.pdf` (`2/2`) bằng Word COM, kiểm tra trực quan và xác nhận **25/25 PDF sạch lỗi (`bad []`)**.
- Hoàn thiện đủ 23 báo cáo kỹ thuật & quản trị tại `docs/qa/v9/`, cập nhật `COMPETITION_FINAL/{HANDOFF,PROGRESS}.md` và giữ nguyên mọi ranh giới an toàn (0 push, 0 deploy, 0 sửa DB).
