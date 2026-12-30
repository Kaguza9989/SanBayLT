# Thiết kế nghiên cứu AeroLink Đồng Nai

**Tên đề tài**  
Nghiên cứu và phát triển nền tảng ứng dụng trí tuệ nhân tạo và thuật toán tối ưu hóa trong chuyển đổi nghề nghiệp, phát triển nguồn nhân lực và sinh kế bền vững cho người dân vùng đô thị sân bay Long Thành.

**Phạm vi hiện tại**  
Đây là nguyên mẫu phần mềm có thí nghiệm tính toán trên dữ liệu giả lập. Nhóm chưa thực hiện khảo sát đại diện tại Đồng Nai, chưa xác nhận kết quả việc làm với doanh nghiệp và chưa kiểm định tác động kinh tế – xã hội.

## Lý do chọn bài toán

[Bài viết của Cổng thông tin Đồng Nai về đề án phát triển nhân lực](https://dongnai.gov.vn/vi/news/San-bay-Long-Thanh/ho-tro-dao-tao-viec-lam-phuc-vu-san-bay-long-thanh-51051.html) đề cập đào tạo người lao động tại chỗ để phục vụ hoạt động trong và ngoài sân bay. [Phản ánh của Báo Đồng Nai về khu Lộc An – Bình Sơn](https://baodongnai.com.vn/kinh-te/ha-tang-du-an/202608/dong-nai-tai-dinh-cu-khong-chi-la-noi-o-moi-ma-se-la-khoi-dau-moi-4403161/) đặt vấn đề sinh kế trong quá trình tái định cư. Hai nguồn cho thấy một nhu cầu cần nghiên cứu. Chúng chưa cho biết bao nhiêu người cần dùng AeroLink hoặc sẵn sàng theo học.

Hãy xét một lao động đã quen với máy móc và quản lý vật tư. Để quyết định có theo nghề kho vận hay không, người này cần biết phần kinh nghiệm nào có thể dùng lại, còn thiếu điều kiện nào, thời gian học và khoản phải trả. Ở quy mô địa phương, nhiều người có thể cùng quan tâm một lớp còn ít chỗ. Nhóm nghiên cứu tách quyết định cá nhân, bài toán cơ cấu lớp và việc kiểm tra nguồn tuyển dụng thành ba nhiệm vụ đo lường được.

## Câu hỏi và đối chứng

| Câu hỏi | Đơn vị đánh giá | Đối chứng và thước đo | Điều có thể bác bỏ giả thuyết |
|---|---|---|---|
| Q1. Kết hợp ngữ nghĩa, kỹ năng đã xác nhận và điều kiện học có giúp đưa nghề liên quan lên đầu danh sách? | Một hồ sơ và tập nghề được đánh giá liên quan | Từ khóa, TF-IDF, MiniLM và mô hình kết hợp. Theo dõi Precision@3, Recall@3, NDCG@3, thời gian xử lý. | Phương pháp đơn giản cho kết quả tương đương trên mẫu độc lập hoặc cách kết hợp gây bất lợi đáng kể cho nhóm người dùng. |
| Q2. Cùng ngân sách, lịch và sức chứa, xét đồng thời nhiều lựa chọn có giúp bố trí thêm người? | Một kịch bản có dân số, danh mục và giới hạn cố định | Chia đều, ngẫu nhiên, tham lam, CP-SAT. Đo số người riêng biệt, chi phí, thời gian, khoảng cách tới nghiệm có chứng minh, mức tiếp cận theo vùng. | Phương pháp tham lam đạt cùng kết quả với chi phí tính toán thấp hơn hoặc tối đa tổng số người khiến các ngành thiết yếu thiếu chỗ. |
| Q3. Đối chiếu thông báo với nguồn có thể phát hiện sai lệch nào và khi nào cần người xác minh? | Một văn bản hoặc URL được gán nhãn | So với nhãn kỳ vọng bốn trạng thái. Đo độ chính xác cảnh báo, độ bao phủ, F1, cảnh báo nhầm, tỷ lệ chuyển kiểm tra thủ công. | Bỏ sót cách diễn đạt quen thuộc, cảnh báo nhầm câu phủ định hoặc quá nhiều trường hợp cần người xác minh. |

## Thiết kế và khả năng tái lập

- [Danh mục mô phỏng và sổ nguồn công khai](DATA_SOURCES.md) tách biệt tin tham khảo đã hết hạn khỏi dữ liệu trình diễn. Thời hạn và số tiền trong danh mục mô phỏng không đại diện mức thị trường.
- [Mô hình cá nhân](ALGORITHMS.md) có từ điển chuẩn hóa, luật chuyển đổi, mã hóa câu, điểm đa tiêu chí và tìm tập khóa thỏa điều kiện đồng thời. Xem cơ sở phương pháp trong [Sentence-BERT](https://aclanthology.org/D19-1410/) và [nghiên cứu biểu diễn đa ngôn ngữ](https://aclanthology.org/2020.emnlp-main.365/).
- [Mô hình nhóm](OPTIMIZATION.md) lập phương án số lượng nguyên bằng [OR-Tools CP-SAT](https://developers.google.com/optimization/cp/cp_solver). Mô hình sử dụng danh mục rút gọn riêng để kiểm soát biến và lịch. Không nhập người học vào bài toán từ tài khoản thật.
- [AeroShield](backend/shield.py) đối chiếu trường thông tin và nhận biết cụm từ rủi ro tại máy. Tập nhãn gồm ví dụ đúng, khác nguồn, có rủi ro và thiếu bằng chứng. Bộ thử nghiệm văn bản chưa đánh giá độ chính xác của OCR.
- [Biên bản thí nghiệm](EXPERIMENTS.md) dẫn đến đầu vào, câu lệnh, kết quả từng lượt và phân tích các ca thất bại. Các lần lặp cùng dữ liệu đo độ ổn định khi chạy. Không xem đó là thêm người tham gia nghiên cứu.

## Những kết luận có thể rút ra

Ở các tình huống nội bộ đã thử, hệ thống tìm được đường học có nhiều điều kiện, trả phương án ngân sách có thể kiểm tra lại và nêu được một số khác biệt trong tin tuyển dụng. Nhóm cũng ghi nhận trường hợp gợi ý thiếu lựa chọn khác ngành, trường hợp thuật toán đơn giản đạt cùng số người với bộ giải và thông báo bị sửa nhưng được xếp vào nhóm chưa đủ bằng chứng.

Không dùng các kết quả này để dự báo nhu cầu tuyển hiện tại, tính số người được bảo đảm việc làm, xác định mức trợ cấp hay ước lượng lợi ích tài chính của địa phương.

## Đề xuất kiểm định ngoài thực địa

**Bước 1. Xác lập nguồn và sự đồng ý.** Mời người lao động, sinh viên, cơ sở đào tạo và doanh nghiệp tham gia tự nguyện. Giải thích mục đích, phạm vi sử dụng, thời hạn lưu và quyền rút lui. Chỉ thu thập trường cần thiết. Tách thông tin liên hệ khỏi bản dùng đánh giá. Không đưa tình trạng tái định cư vào công thức xếp hạng.

**Bước 2. Chuẩn hóa đánh giá nghề.** Mỗi hồ sơ được ít nhất hai người có chuyên môn đánh giá độc lập, ẩn tên phương pháp. Tách hai câu hỏi “nghề đáng tìm hiểu” và “đã đáp ứng yêu cầu bắt buộc”. Ghi nhận bất đồng, công bố độ đồng thuận và quy trình phân xử. Chia mẫu theo người và thời điểm để tránh cùng một hồ sơ rơi vào cả tập hiệu chỉnh và tập kiểm định.

**Bước 3. Đối chiếu năng lực đào tạo.** Xin dữ liệu còn hiệu lực về giờ học, điều kiện vào lớp, học phí, số chỗ, kỹ năng và chỉ tiêu. Chạy lại cùng đầu vào với phương án hiện hành. Phân tích độ nhạy khi chi phí, tỷ lệ hoàn thành và nhu cầu thay đổi. So sánh cơ cấu ngành và vùng, kể cả lớp bị bỏ trống khi tối đa số người.

**Bước 4. Đánh giá mức an toàn.** Lập kho thông báo có nguồn gốc và phiên bản rõ ràng. Tách tập theo đơn vị phát hành và mẫu văn bản. Bổ sung dữ liệu có lỗi OCR, chữ không dấu, mức tiền viết bằng chữ và câu phủ định. Duy trì kênh xác minh thủ công khi thông tin mâu thuẫn hoặc thiếu nguồn.

**Bước 5. Theo dõi đầu ra.** Đề xuất đo tỷ lệ hoàn thành thao tác, thời gian làm hồ sơ, đăng ký và hoàn thành khóa, số người đáp ứng thêm tiêu chí, kết quả việc làm tự báo và kết quả có xác nhận ở các mốc 3 và 6 tháng. Công bố mẫu số cùng mức mất dấu. Chỉ ước lượng tác động nhân quả nếu đã có thiết kế đối chứng thích hợp, tránh suy luận từ tương quan trước và sau.

Các bước trên là đề xuất. Chưa có đơn vị nào được coi là đối tác triển khai theo tài liệu này.
