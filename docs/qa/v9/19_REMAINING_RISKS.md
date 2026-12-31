# Danh sách 22 Rủi ro & Điểm yếu Có Căn cứ (19_REMAINING_RISKS.md)

Rà soát nghiêm khắc không tô hồng, không bịa lỗi. Mỗi rủi ro đều gắn mức độ **P0–P3**, bằng chứng và phân rõ **đã tự sửa về mặt kỹ thuật** hay **bắt buộc con người/BTC xử lý**.

| Mã | Mức | Rủi ro / Điểm yếu có căn cứ | Chủ sở hữu xử lý | Trạng thái sau V9 |
|---|---|---|---|---|
| **RK01** | **P0** | Chưa có mẫu thuyết minh Word chính thức và URL biểu mẫu đăng ký trực tuyến của BTC. | Đội thi hỏi BTC | Mở — chặn nộp bài |
| **RK02** | **P0** | Mâu thuẫn trong `THE_LE.pdf` tr. 3 ("bình luận" vs "chia sẻ" khi tính 30% tương tác Facebook) và tr. 4 (10 phút vs 5+3 phút). | Đội thi hỏi BTC | Mở — cần xác nhận trước 04/01/2027 |
| **RK03** | **P0** | Chưa đăng bài Facebook công khai có 3 hashtag để lấy URL nộp hồ sơ sơ khảo. | Đội thi tự đăng | Mở — AI cấm tự đăng |
| **RK04** | **P0** | Biểu mẫu minh bạch AI & đóng góp 4 thành viên (`12_MINH_BACH_SU_DUNG_AI`) còn để trống họ tên/MSSV/chữ ký. | 4 thành viên tự ký | Mở — AI cấm tự ký |
| **RK05** | **P1** | Chưa có dữ liệu khảo sát trực tiếp cư dân Lộc An – Bình Sơn (0 người tham gia thật). | Đội thi (thực địa) | Đã cấp đủ bộ biểu mẫu trống `docs/field/` |
| **RK06** | **P1** | Chưa có nhãn chấm mù từ ≥ 2 chuyên gia độc lập để đo Precision@3 / nDCG@3 thật của AI. | Đội + chuyên gia | Đã lập hướng dẫn chấm mù & `ratings.csv` trống |
| **RK07** | **P1** | `0/9` hồ sơ sổ Đồng Nai được xác nhận còn đang tuyển (3 hết hạn, 6 chưa rõ hiệu lực). | Đội xác minh đối tác | Đã gắn nhãn rõ lịch sử/chưa xác nhận |
| **RK08** | **P1** | Chưa có lịch xe buýt vận hành thực tế theo ca (mới xác minh danh mục 16 tuyến quy hoạch). | Đơn vị vận chuyển | Đã tách rõ "mô phỏng" vs "danh mục tuyến" |
| **RK09** | **P1** | CP-SAT hòa ưu tiên gói rẻ ở 510/510 cặp V5 và chọn `0` lượt ở nhóm cần hỗ trợ 75%–100%. | Kỹ thuật + Hội đồng | Đã công khai trung thực + chứng minh phản ví dụ 6 người CP-SAT vượt Greedy 3 vs 2 |
| **RK10** | **P1** | Bản nâng cấp V9 hiện chỉ chạy trên Local (`C:\SanBayLT`); bản Public trên Vercel vẫn là V6. | Đội quyết định deploy | Đã lập bảng so sánh & hướng dẫn deploy/rollback an toàn (`20_DEPLOYMENT_GUIDE.md`) |
| **RK11** | **P1** | Khác biệt mô hình giữa Local (`MiniLM ONNX`) và Public (`LSA`) làm 6/13 hồ sơ V5 lệch hạng đầu. | Kỹ thuật (kiến trúc) | Đã hiển thị tên `model` rõ trên từng kết quả |
| **RK12** | **P1** | Kịch bản thuyết trình 5 phút chưa được bấm giờ trực tiếp với giọng đọc thật của thành viên đội. | Đội thi tự tập | Mở — cần tập bấm giờ trước 07/01/2027 |
| **RK13** | **P1** | Chi phí dời giờ xe buýt và tổ chức lớp buổi tối trong mô phỏng hiện giả định bằng `0`. | Nghiên cứu giai đoạn 2 | Đã ghi rõ giả định trong Thuyết minh, Phụ lục & Slide |
| **RK14** | **P1** | Chưa xác nhận lịch sử tên gọi cũ **AeroLink** đã từng tham gia/đạt giải cuộc thi nào chưa. | Đội thi xác nhận | Đã đưa vào checklist bắt buộc trước khi ký |
| **RK15** | **P2** | Cảnh báo bảo mật gói `Pillow` trong môi trường Python cục bộ (ghi nhận từ V6). | Bảo trì phụ thuộc | Ghi nhận tại `12_SECURITY_REVIEW.md` (chưa bật upload trên public) |
| **RK16** | **P2** | Chưa có kiểm toán bảo mật độc lập; rate limit `180 POST/phút` tính theo từng tiến trình. | Trước khi mở người thật | Cấm nhập dữ liệu cá nhân thật trên bản công khai |
| **RK17** | **P2** | Bản công khai Vercel có thể bị khởi động nguội (~20 giây ở lần kiểm V6). | Vận hành trình diễn | Hướng dẫn mở tab làm ấm trước 30s & luôn mở sẵn bản Local `START.bat` |
| **RK18** | **P2** | Voice-to-Career dùng Web Speech API của trình duyệt nên phụ thuộc trình duyệt (Chromium) và mạng khi bật micro. | Kỹ thuật (đã giảm thiểu) | **Đã sửa ở V9:** có fallback gõ phím + 2 mẫu mô phỏng hoạt động 100% ngoại tuyến |
| **RK19** | **P2** | Giọng đọc tiếng Việt trong video dự phòng 90s dùng Piper VAIS-1000 tổng hợp trên máy. | Đội nghe & duyệt | Khuyến nghị đội nghe kiểm tra phát âm tên riêng hoặc tự thu giọng thật |
| **RK20** | **P2** | Bản đồ Leaflet dùng tọa độ tham chiếu minh họa cho Lộc An – Bình Sơn (`10.799, 107.024`), chưa đo sai số điểm đón thực tế. | Thực địa giai đoạn 1 | Đã gắn nhãn rõ "mốc minh họa / tuyến mô phỏng" ngay trên bản đồ |
| **RK21** | **P3** | Chưa kiểm thử tải đồng thời lớn (stress test) hay đo tốc độ thực trên điện thoại Android tầm thấp dùng mạng 3G/4G. | Giai đoạn triển khai | Đã đo Lighthouse lab 3 lượt và tắt tải Leaflet khi chưa cần |
| **RK22** | **P3** | Chưa có cơ chế tự động cập nhật dữ liệu tuyển dụng/khóa học theo thời gian thực khi triển khai nhiều địa bàn. | Giai đoạn 2–3 | Đã mô tả quy trình quản trị dữ liệu 5 bên & xử lý hết hạn trên `/sources#feasibility` |
