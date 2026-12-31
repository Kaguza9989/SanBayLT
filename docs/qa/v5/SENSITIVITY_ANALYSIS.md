# Độ nhạy và đóng góp từng bước · V5

**Trong lịch phối hợp, tăng quỹ 30% hoặc tăng số chỗ học 50% không làm tăng số suất.** Chuyến về sau ca là giới hạn chung. Thêm nguồn lực cần đi kèm kiểm tra chỗ nghẽn cụ thể trước khi kiến nghị chi ngân sách.

Phân tích trên dữ liệu mô phỏng. Mọi thay đổi dưới đây so với cấu hình gốc ghép cặp theo 30 seed 5001–5030. Xem [phương pháp, tái lập và phạm vi khoảng 95%](EXPERIMENT_RESULTS.md), [bảng tóm tắt](../../../research/v5_policy/results/summary.csv) và [các hiệu ghép cặp](../../../research/v5_policy/results/contrasts.csv).

## 1. Thay một yếu tố trong Policy Lab

500 hồ sơ, giờ lớp và xe về sau ca cùng dời 30 phút. Mốc tham chiếu dùng 200 triệu đồng, 250 chỗ học, 150 ghế/chuyến, trần 100 người/vùng, học phí 2,5 triệu đồng, vé 12.000 đồng/lượt. Trong mỗi cấu hình dùng cùng đầu vào cho FIFO, ưu tiên gói rẻ và CP-SAT. Bảng trình bày CP vì cần biết số lượng tối đa với chính các ràng buộc này. Ưu tiên rẻ đạt cùng số lượng trong 30/30 cặp của từng dòng.

| Chỉ thay yếu tố này | Suất trung bình ± SD | Chênh so với 150, khoảng 95% | Số seed giảm / hòa | Quỹ dùng |
|---|---:|---:|---:|---:|
| Tham chiếu | 150 ± 0 | 0 | 0 / 30 | 89,62% |
| Quỹ 140 triệu | 126,27 ± 4,16 | −23,73 [−25,29 đến −22,18] | 30 / 0 | 99,52% |
| Quỹ 260 triệu | 150 ± 0 | 0 | 0 / 30 | 68,94% |
| Học phí 1.875.000 đồng | 150 ± 0 | 0 | 0 / 30 | 72,97% |
| Học phí 3.125.000 đồng | 143,13 ± 3,86 | −6,87 [−8,31 đến −5,43] | 29 / 1 | 99,43% |
| Vé 6.000 đồng | 150 ± 0 | 0 | 0 / 30 | 78,11% |
| Vé 18.000 đồng | 147,33 ± 2,88 | −2,67 [−3,74 đến −1,59] | 18 / 12 | 98,60% |
| Giữ giờ xe ban đầu, vẫn dời lớp | 128,90 ± 5,34 | −21,10 [−23,09 đến −19,11] | 30 / 0 | 99,25% |
| Dời xe 60 phút, vẫn dời lớp 30 phút | 150 ± 0 | 0 | 0 / 30 | 84,87% |
| Còn 125 chỗ học | 125 ± 0 | −25 ở mọi seed | 30 / 0 | 68,60% |
| Tăng đến 375 chỗ học | 150 ± 0 | 0 | 0 / 30 | 89,62% |

**Cách đọc.** Dời xe thêm 30 phút so với tham chiếu đưa số đạt đầu vào và có lịch hợp lệ trước phân bổ từ 351,70 lên 401,80. Sau phân bổ vẫn 150 vì cùng dùng chuyến về có 150 ghế. Khi còn 125 chỗ học, lớp trở thành giới hạn. Chi phí đổi lịch và chờ thêm được giả định bằng 0 trong hàm mục tiêu. Một lịch tốt cho tổng số vẫn có thể làm một số cá nhân lỡ xe. Không suy ra quan hệ tuyến tính ngoài hai mức đã thử hay tác động khi nhiều yếu tố cùng đổi.

## 2. Nhu cầu việc làm trong bài nhiều ngành

Policy Lab theo ca chưa có ràng buộc số vị trí tuyển dụng. Để thử đúng biến nhu cầu, dùng [bài nhiều ngành](../../../backend/optimization.py) với 1.000 hồ sơ mỗi seed, quỹ 1 tỷ đồng, 20 lớp và 10 ngành. Các ngành được nhân hệ số, làm tròn riêng, rồi cộng lại. Ba lần thay nhu cầu dùng cùng tập người và danh mục. Các cột dưới là số phương án đào tạo bố trí được, chưa nhân tỷ lệ hoàn thành.

| Mức nhu cầu | Tổng vị trí giả định | Chia đều | Ngẫu nhiên | Tham lam | CP-SAT ± SD | CP trừ mốc 100%, khoảng 95% |
|---|---:|---:|---:|---:|---:|---:|
| 50% | 600 | 444,17 | 387,60 | 483,57 | 487,97 ± 3,64 | −35,40 [−36,62 đến −34,18] |
| 100% | 1.195 | 473,93 | 392,53 | 518,00 | 523,37 ± 4,42 | 0 |
| 150% | 1.795 | 473,93 | 394,00 | 526,57 | 532,53 ± 4,84 | +9,17 [8,59 đến 9,75] |

[360 dòng gốc](../../../research/v5_policy/results/demand.csv) gồm 3 mức × 30 seed × 4 cách. 90 lần CP-SAT đều chứng minh nghiệm tối ưu. Tại mốc 100%, CP-SAT hơn tham lam trung bình 5,37 suất, dùng 99,88% quỹ. Ở đây mỗi nhóm có thể có nhiều lộ trình tranh chỗ học và chỉ tiêu từng ngành. Không nhập kết quả này vào hiệu ứng dời xe của bài theo ca. Đây là hai mô hình khác nhau và hai bộ sinh khác nhau.

## 3. Bỏ và thêm từng điều kiện trên cùng 500 người

[Hàm ablation](../../../research/v5_policy/run.py) thử theo chuỗi lồng nhau với lịch phối hợp. A–E ở đây là các bước kiểm tra, khác ký hiệu A–D trên màn hình lịch. Các yếu tố kỹ năng và dự phòng là giả định bổ sung chỉ dùng trong thí nghiệm. Không chạy mô hình ngôn ngữ, không dùng nhãn tự sinh để tính độ chính xác.

| Bước | Phép kiểm mới | Còn lại trung bình ± SD | 95% của trung bình | Seed 5001 |
|---|---|---:|---:|---:|
| A · Ghép kỹ năng | Có ít nhất một trong hai kỹ năng giả định | 374,30 ± 7,26 | 371,59 đến 377,01 | 378 |
| B · Đào tạo | A và qua cờ đầu vào | 337,00 ± 10,54 | 333,06 đến 340,94 | 334 |
| C · Tài chính | B và dự phòng đủ phần học phí, vé học còn phải trả nếu được cấp gói | 210,87 ± 11,95 | 206,41 đến 215,33 | 212 |
| D · Di chuyển | C và đủ lịch đi, về khi học và đi làm | 164,73 ± 9,37 | 161,23 đến 168,23 | 172 |
| E · Phân bổ | Chọn từ D, xét đồng thời quỹ, lớp, ghế và vùng bằng CP-SAT | 99,77 ± 2,93 | 98,67 đến 100,86 | 101 |

- A dùng mã 0–3 đồng xác suất, hai bit biểu diễn hai kỹ năng. B dùng cờ được sinh cùng hồ sơ. C rút độc lập một trong 0, 900.000, 1.800.000 và 2.700.000 đồng từ cùng luồng ngẫu nhiên bổ sung seed 1.000.000 + seed gốc. Ví dụ mức hỗ trợ 50% để lại 1.682.000 đồng, người dự phòng 900.000 đồng dừng ở C. C không kiểm đủ chi tiêu hộ, lương mất đi hay khả năng hòa vốn của Income Planner.
- A–D chỉ đếm người qua bộ lọc, chưa trao suất. Mỗi bước chỉ bỏ người không đáp ứng điều kiện bổ sung. Ở D, hai người đều có chuyến về nhưng có thể cùng cần ghế cuối cùng. Chỉ E phân bổ nguồn lực chung. Với cùng D, FIFO đạt 79,83, ưu tiên rẻ và CP-SAT cùng 99,77. Chênh CP trừ FIFO là 19,93 suất [18,78 đến 21,09].
- Giảm số lượng cho biết phát hiện thêm xung đột trong mô hình. Chưa chứng minh tăng xác suất tìm việc. Thứ tự bộ lọc quyết định bước nào ghi nhận một người trượt nhiều điều kiện. Chưa tách được tác động nhân quả của từng module. Không so 99,77 với 150 như hai kết quả của cùng tập đủ điều kiện vì A và C chỉ xuất hiện trong thử nghiệm lọc.

## 4. Ai có thể thiệt khi ưu tiên số lượng?

[Đối soát ID từng phương pháp](../../../research/v5_policy/results/review.txt) ở cấu hình `joint` 500 hồ sơ, **không áp dụng bộ lọc bổ sung A và C**. Gộp 30 lần thành lượt hồ sơ mô phỏng. Mẫu số là số đạt đầu vào và có lịch, chưa loại do cạn nguồn lực.

| Mức gói | Đủ điều kiện | FIFO chọn | Ưu tiên rẻ chọn | CP-SAT chọn |
|---|---:|---:|---:|---:|
| 25% | 2.606 | 744 | 2.606 | 2.606 |
| 50% | 2.684 | 721 | 1.894 | 1.894 |
| 75% | 2.631 | 712 | 0 | 0 |
| 100% | 2.630 | 697 | 0 | 0 |

Đây là một rủi ro chính sách lớn. Khi số ghế đã chạm trần, mục tiêu giảm chi chọn gói nhỏ trước. Trần vùng chỉ giới hạn tập trung địa lý. Gói được sinh ngẫu nhiên, chưa đo nghèo hay mức thiếu hụt thật nên không được kết luận có phân biệt theo thu nhập. Trước khi thí điểm cần cùng người dân và cơ quan phụ trách thống nhất tiêu chí, thử mức tối thiểu cho nhóm cần hỗ trợ cao, so số suất phải đánh đổi, công bố quy tắc hòa điểm và có cơ chế con người xem xét lại. Các cơ chế đó chưa được bật trên demo.
