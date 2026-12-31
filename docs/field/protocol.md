# Giao thức đối chứng và mẫu báo cáo

## Tự tìm và TerraWing

1. Chốt trước hai bộ nhiệm vụ X, Y có độ khó tương đương. X dùng nghề J01, 12 tuần, 2,5 triệu, vé 12.000 đ, ca 14–22h. Y dùng cùng nghề, đổi ca 22–06h. Cả hai dùng bảng giờ và điều kiện [ShiftWay](../learning/04_GIAI_THICH_SHIFTWAY.md), đủ THPT, quỹ 3,5 triệu, số tiền và lớp theo [ví dụ](../learning/03_GIAI_THICH_THUAT_TOAN_TOI_UU.md). Cho phép dời xe 30 phút. X cần dời chuyến về, Y có chuyến 06:10 ngày sau ngay lịch gốc. Chuẩn bị cùng thẻ nghề, kỹ năng, khóa và giấy tính ở cả hai điều kiện. Nhờ hai người chấm thử, khóa đáp án trước khi tuyển.
2. Chia thứ tự theo mã ngẫu nhiên thành bốn chuỗi cân bằng. Tự X → web Y, web X → tự Y, tự Y → web X, web Y → tự X. Cùng thiết bị, cùng hướng dẫn trung tính, nghỉ 2 phút, không tiết lộ đáp án giữa hai lượt. Cho tập thao tác với một ví dụ riêng trước. Ghi sự trợ giúp.
3. Đọc lời giao nhiệm vụ “Hãy xác định nghề, khóa còn thiếu, ngân sách, giờ ra khỏi nhà và xe về. Nếu chưa thể đi, hãy đề xuất một thay đổi hoặc nói rõ vì sao chưa đủ dữ liệu.” Bắt giờ sau khi đọc xong, dừng khi xác nhận trả lời hoặc hết 5 phút. Ghi 300 giây và cờ timeout khi hết giờ. Đánh dấu riêng từng điều kiện. Thành công khi trả lời đúng tất cả theo đáp án, gồm nhận biết không khả thi khi thích hợp. Không xóa lượt thất bại.
4. Hỏi người thử phân biệt điểm AI và cơ hội được tuyển, nơi kiểm tra lịch xe, cảm nhận hữu ích, điểm dễ hiểu nhầm. Xin phép trước mọi trích dẫn. Không thu hồ sơ thật.

## Phân tích

Ghép hai lượt bằng mã. Công bố cách tuyển, số từ chối nếu được phép, thiếu câu, mất lượt, lỗi và đặc điểm mẫu. Tỷ lệ thành công = số đúng toàn bộ / tổng lượt hợp lệ từng điều kiện, gồm hết giờ. Báo cặp chuyển từ sai sang đúng và ngược lại. Thời gian dùng trung vị và tứ phân vị hiệu số web − tự theo người, kèm phân tích riêng cặp hoàn tất cả hai. So theo thứ tự, nhiệm vụ và nhu cầu hỗ trợ. Tách tự đánh giá khỏi sự đúng. Không suy rộng từ mẫu thuận tiện. Gộp nhóm dưới 5 người để giảm nhận diện. Dừng nếu phát hiện khó chịu hoặc lộ dữ liệu.

## Đánh giá AI độc lập

Dùng [bảng nhãn](ratings.csv). Chốt phiên bản danh mục, bộ hồ sơ được phép sử dụng, K=3, lưu thứ hạng riêng và che khỏi hai người chấm. Mỗi người chấm toàn bộ cặp hồ sơ–nghề độc lập. 0 không phù hợp, 1 cần bổ sung có thể học, 2 phù hợp ngay theo bằng chứng. Thiếu bằng chứng thì để trống, ghi lý do. Giải quyết khác biệt qua người thứ ba, lưu cả bản đầu và bản cuối. Chống rò rỉ bằng cách chia theo người trước khi chỉnh trọng số. Đếm đồng thuận thô trên các cặp cùng có nhãn. Không đánh giá trên bộ hiệu chỉnh.

Nhãn 1–2 là liên quan. Precision@3 = số liên quan trong ba đầu / 3. Recall@3 = số đó / tổng nghề liên quan. DCG@3 = tổng (2^nhãn − 1)/log₂(hạng + 1). Chia cho DCG lý tưởng cùng K để có NDCG. Báo trung bình theo hồ sơ, số trường hợp mẫu số 0 tách riêng, số cặp chưa chấm và độ phân tán. Chỉ so hai mô hình trên cùng tập đã chấm đầy đủ. Hiện chưa có kết quả đánh giá độc lập.

## Mẫu biên bản kết quả chưa điền

Đợt ____ · người phụ trách ____ · cách xin phép ____ · tuyển ở đâu và lúc nào ____ · số được mời ____ · đồng ý ____ · đủ cặp ____ · thiếu ____ · mã phiên bản ____.

| Điều kiện | Đúng / tổng | Hết giờ | Trung vị giây và IQR | Hữu ích 1–5 | Cần trợ giúp |
|---|---|---|---|---|---|
| Tự tìm | | | | | |
| TerraWing | | | | | |

Hiệu số theo cặp ____ · tác động thứ tự ____ · trường hợp trái kỳ vọng ____ · phát hiện định tính ____ · sai lệch chọn mẫu ____ · thay đổi đề xuất và lịch kiểm tra lại ____ · ngày xóa ____.
