# AI gợi ý nghề bằng cách nào?

V3 thêm nút từ chối cho gợi ý chưa chọn. Quyết định chặn tín hiệu chuyển đổi và phần văn bản kỹ năng tương ứng trong truy vấn lần này. Đổi mô tả sẽ xóa các từ chối. Xem [ca khó và đối chứng](VALIDATION_REPORT.md).

Một câu nên nhớ khi thuyết trình là “Máy gợi ý điều cần hỏi lại, người dùng xác nhận kỹ năng, rồi phần mềm giải thích thứ tự nghề.” Hãy mở [kết quả mẫu đã chạy](../research/competition_matching.json) song song với [mã tính điểm](../backend/intelligence.py).

## Từ câu kể tới danh sách kỹ năng

1. Người dùng kể “Tôi làm nông nghiệp 10 năm, có kinh nghiệm vận hành máy móc, quản lý vật tư và muốn tìm công việc ổn định gần sân bay Long Thành.” Ở bản demo, đây là nhân vật giả lập.
2. `/api/infer` chuẩn hóa chữ, đối chiếu cách gọi tương đương và một số cách phủ định. Từ điển nghề cũng đề xuất kỹ năng có thể chuyển sang công việc khác. Đây là luật viết tay. Có thể sai nếu câu mơ hồ, phủ định xa từ khóa hoặc dùng cách gọi địa phương.
3. Khi có MiniLM, chương trình còn mã hóa các cụm từ thành dãy số để so độ gần nghĩa với danh mục. Giữ gợi ý ngữ nghĩa khi độ gần tốt nhất ít nhất 0,76 và hơn lựa chọn tiếp theo ít nhất 0,08. Đây là hai ngưỡng kỹ thuật thử nghiệm, chưa hiệu chuẩn trên người dân địa phương.
4. Đánh dấu **Vận hành thiết bị** và **Quản lý vật tư** nếu đúng. Một gợi ý bỏ trống không được tính là kỹ năng bắt buộc đã có. Tuy nhiên tín hiệu chuyển nghề và truy vấn ngữ nghĩa có thể chịu ảnh hưởng từ câu kể. Không diễn giải việc bỏ chọn thành xóa mọi ảnh hưởng của văn bản.
5. `/api/demo/match` xét danh mục cố định. Ngoài demo, `/api/match` có thể dùng thông tin tổ chức đã công bố. Hệ thống kết hợp kỹ năng khai báo với đầu ra các khóa đã đánh dấu học xong. Người dùng tự khai, chưa kiểm định tay nghề.

## Học máy nằm ở đâu?

[Mô hình tải về](../backend/fetch_model.py) là `sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2` huấn luyện sẵn, chạy ONNX cục bộ. Bộ mã hóa biểu diễn các khái niệm đã nhận diện và mô tả nghề trong cùng không gian số. Các hướng gần nhau cho điểm tương đồng cao hơn. Phần mềm dùng lại biểu diễn danh mục để tránh tính lặp. Khi thiếu mô hình, hệ thống dùng LSA, học các liên hệ từ văn bản của chính danh mục. Lúc đó gợi ý theo ngưỡng MiniLM bị tắt và thứ tự có thể đổi. Đọc trường `model` của chính lần chạy.

Không có cuộc hội thoại với GPT khi sử dụng sản phẩm. Phần mềm tự tạo câu giải thích từ điều kiện, tên kỹ năng, dữ liệu và phép tính. OCR đọc chữ trong tài liệu. AeroShield dùng quy tắc và nguồn so sánh. Trình xếp lớp dùng tối ưu toán học. Các phần này có nhiệm vụ riêng.

## Thử tính lại bằng tay

Với mỗi nghề, lấy từng mức từ 0 đến 1 nhân với trọng số dưới đây, cộng lại rồi làm tròn một chữ số thập phân. Cột cuối là giá trị trước khi nhân của J06, lấy từ `top3[0].components`, đã rút gọn ở mức 5 chữ số.

| Thành phần | Điểm tối đa | Cách tính | J06 |
|---|---:|---|---:|
| Bắt buộc | 38 | Số yêu cầu đã có chia số yêu cầu | 0,33333 |
| Ưu tiên | 8 | Tỷ lệ tiêu chí ưu tiên đã có | 0,5 |
| Gần nghĩa | 20 | Tương đồng do bộ mã hóa trả về | 0,68896 |
| Chuyển đổi | 8 | Số gợi ý trùng yêu cầu hoặc ưu tiên chia tổng của hai nhóm | 0 |
| Đi lại | 6 | 1 / (1 + km / 15) | 0,48544 |
| Học phí | 6 | Tỷ lệ ngân sách trên chi phí, tối đa 1 | 1 |
| Lịch học | 4 | Tỷ lệ khóa không xung đột theo nhãn ca | 1 |
| Quan tâm | 6 | Ngành hoặc nghề khớp mong muốn | 1 |
| Lương | 4 | Lương tin đăng chia mức mong muốn, tối đa 1 | 1 |

Kết quả **53,4/100**, chỉ là điểm xếp hạng. Trọng số do người phát triển chọn. Khi không khai nhiều điều kiện như khoảng cách, giờ học hoặc lương, thành phần tương ứng thường nhận 0,5. Lộ trình thiếu điều kiện không được điểm lịch và ngân sách. Khi hoàn toàn thiếu tín hiệu, các thành phần về 0. Học vấn và chứng chỉ được báo riêng. Nếu bằng điểm thì xếp theo mã nghề. Chọn nghề mục tiêu có thể mở một nghề khác với nghề đứng đầu.

## Tại sao không chốt ngay xe nâng?

Trong lần chạy mẫu, nghề xe nâng đứng đầu nhờ đã có kỹ năng vận hành thiết bị, có lợi thế quản lý vật tư, hợp ngành và hai lớp buổi tối. Chỉ 1/3 kỹ năng bắt buộc đã khai báo. Còn thiếu an toàn lao động và vận hành xe nâng, cần xác minh chứng chỉ. Nghề kho vận được 53,2 điểm, chênh **0,2**. Điểm khác biệt nhỏ như vậy chưa cho thấy lựa chọn tốt hơn trong thực tế. Mở cả hai nghề để hỏi thêm về ca làm, di chuyển, điều kiện sức khỏe và chi phí.

## Kiểm định tiếp theo

Nên nhờ hai chuyên gia nghề độc lập chấm hồ sơ đã có sự đồng ý, tách riêng bộ điều chỉnh trọng số và bộ đánh giá, ghi nhận bất đồng, đo theo nhóm và xem từng lần gợi ý sai. Thử bỏ từng tín hiệu như ngân sách hay vị trí để kiểm tra sai lệch. Chưa được dùng điểm để tự động từ chối ứng viên hoặc cấp trợ cấp. [Bảng thực nghiệm hiện có](EXPERIMENT_RESULTS.md) chỉ dùng nhãn nội bộ.
