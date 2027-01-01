# Trình diễn chuyển nghề · 01/01/2027

## Hành trình

Bản cũ chia đều sáu đoạn. Trình phát hiện dùng bảy chặng, giữ bốn kịch bản thao tác A–D, chế độ rút gọn 30 giây và chức năng in ở ShiftWay. Không tự phát trước khi người xem chọn **Phát hành trình 90 giây**.

| Thời gian | Phần trình diễn | Căn cứ |
| --- | --- | --- |
| 0–10 giây | Gia đình giả định ở Lộc An – Bình Sơn | Hồ sơ mẫu ngành nông nghiệp, định hướng kho vận |
| 10–25 | Kỹ năng có thể chuyển đổi | Kỹ năng xác nhận trong hồ sơ |
| 25–40 | Nghề, điều kiện và phần còn thiếu | Kết quả đối chiếu nghề J01, có thể thử bổ sung kỹ năng |
| 40–55 | Học phí, thu nhập, quỹ và khả năng hoàn vốn | Lộ trình được tính và hàm thu nhập dùng chung |
| 55–70 | Giờ tan ca và chuyến về | Lịch hai chiều giả định, điều chỉnh trực tiếp rồi tính lại |
| 70–85 | Ảnh hưởng của việc phối hợp lịch | Nhóm 12 hồ sơ mô phỏng độc lập, so bốn phương án cùng ngân sách |
| 85–90 | Thông điệp, mã QR và bước tiếp theo | Kịch bản đã chọn, liên kết tự trải nghiệm, minh chứng và khảo sát chính thức |

Mốc đầu ở chế độ rút gọn lần lượt là 0, 3, 8, 13, 18, 23 và 28 giây. Đồng hồ bắt đầu sau khi có đối chiếu nghề, chờ dữ liệu lịch khi cần và dừng khi người xem chạm nội dung, chọn ô nhập, thao tác trên bản đồ, cuộn phần trình bày hoặc ẩn tab. Đổi bước thủ công giữ thay đổi. **Từ đầu** khôi phục kịch bản. Phím ← → hoặc 1–7 chọn bước, phím cách phát hoặc dừng, R phát lại, P đổi chế độ máy chiếu, F bật hoặc tắt toàn màn hình. Ô nhập, thanh trượt và điều khiển bản đồ giữ phím riêng.

## Bằng chứng QA tại máy

- Dùng Chromium và máy chủ Next.js phát triển trên localhost, PostgreSQL QA 55433. Chỉ dùng dữ liệu mẫu. Không gửi khảo sát. Kiểm tra ở đây không đại diện kiểm định bản Vercel hoặc thiết bị thật.
- ESLint trên [trang demo](../../../frontend/app/demo/page.tsx), [Sample](../../../frontend/components/sample.tsx) và [bài thử](../../../frontend/tests/demo-v10.spec.ts) không báo lỗi. TypeScript toàn frontend với `--noEmit --incremental false` thoát 0.
- Playwright đạt 5/5 bài mới, bao gồm các mốc và CTA, điều chỉnh lịch, khôi phục sau lỗi mạng, chờ lịch, chế độ 30 giây, giảm chuyển động và máy chiếu. Hai bài liên quan trong `v4-motion.spec.ts` cũng đạt. Bài vị trí mốc dùng đồng hồ Playwright điều khiển được. Lỗi mạng do chặn yêu cầu cục bộ, sau đó cho phép thử lại với dữ liệu thật từ ứng dụng.
- Lần đầu bài lỗi mạng chỉ chặn một yêu cầu đã bị React hủy ở chế độ phát triển. Bài chờ lịch từng tua vượt giới hạn 35 giây và kích hoạt đúng nhánh báo lỗi. Đã sửa cách dựng hai phép thử và chạy lại, giữ nguyên giới hạn chờ của ứng dụng.
- Đã chụp 96 trạng thái gồm màn hình đầu và bảy chặng tại 320, 360, 375, 390, 412, 430, 768, 1024, 1280, 1366, 1440 và 1920 px. Không có trạng thái tràn ngang. 320, 430, 1280 và 1366 dùng chế độ tối cùng giảm chuyển động. 1280 × 720 dùng chế độ máy chiếu. Đã xem trực tiếp ảnh đại diện sáng và tối. Khắc phục nút máy chiếu trống ở màn hình hẹp, nhóm nút mẫu bị khuất và nút phân tích nằm dưới mép máy chiếu.
- 16 lượt axe-core trên 8 trạng thái ở 390 và 1280 px không ghi nhận vi phạm trong các nhóm WCAG được chạy. Bài Playwright lỗi mạng còn kiểm tra bước kết ở 320 px. Kết quả tự động chưa thay thế thử nghiệm với trình đọc màn hình hay người dân thật.
- Ảnh, báo cáo kích thước và công cụ đo cục bộ được giữ riêng tại `.runtime/v10/demo/`. Báo cáo tổng và các lượt chạy cuối xác định tình trạng bản phát hành.

## Đo một lượt tự chạy thực

Ở 1366 × 768, Chromium đã mở trang QA và bấm phát. Trình quan sát DOM ghi thời điểm khi cả tiêu đề, số chặng và đồng hồ đều có mặt. Tính từ thời điểm xuất hiện hồ sơ, các mốc đo bằng `performance.now()` là 0,000 · 10,019 · 25,021 · 40,016 · 55,030 · 70,015 · 85,041 giây. Trình phát dừng ở **90,031 giây**. Các yêu cầu danh mục, đối chiếu và lịch đều trả HTTP 200. Dữ liệu gốc tại `.runtime/v10/demo/realtime.json`. Phép đo này không bao gồm thời gian tải trang, không tua đồng hồ và không đo mức độ hiểu của người xem.

Lượt theo dõi đầu không thu được mốc kết trước giới hạn 120 giây trong lúc máy chủ dev biên dịch lại. Chưa có bằng chứng đủ kết luận nguyên nhân. Một lần thử chặn kênh cập nhật nóng ở phía trình duyệt khiến nút phát không hoạt động trong dev. Lượt đo thành công giữ kênh mặc định và chỉ bắt đầu khi nút đã sẵn sàng.

## Dự phòng

Khi mất Internet, dùng máy đã chuẩn bị theo [README](../../../README.md), chạy `START.bat` rồi mở [demo cục bộ](http://localhost:3000/demo). Vẫn cần máy chủ cục bộ hoạt động. Trình phát không thay kết quả bị thiếu bằng số liệu có sẵn. Trạng thái ngay lúc mất kết nối không khẳng định PWA có thể tính toán khi cả API và máy chủ cục bộ đều dừng.
