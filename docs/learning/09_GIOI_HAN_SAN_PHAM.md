# 09 · Khi nào không được kết luận?

```text
Điểm phù hợp → có cách học? → đủ tiền trong kỳ? → đủ hai lượt xe? → được phân bổ?
                                                                            ↓
                                            vẫn cần xác minh riêng với trường và nơi tuyển
```

1. Kỹ năng, hoàn thành khóa và hồ sơ tự khai có thể sai. [Điểm AI](../../backend/intelligence.py) chịu ảnh hưởng từ trọng số và danh mục. Chưa có nhãn độc lập hay tỷ lệ trúng tuyển. Việc tăng điểm sau khi thêm kỹ năng không xác nhận đã học.
2. [Lịch](../../backend/shiftway.py) lặp theo ngày, không có giao thông trực tiếp, xe hỏng, chậm chuyến, nhiều tuyến tùy chọn, ngày nghỉ hay thời gian chăm sóc gia đình. Một khung chung không đủ chứng minh cả chuỗi khóa đi được. Không có tọa độ nhà. Cần xác minh điểm đón với chủ xe và từng buổi với trường.
3. Tài chính minh họa. 3 tháng hoàn vốn chỉ khi có việc ngay sau khóa, lương và chi phí đúng giả định. Quỹ ban đầu và chi phí kinh tế là hai đại lượng khác nhau. Đổi thu nhập mới về 6 triệu, chênh ròng sẽ âm 528.000 đồng. Không lấy giá trị tuyệt đối để tính hoàn vốn.
4. [Phân bổ](../../research/shiftway45.py) giả định một gói mỗi người, mức hỗ trợ đã cho, không thêm chi phí dời xe. Trần vùng không bảo đảm công bằng cá nhân. Không giao cho thuật toán quyền tuyển, từ chối hay xét hỗ trợ. Cần ý kiến đại diện cư dân, kênh khiếu nại và người chịu trách nhiệm quyết định.
5. Môi trường thử nghiệm chỉ là máy hiện tại. Lighthouse lab không phản ánh điện thoại thật. Không có kiểm toán bảo mật, tải phân tán hoặc xác nhận triển khai công khai mới.

Trước khi thử thực địa, tách hiệu quả **tìm được phương án** khỏi kết quả **học xong, có việc, giữ được việc**. Chỉ số thứ hai đòi hỏi theo dõi tự nguyện dài hơn và dữ liệu đối chứng. Ghi trường hợp không cải thiện trước khi kể câu chuyện thành công.
