# 06 · Cách truy một con số

```text
Câu khẳng định → loại dữ liệu → chứng cứ gốc → phạm vi, ngày → được phép kết luận gì?
```

| Loại | Ví dụ | Cách kiểm tra |
|---|---|---|
| Có nguồn | Bối cảnh sinh kế khu tái định cư | [Sổ nguồn](../../frontend/lib/evidence45.json), mở trang gốc và đọc cả thời điểm |
| Khảo sát đội | Chưa có | [Mẫu đồng ý](../field/README.md), giữ tệp riêng |
| Mô phỏng | Nghề J01 và các khóa C01–03 | [Danh mục](../../backend/catalog.json), tra id và simulated |
| Giả định | Vé 12.000 đồng, 22 ca mỗi tháng | [Tham số](../../frontend/lib/shiftway.ts), thay giá rồi tính lại |
| Kết quả tính | Chi phí 528.000 đồng/tháng | 12.000 × 22 × 2 hoặc đối chiếu [kiểm thử](../../frontend/tests/shiftway.spec.ts) |

Phân biệt ngày công bố, ngày đọc và hạn nộp của từng tin. Một tin lịch sử chỉ chứng minh nội dung từng đăng. Không lấy mốc tuyển làm số người đã vào làm. Bài báo không phải khảo sát do đội thực hiện. Thông báo về một tuyến xe khác không xác nhận chuyến về tại Long Thành.

Mở [Trung tâm minh chứng](http://localhost:3000/sources#proof) → mở chi tiết → đối chiếu một dòng [CSV](../../research/results45/paired.csv). Có 30 × 4 × 3 = 360 dòng, đơn vị thống kê cho so sánh ghép cặp là 30 seed, không phải 360 mẫu độc lập. Xem [nguồn, tọa độ và giới hạn](../competition/NGUON.md). Khi có dữ liệu mới, bổ sung bản ghi có ngày cùng trạng thái kiểm tra, giữ phiên bản cũ, so kết quả trên tập cố định trước khi cập nhật mô hình.
