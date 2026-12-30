# Bộ câu hỏi phản biện cho hội đồng

Khi tập trả lời, mỗi thành viên nên mở đúng màn hình hoặc tệp có bằng chứng trước khi nêu kết luận. Các con số dưới đây thuộc [thí nghiệm nội bộ](../EXPERIMENTS.md).

## Đổi mới sáng tạo

**1. Người làm nông không có CV bắt đầu bằng cách nào?**  
Mở [Tư vấn nghề](http://localhost:3000/career), kể công việc từng làm, rồi chọn những kỹ năng đã thực hành. Nếu người dùng từ chối xác nhận “kiểm soát chất lượng”, hệ thống vẫn phải hiển thị kỹ năng này là thiếu với nghề yêu cầu nó. Có thể thử ngay bằng cách chuyển sang vị trí bảo quản hàng hóa.

**2. Khác biệt có thể trình diễn trong 30 giây là gì?**  
Ở tình huống A, chỉ xác nhận vận hành thiết bị và quản lý vật tư. Cùng mục tiêu kho vận, chọn giữa đường 12 tuần và đường 4 tuần. Chỉ vào điều kiện đầu vào làm thay đổi lựa chọn. Sau đó mở mô phỏng và giải thích tại sao một chỗ học cá nhân lại trở thành ràng buộc khi nhiều người cùng cần.

**3. Nhóm có khẳng định đây là giải pháp đầu tiên trên thị trường?**  
Chưa. Điểm nhóm đề xuất là kết nối ba nhiệm vụ trong một kịch bản địa phương có thể kiểm tra lại. Muốn tuyên bố tính mới ở mức thị trường hoặc nghiên cứu cần tổng quan hệ thống các giải pháp cùng loại và tiêu chí đối chiếu công khai.

## Trí tuệ nhân tạo và tối ưu hóa

**4. Phần nào là học máy, phần nào là quy tắc?**  
MiniLM mã hóa mô tả thành vector để so sánh ngữ nghĩa. Từ điển chuẩn hóa cách gọi, luật gợi ý kỹ năng chuyển đổi và kiểm tra điều kiện. Bài toán ngân sách dùng quy hoạch ràng buộc CP-SAT. Có thể xem tên mô hình đang chạy trong phần “Cách tính điểm”.

**5. Vì sao không đưa ra tỷ lệ trúng tuyển?**  
Chưa có dữ liệu kết quả tuyển dụng đủ tin cậy để huấn luyện và kiểm định một mô hình xác suất. Điểm chỉ giúp định hướng khám phá. Học vấn và chứng chỉ được kiểm tra riêng. Doanh nghiệp quyết định tuyển theo quy trình của họ.

**6. Các trọng số có căn cứ gì?**  
Nhóm chủ động ưu tiên kỹ năng người dùng đã xác nhận vì có thể kiểm tra lại. Đây là giả thuyết thiết kế. Trong [ALGORITHMS.md](../ALGORITHMS.md) có công thức và cách thay đổi trọng số. Bước kiểm định đề xuất là so sánh các cấu hình trên những người chưa dùng để điều chỉnh mô hình.

**7. Thử nghiệm có chứng minh phương pháp kết hợp tốt hơn?**  
Chưa. Tập kiểm thử 16 trường hợp do nhóm xây dựng quá nhỏ để suy rộng. Chính phương pháp kết hợp bỏ sót J20 trong ba đề xuất đầu ở ca LOG01. Cần chuyên gia chấm độc lập cả các nghề khác ngành có kỹ năng dùng chung.

**8. Nếu khóa C cần đồng thời A và B thì sao?**  
Trình diễn điều kiện của khóa “Quản lý hàng hóa”. Có quản lý vật tư vẫn chưa đủ nếu chưa biết kiểm kê. Trong [kiểm thử](../tests/test_intelligence.py), nhóm còn kiểm tra vòng phụ thuộc và so sánh với vét cạn trên 40 bài toán nhỏ.

**9. CP-SAT có luôn hơn tham lam?**  
Ở kịch bản 1.000 người, hạt giống 2026, bộ giải bố trí thêm tám người. Ở 10.000 người, tham lam và CP-SAT cùng đạt 1.145 chỗ trên ba hạt giống đã thử. Nếu cùng đáp ứng mục tiêu, có thể ưu tiên phương án đơn giản hơn hoặc so tiếp chi phí và thời lượng.

## An ninh mạng và quyền riêng tư

**10. AeroShield có thể bỏ sót tin cần cảnh báo không?**  
Có. Ở lượt trước trên 20 biến thể, phần mềm phát hiện 8 trong 10 tin cần cảnh báo. Hệ thống từng bỏ sót yêu cầu bằng lái xe và yêu cầu mua dụng cụ qua người môi giới, đồng thời báo nhầm một mô tả công việc. Sau khi sửa, [lượt kiểm tra mới](EXPERIMENT_RESULTS.md) khớp nhãn của bộ này. Các luật đã được chỉnh trên bộ mẫu nội bộ. Cần kiểm tra trên tập độc lập và không coi việc thiếu cảnh báo là bảo chứng.

**11. Dán liên kết lạ có khiến hệ thống tự mở trang đó?**  
Mô-đun đọc chuỗi ký tự và so sánh tên miền với nguồn đã biết tại máy. Không tự truy cập URL người dùng nhập. Người xem cần kiểm tra thủ công thông qua kênh của đơn vị phát hành. Cơ sở tham chiếu thật còn rất hẹp.

**12. Dữ liệu CV đi đâu?**  
API xử lý tệp tại máy, trả bản trích xuất để người dùng chỉnh sửa. Tệp gốc không được giữ trong cơ sở dữ liệu. Khi lưu hồ sơ, văn bản kinh nghiệm có thể vẫn chứa thông tin cá nhân. Cần đọc lại, loại nội dung không cần thiết và dùng chức năng xóa tài khoản khi muốn xóa dữ liệu của mình.

## Trải nghiệm người dùng

**13. Người có thị lực kém hoặc không dùng chuột xem đồ thị ra sao?**  
Chuyển sang chế độ chữ lớn, dùng nút phóng to ở đồ thị, phím Tab để chọn nút và phím mũi tên để dịch chuyển. Danh sách yêu cầu và từng bước học vẫn đọc được độc lập bên ngoài đồ thị. Cần thử thêm với người lao động và công nghệ hỗ trợ thực tế.

**14. Khi mất Internet còn chạy được phần nào?**  
Nếu đã chuẩn bị môi trường, tệp mô hình và dữ liệu tại máy, các tính toán cốt lõi có thể chạy qua máy chủ local. Nếu thiếu MiniLM, hệ thống dùng LSA. Đường dẫn tham khảo bên ngoài cần mạng. Không đánh đồng cài ứng dụng web với khả năng tắt luôn máy chủ.

## Kinh tế đô thị sân bay

**15. Vì sao tăng gấp đôi nhu cầu logistics không làm tăng gấp đôi số người được đào tạo?**  
Một tỷ đồng và số chỗ học vẫn cố định. Trong kịch bản D, logistics tăng 53 chỗ đào tạo, trong khi vận tải giảm 35, kho vận giảm 8, thương mại giảm 1. Tổng chỉ tăng 9 người. Đây là dịch chuyển cơ cấu trong mô hình, chưa phản ánh kết quả thực tế ở địa phương.

**16. Tối đa số người có công bằng giữa các ngành và địa bàn không?**  
Không có bảo đảm đó. Trong kịch bản cơ sở an toàn thông tin không được bố trí người nào. Nên công khai số chỗ theo ngành, vùng và cân nhắc ràng buộc tối thiểu sau tham vấn. Phân bổ mô phỏng không cấp quyền lợi cho cá nhân.

## Đầu tư và khả năng triển khai

**17. Ai trả tiền và lợi ích đo thế nào?**  
Chưa có khách hàng trả phí hoặc cam kết mua. Đề xuất thử với một đơn vị đào tạo và một đầu mối việc làm đã đồng ý. So thời gian tư vấn, tỷ lệ hoàn thành thao tác, số xác nhận sau đào tạo và chi phí trên mỗi kết quả có kiểm chứng. Tách chi phí vận hành hệ thống khỏi ngân sách học phí.

**18. Điều gì khiến nhóm dừng hoặc thu hẹp thử nghiệm?**  
Dừng thu thập nếu chưa có cơ chế đồng ý và xóa dữ liệu phù hợp. Ngừng giới thiệu tin không còn nguồn hoặc quá hạn. Khi dữ liệu chưa đủ để hiệu chỉnh, giữ chức năng ở chế độ mô phỏng và đối chiếu thủ công.
