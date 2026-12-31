# Nhật ký Thực hiện · TerraWing Đồng Nai V4.6

**Ngày thực hiện:** 31/12/2026<br>
**Mốc đầu vào:** Cây làm việc V4.5 trên nhánh `main` (HEAD `909426a`, chưa commit).

## Giai đoạn 1 · Tiếp quản, sao lưu và đối chứng V4.5
- Đọc toàn bộ `AGENTS.md`, `README.md`, `PROGRESS.md`, `CONTRACT.md`, `frontend/AGENTS.md`, `docs/qa/v4.5/*` và các skill chọn lọc trong `.agents/skills`.
- Sao lưu 1.022 tệp chưa commit vào `.runtime/v46/backup-v45-before.zip` (kiểm tra CRC `bad=None`).
- Chụp 28 ảnh trạng thái ban đầu trên bản cục bộ đang chạy (`docs/qa/v4.6/before/`), mở trực tiếp từng ảnh đánh giá độc lập — phát hiện 7 nhóm vấn đề lớn (4 khung trống ở thẻ *Khám phá*, bản đồ ShiftWay chói sáng ở chế độ tối, thiếu biểu đồ dòng tiền & phân rã rào cản, chưa có câu chuyện 8 chặng, thiếu nút Máy chiếu độc lập, `/career` mobile Lighthouse 89).

## Giai đoạn 2 · Chuẩn hóa Design System & Art Direction
- Cập nhật hệ token màu, chữ, lưới, độ nổi, chuyển động và bảng màu 6 sắc biểu đồ tại `frontend/app/globals.css`, `frontend/app/layout.tsx`, `frontend/components/shell.tsx`.
- Bổ sung lối vào **ShiftWay** trực tiếp trên thanh điều hướng chính và hiệu ứng nền kính mờ có phương án dự phòng `prefers-reduced-transparency`.

## Giai đoạn 3 · Nâng cấp Hero & Câu chuyện cuộn 8 chặng (`/`)
- Nâng cấp `frontend/components/airport.tsx` thêm lớp ruộng bậc thang Đồng Nai nối đường băng vào đường bay (giữ nguyên toàn bộ selector kiểm thử chuyển động `.jet`, `.sky-line`, `.waypoint`).
- Xây dựng `frontend/components/story.tsx` & `story.module.css` kể đủ 8 chặng `01 → 08` với số liệu trung thực từ `research/results45` & `policy_v3`, mục lục nhảy nhanh và thanh tiến độ cuộn không khóa cuộn.
- Nâng cấp `frontend/app/page.tsx`: 2 CTA chính rõ ràng, dải 3 chỉ số minh bạch, thay 4 thẻ ảnh lỗi bằng 7 thẻ hệ sinh thái dùng huy hiệu vector sắc nét.

## Giai đoạn 4 · Nâng cấp ShiftWay, Biểu đồ dữ liệu & Liên thông sản phẩm
- Nâng cấp `frontend/components/transit.tsx` & `transition.module.css`: sơ đồ hành lang hai chế độ màu, nhãn thời gian trực tiếp tại từng điểm dừng, thanh dòng thời gian ca (`ShiftBar`), thẻ so sánh Trước/Sau `A ↔ D`, 3 tình huống thử nhanh cho giám khảo, biểu đồ so sánh 3 thuật toán & biểu đồ nguyên nhân chưa tiếp cận (`excluded`) trong *Policy Lab*.
- Nâng cấp `frontend/components/planner.tsx`: bổ sung biểu đồ SVG dòng tiền tích lũy 12 tháng + mốc hòa vốn (90%/100%/110%) và thanh cơ cấu chi phí chuyển nghề.
- Nâng cấp `frontend/components/transition.tsx`, `career.tsx`, `career-compare.tsx`, `app/career/page.tsx`, `app/sources/center.tsx`, `app/dashboard/page.tsx`, `components/geomap.tsx`, `components/listings.tsx`, `components/simulation.tsx`: thêm biểu đồ đóng góp điểm tại `/career`, nối hồ sơ `/career` → `/shiftway` qua `sessionStorage` (không đụng `/demo`), tải lười `SkillGraph`/`CareerCompare`/`GeoMap`, dự phòng SVG khi tắt Canvas/WebGL.

## Giai đoạn 5 · Hoàn thiện Chế độ Trình diễn 90 giây (`/demo`)
- Nâng cấp `frontend/app/demo/page.tsx`, `demo.module.css`, `transition.tsx`: khung khởi động 90 giây rõ 6 nhịp, nút **Máy chiếu** độc lập (`P`), phím tắt `←/→/Space/1–6/R/F/P`, thanh tiến độ 90 giây, chế độ *Thao tác trực tiếp* tự tạm dừng khi giám khảo kéo slider và giữ nguyên dữ liệu khi chuyển bước.

## Giai đoạn 6 · Kiểm thử, Sửa lỗi phát hiện & Tối ưu tới 100/100
- Vòng kiểm 1: Ruff & Pytest 96/96 đạt; ESLint sửa xong 1 lỗi `set-state-in-effect`; Playwright đạt 44/46 (phát hiện 2 lỗi tương phản chế độ tối trên thanh timeline mới); Lighthouse đạt 100 trên `/demo`, `/shiftway`, `/sources`, 96 trên `/career` (CLS 0,116) và 85 trên `/` (lỗi hydration React #418).
- Vòng kiểm trực quan: phát hiện và sửa 4 lỗi thị giác (biểu tượng check phóng to ở Chương 03, `.features` ẩn vì `content-visibility: auto`, nhãn hòa vốn trùng đường vẽ, chữ `Lớp nghề` chạm mép pill).
- Vòng kiểm cuối sau khi sửa triệt để:
  - Ruff: **0 lỗi**, Pytest: **96/96**, ESLint: **0 lỗi/0 cảnh báo**, TypeScript: **0 lỗi**, Build: **16/16**, Smoke: **OK**.
  - Playwright: **46/46 đạt** (gồm 43 bài V4.5 + 3 bài `v46-design.spec.ts`).
  - Responsive 8 cỡ × 2 màu: **96/96 đạt**, 0 tràn ngang, 0 lỗi console.
  - Lighthouse 13.9.1: **30/30 lượt đạt 100/100/100/100** trên cả Mobile & Desktop cho `/`, `/demo`, `/shiftway`, `/career`, `/sources`.
  - Quay và kiểm tra video `docs/qa/v4.6/TerraWing-V4.6-Demo.mp4` (H.264 1440×900, 23,8 s).
