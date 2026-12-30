# Khả năng mở rộng

## Đã kiểm tra

Mô phỏng sinh từ 100 đến 10.000 người theo cấu hình cố định, gộp người có cùng tập phương án khả thi. [Biên bản](../EXPERIMENTS.md) ghi quy mô, giới hạn và các lượt chạy. Bài toán này khác với phục vụ 10.000 người dùng đồng thời. Chưa đo tải đồng thời toàn hệ thống.

## Nút thắt dự kiến và cách đo

| Vị trí | Thử nghiệm tiếp theo | Hành động khi cần |
|---|---|---|
| MiniLM và OCR dùng CPU | Đo thời gian lạnh, thời gian ấm, p50, p95, bộ nhớ cực đại, tỷ lệ hết hạn trên nhiều tài liệu khác nhau. | Tách hàng đợi đọc tệp và giới hạn tài nguyên theo tác vụ. Không cache nội dung riêng tư. |
| Lộ trình nhiều khóa | Tăng số khóa, ngã rẽ và tiền đề đồng thời. Theo dõi số trạng thái và số lần chạm ngưỡng. | Lọc ứng viên theo điều kiện cần, lưu đồ thị phiên bản và hiển thị trạng thái chưa chứng minh tối ưu. |
| Báo cáo tổng hợp | Tăng số bản ghi đã xác minh, đo thời gian lọc và chi phí truy vấn. | Tách bảng dữ liệu thường xuyên lọc khỏi JSON, thêm chỉ mục và bảng tổng hợp đã loại định danh. |
| Bản đồ nhiều vùng | Đo kích thước tải và độ trễ khi kéo, phóng to trên thiết bị thật. | Chuyển sang vector tiles tự lưu, cụm điểm, PostGIS khi thực sự cần truy vấn không gian. |
| Vận hành nhiều tiến trình | Chạy thử có giám sát trên môi trường riêng trước khi nhận dữ liệu thật. | Đồng bộ giới hạn tốc độ, kho phiên, lịch chạy và nâng cấp lược đồ. |

Ưu tiên mở rộng mỗi lần một địa bàn với từ điển nghề, nguồn, lịch và đầu mối thẩm định riêng. Không dùng trọng số hay các điểm vị trí mô phỏng của Long Thành làm cấu hình mặc định cho địa bàn mới.
