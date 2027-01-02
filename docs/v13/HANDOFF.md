# Tài liệu Bàn giao & Vận hành — TerraWing Đồng Nai V13 (Competition Edition)

**Đội thi:** DNTU SKYROOTS · Trường Đại học Công nghệ Đồng Nai  
**Sao lưu trước khi nâng cấp V13:** `.runtime/v13-backup/v12-working-tree.zip` (`1.966` tệp working tree V12)  
**Trạng thái:** Hoàn thiện & kiểm chứng cục bộ 100% — **chưa push GitHub, chưa deploy Vercel**.

## 1. Tóm tắt nâng cấp cốt lõi từ V12 lên V13

1. **Giữ nguyên 100% nhận diện & hiệu ứng máy bay:** `airport.tsx`, `motion.css`, `lib/motion.ts`, `globals.css` không thay đổi một dòng; giữ Light/Dark, Chữ lớn (`A+`), VI/EN.
2. **Đơn giản hóa trang chủ 5 giây:** Ưu tiên 3 hành động cho người dân (*Tìm nghề phù hợp với tôi*, *Thử nghề trước khi đăng ký học*, *Tìm việc và tạo hồ sơ*), bỏ sạch thuật ngữ kỹ thuật (*Module 1..7, RBAC, LocalStorage, hướng dẫn giám khảo*) khỏi giao diện chính.
3. **Kiến trúc Full-Stack hai chế độ thực sự (PostgreSQL + Alembic `0002` & `0003` + `/api/v13/*`):**
   - *Chế độ Trải nghiệm:* mở tức thì, cấp mã phiên cô lập 6 ký tự kèm **mã QR SVG ngoại tuyến** (`frontend/lib/qr.ts`, hạn 4 giờ) giúp **Điện thoại A ↔ Máy tính B** đồng bộ CV, đăng ký khóa học, mời phỏng vấn và số liệu quản lý thật qua PostgreSQL.
   - *Chế độ Vận hành thực tế:* xác thực cookie `HttpOnly` + phân quyền RBAC phía server (`401`/`403`), chống ghi trùng (`idempotency_key`), lịch sử trạng thái và kiểm soát đồng ý chia sẻ CV.
4. **Dữ liệu có kiểm chứng & cập nhật 2025–2026:** Cập nhật **Sở Nội vụ tỉnh Đồng Nai** (hợp nhất Sở LĐ-TB&XH từ `01/03/2025`), **Nghị quyết 1662/NQ-UBTVQH15** (`xã Long Thành`), 5 nhãn loại dữ liệu, và không dùng tin hết hạn làm tin đang tuyển.
5. **Thuật toán định hướng nghề công bằng & tối ưu khóa học:** Bỏ giới hạn `38–96%` và bỏ phạt tuổi/giới tính; tách 5 nhóm kỹ năng (người dùng xác nhận / gợi ý cho phép xác nhận hoặc bỏ / thực hành từ Thử nghề / còn thiếu / điều kiện bắt buộc); tối ưu 3 phương án khóa học (*Chi phí thấp nhất / Thời gian ngắn nhất / Lấp khoảng trống kỹ năng*).
6. **Tính năng chủ lực `/practice` (6 bài thử nghề tương tác):** Kho vận (đối chiếu bảng phiếu), Hành khách (xử lý tình huống), Suất ăn (kiểm tra khay dị ứng/chuỗi lạnh), Vệ sinh khoang (**kéo thả HTML5** + nút bàn phím/cảm ứng + soi FOD), Cảnh quan (lập kế hoạch ngân sách & giờ công), Điều phối đơn hàng (**kéo thả HTML5** + nút bàn phím theo cut-off) — lưu kết quả trực tiếp vào `/profile`.
7. **Hồ sơ kỹ năng & Kế hoạch cá nhân `/profile`:** Theo dõi tiến độ hành động tuần/tháng (giữ trạng thái qua `reload()`) và xuất **PDF A4 *"Kế hoạch chuyển nghề cá nhân của tôi"***.
8. **Một hàm tính tài chính thống nhất (`finance-engine.ts`):** Loại bỏ hoàn toàn mâu thuẫn số liệu giữa `/`, `/career`, `/finance`, `/profile`, `/demo` kể cả khi người dùng tự chỉnh giả định; so sánh 3 kịch bản (*Thận trọng / Cơ sở / Thuận lợi*).
9. **Việc làm, Shield, Bản đồ, Đối tác, Quản lý, Trợ lý, Khảo sát & `/demo` 10 bước:**
   - `/jobs`: 4 tab, phân biệt tin nội bộ vs kênh công lập ngoài hệ thống dẫn nguồn thật; đăng ký khóa học đồng bộ về PostgreSQL.
   - `/shield`: 3 mức trung thực, phủ định chính xác, phân biệt kiểm tra tên miền với URL chưa đọc, tự ẩn SĐT/email/CCCD & kiểm duyệt báo cáo cộng đồng.
   - `/map`: nền **Esri World Topo** công khai (HTTP `200`, không cần API key, không bị lỗi `403` từ OSM), vẽ đường bộ & ranh giới sân bay cục bộ `/roads.json` dự phòng ngoại tuyến, phân biệt khoảng cách đường thẳng vs ước tính đường bộ + nút chỉ đường.
   - `/partner`: chỉ đọc CV được đồng ý chia sẻ, bảng theo dõi số lượt đăng ký từng khóa học từ PostgreSQL, thông báo tuyển dụng do con người quyết định, duyệt báo cáo Shield.
   - `/governance`: tách biệt hoàn toàn *Quan sát vận hành thực tế / Phiên trải nghiệm / Mục tiêu QĐ 366*, hiển thị đủ 7 nhóm chỉ số tổng hợp (gồm số đăng ký đào tạo, lượt quan tâm theo nghề và kỹ năng thiếu phổ biến), thay tỷ lệ `78%` cứng bằng thanh trượt giả định tự chỉnh, so sánh trực tiếp Greedy vs OR-Tools CP-SAT.
   - `/sources`: bảng truy xuất nguồn 5 loại + trình nhập CSV khảo sát ẩn danh (không tạo phản hồi giả).
   - `/demo`: trình diễn 10 bước 90–120 giây dùng giao diện & PostgreSQL thật kèm mã QR SVG ở Bước 1 và thử nghề tương tác trực tiếp ở Bước 4.

## 2. Hướng dẫn tự vận hành cho 1 sinh viên

- **Khởi chạy cục bộ:** Nháy đúp `START.bat` (hoặc chạy `powershell -ExecutionPolicy Bypass -File scripts\local.ps1 start`). Mở trình duyệt tại `http://localhost:3000`.
- **Trình diễn 2 thiết bị trong cùng mạng Wi-Fi / trên cùng máy:**
  1. Mở `http://localhost:3000/jobs?tab=applications`, nhìn mã phiên trên thanh đầu trang (VD: `Phiên mẫu: TW4K8P`).
  2. Trên máy tính/tab ẩn danh thứ 2, mở `http://localhost:3000/partner?session=TW4K8P` (hoặc bấm `Phiên mẫu` → nhập mã).
  3. Nộp CV ở thiết bị 1 → mời phỏng vấn ở thiết bị 2 → bấm *Làm mới trạng thái* ở thiết bị 1 → xem số liệu tổng hợp ở `/governance?session=TW4K8P`.
- **Kiểm tra chất lượng trước khi thi:** Tắt web bằng `STOP.bat`, sau đó chạy `VERIFY.bat` để chạy tự động toàn bộ Ruff, 206 Pytest, ESLint, TypeScript, Production build, Smoke và Playwright trên DB QA riêng (`55433`).
- **Tắt dịch vụ an toàn:** Luôn dùng `STOP.bat` để tắt sạch PostgreSQL, FastAPI và Next.js mà không ảnh hưởng phần mềm khác.

## 3. Hướng dẫn triển khai Production (khi được duyệt)

1. Rà soát `git status` và commit các thay đổi sạch theo nhánh phát hành (loại trừ `.runtime/`, `test-results/`).
2. Cấp PostgreSQL có lưu trữ bền vững cho biến môi trường `DATABASE_URL` và tắt cờ `AEROLINK_DEMO=0` ở môi trường vận hành thật (`AEROLINK_SECURE=1` cho HTTPS cookie).
3. Chạy `python -m backend.db` để áp Alembic migration `0001` và `0002` trên PostgreSQL production.
4. Cấu hình `AEROLINK_ORIGINS` khớp tên miền chính thức của Frontend Vercel và `BACKEND_URL` trỏ về API production.
5. Chạy smoke test và kiểm tra `401`/`403` RBAC trên môi trường preview trước khi phát hành chính thức.
