# Biên bản Nghiệm thu Cuối cùng V9 (23_FINAL_ACCEPTANCE.md)

**Ngày nghiệm thu:** 31/12/2026 · **Phiên bản:** TerraWing Đồng Nai V9 Final Competition Edition (`C:\SanBayLT`).

## 1. Bảng chốt cổng chất lượng (P0 / P1 / P2)

| Cổng nghiệm thu | Mức | Trạng thái | Bằng chứng xác minh trực tiếp |
|---|---|---|---|
| **Giữ nguyên tên đề tài chính thức & tuân thủ thể lệ BTC** | P0 | **Đạt** | Đã đọc trực tiếp 10+7 trang scan `THE_LE.pdf` & `KE_HOACH_774.pdf`, lập bảng 7 tiêu chí & 3 điểm cần hỏi BTC tại [16_COMPETITION_COMPLIANCE.md](file:///c:/SanBayLT/docs/qa/v9/16_COMPETITION_COMPLIANCE.md). |
| **Bảo toàn mã nguồn, lịch sử Git & dữ liệu PostgreSQL cục bộ** | P0 | **Đạt** | Checkpoint `.runtime/v9/checkpoint/repo_v6_base.bundle`; `.runtime/pgdata` nguyên vẹn; 0 push GitHub, 0 deploy production, 0 đổi DB sang Neon. |
| **Tinh gọn sản phẩm & Trang chủ hiểu trong 5 giây** | P0 | **Đạt** | Menu chính 4 mục người dân + nút `Demo 90s` + menu phụ `Khám phá`; trang chủ 5s với 7 bước tương tác & giả thuyết nghiên cứu; ảnh AFTER tại `screenshots/after/home-*.png`. |
| **AI tiếng Việt + Voice-to-Career + Opportunity Gap + What If** | P0 | **Đạt** | `backend/intelligence.py`, `voice.tsx`, `voice-parser.ts`, `opportunity-gap.tsx`, `what-if.tsx`; khóa bởi `tests/test_personas_v9.py` (13/13) & `frontend/tests/v9-final.spec.ts`. |
| **ShiftWay 24h + 19 biên thuật toán + Bản đồ Leaflet/2D + CP-SAT** | P0 | **Đạt** | Thanh 24h + `(+1)` + `+5/+10/+15/+30p` tính thật từ `/api/shiftway`; `166/166 pytest` gồm 19 biên ShiftWay + `Asia/Ho_Chi_Minh` + vét cạn 6 người (CP-SAT 3 vs Greedy 2). |
| **Income Planner 2 đường + Passport 30–60–90 ngày & QR quét thật** | P0 | **Đạt** | `frontend/lib/shiftway.ts`, `planner.tsx`, `qr.ts`; `zxingcpp` giải mã đúng `https://aerolink-dntu.vercel.app/demo?ref=J01-D` (0 PII). |
| **Dữ liệu Đồng Nai xác minh & Bộ công cụ thực địa trống** | P0 | **Đạt** | Bổ sung `E07` (>121 tỷ đồng) & `E08` (16 tuyến buýt) `HTTP 200` vào cả `evidence45.json` và `research/v5_sources/urls.csv`; bộ phiếu trống 0 dữ liệu giả tại `docs/field/`. |
| **Chất lượng kỹ thuật, Tiếp cận & Demo 90 giây (30s rút gọn)** | P0 | **Đạt** | `scripts/verify.ps1` thoát `0`: Ruff sạch, `166/166 pytest`, ESLint 0 lỗi, `next build` 17/17, `tsc` 0 lỗi, `smoke` OK, `55/55 Playwright`; `24/24` axe-core WCAG 2.2 AA = `0` lỗi; `0` tràn ngang trên 12 độ rộng (`320–1920px`). |
| **Đồng bộ hồ sơ dự thi `COMPETITION_FINAL/`** | P1 | **Đạt** | `25/25 PDF` sạch lỗi (`bad []`), gồm mới `TOM_TAT_SANG_KIEN_1_TRANG.pdf` (`1/1`), cập nhật `BAT_DAU_TU_DAY.pdf` (`2/2`) & `DANH_MUC_NGUON_VA_DU_LIEU.pdf` (`2/2`). |
| **Hiệu năng Mobile `/` CLS & Lighthouse CLI** | P2 | **Ghi nhận minh bạch** | Desktop `/` CLS `0.0014`, `/shiftway` `0.0001–0.0009`, `/demo` `0.0004–0.0104`; riêng Mobile `/` CPU 4× có CLS `0.223` (swap phông) và máy cục bộ không cài sẵn Lighthouse CLI ([13_PERFORMANCE_REPORT.md](file:///c:/SanBayLT/docs/qa/v9/13_PERFORMANCE_REPORT.md)). |
| **Hạng mục con người tự thực hiện (BTC, Facebook, Khảo sát thật)** | Bắt buộc ngoài AI | **Chờ đội thi** | Liệt kê chi tiết tại [22_HUMAN_VALIDATION_CHECKLIST.md](file:///c:/SanBayLT/docs/qa/v9/22_HUMAN_VALIDATION_CHECKLIST.md) & [19_REMAINING_RISKS.md](file:///c:/SanBayLT/docs/qa/v9/19_REMAINING_RISKS.md). |

## 2. Kết luận nghiệm thu

Toàn bộ yêu cầu kỹ thuật, thuật toán, giao diện, tiếp cận, kiểm thử tự động, ảnh chụp BEFORE/AFTER và đồng bộ bộ hồ sơ khả thi trong phạm vi cục bộ đã **HOÀN THÀNH VÀ ĐƯỢC KIỂM CHỨNG ĐỘC LẬP**. Không có lỗi P0 kỹ thuật mở; các rủi ro ngoài mã nguồn (khảo sát cư dân thật, chữ ký thành viên, hỏi BTC, đăng Facebook, quyết định deploy V9) được công khai minh bạch để đội DNTU SKYROOTS chủ động hoàn tất.
