# Kiểm tra giao diện V11

## Kiểm kê trước sửa

| Màn hình | Chức năng cần giữ | Vấn đề cần kiểm |
| --- | --- | --- |
| Trang chủ | Cảnh cất cánh, hai nút chính, ba câu hỏi, năm hồ sơ mẫu, quỹ 12 người, nguồn, khảo sát | Thiếu đường đi năm bước. Kết quả đề xuất dời xe nhưng chưa có nút thử tại chỗ |
| Khám phá nghề | Nhập tay, giọng nói khi bấm, hồ sơ mẫu, CV cục bộ, xác nhận/từ chối, chọn nghề, đồ thị và ba cách học | Kết quả dài, so hai nghề, chuyển màn hình cần giữ trạng thái tạm, tách điểm khỏi điều kiện |
| Lộ trình | Sáu mục ShiftWay, rào cản, thu nhập, Policy Lab, trước/sau, Passport QR và in | Trạng thái khởi đầu A trên trang chủ nhưng D trong phần chi tiết. Thanh thời gian có thời lượng thay thế khi lỡ xe |
| Mô phỏng | Bốn cách phân bổ đào tạo, ngân sách, đổi tham số ngành, biểu đồ và xuất kết quả | Phân biệt nhóm quy mô lớn với ví dụ 12 hồ sơ |
| Minh chứng | Nguồn công khai, tra cứu địa phương, tin hết hạn, CSV, bốn thí nghiệm, đề xuất sáu tuần và dự toán 12 tuần | Cần cách đọc dễ hiểu và liên kết tới kiểm thử kỹ thuật |
| Demo | Hai thời lượng, bảy mốc, bàn phím, máy chiếu, toàn màn hình, tạm dừng, đặt lại, QR và khảo sát | Cần dẫn từ vấn đề đến lựa chọn, tránh nhảy khi đang xem |
| Tra cứu phụ | Danh mục việc và lớp, lọc và tìm, bản đồ ngoại tuyến, Shield đánh giá tin | Giữ liên kết, cách gõ và quy tắc không truy cập liên kết do người dùng nhập |
| Cục bộ | Tài khoản, CV/OCR, lưu tiến độ, cổng trường và doanh nghiệp, dashboard và báo cáo | Chỉ thử trên QA, không mở tính năng ghi trong API mẫu |
| Xuyên suốt | Logo, menu, song ngữ ở những phần đã hỗ trợ, chữ lớn, màu sáng/tối, ngoại tuyến, giới hạn nguồn | Không lưu thêm hồ sơ vào URL, bộ nhớ trình duyệt hoặc bản ghi đo lường |

## Bản đối chứng

Ảnh chụp với Chromium, DPR 1. Bảy khung 360 × 800, 390 × 844, 430 × 932, 768 × 1024, 1366 × 768, 1440 × 900, 1920 × 1080. Mỗi khung có trang chủ, luồng dưới hero, chọn hồ sơ, kết quả ngắn và dài, hành trình, phân bổ, điều chỉnh, Passport, minh chứng, demo và cảnh 6 ở cả hai màu. Khi kiểm tra nội dung tĩnh có bật giảm chuyển động. Khi đo hoạt ảnh, bật chuyển động, đặt cùng mốc 400, 1160, 1700, 2220, 3300, 3900 ms. Quay chuyển động tự nhiên riêng ở 1366 và 390.

## Kết quả sau sửa & nghiệm thu V11

- **Hoạt ảnh máy bay (`.runtime/v11/final` đối chiếu `.runtime/v11/before`):** Khớp `7/7` cấu hình Web Animations, `7/7` khung `.sky` và `42/42` ma trận biến đổi `.jet` tại cả 6 mốc thời gian trên 7 độ rộng; nhịp `rAF` 4 giây đầu đạt `58,26 Hz` (`1366 px` 1×) và `59,50 Hz` (`390 px` 1×).
- **Quét 390 trạng thái giao diện sáng & tối trên bản dựng staging cuối (`tw11-final`, `http://localhost:3100`, `tw10.1-c320a1bcddc2a952`):**
  - `.runtime/v11/final-screens` (`168` ảnh = 12 màn hình × 7 khung chuẩn × 2 màu): `0` lỗi console/HTTP, `max_overflow = 0`, `0` nhãn bị cắt.
  - `.runtime/v11/final-small` (`96` ảnh = 12 màn hình × 4 khung phụ `320, 375, 412, 1024 px` × 2 màu): `0` lỗi, `max_overflow = 0`, `0` nhãn bị cắt (đã xử lý dứt điểm lỗi tràn ngang `650 px` của hộp con trỏ `.cursor` trong `.shiftStrip` ở Cảnh 5 `/demo`).
  - `.runtime/v11/final-decisions` (`126` ảnh = 9 trạng thái luồng quyết định V11 × 7 khung × 2 màu): `0` lỗi, `max_overflow = 0`, `0` nhãn bị cắt. **Kiểm tra trực tiếp bằng mắt** phát hiện lỗi độ ưu tiên CSS ở `career-compare.module.css` làm bóp hẹp cột bảng `CareerCompare` còn `9%–21%` trong lưới `@container (max-width: 968px)` tại `390 px` và `768 px`; đã giới hạn chiều rộng phần trăm vào `@container (min-width: 969px)` và kiểm chứng trực quan lại trên `compare-390-light.jpg`, `compare-768-dark.jpg`, `compare-1366-light.jpg` (cùng 10 ảnh sáng/tối khác).
- **Đối chiếu từng màn hình:** Trang chủ có đủ 5 bước bàn phím + nút thử dời xe tại chỗ; `/career` giữ trạng thái thử qua RAM, tách điểm với rào cản và đối chiếu 2–3 nghề; `/shiftway` đồng bộ dòng thời gian 24h liên tục qua ngày, có nút `Xem lịch gốc` / `Lịch đang thử` và Policy Lab 7 thanh trượt minh bạch đánh đổi `C ↔ D`; `/simulation` ghi rõ biên giới với nhóm 12 hồ sơ; `/sources` có khung 3 bước dẫn thẳng tới hồ sơ địa phương, Policy Lab và CSV / kiểm thử kỹ thuật; `/demo` ổn định khung nhìn giữa 7 chặng và nối bài toán lỡ xe tới danh mục xác minh cuối hành trình.
- **Đối soát bổ sung cho chế độ `Chữ lớn` và song ngữ (`09:38–09:56`):** `.runtime/v11/break-probe.cjs` quét 4 tổ hợp (`light-large-vi`, `dark-large-vi`, `light-normal-en`, `dark-large-en`) × 4 khung (`320, 360, 390, 1366 px`) phát hiện nút `05 Passport` bị cắt (`65 > 58 px`) ở `320 px` + `Chữ lớn`. Sau khi thêm lưới co giãn riêng cho `:global(:root[data-size="large"])` tại `@media (max-width: 390px)` trong `story.module.css`, chạy lại `break-probe.cjs` đạt `0` cắt chữ, `0` tràn ngang, `0` vi phạm Axe WCAG AA và đã xem trực tiếp 6 ảnh sáng/tối tại `.runtime/v11/after-fix-screens/` (bản cỡ chữ thường tại `320–1920 px` giữ nguyên bố cục 5 cột ban đầu).
