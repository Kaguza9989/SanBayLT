# Bàn giao TerraWing Đồng Nai · V12 Full-Stack Ecosystem Rebuild

**Đội thi:** DNTU SKYROOTS · Trường Đại học Công nghệ Đồng Nai  
**Sản phẩm:** TerraWing Đồng Nai — *Từ cánh đồng đến cánh bay / From Fields to Flight*  
**Mốc sao lưu Git trước khi sửa:** `.runtime/v12-rebuild/v11-pre-rebuild.bundle` (từ commit `1166125`, đã xác minh `git bundle verify`)  
**Trạng thái phát hành:** Hoàn thiện & kiểm chứng cục bộ 100% — **chưa push GitHub, chưa deploy Vercel** (chờ duyệt).

---

## 1. Kiến trúc & Điểm giữ nguyên 100%

- **Giữ nguyên 0 dòng sửa đổi:**
  - `frontend/components/airport.tsx` (hiệu ứng máy bay, đường bay cong SVG có chấm cam phát sáng, cánh đồng nối đường băng).
  - `frontend/app/motion.css`, `frontend/app/globals.css`, `frontend/public/terminal.webp`, `frontend/public/roads.json`.
  - Toàn bộ `backend/` (FastAPI, AI ngữ nghĩa MiniLM/LSA `/api/demo/match`, OR-Tools CP-SAT `/api/simulate`, `backend/shield.py`), `deploy/`, `research/`, `tests/` (`203/203 pytest`) và cơ sở dữ liệu cục bộ `.runtime/pgdata` (PostgreSQL `55432`).
- **Mở 100% không chặn đăng nhập (Chế độ Demo):**
  - Thanh **Chuyển vai nhanh (1 chạm)** trên header giữa 3 vai trò: *(1) Người dân / Ứng viên*, *(2) Doanh nghiệp & Trường nghề* (`/partner`), *(3) Cơ quan Quản lý — Sở LĐ-TB&XH* (`/governance`) — không cần mật khẩu, kèm nhãn cảnh báo không nhập dữ liệu cá nhân thật và nút *Đặt lại mẫu*.
  - Giữ đầy đủ chế độ **Sáng/Tối**, nút **Chữ lớn (`A+`)** 1 chạm trực tiếp trên header và chuyển đổi **VI / EN**.

## 2. Các thành phần cũ đã xóa sổ

- Đã gỡ bỏ hoàn toàn khỏi giao diện và định tuyến: `/shiftway`, `/simulation`, `/dashboard`, `/workspace`, `/demo`, Policy Lab 12 hồ sơ giả lập, bảng 9 rào cản, toàn bộ logic xe buýt / dời giờ xe `+5p/+10p/+15p/+30p`, chia ca chiều/đêm, 5 ghế/chuyến, "Nghỉ 824 phút", Kịch bản `A ↔ D` và `frontend/app/loading.tsx` (skeleton kéo dài).
- Đã chuyển `/courses` thành chuyển hướng gọn về `/jobs?tab=courses` và bỏ `/sources` khỏi thanh menu chính (chỉ giữ liên kết phụ ở Footer và bên trong Modal Minh bạch).

## 3. Hệ sinh thái 7 Module thực tế & Đồng bộ `localStorage` (`terrawing_v12_state`)

1. **Trang chủ (`/`):** Giữ nguyên Hero máy bay + khối *Bắt đầu nhanh trong 60 giây* (4 nhóm đối tượng tự điền hồ sơ mẫu & xem ngay Top 2 nghề) + số liệu tổng quan theo QĐ `366/QĐ-UBND` & đồng bộ trực tiếp + lưới lối tắt 7 module.
2. **Module 1 — Định hướng nghề AI & Lộ trình 3 tháng (`/career`):** Form 3 bước (nghề cũ/tuổi/khu vực → 12 kỹ năng đời thường → ngân sách/thời gian rảnh), trả về Top 3 nghề thực tế quanh sân bay kèm điều kiện bắt buộc (*Phiếu Lý lịch tư pháp số 2*, sức khỏe, chứng chỉ), lộ trình Tháng 1 → Tháng 3, nút lưu hồ sơ cá nhân và nút đối chiếu AI ngữ nghĩa Backend (`MiniLM đa ngôn ngữ · ONNX`).
3. **Module 2 — Tính hoàn vốn & Chính sách Tái định cư (`/finance`):** 3 thẻ KPI lớn (*Tiền tự chi*, *Số tháng hoàn vốn*, *Thu nhập tăng thêm sau 2 năm*), biểu đồ đường Recharts 24 tháng, bảng tra cứu 5 diện chính sách Đồng Nai (`QĐ 12/2024/QĐ-TTg`, `QĐ 46/2015/QĐ-TTg`, `QĐ 366/QĐ-UBND`, và mặc định **`6.000.000 ₫`** có ô tự chỉnh cho **Bộ đội xuất ngũ** theo `NĐ 27/2016/NĐ-CP & 61/2015/NĐ-CP`).
4. **Module 3 — Việc làm, Khóa học, Tạo CV 1 chạm & Theo dõi ứng tuyển (`/jobs`):** Lọc 6 khu vực Đồng Nai chỉ hiển thị **km & phút đi xe máy**, gắn 1–2 khóa ngắn hạn tại 4 cơ sở thực tế (*LILAMA 2, CĐ Cơ giới & Thủy lợi VCMI, ĐH Công nghệ Đồng Nai DNTU, Trung tâm DVVL Đồng Nai*), form *Tạo CV 5 dòng* + xem trước/in PDF khổ A4 (`@media print`) + nút nộp hồ sơ đồng bộ trực tiếp sang `/partner` và tab *Hồ sơ của tôi*.
5. **Module 4 — TerraWing Shield (`/shield`):** 3 tin mẫu kiểm tra 1 chạm (*Lừa đảo cọc suất*, *Đáng ngờ*, *Chính thống*), chấm điểm rủi ro 3 mức, **tô đỏ trực tiếp từng cụm từ bẫy** trong đoạn văn gốc, danh sách kênh tuyển dụng chính thống Đồng Nai và bảng *Báo cáo tin lừa đảo cộng đồng* lưu `localStorage`.
6. **Module 5 — Bản đồ Sinh kế Long Thành (`/map`):** Sửa triệt để lỗi trắng trang Leaflet (`next/dynamic` `ssr: false`, mở CSP `tile.openstreetmap.org`, `invalidateSize()` + `ResizeObserver`, lớp đường bộ dự phòng `/roads.json` ODbL), 3 lớp điểm bật/tắt, chọn điểm xuất phát tính km & phút xe máy kèm danh sách đồng bộ.
7. **Module 6 — Cổng Doanh nghiệp & Trường nghề (`/partner`):** Xem CV vừa nộp từ `/jobs` và đổi trạng thái (*Đã xem / Mời phỏng vấn / Đã nhận*) đồng bộ ngược về người dân; đăng tin tuyển dụng hoặc khóa học mới tự động kiểm duyệt qua Khiên TerraWing Shield trước khi lên `/jobs`.
8. **Module 7 — Cổng Cơ quan Quản lý — Sở LĐ-TB&XH (`/governance`):** 4 KPI trực tiếp, biểu đồ cột nhu cầu nhân lực theo nhóm ngành, bảng tiến độ khu vực tái định cư, thanh trượt mô phỏng phân bổ ngân sách cho **100 – 5.000 lao động** (kèm đối chiếu bộ giải toán học **OR-Tools CP-SAT** `/api/simulate`) và xuất báo cáo **CSV (UTF-8 Excel)** / **In PDF A4**.
9. **Tiện ích toàn trang:** Nút nổi **TerraWing Assistant** (4 câu hỏi gợi ý 1 chạm + quét nhanh tin tuyển dụng) và Modal **Minh bạch Công nghệ, AI, Nguồn dữ liệu & Ma trận phân quyền RBAC** ở Footer.

## 4. Bằng chứng Kiểm chứng thực tế (`scripts/verify.ps1`)

- `ruff check backend tests research scripts deploy`: **0 lỗi**
- `pytest -q tests`: **203/203 đạt**
- `npm run lint --prefix frontend`: **0 lỗi, 0 cảnh báo**
- `npm run typecheck --prefix frontend`: **0 lỗi**
- `npm run build --prefix frontend` (Next.js 16.5.3 Turbopack): **15/15 route tĩnh sạch**
- `scripts/smoke.py`: **200 OK** trên toàn bộ 9 trang + `/api/health`, `/api/catalog?demo=true`, `/api/demo/match` (`MiniLM đa ngôn ngữ · ONNX`), `/api/simulate` (`OPTIMAL`)
- Playwright E2E (`frontend/tests/v12-ecosystem.spec.ts`): **5/5 nhóm kiểm thử đạt** (kiểm chứng đầy đủ luồng đồng bộ 3 vai trò, Shield chặn tin giả, Leaflet hiển thị tile thật, Mobile `390px` & Desktop `1366px` `0` tràn ngang, `0` lỗi console)
- Ảnh chụp kiểm tra trực quan Sáng & Tối lưu tại `docs/qa/v12/screenshots/`.

## 5. Giới hạn & Lưu ý trung thực

- Khung lương, tin tuyển dụng mẫu, hồ sơ CV mẫu và phân bổ nhóm ngành theo đề án trên bản demo đều được gắn nhãn *Minh họa*; văn bản chính sách (`QĐ 366/QĐ-UBND`, `QĐ 12/2024/QĐ-TTg`, `QĐ 46/2015/QĐ-TTg`, `NĐ 27/2016/NĐ-CP & 61/2015/NĐ-CP`), 4 cơ sở đào tạo và các tên miền chính thống đều đã được kiểm chứng.
- Chế độ chuyển vai 1 chạm không mật khẩu và lưu `localStorage` chỉ phục vụ trình diễn cục bộ / demo hội đồng; triển khai thực tế sử dụng phân quyền xác thực trên backend PostgreSQL.
