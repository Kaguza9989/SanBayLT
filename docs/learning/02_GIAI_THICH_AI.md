# 02 · AI xếp nghề như thế nào?

Hãy phân biệt ba câu hỏi. Người dùng đã làm gì? Kỹ năng nào họ xác nhận? Nghề nào có yêu cầu gần nhất? Mỗi câu có một nguồn bằng chứng khác nhau.

```text
Lời kể → chuẩn hóa và xét phủ định → gợi ý BRIDGES → xác nhận / từ chối
       → kỹ năng đã biết + nguyện vọng → vectơ → điểm tổng hợp → điều kiện còn thiếu
```

[BRIDGES, infer, Encoder, match](../../backend/intelligence.py) dùng từ điển, quy tắc và biểu diễn văn bản. “Làm nông” có thể gợi ý quản lý vật tư. Chỉ khi đánh dấu, kỹ năng mới vào nhóm xác nhận. “Chưa biết kiểm kê” không phải bằng chứng biết kiểm kê. Thử phủ định, thiếu dấu và từ địa phương. Ghi lại cả gợi ý sai.

MiniLM chạy ONNX trên máy khi có tệp đúng. Hai mô tả gần nghĩa có thể có vectơ gần nhau dù ít trùng từ. Cosine là tích vô hướng chia tích độ dài. Ví dụ (1,0) và (1,1) cho 1/√2 ≈ 0,707. Nhánh LSA học cấu trúc đồng xuất hiện từ TF-IDF rồi giảm chiều SVD trên danh mục. Staging ép dùng LSA. Chữ model trong phản hồi là căn cứ, tên sản phẩm không cho biết bộ mã hóa đang chạy.

## Điểm mặc định

| Thành phần | Điểm tối đa |
|---|---:|
| Kỹ năng bắt buộc / ưu tiên | 38 / 8 |
| Ngữ nghĩa / kỹ năng có thể chuyển | 20 / 8 |
| Khoảng cách / ngân sách | 6 / 6 |
| Lịch / sở thích / thu nhập kỳ vọng | 4 / 6 / 4 |

Lấy tổng trọng số nhân mức đáp ứng rồi làm tròn một chữ số. Ví dụ khớp 1/4 kỹ năng bắt buộc đóng góp 9,5 điểm. Thêm 3 kỹ năng làm phần này tăng 28,5 điểm. Tổng còn thay đổi vì vectơ, khóa cần học và chi phí cũng đổi. Nếu thiếu tín hiệu, một số yếu tố nhận giá trị trung tính 0,5. Hồ sơ hoàn toàn rỗng có điểm 0. Xem weights thực tế khi thay cấu hình.

Học vấn, chứng chỉ và lịch phải xem riêng. Với ví dụ kho vận, nút Trước và sau giữ nguyên hồ sơ gốc, thử tập kỹ năng mới mà chưa cấp chứng chỉ. Kiểm lại trong [bài thử](../../frontend/tests/shiftway.spec.ts). Cấm suy ra tỷ lệ đậu từ điểm xếp hạng. Cần [hai người chấm độc lập](../field/protocol.md) trước khi công bố độ chính xác.
