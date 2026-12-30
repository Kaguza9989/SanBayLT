# Kiểm định V3 · 30/12/2026

[Thiết kế và cách lặp lại](RESEARCH_METHODOLOGY.md) · [Kết quả từng ca](../research/validation_v3.json) · [Đầu vào](../research/holdout_v3.json)

## Nhận diện cách nói và xếp nghề

| Tập câu | df77e3f | V3 | Cách hiểu |
|---|---:|---:|---|
| Chỉnh luật | 4/12 | 12/12 | Hồi quy, đã biết lỗi |
| Giữ riêng | 7/16 | 14/16 | Số câu thỏa điều kiện đặt trước, chưa chấm mọi gợi ý thừa |

Các câu chứa ql vật tư, exel, ko và ý định muốn học giúp phát hiện lỗi. V3 vẫn chưa nhận ra kiểm kê từ “Từng đếm số thùng cuối buổi” và bỏ sót Excel khi viết “ecxel”. Không tự suy diễn chứng chỉ. Người dùng có thể từ chối, hoàn tác, chọn lại hoặc nhập tay.

| Phương pháp trên 24 hồ sơ mới | Precision@3 | Recall@3 | NDCG@3 |
|---|---:|---:|---:|
| Từ khóa | 0,37500 | 0,95833 | 0,90885 |
| TF-IDF | 0,38889 | 0,97917 | 0,97111 |
| MiniLM | 0,36111 | 0,91667 | 0,84164 |
| Kết hợp | 0,38889 | 0,97917 | 0,97445 |

Kết hợp và TF-IDF bằng nhau về hai chỉ số đầu, chênh NDCG chỉ 0,00334. H4 có nhãn kho vận và hành lý, kết hợp trả đóng gói, hành lý và xe nâng. Thiếu nghề kho vận, không có căn cứ coi bốc xếp là lái xe nâng. MiniLM bỏ hết nhãn H20. Nhãn không đầy đủ, 29 nhãn trên 72 vị trí, trần Precision là 29/72. Kết hợp trên 16 ca hồi quy giữ 0,45833 / 0,96875 / 0,97582. Không đối chiếu hai tập khác nhau như mức tăng hoặc giảm chất lượng. Chưa có cơ sở nói AI tốt hơn giải pháp rẻ hơn ở địa phương.

## Phân bổ ghép cặp

[660 dòng so sánh](../research/policy_v3.csv) · [Đầu vào, chênh lệch, chạy lại](../research/policy_v3.json) · [Mốc trước](EXPERIMENT_RESULTS.md)

Khớp 34/34 cấu hình đã lưu ngoài thời gian. Cấu hình 1.000 hồ sơ, 1 tỷ, seed 2026 của loạt mở rộng có kết quả sau.

| Cách | Suất | Tổng chi (đ) | Bình quân (đ) | Đã có kỹ năng | ms phân bổ |
|---|---:|---:|---:|---:|---:|
| Đều | 475 | 986.300.000 | 2.076.421 | 62,04% | 1,079 |
| Ngẫu nhiên | 403 | 999.900.000 | 2.481.141 | 46,65% | 1,963 |
| Tham lam | 516 | 999.250.000 | 1.936.531 | 56,40% | 0,435 |
| CP-SAT | 524 | 998.000.000 | 1.904.580 | 58,21% | 101,436 |

| Dân số giả lập | CP-SAT nhiều suất hơn | Bằng | Ít hơn | Trung vị CP-SAT (ms) |
|---:|---:|---:|---:|---:|
| 100 | 0 | 33 | 0 | 7,661 |
| 500 | 32 | 1 | 0 | 66,491 |
| 1.000 | 33 | 0 | 0 | 93,664 |
| 5.000 | 1 | 32 | 0 | 47,045 |
| 10.000 | 3 | 30 | 0 | 35,883 |

So với tham lam, có 69/165 lượt tăng suất, 96 hòa. Tổng chi tăng 52 lượt, độ phù hợp ban đầu giảm 36 lượt. Chẳng hạn 1.000 người, seed 2026 và trần 1,8 tỷ, thêm 29 suất nhưng chi thêm 48,65 triệu và giảm 0,06 điểm phần trăm phù hợp. Độ phù hợp là trung bình tỷ lệ kỹ năng bắt buộc đã có. 163 OPTIMAL, 2 FEASIBLE ở 500 người seed 2026 (nhu cầu 60% hoặc sức chứa 50%), cả hai đã chứng minh số suất, mục tiêu phụ còn giới hạn. Luôn kiểm lại trạng thái khi tái lập.

Các số ms không gồm dựng tập phương án, mạng hay giao diện. Bài toán lớn hơn có thể dễ giải hơn khi lớp hoặc nhu cầu đã bão hòa. Không dùng bảng để cam kết độ trễ hệ thống. Số suất chưa phải người hoàn thành hay có việc làm.
