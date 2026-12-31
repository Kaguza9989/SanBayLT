# Kết quả Kiểm thử Toàn diện & 12+1 Tình huống Người dùng V9 (15_TEST_RESULTS.md)

**Lượt chạy xác minh cuối cùng (`scripts/verify.ps1`, cô lập trên QA DB cổng `55433`):** `31/12/2026` · Tổng thời gian `3m14s` · Mã thoát **`0`**.

## 1. Tổng hợp bộ kiểm định tự động

| Hạng mục | Lệnh thực thi | Kết quả thực tế | Trạng thái |
|---|---|---|---|
| **Python Lint (Ruff)** | `ruff check` | `All checks passed!` (0 lỗi) | **Đạt** |
| **Python Tests (Pytest)** | `pytest -q` | **166 passed** in `19.33s` (0 failed, 0 skipped) | **Đạt** |
| **Frontend Lint (ESLint)** | `npm run lint` (`eslint .`) | 0 errors, 0 warnings | **Đạt** |
| **Production Build** | `npm run build` (`next build`, Next.js 16.5.3 Turbopack) | Compiled `1230ms`, `17/17` tuyến trong `642ms` | **Đạt** |
| **TypeScript Typecheck** | `npm run typecheck` (`tsc --noEmit`) | 0 errors | **Đạt** |
| **Smoke Test API/SSR** | `scripts/smoke.py` (QA DB 55433) | `200` trên `/`, `/demo`, `/sources`, `/map`, `/career`, `/shiftway`, `/api/health`, `/api/catalog`, `/api/demo/match` (MiniLM ONNX), `/api/simulate` (OPTIMAL), `/api/shiftway` | **Đạt** |
| **End-to-End Browser (Playwright)** | `npm test` (`playwright test`) | **55/55 passed** (`2.2m`) gồm bộ mới `v9-final.spec.ts` (6 test) | **Đạt** |
| **Giải mã thật QR Passport** | `zxingcpp.read_barcodes('.runtime/v9/passport_qr_proof.png')` | `1` mã hợp lệ: `https://aerolink-dntu.vercel.app/demo?ref=J01-D` (0 PII) | **Đạt** |
| **WCAG 2.2 AA (`axe-core`)** | `.runtime/v9/perf_a11y_audit.mjs` (8 tuyến × Sáng/Tối/Chữ lớn) | **24/24 lượt quét = 0 lỗi** | **Đạt** |
| **Responsive & Ảnh chụp** | `audit_routes.mjs` (12 route × desktop/mobile) & 12 độ rộng `320–1920px` | **24/24 BEFORE** + **24/24 AFTER** + **5 ảnh mở rộng** (`0` lỗi HTTP/console/tràn ngang) | **Đạt** |
| **Kiểm định PDF `COMPETITION_FINAL`** | `.runtime/v7/check.py` | **25/25 PDF** sạch lỗi (`bad []`), gồm `TOM_TAT_SANG_KIEN_1_TRANG.pdf` (`1/1`), `BAT_DAU_TU_DAY.pdf` (`2/2`), `DANH_MUC_NGUON_VA_DU_LIEU.pdf` (`2/2`) | **Đạt** |

## 2. Kiểm định 19 biên thuật toán ShiftWay & Vét cạn CP-SAT (`tests/test_shiftway_v9.py`)

- **19 biên ShiftWay + `ZoneInfo("Asia/Ho_Chi_Minh")`:** Đã vượt qua toàn bộ: đến sớm, đến đúng giờ, trễ 1 phút, lỡ chuyến đầu, lỡ chuyến cuối, có lượt đi thiếu lượt về, có lượt về thiếu lượt đi, ca đêm (`22:00–06:00` ngày tiếp theo, không bị modulo 24h đảo thứ tự), ca qua nửa đêm, thời gian đi bộ, thời gian chuyển tuyến, thời gian đệm, ngày nghỉ không chạy xe (`Thiếu lịch`), lịch thiếu, lớp học trùng lịch, hết ghế xe (`bus_capacity=0`), dữ liệu không hợp lệ (`extra="forbid", strict=True` -> 422), không tồn tại phương án khả thi.
- **Chứng minh vét cạn CP-SAT vs Greedy (`6` ứng viên xung đột tài nguyên):** Trong ca 6 ứng viên dùng chung sức chứa lớp và ghế xe, vét cạn $2^6 = 64$ tổ hợp xác nhận nghiệm tối ưu toàn cục là **3 suất** — `CP-SAT` tìm đúng **`3` suất (`OPTIMAL`)**, trong khi `Greedy` chỉ chọn được **`2` suất**.

## 3. Kết quả thực chạy 12 tình huống người dùng giả lập + 1 tình huống từ chối thiếu dữ liệu (`tests/test_personas_v9.py`)

Nguồn dữ liệu chạy thực: [personas_12_results.json](file:///c:/SanBayLT/docs/qa/v9/personas_12_results.json) (mô hình `MiniLM đa ngôn ngữ · ONNX`, gắn nhãn 100% tình huống mô phỏng):

| Mã | Tình huống mô phỏng | Nghề gợi ý (mã) | Điểm AI | Học vấn đạt? | Học phí / Tuần | ShiftWay gốc → +30p | CP-SAT gốc → +30p | Kết luận |
|---|---|---|---:|---|---:|---|---|---|
| **P01** | Lao động nông nghiệp Lộc An – Bình Sơn | Nhân viên kho vận (`J01`) | 51.1 | Có | 2.500.000₫ / 12w | Lỡ lượt về → **Khả thi** | 3 → **5** | **Đạt** |
| **P02** | Chưa có bằng chuyên môn (THCS) | Nhân viên kho vận (`J01`) | 43.7 | **Không** *(tách rõ)* | 1.850.000₫ / 9w | Lỡ lượt về → **Khả thi** | 3 → **5** | **Đạt** |
| **P03** | Hạn chế thời gian học (chỉ rảnh sáng, lớp tối) | Nhân viên kho vận (`J01`) | 42.6 | Có *(cảnh báo lịch học)* | 2.500.000₫ / 12w | Lỡ lượt về → **Khả thi** | 0 → 0 *(hết lớp sáng)* | **Đạt** |
| **P04** | Không có phương tiện cá nhân (phụ thuộc xe) | Nhân viên kho vận (`J01`) | 37.3 | Có | 2.500.000₫ / 12w | Lỡ lượt về → **Khả thi** | 3 → **5** | **Đạt** |
| **P05** | Chỉ làm ca ban ngày (`07:00–15:00`) | Nhân viên kho vận (`J01`) | 32.1 | Có | 2.500.000₫ / 12w | Khả thi → Khả thi | 5 → 5 | **Đạt** |
| **P06** | Làm ca đêm (`22:00–06:00` ngày tiếp theo) | Nhân viên kho vận (`J01`) | 55.5 | Có | 1.850.000₫ / 9w | Khả thi → Khả thi | 5 → 5 | **Đạt** |
| **P07** | Ngân sách học thấp (`1.000.000₫`) | Nhân viên kho vận (`J01`) | 43.8 | Có *(báo vượt ngân sách)* | 2.500.000₫ / 12w | Lỡ lượt về → **Khả thi** | 3 → **5** | **Đạt** |
| **P08** | Đã có chứng chỉ liên quan (`Nghiệp vụ kho`) | Nhân viên kho vận (`J01`) | 75.8 | Có *(0 kỹ năng thiếu)* | **0₫ / 0w** | Lỡ lượt về → **Khả thi** | 4 → **5** | **Đạt** |
| **P09** | Nhiều kỹ năng chuyển đổi (giao hàng + bán lẻ) | Nhân viên đóng gói (`J08`) | 53.3 | Có | 1.100.000₫ / 4w | Lỡ lượt về → **Khả thi** | 3 → **5** | **Đạt** |
| **P10** | Thiếu điều kiện bắt buộc (chứng chỉ xe nâng & THPT) | Nhân viên xe nâng (`J06`) | 40.1 | **Không** *(báo thiếu CC)* | 3.050.000₫ / 8w | Lỡ lượt về → **Khả thi** | 3 → **5** | **Đạt** |
| **P11** | Ngày nghỉ / không có dịch vụ xe | Nhân viên kho vận (`J01`) | 44.4 | Có | 2.500.000₫ / 12w | **Thiếu lịch → Thiếu lịch** | 0 → 0 | **Đạt** |
| **P12** | Nhập thiếu hoặc mâu thuẫn thông tin | Nhân viên kho vận (`J01`) | **0.0** | Không *(từ chối xếp hạng)* | 2.500.000₫ / 12w | **Thiếu lịch → Thiếu lịch** | 0 → 0 | **Đạt** |
| **P13_REFUSE** | Hoàn toàn thiếu dữ liệu nghề nghiệp | Nhân viên kho vận (`J01`) | **0.0** | Không *(từ chối: "Chưa đủ thông tin để phân hạng")* | 2.500.000₫ / 12w | **Thiếu lịch → Thiếu lịch** | 0 → 0 | **Đạt** |

## 4. Điểm lưu ý về độ bao phủ

- Toàn bộ bài kiểm thử trên chạy trên dữ liệu mô phỏng đã gắn nhãn rõ và môi trường cục bộ; **không thay thế** cho kiểm thử thực địa với cư dân thật, khảo sát đo lường hay đánh giá mù của chuyên gia nhân sự/đào tạo tại Long Thành.
