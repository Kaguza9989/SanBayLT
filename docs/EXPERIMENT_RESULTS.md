# Kết quả thực nghiệm · 30/12/2026

Bảng gốc phục vụ tái lập. Xem [kiểm định V3](VALIDATION_REPORT.md) cho loạt mở rộng và bộ giữ riêng.

**Trong 30 bộ giả lập cùng quy mô, CP-SAT bố trí trung bình thêm 5,767 suất học so với tham lam.** Chưa có phép đo tác động việc làm. Kết luận chỉ đúng với bộ sinh và cấu hình này. Số liệu dưới đây được tính lại từ mã hiện tại. Các kết quả ở [báo cáo cũ](../EXPERIMENTS.md) là mốc phát triển trước.

## So sánh có ghép cặp

[Mã chạy](../research/competition.py) · [136 dòng kết quả CSV](../research/competition_results.csv) · [Đầu vào và chênh lệch từng cặp](../research/competition_results.json) · [Cách tính](ALGORITHM_EXPLANATION.md)

Python 3.12.10, OR-Tools 9.15.6755. Trong từng lần chạy, sinh dữ liệu **một lần** rồi đưa cho cả bốn phương pháp. Hai phương pháp chính có cùng hồ sơ, lựa chọn, ca học, điều kiện trước, nhu cầu, sức chứa và trần chi. Dùng tham lam xếp theo học phí rồi số tuần làm mốc. Đây là một quy tắc thực dụng được định nghĩa để thử nghiệm, chưa có bằng chứng cơ quan địa phương đang áp dụng. Không dùng ngẫu nhiên làm mốc để báo mức cải thiện.

### Trường hợp cơ sở

Hạt giống 2026, 1.000 người giả lập, 10 ngành, 20 lớp, 1.195 vị trí, trần 1.000.000.000 đồng, hoàn thành giả định 85%. Các hệ số khác ở 100%.

| Phương pháp | Suất học | Vị trí dự kiến | Kỹ năng đã có | Chi bình quân (đ) | Tổng chi (đ) |
|---|---:|---:|---:|---:|---:|
| Chia đều theo ngành | 475 | 404 | 62,04% | 2.076.421 | 986.300.000 |
| Xáo ngẫu nhiên | 403 | 343 | 46,65% | 2.481.141 | 999.900.000 |
| Tham lam | 516 | 439 | 56,40% | 1.936.531 | 999.250.000 |
| CP-SAT, OPTIMAL | 524 | 445 | 58,21% | 1.904.580 | 998.000.000 |
| **CP-SAT trừ tham lam** | **+8** | **+6** | **+1,81 điểm %** | **−31.951** | **−1.250.000** |

Kiểm tra nhẩm bằng 524 × 85% = 445,4, làm tròn thành 445. Lấy 445 / 1.195 được 37,24% độ phủ. Chi bình quân lấy 998.000.000 / 524. Chênh 8 / 516 tương đương khoảng 1,55% số suất. Chia đều có độ phù hợp ban đầu cao hơn CP-SAT, dù ít suất hơn. Tối ưu số suất không đồng nghĩa tối ưu mọi tiêu chí.

Cùng lượt trên, phần cấp chỗ tham lam mất 0,404 ms và CP-SAT mất 98,362 ms. Đây là đồng hồ bên trong hàm so sánh, chưa gồm chuẩn bị dữ liệu, kiểm tra kết quả, truyền mạng và vẽ giao diện. Đánh đổi là thêm thời gian tính để có thêm suất học.

### Đổi hạt giống từ 2026 đến 2055

Mỗi hàng dưới đây tính trên 30 hiệu số ghép cặp với cấu hình cơ sở. Tất cả 30 lần giải đạt OPTIMAL trong lượt đã lưu. Không chọn riêng hạt giống cho kết quả đẹp.

| Chỉ số | Nhỏ nhất | Trung vị | Trung bình | Lớn nhất |
|---|---:|---:|---:|---:|
| Suất học | +2 | +6 | +5,767 | +9 |
| Vị trí dự kiến | +2 | +5 | +4,967 | +8 |
| Tổng chi (đ) | −1.900.000 | −50.000 | +163.333,33 | +2.250.000 |
| Phí bình quân (đ) | −34.674 | −20.069,5 | −20.969,83 | −10.728 |
| Kỹ năng đã có (điểm %) | +0,32 | +1,115 | +1,156 | +2,15 |

Chi bình quân giảm trong 30/30 cặp, tổng chi tăng 13 lần và giảm 17 lần. Không cam kết luôn tiết kiệm tổng ngân sách. Đây là biến thiên của bộ sinh, không phải khoảng tin cậy cho dân số Đồng Nai. Phương pháp dự phòng có thể trả về đúng kết quả tham lam khi hết thời gian.

### Bốn phép thử riêng, cùng hạt giống 2026

| Thay đổi so với cơ sở | Suất tham lam → CP-SAT | Vị trí dự kiến | Diễn giải |
|---|---|---|---|
| 500 triệu đồng | 300 → 302 | 255 → 257 | Tổng chi tăng 700.000 đồng để bố trí thêm hai người |
| 1,2 tỷ đồng và nhu cầu 120% | 599 → 606 | 509 → 515 | 1.434 vị trí, chênh +7 suất và +6 vị trí dự kiến |
| Hoàn thành 0% | 516 → 524 | 0 → 0 | Có suất nhưng không ghi nhận vị trí theo giả định |
| Mọi ngành đều có nhu cầu 0 | 0 → 0 | 0 → 0 | Không chi. Tỷ lệ kỹ năng và phí trên người không xác định |

## Chất lượng gợi ý nghề

[Bộ 16 tình huống](../research/matching_cases.json) · [Mã đối chiếu](../research/matching.py) · [Kết quả MiniLM](../research/competition_matching.json) · [Kết quả LSA](../research/competition_lsa.json)

Mỗi phương pháp trả ba nghề. Precision@3 là số nghề đúng nhãn chia 3. Recall@3 chia cho số nghề kỳ vọng của hồ sơ. NDCG@3 thưởng nhiều hơn cho kết quả đúng ở đầu danh sách và chuẩn hóa theo thứ tự tốt nhất. Cả ba nằm trong khoảng 0–1. Làm nóng một lần, trộn thứ tự chạy bằng hạt giống 2026, lặp ba lượt trên cùng 16 ca. Số hồ sơ độc lập vẫn là 16.

| Phương pháp | Precision@3 | Recall@3 | NDCG@3 |
|---|---:|---:|---:|
| Từ khóa | 0,43750 | 0,93750 | 0,95164 |
| TF-IDF | 0,43750 | 0,93750 | 0,95164 |
| Ngữ nghĩa MiniLM | 0,43750 | 0,93750 | 0,90049 |
| Kết hợp với MiniLM | 0,45833 | 0,96875 | 0,97582 |
| Kết hợp với LSA | 0,45833 | 0,96875 | 0,97582 |

Đối chứng văn bản dùng nghề, kỹ năng và quan tâm. Cách kết hợp có thêm luật, điều kiện hồ sơ và lập lộ trình. Chênh lệch không quy riêng cho mạng nơ-ron. MiniLM riêng lẻ có NDCG thấp hơn từ khóa ở bộ này. Hai quy trình kết hợp bằng nhau trên các chỉ số tổng hợp nhưng có thể xếp khác hồ sơ trình diễn, lần lượt J06 và J01. Nhãn do người xây dựng đặt, có thể thiếu nghề cũng phù hợp. Chưa có tập chuyên gia độc lập, đánh giá trích kỹ năng theo từng cụm từ hay kiểm chứng trên người thật.

## Kiểm tra AeroShield

[Tình huống gốc](../research/shield_cases.json) · [Biến thể](../research/shield_variants.json) · [Kết quả gốc hiện tại](../research/competition_shield.json) · [Kết quả biến thể hiện tại](../research/competition_variants.json)

Gộp hai trạng thái rủi ro và sai khác làm nhóm cần cảnh báo. “Chưa đủ dữ kiện” cần người kiểm tra, không được xem là an toàn. Mỗi bộ lặp 5 lần, cùng nhãn.

| Bộ | Báo đúng | Báo nhầm | Bỏ sót | Âm đúng | Cần xem tay |
|---|---:|---:|---:|---:|---:|
| Gốc, 36 ca | 20 | 0 | 0 | 16 | 12/36 |
| Biến thể, 20 ca | 10 | 0 | 0 | 10 | 10/20 |

[Bản trước khi sửa](../research/shield_variants_results.json) có 1 báo nhầm, 2 bỏ sót trên bộ biến thể. Các ví dụ này đã được xem để sửa luật. Kết quả khớp toàn bộ chỉ cho thấy lỗi đã biết được xử lý trên bộ kiểm thử hồi quy. Không dùng làm quảng cáo “chính xác 100%” hoặc làm căn cứ kết tội đơn vị.

## Chạy lại

Tại thư mục dự án đã cài. Các lệnh cập nhật tệp `competition_*` của thí nghiệm. Sao chép riêng kết quả cần giữ nếu đang so sánh giữa hai lần. Số đo thời gian sẽ thay đổi.

```powershell
.\.venv\Scripts\python.exe -X utf8 -m research.competition
.\.venv\Scripts\python.exe -X utf8 -m research.validation
$env:AEROLINK_LSA = "1"
.\.venv\Scripts\python.exe -X utf8 -m research.validation
Remove-Item Env:AEROLINK_LSA
```

Đọc tên mô hình đã nạp trước khi so sánh. Thử nghiệm tiếp theo cần giữ nguyên đầu vào, có đối chứng do người lập kế hoạch thực tế cung cấp, phân tích theo nhóm và ghi nhận chi phí đi lại, bỏ học, tốt nghiệp và việc làm dưới sự đồng ý của người tham gia.
