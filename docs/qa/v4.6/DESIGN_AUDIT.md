# Đánh giá Thiết kế Độc lập · TerraWing Đồng Nai V4.6

**Ngày kiểm định:** 31/12/2026<br>
**Đội thi:** DNTU SKYROOTS · Trường Đại học Công nghệ Đồng Nai<br>
**Phạm vi:** Tự kiểm tra độc lập bản V4.5 trước khi chỉnh sửa (chụp 28 ảnh đối chứng tại `docs/qa/v4.6/before/`), đối chiếu theo 6 góc nhìn chuyên môn (Principal Product Designer, Creative Frontend Engineer, Motion Designer, Data Visualization Designer, Accessibility Specialist, UX Researcher).

## 1. Tổng hợp điểm mạnh V4.5 cần giữ nguyên

- **Kỹ thuật nền tảng vững:** Kiến trúc Next.js 16.5.3 + FastAPI + PostgreSQL cục bộ, dữ liệu mô phỏng tách biệt hoàn toàn với tài liệu khảo cứu (`/sources`), thuật toán MiniLM/LSA + OR-Tools CP-SAT + bộ giải lịch hai chiều ShiftWay hoạt động chính xác.
- **Tính trung thực khoa học:** Mọi chỉ số đều có đơn vị, phạm vi và tuyên bố rõ dữ liệu mô phỏng, không thổi phồng thành xác suất trúng tuyển hay việc làm thực tế.
- **Trợ năng nền tốt:** Có skip-link, bàn phím, `aria-pressed`, hộp thoại Radix Dialog, hỗ trợ chữ lớn, hai chế độ màu và `prefers-reduced-motion`.

## 2. Các vấn đề phát hiện khi kiểm tra trực quan V4.5 (chưa nêu rõ trong báo cáo cũ)

| Hạng mục | Thực trạng đo/nhìn thấy ở V4.5 | Tác động đến trải nghiệm & giám khảo | Giải pháp đã triển khai ở V4.6 |
|---|---|---|---|
| **Nhận diện thương hiệu** | Bảng màu xanh dương – xám lạnh (`#095de6` trên `#f3f7fc`) giống mẫu dashboard SaaS phổ thông; chưa thể hiện rõ thông điệp *Cánh đồng → Chuyển đổi → Đường băng → Cánh bay*. | Thiếu bản sắc riêng của Đồng Nai và Long Thành trong 5 giây đầu. | Thiết kế bảng màu nguyên bản: nền giấy phù sa sáng (`#f6f7f2`), xanh ruộng đồng (`#0a7256`), xanh cánh bay (`#0a56c2`), cam tín hiệu đường băng (`#ea6c15`) và chế độ tối buồng lái (`#07131f`). |
| **Thẻ Khám phá trang chủ** | Ảnh chụp `before/home-1440-light.png` & `dark` lộ 4 khung trắng/trống lớn phía trên tiêu đề do trì hoãn `data-artwork="false"` kết hợp `content-visibility: auto`. | Trông như lỗi tải ảnh khi kéo trang hoặc trình chiếu. | Thay bằng 7 huy hiệu vector TerraWing sắc nét theo từng nhóm chức năng, bỏ `content-visibility: auto` trên `.features`, hiển thị đồng nhất ở cả sáng và tối. |
| **Câu chuyện cuộn trang** | Trang chủ nhảy ngay từ hero xuống dải 5 nút ngắn và danh sách 5 việc làm; thiếu cấu trúc kể chuyện mạch lạc 8 chặng. | Người mới và hội đồng khó hiểu ngay vì sao TerraWing khác website tìm việc thông thường. | Xây dựng `StoryArc` gồm đủ 8 chặng (`01` → `08`) với thanh mục lục nhảy nhanh, thanh tiến độ cuộn không khóa cuộn và số liệu truy nguồn từ thực nghiệm 30 seed & `policy_v3`. |
| **Bản đồ & dòng thời gian ShiftWay** | Sơ đồ SVG còn đơn giản, nền xanh lá sáng `#e3f0eb` giữ nguyên khi chuyển chế độ tối (chói mắt trong `before/shiftway-1440-dark.png`); chưa có thanh thời gian trực quan ca làm – khoảng thiếu và so sánh Trước/Sau A↔D trực tiếp. | Điểm nhấn mạnh nhất của sản phẩm chưa đủ sức thuyết phục thị giác trên máy chiếu. | Nâng cấp bản đồ ShiftWay thích ứng hai chế độ màu (ruộng bậc thang Lộc An – Bình Sơn, đường băng kép Long Thành, nhãn giờ đón/đổi xe động, cảnh báo đoạn thiếu), bổ sung thanh dòng thời gian ca (`ShiftBar`), thẻ so sánh Trước/Sau `A ↔ D` và 3 nút thử nhanh cho giám khảo. |
| **Trực quan hóa dữ liệu** | Tab *Thu nhập* chỉ có bảng chữ/số (thiếu đường dòng tiền hoàn vốn); *Policy Lab* chưa trực quan hóa nguyên nhân loại hồ sơ; *Tư vấn AI* giấu trọng số điểm trong `<details>`. | Khó đọc nhanh điểm mấu chốt trong 90 giây thuyết trình. | Bổ sung biểu đồ SVG dòng tiền 12 tháng & mốc hòa vốn (90%/100%/110%), thanh cơ cấu chi phí, biểu đồ so sánh 3 thuật toán + phân rã nguyên nhân chưa tiếp cận (`excluded`), biểu đồ đóng góp điểm tại `/career` và thanh thiếu hụt kỹ năng tại `/dashboard`. |
| **Chế độ trình diễn `/demo`** | Chế độ máy chiếu chỉ kích hoạt khi vào toàn màn hình trình duyệt; thiếu thanh tiến độ 90 giây và tín hiệu giữ dữ liệu khi giám khảo kéo slider giữa chừng. | Bất tiện khi trình chiếu trên cửa sổ chia màn hình hoặc hội đồng yêu cầu thử thông số trực tiếp. | Thêm nút bật/tắt **Máy chiếu** độc lập (phím `P`), khung khởi động hành trình 90 giây rõ 6 nhịp, thanh tiến độ liên tục, phím tắt `←/→/Space/1-6/R/F/P` và tự động tạm dừng vào chế độ *Thao tác trực tiếp* mà không mất tham số khi chuyển bước. |
| **Hiệu năng `/career` mobile** | Báo cáo V4.5 ghi nhận `/career` di động đạt 89/100 (LCP 3,771 s, CLS 0,052) do tải chậm danh mục và nhảy chân trang khi thay khung chờ. | Trang quan trọng nhất cho người lao động dưới chuẩn 90 trên di động. | Dynamic import `SkillGraph`, `CareerCompare`, `GeoMap`; dựng khung hướng dẫn 3 bước tĩnh trong SSR HTML và sửa selector `.career-intro ~ .skeleton` (khắc phục `<template>` của React Suspense) → đưa `/career` di động lên **100/100** (LCP 0,904 s, CLS 0,00009). |

## 3. Đánh giá theo 12 tiêu chí sau hoàn thiện V4.6

1. **Ấn tượng 5 giây đầu:** Rõ ngay slogan *Từ cánh đồng đến cánh bay*, bối cảnh Long Thành – Đồng Nai, người thụ hưởng và 2 nút hành động chính (*Khám phá lộ trình chuyển nghề* & *Xem demo 90 giây*).
2. **Nhận diện thương hiệu:** Bảng màu Cánh đồng – Đường băng – Cánh bay tách biệt rõ ràng khỏi mẫu AI tím-xanh đại trà.
3. **Khả năng hiểu sản phẩm:** Khác biệt với trang tìm việc nhờ mạch 8 chặng và luồng xuyên suốt: kỹ năng → học nghề → dòng tiền → ShiftWay 2 chiều → Policy Lab → Passport.
4. **Bố cục & phân cấp thông tin:** Lưới 8pt, tiêu đề sắc nét, thẻ số liệu `tabular-nums`, chia rõ tầng sơ cấp / thứ cấp.
5. **Typography tiếng Việt:** `Be Vietnam Pro` cục bộ (400–800), `line-height` 1.22–1.68 đảm bảo dấu tiếng Việt không chạm/cắt ở mọi cỡ chữ kể cả chế độ Chữ lớn (119%).
6. **Khoảng trắng:** Thoáng, cân bằng giữa các chương và bảng điều khiển, không nhồi nhét.
7. **Màu sắc & độ tương phản:** 0 vi phạm WCAG 2.0/2.1 A & AA qua `axe-core` và 100/100 Accessibility trên 30/30 lượt Lighthouse.
8. **Chất lượng hình ảnh & vector:** Ảnh sân bay tối ưu qua Next Image, toàn bộ sơ đồ hành trình, biểu đồ và huy hiệu là SVG sắc nét ở mọi độ phân giải và chạy hoàn toàn offline.
9. **Chuyển động:** Có chủ đích, ưu tiên `transform`/`opacity`, hỗ trợ giảm chuyển động phân tầng và tắt hoàn toàn khi bật `prefers-reduced-motion` hoặc nút *Bỏ qua chuyển động*.
10. **Khả năng sử dụng trên điện thoại:** Kiểm tra 96 tổ hợp (6 trang × 8 độ rộng 360–1920 px × 2 chế độ màu), 0 tràn ngang, vùng chạm tối thiểu 44 px trên thiết bị cảm ứng.
11. **Khả năng trình chiếu trước hội đồng:** Chế độ máy chiếu tương phản cao chữ lớn, hành trình 90 giây kèm thao tác trực tiếp không mất dữ liệu.
12. **Khả năng thao tác của người dân ít dùng công nghệ:** Tiếng Việt đời thường, giải thích thuật ngữ (CP-SAT, hoàn vốn, ca làm), cho phép bắt đầu không cần CV bằng 1 chạm vào hồ sơ mẫu và nối liền hồ sơ từ `/career` sang `/shiftway`.
