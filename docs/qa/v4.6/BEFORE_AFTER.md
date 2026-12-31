# So sánh Trước & Sau · V4.5 → V4.6

**Ảnh đối chứng trực tiếp:**<br>
- Trước nâng cấp (V4.5): `docs/qa/v4.6/before/` (28 ảnh PNG)<br>
- Sau nâng cấp (V4.6): `docs/qa/v4.6/after/` (27 ảnh PNG + 4 ảnh trạng thái ShiftWay Planner/Policy & Demo Projector/Step 5)<br>
- Trình xem song song: `docs/qa/v4.6/compare.html`<br>
- Video demo H.264 1440×900: `docs/qa/v4.6/TerraWing-V4.6-Demo.mp4`

## 1. Thay đổi nổi bật theo từng phân hệ

| Phân hệ | Trước (V4.5) | Sau (V4.6) | Bằng chứng ảnh |
|---|---|---|---|
| **Ngôn ngữ hình ảnh & Thanh điều hướng** | Nền xanh băng `#f3f7fc`, nút xanh dương điện tử; ShiftWay ẩn trong menu *Khám phá*. | Bảng màu nguyên bản Cánh đồng (`#0a7256`) – Bầu trời (`#0a56c2`) – Tín hiệu (`#ea6c15`) trên nền phù sa `#f6f7f2` và tối buồng lái `#07131f`; thanh điều hướng kính mờ nhẹ có lối vào **ShiftWay** trực tiếp. | `before/home-1440-light.png` → `after/home-1440-light.png` |
| **Hero & Câu chuyện cuộn 8 chặng (`/`)** | Chỉ có hero sân bay + dải 5 điểm dừng; 4 thẻ *Khám phá TerraWing* bị trống ảnh trên đầu tải. | Hero bổ sung dải ruộng bậc thang dẫn ra đường băng, 2 nút hành động rõ (*Khám phá lộ trình chuyển nghề*, *Xem demo 90 giây*), dải 3 thông tin minh bạch, hành trình kể chuyện 8 chặng (`01` → `08`) và 7 thẻ hệ sinh thái với huy hiệu vector sắc nét ở cả hai chế độ màu. | `after/home-1440-light.png`, `after/home-1440-dark.png`, `after/home-390-light.png` |
| **ShiftWay Visual Experience (`/shiftway`)** | Sơ đồ SVG phẳng, nền sáng cố định (chói mắt ở chế độ tối), thiếu thanh thời gian ca và thiếu thẻ so sánh Trước/Sau A↔D. | Sơ đồ hành lang thích ứng cả sáng/tối (ruộng Lộc An – Bình Sơn, đường băng kép Long Thành, nhãn giờ động tại từng điểm đón/đổi xe, cảnh báo đỏ khi lỡ chuyến), thanh dòng thời gian ca (`ShiftBar`), thẻ so sánh **TRƯỚC (A) ↔ SAU (D)** và 3 nút thử nhanh cho giám khảo. | `before/shiftway-1440-dark.png` → `after/shiftway-1440-dark.png`, `after/shiftway-1440-light.png` |
| **Income Planner & Policy Lab** | Thu nhập chỉ có bảng số; Policy Lab liệt kê nguyên nhân bị loại dạng dòng văn bản. | Bổ sung biểu đồ SVG dòng tiền tích lũy 12 tháng + mốc hòa vốn (`Hòa vốn Th.3`) cho 3 kịch bản 90%/100%/110%, thanh cơ cấu chi phí, biểu đồ so sánh 3 thuật toán (FIFO / Chi phí thấp / CP-SAT) và biểu đồ phân rã nguyên nhân chưa tiếp cận (`excluded`). | `after/shiftway-planner-1440-light.png`, `after/shiftway-policy-1440-dark.png` |
| **Tư vấn nghề với AI (`/career`)** | Thiếu khung quy trình 3 bước đầu trang, trọng số điểm giấu trong bảng đóng, tải tĩnh `SkillGraph`/`CareerCompare` khiến di động đạt 89/100 (LCP 3,771 s). | Thêm quy trình 3 bước dễ hiểu cho người dân, biểu đồ đóng góp điểm phù hợp trực quan, thanh so sánh trong *So sánh nghề*, nối hồ sơ sang `/shiftway`, tải động đồ thị → đưa di động lên **100/100** (LCP 0,904 s). | `before/career-1440-light.png` → `after/career-1440-light.png` |
| **Chế độ trình diễn (`/demo`)** | Nút phát 90 giây tách rời; chế độ máy chiếu chỉ mở khi vào toàn màn hình. | Khung điều phối 90 giây rõ 6 nhịp, nút **Máy chiếu** độc lập (phím `P`) chữ lớn tương phản cao, thanh tiến độ 90 giây, phím tắt `←/→/Space/1–6/R/F/P`, tự động chuyển *Thao tác trực tiếp* và giữ nguyên thông số đã kéo khi chuyển bước. | `before/demo-1440-light.png` → `after/demo-projector-1440-light.png`, `after/demo-story-step5-1440-light.png` |
| **Trung tâm minh chứng (`/sources`) & Dashboard** | Danh sách nguồn xếp dọc đơn điệu; bảng thiếu kỹ năng trên dashboard chưa có thanh tỷ lệ. | Sắp xếp thành lưới thẻ minh chứng + chỉ số thí nghiệm 30 seed nổi bật (30,70 → 36,00 suất); đồng bộ bảng màu biểu đồ trên `/dashboard` và bổ sung thanh trực quan tỷ lệ thiếu hụt kỹ năng. | `before/sources-1440-light.png` → `after/sources-1440-light.png` |

## 2. Đối chiếu định lượng V4.5 vs V4.6

| Chỉ số | V4.5 (ghi nhận trước đó) | V4.6 (đo thực tế trên QA) | Chênh lệch |
|---|---:|---:|---:|
| Lighthouse Di động `/` | 100 (LCP 1,654 s) | **100 (LCP 1,056 s)** | Giảm 0,598 s LCP |
| Lighthouse Di động `/career` | 89 (LCP 3,771 s, CLS 0,052) | **100 (LCP 0,904 s, CLS 0,00009)** | **+11 điểm**, giảm 2,867 s LCP |
| Lighthouse Di động `/shiftway` | 100 (LCP 0,905 s) | **100 (LCP 0,905 s)** | Giữ vững 100 |
| Lighthouse Di động `/demo` | 100 (LCP 1,655 s) | **100 (LCP 1,654 s)** | Giữ vững 100 |
| Lighthouse Di động `/sources` | 100 (LCP 0,906 s) | **100 (LCP 0,904 s)** | Giữ vững 100 |
| Lighthouse Desktop (cả 5 trang) | 100 | **100 (LCP 0,244–0,731 s)** | Đạt tuyệt đối |
| Bộ kiểm thử Playwright | 43/43 | **46/46** | +3 bài V4.6, 0 hồi quy |
| Bộ kiểm thử Pytest (backend & thuật toán) | 96/96 | **96/96** | Giữ nguyên 100% logic khoa học |
