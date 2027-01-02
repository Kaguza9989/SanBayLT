# TerraWing Đồng Nai V13 — Competition Edition Plan

**Đội thi:** DNTU SKYROOTS · Trường Đại học Công nghệ Đồng Nai  
**Nền tảng:** Working tree V12 tại `C:\SanBayLT` (sao lưu trước khi sửa tại `.runtime/v13-backup/v12-working-tree.zip`, giữ nguyên `.runtime/pgdata`, `airport.tsx`, `motion.css`, `lib/motion.ts`).

## Kiến trúc & 7 Giai đoạn Triển khai

1. **Giai đoạn 1 — Bảo vệ nền tảng & Kiểm chứng dữ liệu thực tế Đồng Nai:**
   - Sao lưu working tree V12 (modified + untracked) không dùng `git reset`/`git clean`.
   - Đối chiếu nguồn chính thức `.gov.vn`:
     - Hợp nhất Sở LĐ-TB&XH vào **Sở Nội vụ tỉnh Đồng Nai** (hiệu lực `01/03/2025`, phối hợp **Sở Giáo dục và Đào tạo** về mạng lưới GDNN).
     - **Nghị quyết 1662/NQ-UBTVQH15** (`16/06/2025`, hiệu lực `01/07/2025`): thị trấn Long Thành, xã Lộc An, xã Bình Sơn, xã Long An sắp xếp thành **xã Long Thành**.
     - **QĐ 366/QĐ-UBND** (`07/02/2025`), **QĐ 12/2024/QĐ-TTg** (`01/08/2024`), **QĐ 46/2015/QĐ-TTg**, **NĐ 27/2016/NĐ-CP & 61/2015/NĐ-CP**.
   - Ghi nhận trạng thái trung thực khảo sát `https://forms.gle/Kmvwy9Giiq8DvqGb9` (chưa có tệp phản hồi đã xác minh trong kho; cung cấp trình nhập CSV ẩn danh + tài liệu khảo sát thực địa 4 nhóm).

2. **Giai đoạn 2 — Full-Stack Hai Chế Độ (Backend PostgreSQL + API + Migration `0002`):**
   - Thêm Alembic migration `0002_v13_workspace.py` tạo 4 bảng mới trên PostgreSQL/SQLite: `v13_demo_sessions` (mã phiên 6 ký tự + hạn hết hạn + cách ly dữ liệu), `v13_applications` (chứa `idempotency_key` chống ghi trùng, `shared_with_employer`, `status_history` JSON), `v13_partner_posts` (tin/khóa học qua kiểm duyệt Shield) và `v13_scam_reports` (mặc định `pending_moderation`, tự ẩn SĐT/email/CCCD).
   - Router mới `backend/v13.py` gắn vào `/api/v13/*` hỗ trợ đầy đủ cả **Chế độ Trải nghiệm (Demo Session đa thiết bị theo mã/QR hết hạn)** và **Chế độ Vận hành thực tế (Xác thực cookie + phân quyền RBAC phía server `401`/`403`, không cấp quyền thật từ nút đổi vai frontend)**.
   - Viết bộ kiểm thử pytest mới `tests/test_v13_api.py` (chế độ vận hành RBAC, đồng bộ đa phiên, chống ghi trùng, ẩn PII báo cáo cộng đồng, bộ giải tối ưu hóa).

3. **Giai đoạn 3 — Nâng cấp Lõi Dữ Liệu, Tài Chính Thống Nhất, Định Hướng Nghề Công Bằng & Shield:**
   - Chuẩn hóa siêu dữ liệu truy xuất nguồn (`sourceUrl`, `publisher`, `publishedAt`, `checkedAt`, `expiresAt`, `region`, `verificationStatus`, `dataType`: `verified | reference | estimate | simulated | expired`) trong `frontend/lib/data/dongnai-ecosystem.ts`.
   - **Một hàm tính tài chính duy nhất** (`frontend/lib/engines/finance-engine.ts`) dùng chung cho `/`, `/career`, `/finance`, `/profile` (xóa hoàn toàn mâu thuẫn 800k vs 1,45 triệu ₫); cho phép sửa mọi giả định (lương hiện tại, lương dự kiến, tiết kiệm, tháng học, tháng tìm việc, tỷ lệ thu nhập giữ lại khi học, mức hỗ trợ, chi phí hồ sơ theo từng nghề, chi phí phát sinh) + 3 kịch bản *Thận trọng / Cơ sở / Thuận lợi*.
   - **Thuật toán định hướng nghề minh bạch & công bằng** (`frontend/lib/engines/career-engine.ts`): bỏ giới hạn tùy ý `38–96%`, bỏ trừ điểm theo tuổi/giới tính, tách 5 nhóm kỹ năng (`xác nhận / AI gợi ý cho phép xác nhận hoặc bỏ / thực hành từ Thử nghề / còn thiếu / điều kiện bắt buộc có nguồn`), tối ưu 3 phương án khóa học (*Chi phí thấp nhất / Thời gian ngắn nhất / Tận dụng kỹ năng nhiều nhất*) và giải thích trung thực khi không khả thi.
   - **TerraWing Shield** (`frontend/lib/engines/shield-engine.ts` + `backend/shield.py`): 3 mức trung thực (*Chưa phát hiện dấu hiệu nổi bật / Cần xác minh / Rủi ro cao*), phân biệt kiểm tra tên miền với nội dung URL chưa đọc, xử lý phủ định chặt chẽ, ẩn PII và kiểm duyệt báo cáo cộng đồng trước công khai.

4. **Giai đoạn 4 — Tính Năng Chủ Lực `/practice` (6 Bài Thử Nghề Tương Tác) & `/profile` (Kế Hoạch Chuyển Nghề PDF A4):**
   - `/practice`: 6 bài thử tương tác 60–120s không chỉ trắc nghiệm ABCD (đối chiếu phiếu kho, xử lý tình huống hành khách, kiểm tra khay suất ăn, sắp xếp quy trình vệ sinh & phát hiện FOD, lập kế hoạch nguồn lực cảnh quan, điều phối thứ tự đơn hàng), thao tác được bằng cả bàn phím lẫn cảm ứng, hỗ trợ bộ dữ liệu thay thế, lưu kết quả vào hồ sơ cá nhân.
   - `/profile`: Tổng hợp toàn bộ kỹ năng, kết quả thử nghề, khoảng trống, khóa học, kế hoạch hành động tuần/tháng có đánh dấu tiến độ, tài chính thống nhất, trạng thái ứng tuyển (kèm lịch sử đổi trạng thái) và xuất PDF A4 *"Kế hoạch chuyển nghề cá nhân của tôi"*.

5. **Giai đoạn 5 — Tinh Gọn Trang Chủ 5 Giây & Hoàn Thiện Tất Cả Các Trang + `/demo`:**
   - Trang chủ `/` bỏ sạch thuật ngữ kỹ thuật (*Module 1..7, RBAC, LocalStorage, Hướng dẫn giám khảo*), ưu tiên 3 hành động (*Tìm nghề phù hợp với tôi*, *Thử nghề trước khi đăng ký học*, *Tìm việc và tạo hồ sơ*), giữ nguyên 100% hero máy bay và 4 nhóm đối tượng nhanh.
   - Nâng cấp `/jobs` (4 tab *Việc làm / Khóa học / Đã lưu / Hồ sơ ứng tuyển*, tách rõ tin nội bộ vs tin ngoài dẫn nguồn thật), `/map` (phân biệt khoảng cách đường thẳng vs ước tính đường bộ + nút chỉ đường + danh sách ngoại tuyến), `/partner` (quản lý tin/khóa học/CV có đồng ý chia sẻ + thông báo quyết định tuyển dụng thuộc về con người), `/governance` (tách biệt số liệu *Quan sát thực tế / Phiên Demo / Mô phỏng*, tham số tỷ lệ việc làm tự chỉnh thay cho 78% cứng, so sánh Greedy vs OR-Tools CP-SAT), `/sources` (bảng tra cứu nguồn trực quan + nhập CSV khảo sát ẩn danh), Trợ lý AI dùng ngữ cảnh người dùng có kiểm soát, và `/demo` (trình diễn 10 bước 90–120s dùng giao diện & dữ liệu thật + QR/mã phiên đa thiết bị).

6. **Giai đoạn 6 — Thực Nghiệm Thuật Toán & Kiểm Thử Toàn Diện:**
   - Script `research/v13_validation.py` đánh giá định lượng & phân tích độ nhạy → `docs/v13/ALGORITHM_VALIDATION.md`.
   - Chạy trọn bộ Ruff, Pytest (cũ + mới), ESLint, TypeScript, Next.js build, `smoke.py`, và Playwright E2E gồm **2 browser context độc lập** (Điện thoại A ↔ Máy tính B qua PostgreSQL), RBAC `401`/`403`, 7 cỡ màn hình (`360–1920px`), Light/Dark/Large Text/VI-EN, bàn phím, xuất PDF A4, kiểm tra trực quan ảnh chụp.

7. **Giai đoạn 7 — Hoàn Tất Bàn Giao & Khởi Chạy Local:**
   - Hoàn thiện đầy đủ 7 tài liệu `docs/v13/`, cập nhật `PROGRESS.md`, giữ máy chủ cục bộ chạy tại `http://localhost:3000`.
