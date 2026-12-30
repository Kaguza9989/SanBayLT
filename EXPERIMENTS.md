# Biên bản ba thí nghiệm tính toán

[Thiết kế V3](docs/RESEARCH_METHODOLOGY.md) và [kết quả mới nhất](docs/VALIDATION_REPORT.md). Các bảng bên dưới lưu mốc cũ.

Mốc nghiên cứu ban đầu. Để trình bày bản dự thi hiện tại, xem [đối chứng 30 cặp, hai bộ mã hóa và kết quả sau sửa luật](docs/EXPERIMENT_RESULTS.md). Giữ nguyên các bảng cũ để so sánh lịch sử.

Bản ghi được tổng hợp từ tệp kết quả trong `research/` ngày 30/12/2026 tại máy dự án. Mọi hồ sơ, nhu cầu, mức phí và tình huống đánh giá đều phục vụ thử nghiệm. Các bảng dưới đây không phải kết quả khảo sát người dân.

## Chạy lại trên Windows

Từ thư mục dự án đã cài theo README, sử dụng PowerShell. Giữ bản sao CSV và JSON trước khi chạy nếu cần so sánh với lần cũ. Các chương trình ghi đè kết quả cùng tên.

```powershell
.venv\Scripts\python -m backend.fetch_model
.venv\Scripts\python -m research.matching
.venv\Scripts\python -m research.optimization
.venv\Scripts\python -m research.shield
.venv\Scripts\python -m pytest -q tests
```

Dòng tải mô hình chỉ cần cho lần đầu muốn dùng MiniLM. Khi thiếu tệp, kiểm tra `model` trong kết quả vì LSA và MiniLM là hai cấu hình khác nhau. Giữ nguyên trọng số mặc định khi tái lập. Máy gốc chạy Windows, Python 3.12.10 và các phiên bản trong [requirements.txt](backend/requirements.txt). Mã cố định hạt giống, nhưng thời gian CPU, giới hạn bộ giải và khác biệt phần cứng vẫn có thể ảnh hưởng kết quả.

## 1. Gợi ý nghề nghiệp

[Mã chạy](research/matching.py) · [16 tình huống](research/matching_cases.json) · [192 dòng chi tiết](research/matching_results.csv) · [Tổng hợp](research/matching_results.json)

Bốn phương pháp dùng cùng hồ sơ và 40 nghề. Xáo trộn thứ tự với hạt giống 2026, chạy ba lượt sau khi khởi động. Nhãn kỳ vọng được ghi sẵn trong từng tình huống kiểm tra. Mỗi ca có một hoặc hai nghề liên quan theo thiết kế nội bộ, tổng cộng 23 nhãn dương. Với ca thiếu nhãn, mã chỉ ghi thời gian và danh sách dự đoán.

| Phương pháp | Precision@3 | Recall@3 | NDCG@3 | Trung bình mỗi hồ sơ, ms |
|---|---:|---:|---:|---:|
| Số từ chung | 0,43750 | 0,93750 | 0,95164 | 0,094 |
| TF-IDF | 0,43750 | 0,93750 | 0,95164 | 0,888 |
| MiniLM đa ngôn ngữ | 0,43750 | 0,93750 | 0,90049 | 8,222 |
| Kết hợp kỹ năng và ngữ nghĩa | 0,45833 | 0,96875 | 0,97582 | 45,394 |

Precision@3 chia số nhãn tìm thấy trong ba gợi ý đầu cho 3. Recall@3 chia cho số nhãn kỳ vọng của từng tình huống. NDCG@3 giảm trọng số các nghề ở vị trí thấp theo logarit rồi chia cho giá trị tốt nhất của cùng tình huống. Bảng lấy trung bình theo hồ sơ. Vì chỉ có 23 nhãn trong 48 vị trí được xem xét mỗi lượt, Precision@3 không thể vượt 23/48 ở tập này.

**Đọc một ca thất bại.** LOG01 kỳ vọng J01 và J20. Phương pháp kết hợp trả J01, J04, J05, bỏ sót vị trí thủ kho dụng cụ kỹ thuật J20. Cần thử thêm hồ sơ có kỹ năng dùng chung giữa nhiều ngành. Các nhãn chưa phản ánh đánh giá độc lập từ người lao động hay chuyên gia. Không thể dùng chênh lệch trong bảng để chứng minh mô hình nào tốt hơn ngoài thực tế.

Thời gian kết hợp bao gồm tạo phương án học và đồ thị giải thích. Các đối chứng chỉ xếp hạng. Chênh lệch thời gian vì thế phản ánh khối lượng công việc của từng quy trình.

## 2. Tối ưu ngân sách đào tạo

[Mã chạy](research/optimization.py) · [1.000 hồ sơ mẫu](research/optimization_population.csv) · [276 dòng so sánh](research/optimization_results.csv) · [69 lượt mô phỏng](research/optimization_results.json) · [Đặc tả bộ giải](OPTIMIZATION.md)

Thử năm quy mô 100, 500, 1.000, 5.000 và 10.000 người với ba hạt giống 2026, 2027, 2028. Mỗi trường hợp lặp ba lần. Thêm tám kịch bản thay đổi thông số ở hạt giống 2026, mỗi kịch bản ba lần. Mỗi lượt so bốn phương pháp trên cùng danh sách lộ trình khả thi và cùng ràng buộc.

Bảng sau lấy riêng kịch bản cơ sở 1.000 người, 1 tỷ đồng, hạt giống 2026 và tỷ lệ hoàn thành giả định 85%. Cột thời gian là trung vị ba lượt, chưa gồm dựng dữ liệu chung. Chênh lệch tính theo số người được bố trí so với nghiệm tối ưu đã chứng minh.

| Phương pháp | Bố trí | Dự kiến đủ thêm tiêu chí | Tổng phí, triệu đồng | Phí/người, đồng | Dùng ngân sách | Trung vị, ms | Chênh người |
|---|---:|---:|---:|---:|---:|---:|---:|
| Đồng đều | 475 | 404 | 986,30 | 2.076.421 | 98,63% | 1,204 | 49 |
| Ngẫu nhiên | 403 | 343 | 999,90 | 2.481.141 | 99,99% | 1,787 | 121 |
| Tham lam | 516 | 439 | 999,25 | 1.936.531 | 99,92% | 0,476 | 8 |
| OR-Tools CP-SAT | 524 | 445 | 998,00 | 1.904.580 | 99,80% | 97,544 | 0 |

Bộ giải trả `OPTIMAL` trong 69 lượt lưu ở tệp gốc. Ở 1.000 người qua ba hạt giống, số người được bố trí lần lượt là 524, 518 và 524. Ở 10.000 người, cả cách đồng đều, tham lam và CP-SAT đều bố trí 1.145 người với từng hạt giống. Không có bằng chứng CP-SAT luôn tạo thêm chỗ học.

**Chi phí cơ hội.** Khi nhu cầu logistics tăng từ 80 lên 160, số người được bố trí cho logistics tăng từ 80 lên 133. Vận tải giảm từ 81 xuống 46, kho vận giảm từ 136 xuống 128 và thương mại giảm một chỗ. Tổng chỉ tăng từ 524 lên 533. Trong hai trường hợp này an toàn thông tin không được bố trí người nào. Cần thảo luận mức tối thiểu cho ngành thiết yếu trước khi dùng mô hình làm công cụ hoạch định.

Khi ngân sách giảm 30%, phương án ghi nhận 396 người được bố trí và 337 người dự kiến bổ sung đủ tiêu chí. Chỉ tiêu thứ hai là phép nhân giả định, chưa tính quyết định của doanh nghiệp, tỷ lệ thi đạt hay việc làm có xác nhận.

## 3. Đối chiếu tin tuyển dụng

[Chương trình](research/shield.py) · [Thay đổi trong luật đối chiếu](research/shield_changes.diff) · [36 ca ban đầu](research/shield_cases.json) · [20 biến thể bổ sung](research/shield_variants.json)

Mỗi bộ được xáo trộn năm lượt với hạt giống 2026. Cả hai bộ đều là tình huống gán nhãn nội bộ và được dùng trong quá trình phát triển. Đã lưu kết quả trước khi sửa và chạy lại trên cùng các nhãn sau khi sửa. Mỗi cột dưới đây thể hiện kết quả của một lượt. Năm lượt cho cùng số ca ở từng ô. Lặp lại chỉ thay đổi thứ tự và thời gian thực thi.

| Chỉ số | 36 ca trước sửa | 36 ca sau sửa | 20 biến thể trước sửa | 20 biến thể sau sửa |
|---|---:|---:|---:|---:|
| Cảnh báo đúng | 17 | 20 | 1 | 8 |
| Cảnh báo nhầm | 0 | 0 | 2 | 1 |
| Không cảnh báo đúng | 16 | 16 | 8 | 9 |
| Bỏ sót | 3 | 0 | 9 | 2 |
| Precision | 1,0000 | 1,0000 | 0,3333 | 0,8889 |
| Recall | 0,8500 | 1,0000 | 0,1000 | 0,8000 |
| F1 | 0,9189 | 1,0000 | 0,1538 | 0,8421 |
| Tỷ lệ cảnh báo nhầm | 0,0000 | 0,0000 | 0,2000 | 0,1000 |
| Cần xác minh thủ công | 15/36 | 12/36 | 17/20 | 11/20 |
| Đúng trạng thái trong bốn loại | 33/36 | 36/36 | 9/20 | 17/20 |
| Kết quả từng lượt | [JSON](research/shield_before.json) | [JSON](research/shield_results.json) | [JSON](research/shield_variants_before.json) | [JSON](research/shield_variants_results.json) |
| Chi tiết từng mẫu | [CSV](research/shield_before.csv) | [CSV](research/shield_results.csv) | [CSV](research/shield_variants_before.csv) | [CSV](research/shield_variants_results.csv) |

Phép đo nhị phân gộp sai khác và rủi ro thành nhóm cần cảnh báo. Trạng thái chưa đủ dữ liệu yêu cầu kiểm tra thủ công và không được tính là cảnh báo dương. Bộ 36 ca gồm 4 trùng khớp, 10 sai khác, 10 rủi ro và 12 thiếu thông tin. Bộ 20 biến thể có 5 sai khác, 5 rủi ro và 10 thiếu thông tin.

**Thay đổi sau khi đọc lỗi.** Bộ ban đầu có ba ca 11, 12 và 23 rơi vào nhóm chưa đủ dữ liệu. Đã bổ sung chuẩn hóa mức lương viết bằng chữ, khoảng lương, thời lượng kinh nghiệm, cách ghi ngày và yêu cầu nộp khoản bảo đảm. Cả ba ca đã được nhận diện trong lần sau. Do luật được phát triển với các ví dụ này, kết quả 36/36 chỉ có ý nghĩa kiểm tra hồi quy.

**Giới hạn quan sát được.** Trong bộ biến thể, phiên bản sau sửa bỏ sót ca 4 về bằng lái xe và ca 10 về mua dụng cụ qua môi giới. Ca 19 mô tả công việc kiểm soát phí hồ sơ bị nhận nhầm là yêu cầu người tìm việc trả phí. Cần kiểm tra thêm ngữ cảnh, vai trò người thanh toán và các điều kiện nghề nghiệp trong tài liệu tham chiếu. Hai bộ không phải mẫu thị trường. Chưa thể suy rộng độ chính xác cho tin thật.

Mỗi lượt gọi trực tiếp hàm đối chiếu văn bản và URL. Không đo chất lượng nhận dạng ký tự, không tải nội dung từ URL và không đưa ra kết luận về một doanh nghiệp ngoài đời.

## Giới hạn chung

Thời gian chạy chỉ có ý nghĩa với cấu hình và tình trạng máy tại thời điểm thử. Các lần lặp cùng hạt giống không mở rộng cỡ mẫu độc lập. Nhãn do người xây dựng tình huống đặt, dân số do chương trình sinh và mục tiêu của bộ giải do nhóm đề xuất. Xem [kế hoạch kiểm định ngoài thực địa](RESEARCH.md) trước khi dùng kết quả trong báo cáo có tuyên bố tác động.
