# Bàn giao TerraWing Đồng Nai · V4.6 Design Excellence

**Ngày bàn giao:** 31/12/2026<br>
**Đội thi:** DNTU SKYROOTS · Trường Đại học Công nghệ Đồng Nai<br>
**Slogan:** *From Fields to Flight · Từ cánh đồng đến cánh bay.*

## 1. Trạng thái kho mã & An toàn dữ liệu

- **Sao lưu trước khi sửa:** 1.022 tệp thay đổi chưa commit của bản V4.5 đã được sao lưu có kiểm tra CRC (`bad=None`) tại `.runtime/v46/backup-v45-before.zip` (72,5 MB).
- **Bảo toàn tuyệt đối:**
  - Không thay đổi thuật toán nghiên cứu (`backend/shiftway.py`, `backend/intelligence.py`, `research/`), không thay đổi lược đồ CSDL, không thay đổi hợp đồng API.
  - Giữ nguyên cụm PostgreSQL chính `.runtime/pgdata` (cổng 55432) và mật khẩu cục bộ `.runtime/pgpass`.
  - Không commit, không push GitHub, không deploy Vercel, không ghi đè bản công khai và không dùng dịch vụ trả phí.

## 2. Cách mở và trình diễn trên máy cục bộ

1. Tại thư mục gốc `C:\SanBayLT`, nhấp đúp **`START.bat`** (hoặc chạy `.\START.bat` trong PowerShell).
2. Chờ thông báo `TerraWing ready at http://localhost:3000 | http://localhost:3000/demo`.
3. Các đường dẫn trọng tâm khi trình diễn trước hội đồng:
   - **Trang chủ & Câu chuyện 8 chặng:** `http://localhost:3000`
   - **Trình diễn 90 giây & Máy chiếu:** `http://localhost:3000/demo` → nhấn **Phát hành trình 90 giây** (phím `P` bật/tắt chế độ Máy chiếu chữ lớn tương phản cao, `F` toàn màn hình, `←/→` hoặc `1–6` đổi bước, `Space` phát/tạm dừng, `R` từ đầu; giám khảo có thể kéo trực tiếp thanh trượt mà không mất dữ liệu).
   - **Trọng tâm thị giác ShiftWay & Policy Lab:** `http://localhost:3000/shiftway` (kéo thanh trượt *Dời giờ học*, *Dời xe về sau ca*, thử nhanh 3 tình huống ca chiều/ca đêm, xem so sánh Trước/Sau `A ↔ D`, biểu đồ hoàn vốn 12 tháng tại *Thu nhập* và biểu đồ thuật toán/rào cản tại *Policy Lab*).
   - **Tư vấn nghề với AI & Đồ thị kỹ năng:** `http://localhost:3000/career` (kết quả tự nối sang `/shiftway` để dùng cùng một hồ sơ).
   - **Trung tâm minh chứng:** `http://localhost:3000/sources#proof`
4. Khi kết thúc, nhấp đúp **`STOP.bat`** để dừng đúng dịch vụ của dự án (không tắt các tiến trình Node/Python khác trên máy).

## 3. Bộ tài liệu bàn giao V4.6 (`docs/qa/v4.6/`)

- [DESIGN_AUDIT.md](DESIGN_AUDIT.md) — Đánh giá thiết kế độc lập từ 6 góc nhìn chuyên môn.
- [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) — Hệ thống token màu, chữ, lưới, biểu đồ, chuyển động và danh sách skill áp dụng.
- [BEFORE_AFTER.md](BEFORE_AFTER.md) — Đối chiếu chi tiết Trước (V4.5) & Sau (V4.6).
- [PERFORMANCE_REPORT.md](PERFORMANCE_REPORT.md) — Kết quả 30 lượt đo Lighthouse 13.9.1 và phân tích tối ưu.
- [ACCESSIBILITY_REPORT.md](ACCESSIBILITY_REPORT.md) — Kết quả kiểm tra WCAG 2.1 AA, 8 độ rộng màn hình, bàn phím, reduced motion và dự phòng không WebGL.
- [TEST_REPORT.md](TEST_REPORT.md) — Kết quả Ruff, 96 Pytest, ESLint, TypeScript, Next build, smoke và 46 Playwright.
- [PROGRESS.md](PROGRESS.md) — Nhật ký thực hiện chi tiết theo từng giai đoạn V4.6.
- [compare.html](compare.html) — Trang xem đối chiếu ảnh chụp trước (`before/`) và sau (`after/`).
- [TerraWing-V4.6-Demo.mp4](TerraWing-V4.6-Demo.mp4) — Video ghi màn hình thực tế bản V4.6 (1440×900, H.264, 23,8 s).

## 4. Việc cần đội thi tiếp tục thực hiện ngoài phần mềm

- Thực hiện khảo sát người dân thực địa (dùng bộ phiếu tại `docs/field/`), xin xác nhận lịch xe và điều kiện tuyển/học thực tế từ các cơ sở tại Long Thành – Đồng Nai.
- Thử nghiệm trực tiếp trên điện thoại vật lý (iOS Safari, Android Chrome) và máy chiếu thực tế tại phòng thi.
- Hoàn tất biểu mẫu dự thi chính thức của Ban Tổ chức *Student Initiatives for Dong Nai* trước khi nộp.
