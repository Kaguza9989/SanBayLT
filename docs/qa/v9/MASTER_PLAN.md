# TerraWing Đồng Nai V9 · Kế hoạch Tổng thể (Master Plan)

**Ngày khởi tạo:** 31/12/2026 (mốc tiếp quản từ V6 `033c554` + bộ hồ sơ V7 `COMPETITION_FINAL/`).
**Đội thi:** DNTU SKYROOTS — Trường Đại học Công nghệ Đồng Nai (4 sinh viên năm 2: 1 AI, 3 CNTT).
**Đề tài chính thức (giữ nguyên):** *TerraWing Đồng Nai – Nền tảng ứng dụng trí tuệ nhân tạo và thuật toán tối ưu hóa hỗ trợ chuyển đổi nghề nghiệp, phát triển nguồn nhân lực và kiến tạo sinh kế bền vững cho người dân vùng đô thị sân bay Long Thành.*

## 1. Mục tiêu và ranh giới an toàn

- **Tôn chỉ:** Đúng thể lệ BTC (*Student Initiatives for Dong Nai*), trung thực khoa học 100%, tinh gọn trải nghiệm hướng người dân Đồng Nai, kiểm chứng bằng bài thử tự động và ảnh chụp thực tế.
- **Bảo toàn tuyệt đối:**
  - Checkpoint Git đã tạo tại `.runtime/v9/checkpoint/repo_v6_base.bundle` (commit gốc `033c554`).
  - Không xóa hoặc reset `.runtime/pgdata`, không chạy `git reset --hard`, không sửa đổi `COMPETITION_FINAL` đã staged một cách mù quáng (chỉ đồng bộ có kiểm soát ở Giai đoạn F).
  - Không push GitHub, không deploy Vercel, không đổi tên miền, không chuyển CSDL sang dịch vụ ngoài (`Neon` chỉ là lựa chọn môi trường/model), không đăng Facebook, không gửi biểu mẫu BTC và không tự ký tên.

## 2. Lộ trình 7 giai đoạn (A → G)

| Giai đoạn | Trọng tâm triển khai | Tiêu chí xong |
|---|---|---|
| **A. Tiếp quản & Audit** | Đọc trực tiếp ảnh scan `THE_LE.pdf` (10 tr.) & `KE_HOACH_774.pdf` (7 tr.), tạo checkpoint, kiểm thử baseline, chụp ảnh BEFORE toàn bộ 12 route (desktop + mobile), quan sát công khai đối chứng. | Có `MASTER_PLAN`, `REQUIREMENTS_MATRIX`, `16_COMPETITION_COMPLIANCE`, `02_PRODUCT_AUDIT`, ảnh BEFORE. |
| **B. Tinh gọn & Dữ liệu** | Phân loại KEEP/MERGE/SIMPLIFY/MOVE/REMOVE cho toàn bộ route/widget; chuẩn hóa menu chính 4 mục (`Chọn nghề`, `Việc làm`, `Khóa học`, `Ca làm & thu nhập`) + nút Demo nổi bật; cập nhật 2 nguồn Đồng Nai mới xác minh (đề án >121 tỷ đồng & danh mục 16 tuyến xe buýt) và bổ sung bộ công cụ khảo sát + chấm AI mù trống tại `docs/field/`. | `03_FEATURE_CLEANUP`, `11_DATA_SOURCES`, bộ khảo sát trống không dữ liệu giả. |
| **C. Thuật toán & Kiểm định** | Nâng cấp tiếng Việt đời thường & phủ định trong `backend/intelligence.py`; xây dựng Opportunity Gap 9 nhóm rào cản; nâng cấp ShiftWay 24h (thanh thời gian `00:00→23:59` + ca đêm `(+1)` + bật/tắt Leaflet ODbL & 2D ngoại tuyến); tích hợp What If có tìm mức thay đổi nhỏ nhất trong tập hữu hạn + Hoàn tác/Đặt lại; nâng cấp Income Planner (thêm phí chứng chỉ, thời gian chờ việc, so sánh 2 đường tiếp tục vs chuyển nghề 12/24 tháng); viết `tests/test_shiftway_v9.py` (19 biên + Asia/Ho_Chi_Minh + CP-SAT vét cạn) & `tests/test_personas_v9.py` (12 tình huống + 1 từ chối thiếu dữ liệu). | Toàn bộ pytest mới + cũ pass 100%, không hồi quy `CONTRACT.md`. |
| **D. Giao diện, Voice & Passport** | Thiết kế lại Trang chủ gọn 5 giây hiểu ngay (slogan + CTA `Tìm nghề phù hợp` & `Trải nghiệm 90 giây` + hành trình 7 bước + giả thuyết nghiên cứu); tích hợp **Voice-to-Career** (`vi-VN` + parser tiếng Việt + 2 mẫu mô phỏng + privacy note) vào `/career` và `/demo`; nâng cấp **Passport** (lộ trình 30–60–90 ngày + mã QR SVG quét thật giải mã qua `zxingcpp` + phóng to QR trình chiếu, tuyệt đối không PII trong URL); thu gọn & bổ sung chỉ báo quy tắc 0–100 cho Shield; chuẩn hóa animation `transform`/`opacity` & `prefers-reduced-motion`. | Typecheck + ESLint + Next production build 0 lỗi. |
| **E. Demo 90s, QA & Hiệu năng** | Nâng cấp `/demo` theo 8 nhịp 0–90s + bản rút gọn 30s + thông điệp kết thúc + tự dừng khi giám khảo thao tác + không mất dữ liệu; chạy Playwright toàn diện (11 kích thước màn hình gồm `320px`→`1920px`, máy chiếu `1366×768` & `1920×1080`, sáng/tối/chữ lớn/bàn phím/QR/voice fallback/offline/API error), chụp ảnh AFTER và đo Lighthouse 3 lượt. | Playwright pass, ảnh BEFORE/AFTER đầy đủ, số liệu Lighthouse thật. |
| **F. Đồng bộ COMPETITION_FINAL** | Cập nhật có kiểm soát `BAT_DAU_TU_DAY.docx/.pdf`, tạo bổ sung `TOM_TAT_SANG_KIEN_1_TRANG.docx/.pdf`, đồng bộ số liệu V9 (121 tỷ, 16 tuyến, Voice, Opportunity Gap, ShiftWay 24h, 12 tình huống) vào thuyết minh/phụ lục/slide/kịch bản/100 câu phản biện và kiểm chứng trực quan từng PDF/PPTX. | Toàn bộ tệp PDF/DOCX/PPTX sạch lỗi font, đúng số trang quy định (≤10 tr. thuyết minh). |
| **G. Tự phản biện & Bàn giao** | Đánh giá độc lập theo 11 góc nhìn, lập danh sách ≥20 rủi ro thực tế có căn cứ (P0–P3), tự sửa hết lỗi kỹ thuật P0/P1 khả thi, hoàn thiện đủ bộ báo cáo `docs/qa/v9/`, khởi động lại web local và xác minh sống. | Toàn bộ cổng nghiệm thu P0 xanh 100%, bàn giao trung thực. |
