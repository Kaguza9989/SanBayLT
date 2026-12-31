# TerraWing Đồng Nai · giải trình hiện hành

[Thông tin đã xác nhận và vai trò dự kiến](competition/DOI_VA_AI.md) · [Bảng kê đóng góp cần xác nhận](learning/10_DONG_GOP_CUA_CON_NGUOI_VA_AI.md).

---

**Tài liệu các phiên bản trước được lưu để tra cứu**

# Khai báo sử dụng AI và đóng góp của đội

V3 bổ sung hỗ trợ của Codex trong đọc nguồn công khai, chuẩn hóa bản ghi, thiết kế tình huống và nhãn nội bộ, sửa API và giao diện, viết phiếu, công cụ tổng hợp, báo cáo, kiểm thử và tự chấm. Không có khảo sát hay đánh giá chuyên gia do AI thay mặt. Đội phải kiểm tra nguồn, công thức, quyền sử dụng, ghi rõ đóng góp thật và chịu trách nhiệm nội dung.

**Bản nháp cần từng thành viên xác nhận trước khi nộp.** Căn cứ [thể lệ cuộc thi](https://drive.google.com/file/d/1fCugWOi2jqw5GgoNaG4IJDy_9pGXrUBA/view), trang 7–8. Đội phải trực tiếp nghiên cứu, xây dựng hoặc phát triển sáng kiến và chịu trách nhiệm về tính chính xác, quyền sử dụng tài liệu và khả năng làm chủ giải pháp. Không ký thay thành viên.

## Nội dung có căn cứ để đưa vào hồ sơ

AeroLink Đồng Nai đã có nguyên mẫu trước đợt kiểm định. Trong đợt hoàn thiện này, trợ lý lập trình OpenAI Codex trực tiếp đọc mã, đề xuất và thực hiện thay đổi ở frontend, backend, công cụ kiểm thử và đo lường. Trợ lý cũng chạy thử nghiệm trên dữ liệu mẫu, kiểm tra ảnh giao diện, hỗ trợ đối chiếu thể lệ và soạn bản nháp tài liệu, bài giới thiệu. Mã, kết quả và văn bản cần được đội kiểm tra, hiểu và chỉnh sửa trước khi nhận trách nhiệm. Không gán phần mã do trợ lý tạo cho một sinh viên nếu người đó chưa thực hiện công việc được khai.

Phần minh họa nhà ga và biểu tượng tính năng của bản trước có dùng ImageGen, xem [nhật ký hình ảnh](HINH_ANH.md). Ảnh chụp giao diện trong bộ kiểm định lấy từ ứng dụng đang chạy. Chưa có cơ sở xác nhận đầy đủ quy trình dùng AI ở các giai đoạn trước, cần bổ sung từ lịch sử thật.

| Trong sản phẩm | Công nghệ và giới hạn |
|---|---|
| Diễn giải kỹ năng, xếp nghề | Từ điển, luật, mô hình MiniLM đa ngôn ngữ huấn luyện sẵn hoặc LSA cục bộ, trọng số thủ công. Chưa có huấn luyện riêng trên cư dân |
| Đọc tài liệu | OCR và phân tích cấu trúc, có thể nhận nhầm. Người dùng phải kiểm tra |
| Đồ thị và lớp học | Quan hệ đầu vào, tìm tập khóa, kiểm tra điều kiện và tối ưu CP-SAT. Đồ thị được dựng từ dữ liệu có cấu trúc |
| AeroShield | Luật nhận diện và nguồn đối chiếu hữu hạn, chỉ hỗ trợ sàng lọc |
| Thực nghiệm | Mã Python sinh người học giả lập có hạt giống và tính kết quả. Không có khảo sát, quan hệ đối tác hay việc làm thực tế được xác nhận trong đợt này |

## Nội dung đội phải hoàn tất

Điền một hàng cho mỗi người trong đội 3–5 thành viên. Xóa hàng thừa và thêm minh chứng thật. Bảng trống thể hiện thông tin chưa được cung cấp.

| Họ tên và vai trò | Việc tự thực hiện, quyết định cá nhân | Tệp, nhật ký, minh chứng và ngày | AI hỗ trợ gì, cách kiểm tra lại |
|---|---|---|---|
| | | | |
| | | | |
| | | | |
| | | | |
| | | | |

- Xác nhận thời điểm hình thành, tác giả nguyên mẫu, các công cụ đã dùng, các lần tham gia hoặc đạt giải trước đây nếu có và phạm vi quyền với từng thành phần. Đừng khai “chưa dự thi” khi chưa kiểm tra.
- Phân biệt phần có sẵn như danh mục nghề, cổng tổ chức, phân tích, bộ giải và phần mới trong [nhật ký kiểm định](PROJECT_AUDIT.md) như cách ly demo, giải thích thứ hạng, so sánh ở cùng cấu hình và phép thử lặp.
- Mỗi người chạy lại phần liên quan và ghi một lỗi hoặc lựa chọn kỹ thuật mình có thể giải thích. Đối chiếu mã, số liệu, ảnh và nguồn trước khi ký. Nếu có nội dung hạn chế công bố, nêu phạm vi trong hồ sơ và thống nhất với Ban Tổ chức.
- Không dùng AI, Internet hoặc hỗ trợ bên ngoài trong thời gian chuẩn bị sau khi nhận luận đề và trong phần tranh biện. Xem trang 5 của thể lệ.
