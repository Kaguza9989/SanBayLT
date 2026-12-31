# AeroLink Đồng Nai · Kiểm tra giao diện V4

Ngày 31/12/2026. Mốc đối chứng là giao diện trong commit 909426a đang có tại máy. Bản này đã có một số chuyển động sau lần đóng gói V3. Không thay đổi bản ZIP V3.

**[So sánh 17 màn hình](compare.html)** · [Video trình diễn](AeroLink-V4.mp4) · [Khung hình](frames.jpg) · [Hiệu năng](PERFORMANCE.md) · [Skill đã dùng](SKILLS.md) · [Nhật ký kiểm thử](tests.txt)

Mở compare.html trực tiếp tại máy. Chọn màn hình, kích thước và chế độ sáng hoặc tối. Nhấn vào ảnh để mở ở độ phân giải gốc của bản xuất. Mục “Cả sáu kích thước” ghép hai chế độ màu trong cùng ảnh. Bộ so sánh có 85 cặp đã kiểm tra giải mã.

## Xem bản trình diễn

[Trang chủ](http://localhost:3000/) · [Bốn kịch bản](http://localhost:3000/demo) · [Nguồn và giới hạn](http://localhost:3000/sources)

Video ghi từ Chromium, 1440 × 900, H.264, 25 hình/giây, 93,16 giây, không âm thanh. Đã giải mã đủ 2.329 khung. Video có phần giới thiệu và thao tác cuối trên bản đồ. Các mốc 35, 25, 15, 15 giây trên thanh điều hướng là gợi ý chia thời gian thuyết trình. Có thể chuyển kịch bản bất cứ lúc nào.

| Mốc gần đúng trong video | Nội dung |
|---|---|
| 00–08 s | Cất cánh, chọn bước nhận diện kỹ năng trên hành trình |
| 08–34 s | Hồ sơ giả lập, xác nhận kỹ năng, xem điểm, đồ thị và lộ trình |
| 34–55 s | So sánh suất học, đổi ngân sách, xem chi phí và bảng số |
| 55–69 s | Kiểm tra tin đã chỉnh sửa, đoạn cần chú ý và đối chiếu AL-027 |
| 69–80 s | Nhu cầu logistics tăng gấp đôi, xem bản đồ và đặt lại demo |
| 80–93 s | Chọn việc trên bản đồ, trở lại trang chủ |

## Thay đổi quan trọng

- **Trang chủ.** Đường viền máy bay bám theo ảnh gốc trong hệ tọa độ 2021 × 778. SVG tách thân máy bay, mây và nhà ga. Chỉ máy bay di chuyển theo hướng cất cánh. Nét bay, mây và chữ có điểm dừng. Nội dung và nút dùng được ngay. Máy lớn tải thêm bản gốc khi cần độ nét. Năm bước hành trình mở mô tả và liên kết tương ứng, xếp dọc trên điện thoại.
- **Giao diện dùng chung.** Giữ Be Vietnam Pro và Lucide tại máy, dùng màu theo chức năng, giảm số màu nền của thẻ, thống nhất bán kính, bóng, khoảng cách và thời lượng. Phản hồi nhanh 160 ms, chuyển trạng thái thông thường 320 ms. Header trang chủ bám đầu trang và đổi bóng khi cuộn.
- **Tư vấn.** Gợi ý hiện theo kết quả phân tích. Trạng thái xác nhận, loại và hoàn tác có cả chữ và màu. Thanh điểm dùng điểm chia 100. Thẻ nghề giữ khóa theo mã nghề và dùng Framer Motion để chuyển vị trí khi thứ tự thay đổi. Lưu lựa chọn phương án của từng nghề trong phiên tư vấn. Đồ thị nối nút khi đi vào vùng nhìn. Có thể mở và thu từng khóa trên dòng thời gian. Thao tác học xong vẫn yêu cầu xác nhận.
- **Dashboard và mô phỏng.** Trong lúc lọc, giữ kết quả trước, thông báo đang cập nhật và vô hiệu hóa xuất theo lọc chưa hoàn tất. Có bảng nhu cầu theo tháng và lĩnh vực. Mô phỏng dùng bốn thanh cùng thang đo, tỷ lệ bằng giá trị chia cho giá trị lớn nhất trong lần chạy, mẫu số tối thiểu 1. Xem tổng chi bằng bàn phím, chuột hoặc chạm. Dải so sánh dùng trực tiếp số suất của hai phương pháp và vs_greedy.trained từ API. Giữ nhãn nghiệm dự phòng, trạng thái bộ giải, các giả định và bảng chi tiết. Chiều dài thanh thay đổi, số hiển thị luôn là kết quả thực của lượt chạy.
- **Bản đồ và AeroShield.** Leaflet giữ nền đường ngoại tuyến trên canvas, các điểm SVG xuất hiện theo nhóm, chỉ một popup được mở. Lớp được chọn có vòng nhấn và pan ngắn. AeroShield báo đang đối chiếu trong khi chờ API, đánh dấu trích đoạn và tách nguồn. Không mở URL người dùng nhập.
- **Trình diễn.** Thanh chọn kịch bản bám đầu trên màn hình rộng. Có nút bỏ qua chuyển động, đặt lại, vào và thoát toàn màn hình. Tăng cỡ chữ ở chế độ chiếu. Demo vẫn dùng API biệt lập với dữ liệu mẫu, không đọc phiên đăng nhập. Đổi giữa A–D sẽ làm mới đầu vào như hướng dẫn trên trang.

## Phạm vi xác nhận

Kiểm thử cục bộ trên PostgreSQL QA 55433, web 3000, API 8100. Bản build Next.js 16.5.3 tạo đủ 14/14 trang. Lint, typecheck, smoke, pytest 76/76 và Playwright 39/39 đạt. Bốn bài mới nằm ở [v4-motion.spec.ts](../../../frontend/tests/v4-motion.spec.ts). Nhóm motion, map-motion và v4-motion có 9 bài trong tổng số 39. Đã kiểm tra WCAG tự động ở các trang và trạng thái được chọn, thao tác bằng bàn phím, giảm chuyển động, chuyển nghề, toàn màn hình, đặt lại và chặn mạng ngoài trong trình duyệt.

| Bộ ảnh | Trước | Sau |
|---|---:|---:|
| Trang chính, có cả dashboard trên QA | [84](before/results.json) | [156](after/results.json) |
| Từ đăng nhập tới kết quả A–D | [120](before/states.json) | [120](after/states.json) |
| Tải trực tiếp, hành trình, chọn liên tiếp trên bản đồ và chiếu toàn màn hình | — | [48](after/extras.json) |

Các độ phân giải gồm 360 × 800, 390 × 844, 768 × 1024, 1366 × 768, 1440 × 900 và 1920 × 1080, mỗi cỡ ở hai chế độ màu. Kiểm tra thêm chiều cao 768 px ở chiều rộng 1920 px trong bài chuyển động. Không phát hiện tràn ngang toàn trang, lỗi console, lỗi JavaScript hay hydration trong các lượt chụp cuối. Đã xem mẫu ảnh và khung hình ở hai chế độ màu. Bộ PNG đầy đủ ở .runtime/v4/before và .runtime/v4/after. Thư mục review lưu ảnh ghép và số đo ở vòng trung gian.

## Giới hạn

- Đây là mô phỏng. Điểm phù hợp không biểu thị xác suất tuyển dụng. Chênh lệch số suất không phải số việc làm thực tế. Tin tham khảo và dữ liệu nghiên cứu vẫn tách khỏi danh mục mẫu.
- Máy bay là lớp ảnh 2D cắt theo đường viền, bầu trời được dựng lại bằng SVG và CSS. Viền rất nhỏ có thể khác ảnh gốc khi phóng lớn. Chưa kiểm tra màn chiếu, thiết bị di động vật lý, trình đọc màn hình hay Firefox và Safari. Kiểm thử tự động không bao quát mọi tình huống trợ năng.
- Ngoại tuyến ở đây cần máy chủ cục bộ chạy và mô hình đã chuẩn bị. Khi máy chủ dừng, PWA chỉ có trang hướng dẫn kết nối lại. Chưa kiểm thử cài mới trên máy khác.
- Không sửa backend, nghiên cứu, danh mục, công thức hay gói V3. Không triển khai công khai, không đẩy GitHub. Dùng STOP.bat theo hướng dẫn gốc để dừng dịch vụ.
