# Thiết kế thực nghiệm V3

Mục tiêu là kiểm tra hành vi nguyên mẫu. Không huấn luyện trên CV, không thu thập thông tin cư dân. [Kết quả](VALIDATION_REPORT.md) · [Công thức xếp hạng](AI_EXPLANATION.md) · [Ràng buộc](../OPTIMIZATION.md)

## Kỹ năng và nghề

1. Dùng [12 câu phát triển](../research/development_v3.json) để sửa từ điển và phạm vi phủ định. Sau khi sửa, soạn [bộ giữ riêng](../research/holdout_v3.json) trước khi chạy, không dùng lỗi trên bộ này để chỉnh thêm. Mã SHA-256 của tệp được lưu trong JSON kết quả. Đây là tách biệt theo câu, không tách người gán nhãn, miền kỹ năng hoặc từ vựng. Nhiều ca dùng lại biến thể đã biết. Khi thay luật lần sau chuyển tập này thành hồi quy, tạo tập mới trước khi xem kết quả.
2. Kiểm tra 16 câu bằng infer. Nhãn ! nghĩa là kỹ năng phải vắng. Một câu đạt nếu thỏa tất cả điều kiện chỉ định. Những gợi ý thừa ngoài nhãn chưa được chấm. Đối chiếu cùng câu trên bản df77e3f và bản mới, dùng cùng mô hình cục bộ. Xem [đầu ra cũ](../research/baseline_v3.json), [đầu ra mới](../research/validation_v3.json). Các đề xuất chưa xác nhận không được cộng vào tỷ lệ kỹ năng đã có. Gợi ý chưa quyết định có thể ảnh hưởng tương đồng và chuyển đổi. Từ chối loại khỏi hai tín hiệu ở lần tính này, không lưu quyết định vào hồ sơ. Kỹ năng xác nhận và lớp tự khai hoàn tất vẫn là đầu vào riêng.
3. Đo xếp hạng **riêng** trên 24 lời kể kèm kỹ năng giả định đã xác nhận. Không dùng đầu ra trích xuất làm nhãn. Một hoặc hai mã nghề kỳ vọng mỗi ca, do AI hỗ trợ xây dựng theo danh mục 40 nghề. Không có người chấm độc lập. Bốn cách dùng cùng trường đầu vào, không chỉ định nghề đích. Từ khóa đếm giao tập từ đã chuẩn hóa. TF-IDF dùng unigram và bigram, khớp bộ từ trên mô tả nghề. MiniLM tính tương đồng. Cách kết hợp dùng các tiêu chí và lộ trình sẵn có, trọng số giữ nguyên. Cố định thứ tự ngẫu nhiên bằng seed 2026, làm nóng rồi chạy một lượt mỗi cách. Không coi các tình huống gần nhau là mẫu thống kê độc lập.
4. Với nhãn nhị phân, P@3 = số nhãn tìm thấy / 3, R@3 = số nhãn tìm thấy / số nhãn của ca. DCG@3 cộng độ đúng ở hạng i chia log₂(i+1), với i bắt đầu từ 1. NDCG chia DCG cho giá trị thứ tự lý tưởng. Lấy trung bình từng ca. Mã ở [matching.py](../research/matching.py). Dùng lại riêng 16 hồ sơ cũ để kiểm tra hồi quy.
5. Lần tới cần hai cố vấn nghề và người lao động tự nguyện, đánh giá ẩn tên phương pháp và đảo thứ tự. Chấm đủ cả ứng viên phù hợp khác, lưu bất đồng, không chỉnh thuật toán trên tập dùng công bố.

## Ngân sách

Dùng [chương trình](../research/policy_v3.py) chạy lại 34 đầu vào cũ. Đối chiếu từng phương pháp, trạng thái, số suất, số dự kiến, độ phù hợp, chi phí, mức sử dụng, số tuần, chênh lệch và hiệu số ghép cặp, bỏ trường thời gian. Mở rộng theo 5 quy mô × 3 seed (2026–2028) × 11 cấu hình. Đơn vị phân tích là một lần so sánh trên cùng đoàn hệ, không phải 165 mẫu dân số độc lập.

Trần cơ sở cố định 1 tỷ ở mọi quy mô, khác phép thử cũ tăng theo dân số. Ngoài cơ sở, lần lượt đổi một tham số thành 600 triệu hoặc 1,8 tỷ, nhu cầu 60% hoặc 150%, phí 75% hoặc 150%, sức chứa 50% hoặc 150%, thời lượng 150%, hoặc giữ 16 lớp đầu để bỏ bốn lớp chuyên ngành buổi tối. Phép cuối cũng làm giảm tổng chỗ, không tách được riêng tác động đổi ca. Cùng một lần sinh hồ sơ, bốn cách dùng chung lịch, tiền đề, trần chi và nhu cầu. CP-SAT ưu tiên số suất rồi chi phí và tuần học, không tối đa hóa lợi ích xã hội. FEASIBLE chưa chứng minh hết các mục tiêu, FALLBACK có thể trùng tham lam theo thiết kế. Kiểm tra trạng thái trước khi kết luận.

## Tái lập

Chạy từ gốc sau khi cài. Sao lưu kết quả hiện tại trước vì lệnh ghi lại CSV, JSON. Giữ mô hình MiniLM đúng phiên bản. Đo thời gian phụ thuộc tải máy. Báo cáo tĩnh và PDF cần rà lại sau mỗi lần chạy.

```powershell
.venv\Scripts\python.exe -m research.validate_v3
.venv\Scripts\python.exe -m research.policy_v3
.venv\Scripts\python.exe -m research.evidence
.venv\Scripts\python.exe -m pytest -q tests/test_v3.py
```

Để đối chứng mã cũ, dùng bản sao mã df77e3f trong thư mục riêng của dự án, cùng .models và phiên bản thư viện. Chạy hàm probe của validate_v3.py với infer cũ trên đúng hai tập câu. Không chạy START của hai bản cùng lúc. Không ghi đè baseline_v3.json. Đầu ra web chỉ chứa số tổng hợp. Cần build lại sau khi đổi JSON.
