# Nguồn dữ liệu và giới hạn được phép kết luận

Xem [dữ liệu công khai V3](REAL_DATA_SOURCES.md) và giới hạn xác minh theo bản ghi.

Hỏi “con số này đến từ đâu?” trước khi đưa lên slide. Một đề án của địa phương chứng minh bối cảnh chính sách. Một tệp chạy thử cho biết phần mềm đã làm gì trên dữ liệu mẫu. Muốn khẳng định tác động tới người dân cần đo ngoài thực địa.

## Nguồn bên ngoài

| Tài liệu | Dùng vào việc gì | Giới hạn |
|---|---|---|
| [Thể lệ do người dùng cung cấp](https://drive.google.com/file/d/1fCugWOi2jqw5GgoNaG4IJDy_9pGXrUBA/view), kèm Kế hoạch 774-KH/HSV-ĐTN ngày 23/12/2026 | Đối chiếu trang 1–4 về đối tượng, hạn nộp và sơ khảo, trang 4–9 về chung kết, AI, công khai và trách nhiệm | Bản quét 10 trang. Chưa có mẫu thuyết minh, đường dẫn biểu mẫu hoặc văn bản đính chính trong bộ tài liệu được cung cấp |
| [Cổng thông tin Đồng Nai, hỗ trợ đào tạo và việc làm phục vụ sân bay Long Thành](https://dongnai.gov.vn/vi/news/San-bay-Long-Thanh/ho-tro-dao-tao-viec-lam-phuc-vu-san-bay-long-thanh-51051.html), tin ngày 10/02/2025 | Đặt vấn đề đào tạo tại chỗ, dịch vụ ngoài sân bay và logistics. Mục tiêu hỗ trợ đào tạo, tìm việc cho khoảng 4.800 người đến 2030 | Chỉ tiêu chính sách. Không dùng làm số tuyển dụng, đầu vào thuật toán hoặc số người đã được hỗ trợ |
| [Sổ nguồn của dự án](../DATA_SOURCES.md) và [trang tra cứu](http://localhost:3000/sources) | Nguồn tham khảo tuyển dụng và đào tạo, trạng thái, ngày truy cập, hạn | Giữ nhật ký của bản trước. Chưa xác nhận lại toàn bộ liên kết, gồm các trang hạn chế truy cập. Thông báo VIAGS Nội Bài mang tính lịch sử, tại địa bàn khác, đã hết hạn |
| [OpenStreetMap](https://www.openstreetmap.org/copyright), [mã dựng bản đồ](../scripts/basemap.py) | Các đường nền địa lý cục bộ | Điểm giả lập trên nền bản đồ. Chi phí đi lại ước tính từ khoảng cách thẳng × 1,3 × 1.500 đ/km. Không đo tuyến xe hoặc giá vé |
| [MiniLM đa ngôn ngữ](https://huggingface.co/sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2) và [phiên bản tệp](../backend/fetch_model.py) | Mô hình huấn luyện sẵn nạp tại máy, kiểm tệp theo mã băm | Chưa huấn luyện hoặc hiệu chuẩn bằng hồ sơ Đồng Nai. Bản ZIP bàn giao không chứa trọng số |
| [Nguồn minh họa](HINH_ANH.md) | Cảnh nhà ga và biểu tượng tính năng do công cụ tạo ảnh hỗ trợ ở bản trước | Cần ghi “minh họa” khi dùng độc lập. Ảnh QA được chụp từ ứng dụng |

[Trang dữ liệu](../frontend/app/sources/page.tsx) đọc danh mục nguồn từ [JSON](../frontend/lib/sources.json). Nếu sửa bảng nguồn công khai ở thư mục gốc, dùng `.\.venv\Scripts\python.exe -X utf8 scripts\sources.py`, kiểm tra lại tiêu đề, đường dẫn, ngày và trạng thái ở cả hai nơi trước khi build.

## Dữ liệu tự dựng và kết quả

| Tệp | Nguồn gốc và mục đích |
|---|---|
| [catalog.json](../backend/catalog.json) | 40 nghề, 31 khóa, 100 kỹ năng, 10 ngành, 7 vùng. Tổ chức, lương, ca, tọa độ, phí, quy mô, chứng chỉ và thời hạn của tin mẫu đều là giả định |
| [reports.py](../backend/reports.py) | Bộ 1.000 hồ sơ tổng hợp dùng hạt giống 2026. Một số lượng học, tốt nghiệp và có việc cho chương trình mẫu được sinh bằng mã khóa. Số do tổ chức tự nhập chưa có xác nhận độc lập |
| [optimization.py](../backend/optimization.py) | Quy tắc sinh hai nguyện vọng, ca, kỹ năng ban đầu, thời hạn, địa bàn và danh mục lớp đơn giản hóa. Tỷ lệ hoàn thành 85% là tham số thay đổi được |
| [Kết quả ghép cặp](../research/competition_results.csv) và [cấu hình](../research/competition_results.json) | 30 hạt giống và 4 tình huống kiểm tra, mỗi trường hợp có 4 phương pháp |
| [Hồ sơ gợi ý](../research/matching_cases.json), [tin gốc](../research/shield_cases.json), [tin biến thể](../research/shield_variants.json) | 16, 36 và 20 tình huống có nhãn do tác giả bộ kiểm thử xây dựng. Các lượt chạy lặp không làm tăng cỡ mẫu độc lập |
| [Ảnh và thông số kiểm tra](qa/competition/README.md) | Bản production cục bộ và tài khoản giả lập trên cụm QA. Không chứa CV người dùng thật |

## Nếu nhận dữ liệu thí điểm

Đề xuất ghi mã nguồn, đơn vị chịu trách nhiệm, ngày cập nhật, hạn sử dụng, địa bàn, đơn vị đo, phạm vi công bố và cách thu hồi. Kiểm tra tin, học phí và chứng chỉ với bên có thẩm quyền trước khi xuất bản. Lưu riêng khóa liên kết danh tính, chỉ dùng dữ liệu tối thiểu được phép, cho phép rút tham gia. Đánh dấu rõ dữ liệu mô phỏng trong mọi tệp xuất. Nếu không truy được nguồn thì ngừng dùng bản ghi đó cho quyết định. Hiện chưa có khảo sát đại diện, đối tác xác nhận hoặc theo dõi việc làm.
