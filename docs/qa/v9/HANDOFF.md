# Tài liệu Bàn giao TerraWing Đồng Nai V9 (HANDOFF.md)

**Mốc hoàn tất:** 31/12/2026 · **Thư mục làm việc:** `C:\SanBayLT`.
**Trạng thái:** Sẵn sàng chạy cục bộ tại `http://localhost:3000` và `http://localhost:3000/demo`. Chưa push GitHub, chưa deploy Vercel, chưa đăng Facebook, chưa nộp bài thi.

## 1. Cách mở và tắt hệ thống an toàn

- **Mở website cục bộ:** Chạy `START.bat` trong `C:\SanBayLT` (hoặc `powershell -NoProfile -ExecutionPolicy Bypass -File scripts\local.ps1 start`). Mở `http://localhost:3000` (trang chủ) hoặc `http://localhost:3000/demo` (trình diễn 90 giây / 30 giây).
- **Tắt hệ thống:** Luôn dùng `STOP.bat` (không dùng lệnh tắt toàn bộ Python/Node trên máy, tuyệt đối không xóa `.runtime\pgdata`).
- **Chạy lại toàn bộ kiểm định:** Chạy `VERIFY.bat` (hoặc `powershell -NoProfile -ExecutionPolicy Bypass -File scripts\verify.ps1` — tự tách QA DB cổng `55433`, không đụng dữ liệu chính cổng `55432`).

## 2. Bản đồ nhanh các tệp nâng cấp V9

- **Backend & Thuật toán:** `backend/intelligence.py` (tiếng Việt đời thường, bảo vệ không tự cấp bằng lái), `backend/shield.py` (chỉ báo quy tắc 0–100 minh bạch), `tests/test_shiftway_v9.py` (19 biên ShiftWay + `Asia/Ho_Chi_Minh` + vét cạn 6 người CP-SAT vs Greedy), `tests/test_personas_v9.py` (12+1 tình huống người dùng).
- **Frontend & Trải nghiệm:** `frontend/components/shell.tsx` (menu tinh gọn 4 mục + Demo + Khám phá), `frontend/app/page.tsx` & `story.tsx` (trang chủ 5s + 7 bước tương tác), `frontend/lib/voice-parser.ts` & `frontend/components/voice.tsx` (Voice-to-Career `vi-VN`), `frontend/components/opportunity-gap.tsx` (9 rào cản, 4 trạng thái), `frontend/components/what-if.tsx` (so song song, gợi ý đổi nhỏ nhất, Hoàn tác/Đặt lại), `frontend/components/transit.tsx` & `shiftway-map.tsx` (ShiftWay 24h + Leaflet ODbL + 2D), `frontend/lib/shiftway.ts` & `frontend/components/planner.tsx` & `frontend/lib/qr.ts` (Income 2 đường 12/24 tháng + Passport 30–60–90 ngày & QR SVG thật), `frontend/components/transition.tsx` (Demo 90s / 30s + Passport QR kết).
- **Dữ liệu & Thực địa:** `frontend/lib/evidence45.json`, `research/v5_sources/urls.csv` (`E07` >121 tỷ, `E08` 16 tuyến buýt), `frontend/app/sources/page.tsx` (`#feasibility`), `docs/field/` (trọn bộ biểu mẫu khảo sát & chấm mù AI trống).
- **Kiểm định & Hồ sơ thi:** `docs/qa/v9/` (23 báo cáo + quản trị + 53 ảnh BEFORE/AFTER/mở rộng), `COMPETITION_FINAL/` (14 thư mục, 25/25 PDF sạch lỗi `bad []`), điểm sao lưu Git `.runtime/v9/checkpoint/repo_v6_base.bundle`.

## 3. Việc đội DNTU SKYROOTS cần làm tiếp

1. Đọc [COMPETITION_FINAL/00_BAT_DAU_TU_DAY/BAT_DAU_TU_DAY.pdf](file:///c:/SanBayLT/COMPETITION_FINAL/00_BAT_DAU_TU_DAY/BAT_DAU_TU_DAY.pdf) và [docs/qa/v9/22_HUMAN_VALIDATION_CHECKLIST.md](file:///c:/SanBayLT/docs/qa/v9/22_HUMAN_VALIDATION_CHECKLIST.md).
2. Hỏi BTC 3 điểm xác minh (mẫu Word, URL nộp, 2 mâu thuẫn Thể lệ tại [16_COMPETITION_COMPLIANCE.md](file:///c:/SanBayLT/docs/qa/v9/16_COMPETITION_COMPLIANCE.md)).
3. Hoàn tất chữ ký thật mục 12, đăng công khai duy nhất Bản B Facebook lấy URL, tập thuyết trình 5 phút và quyết định cập nhật V9 lên Vercel theo [20_DEPLOYMENT_GUIDE.md](file:///c:/SanBayLT/docs/qa/v9/20_DEPLOYMENT_GUIDE.md).
