# Thực nghiệm phân bổ V5 · 31/12/2026

**Kết luận có thể bảo vệ.** Với 500 hồ sơ mô phỏng, quỹ 200 triệu đồng và khung giờ đã đặt, dời lớp và xe về cùng 30 phút đưa số suất trung bình từ 108,67 lên 150. Ưu tiên gói rẻ cũng đạt đúng số suất và tổng chi của CP-SAT trong toàn bộ 510 cặp. Ưu thế của việc đổi lịch trong bộ thử này không thể gán cho riêng bộ giải. Không đo tuyển dụng hay việc làm thực tế.

## Thiết kế

Ba cỡ 100, 500, 1.000. Mỗi cỡ chạy toàn bộ **30 seed liên tiếp 5001–5030**. Cỡ nhỏ dùng tiền tố cùng danh sách nên không gộp thành 90 mẫu độc lập. Mỗi seed và cỡ dùng chung hồ sơ, quỹ, trần và lịch cho tất cả phương pháp. Điểm thay đổi so với [thực nghiệm V4.5](../../competition/THUC_NGHIEM.md) là seed, quy mô và mức nguồn lực trên mỗi người. Không so hai phiên bản như thử nghiệm trước và sau trên cùng mẫu.

| Tham số | 100 | 500 | 1.000 |
|---|---:|---:|---:|
| Quỹ, triệu đồng | 40 | 200 | 400 |
| Chỗ học | 50 | 250 | 500 |
| Ghế mỗi chuyến | 30 | 150 | 300 |
| Trần mỗi vùng | 20 | 100 | 200 |

Mỗi lượt học giá 12.000 đồng tiền xe, 72 lượt trong 12 tuần, học phí 2,5 triệu đồng. Lịch gốc `original` có lớp lúc 18 giờ, ca 14–22 giờ. Lịch phối hợp `joint` dời giờ học và chuyến về sau ca 30 phút. Giữ nguyên các độ lệch của từng hồ sơ. Chi phí tổ chức dời lịch giả định bằng 0. Chạy trực tiếp hàm Python ngoài giao diện 12 hồ sơ, không tăng giới hạn API. [Mô hình chi tiết](OPTIMIZATION_MODEL.md).

## Kết quả phân bổ

Cột suất là trung bình ± độ lệch chuẩn mẫu qua 30 seed. Đối soát từ ID cho thấy số suất được cấp bằng số đồng thời đạt điều kiện trong mô hình. Chưa xét tự chi của hộ ở bảng này. Chi/suất là tổng chi của 30 lần chia tổng suất, làm tròn đến đồng. Mức dùng quỹ là trung bình 100 × số đã chi / ngân sách. Thời gian là trung vị mili giây đo trong `allocate`, gồm dựng bài, chọn và tổng hợp, loại thời gian dựng lịch, đọc tệp, gọi mạng và kiểm độc lập. Chạy tuần tự FIFO → rẻ → CP, chưa loại nhiễu tải máy hay hiệu ứng thứ tự.

| Hồ sơ | Lịch | Cách | Suất đạt | Chi/suất (đồng) | Dùng quỹ (%) | ms |
|---:|---|---|---:|---:|---:|---:|
| 100 | Gốc | FIFO | 19,67 ± 2,34 | 1.988.466 | 97,77 | 0,129 |
| 100 | Gốc | Rẻ | 21,47 ± 2,70 | 1.787.778 | 95,94 | 0,117 |
| 100 | Gốc | CP | 21,47 ± 2,70 | 1.787.778 | 95,94 | 1,558 |
| 100 | Phối hợp | FIFO | 19,00 ± 1,89 | 2.080.368 | 98,82 | 0,208 |
| 100 | Phối hợp | Rẻ | 29,87 ± 0,43 | 1.188.288 | 88,73 | 0,249 |
| 100 | Phối hợp | CP | 29,87 ± 0,43 | 1.188.288 | 88,73 | 9,110 |
| 500 | Gốc | FIFO | 95,73 ± 3,37 | 2.082.002 | 99,66 | 0,529 |
| 500 | Gốc | Rẻ | 108,67 ± 4,29 | 1.826.208 | 99,22 | 0,512 |
| 500 | Gốc | CP | 108,67 ± 4,29 | 1.826.208 | 99,22 | 4,981 |
| 500 | Phối hợp | FIFO | 95,80 ± 4,77 | 2.080.553 | 99,66 | 0,955 |
| 500 | Phối hợp | Rẻ | 150,00 ± 0 | 1.194.968 | 89,62 | 1,201 |
| 500 | Phối hợp | CP | 150,00 ± 0 | 1.194.968 | 89,62 | 99,166 |
| 1.000 | Gốc | FIFO | 190,97 ± 5,49 | 2.091.857 | 99,87 | 1,047 |
| 1.000 | Gốc | Rẻ | 217,27 ± 7,94 | 1.832.446 | 99,53 | 1,012 |
| 1.000 | Gốc | CP | 217,27 ± 7,94 | 1.832.446 | 99,53 | 10,228 |
| 1.000 | Phối hợp | FIFO | 190,80 ± 6,67 | 2.093.684 | 99,87 | 1,929 |
| 1.000 | Phối hợp | Rẻ | 300,00 ± 0 | 1.194.033 | 89,55 | 2,425 |
| 1.000 | Phối hợp | CP | 300,00 ± 0 | 1.194.033 | 89,55 | 468,746 |

[CSV gốc](../../../research/v5_policy/results/policy.csv) · [Trung bình, độ lệch, thời gian](../../../research/v5_policy/results/summary.csv) · [Chênh lệch cùng seed](../../../research/v5_policy/results/contrasts.csv).

### Chênh lệch ghép cặp

Trừ hai kết quả **trong từng seed** rồi ước lượng trung bình d và độ lệch mẫu s của 30 hiệu. Khoảng 95% xấp xỉ là d ± t(0,975,29) × s / √30 theo [công thức trung bình của NIST](https://www.itl.nist.gov/div898/handbook/eda/section3/eda352.htm). Giả định các lần sinh theo seed độc lập và trung bình hiệu gần chuẩn. Khoảng chỉ phản ánh biến thiên do cách sinh giả lập, chưa điều chỉnh nhiều so sánh, không đại diện cư dân. Khi s = 0 chỉ nên nói các lần thử đều hòa hoặc đều chạm trần. Với dữ liệu sát trần hoặc rất lệch cần xem cả số hòa và khoảng quan sát, không ngoại suy phần vượt trần của khoảng t.

| Cỡ | Phối hợp trừ gốc trong CP, suất [95%] | Nhỏ nhất đến lớn nhất | CP trừ FIFO cùng lịch phối hợp [95%] | CP trừ rẻ |
|---:|---:|---:|---:|---:|
| 100 | +8,40 [7,43 đến 9,37] | 3 đến 12 | +10,87 [10,22 đến 11,52] | 0 cả 30 |
| 500 | +41,33 [39,73 đến 42,93] | 34 đến 51 | +54,20 [52,42 đến 55,98] | 0 cả 30 |
| 1.000 | +82,73 [79,77 đến 85,70] | 64 đến 99 | +109,20 [106,71 đến 111,69] | 0 cả 30 |

Cột thứ hai đảo dấu dòng `original-joint` và đổi thứ tự hai cận. FIFO ở 100 và 1.000 còn **giảm** số suất trung bình khi dời giờ. Thêm người có lịch hợp lệ có thể làm các hồ sơ chi phí cao được xét trước, khiến quỹ hết nhanh hơn.

## Kiểm tra kết quả độc lập với bộ giải

- 6 cấu hình chính, 10 thay đổi đơn lẻ và 1 thử nghiệm lọc nối tiếp, mỗi cấu hình 30 seed × 3 phương pháp, tổng 1.530 dòng. Không bỏ seed. 510 lần CP đều `OPTIMAL`, cận mục tiêu J trừ giá trị nghiệm bằng 0. Có thêm 90 lần CP đa ngành trên [bảng riêng](../../../research/v5_policy/results/demand.csv), đều `OPTIMAL`. Không cộng các dòng này như mẫu của bài theo ca.
- Bước kiểm ban đầu dừng ở seed 5007, quỹ 140 triệu, vì cận số thực 17.920.394.128,999996 thấp hơn J nguyên 17.920.394.129 khoảng 0,000004. Đã giữ cột `raw_bound`, làm tròn cận nguyên của bài nguyên trước khi lấy hiệu và chạy lại toàn bộ. Hai dòng có sai khác biểu diễn, độ lớn tối đa dưới 0,000004. Khi chạy lại nếu solver chỉ trả `FEASIBLE`, giữ nguyên trạng thái này.
- [review.py](../../../research/v5_policy/review.py) không nhập mã ứng dụng. Nó đọc tệp đầu vào và danh sách đã chọn, tự đối soát lịch theo ngày của thí nghiệm, ID, số người, quỹ và trần vùng. Tất cả 510 nhóm đều có một chuyến về sau ca chung cho toàn bộ ứng viên đủ điều kiện. Vì mọi xe có cùng H, số người được chọn ≤ H đã đảm bảo mọi xe khác còn đủ chỗ.
- Từ đó có kiểm chứng riêng cho **cấu hình này**. Giữ C gói rẻ nhất từng vùng vì thay người đắt hơn trong cùng vùng bằng người rẻ hơn luôn giữ được số suất và không tăng chi. Gộp lại, sắp tăng dần, lấy tiền tố dài nhất còn trong quỹ và không vượt min(S, H). Chi của mọi tập cùng cỡ không thể thấp hơn tổng tiền tố đó. [Kết quả đọc lại](../../../research/v5_policy/results/review.txt) khớp cả số suất lẫn chi phí CP trong 510 nhóm. Với tuyến về phân tán, lập luận có thể sai như [phản ví dụ ba người](OPTIMIZATION_MODEL.md).
- Tính độc lập ở đây là khác cách kiểm toán trên cùng đầu vào do AI coding agent xây dựng. Chưa có tổ chức độc lập tái lập, lịch thật, công suất thực tế hay dữ liệu đầu ra sau hỗ trợ.

**Giới hạn cần nêu trước hội đồng.** Mục tiêu tối đa số người rồi giảm chi bất lợi cho gói hỗ trợ lớn. Ở cỡ 500 lịch phối hợp, cả hai cách tối ưu chi phí đều không chọn hồ sơ nào cần mức hỗ trợ giả định 75% hoặc 100%. Xem [phân tích theo mức hỗ trợ](SENSITIVITY_ANALYSIS.md).

## Tái lập trên máy dự án

PowerShell trong thư mục gốc, sau khi môi trường Python của dự án đã được cài. Không cần khởi động web hoặc cơ sở dữ liệu. Dùng thư mục mới ở mỗi lần chạy vì lệnh từ chối ghi đè.

```powershell
$run = ".runtime/v5/policy-" + (Get-Date -Format "yyyyMMdd-HHmmss")
.venv\Scripts\python.exe -m pytest -q tests/test_policy_v5.py tests/test_shiftway.py tests/test_optimization.py
.venv\Scripts\python.exe -m research.v5_policy.run $run
.venv\Scripts\python.exe -m research.v5_policy.summarize $run
.venv\Scripts\python.exe -m research.v5_policy.review $run
```

Để chỉ đọc đối soát bản lưu, chạy `.venv\Scripts\python.exe -m research.v5_policy.review research/v5_policy/results`. Không bật cờ Python `-O` vì sẽ bỏ qua các kiểm tra. So sánh theo cỡ, seed, cấu hình và phương pháp. Không bắt buộc thời gian hoặc mã người đồng hạng trùng nhau.

| Tệp | Cách đọc |
|---|---|
| [run.py](../../../research/v5_policy/run.py) và [summarize.py](../../../research/v5_policy/summarize.py) | Sinh hồ sơ, kiểm ngay từng nghiệm, tính bảng ghép cặp. Python 3.12.10 và OR-Tools 9.15.6755 ở lượt lưu. |
| [parameters.json](../../../research/v5_policy/results/parameters.json) | Giờ, cờ, danh mục đa ngành, phiên bản và tham số. `configs` ghi đè trần demo trong `scenario` ở bước phân bổ. |
| [inputs.jsonl.gz](../../../research/v5_policy/results/inputs.jsonl.gz) | JSON dòng nén gzip, một dòng mỗi seed. `policy` gồm vùng, lệch lớp, lệch ca, tăng ca, đạt đầu vào, phần trăm hỗ trợ. `extra` chứa mặt nạ kỹ năng, dự phòng cá nhân. `multi` gồm nghề quan tâm, kỹ năng, ca, hạn, vùng. |
| [selected.jsonl.gz](../../../research/v5_policy/results/selected.jsonl.gz) | Mỗi dòng gồm khóa cỡ/seed/cấu hình/phương pháp, IDs từ 1 và bảng loại. Dòng lọc nối tiếp chỉ phân bổ nhóm đã qua bốn bộ lọc. |
