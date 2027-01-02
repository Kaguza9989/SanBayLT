# Kiểm định Thuật toán TerraWing Đồng Nai V13 (Tái lập được)

Chạy lại bằng lệnh: `.venv\Scripts\python.exe research\v13_validation.py`

> **Tuyên bố trung thực khoa học:** Báo cáo này **không công bố** Accuracy, Precision, Recall hay F1 vì dự án chưa có tập dữ liệu kết quả việc làm thực tế do chuyên gia gán nhãn độc lập. Các phép đo dưới đây kiểm chứng tính nhất quán toán học, tỷ lệ khả thi ngân sách, độ nhạy tham số và hiệu quả bộ giải tối ưu hóa OR-Tools CP-SAT trên cùng dữ liệu đầu vào.

## 1. So sánh Đề xuất nghề V13 vs Đối chiếu kỹ năng đơn giản (24 kịch bản tổng hợp)

| Phương pháp | Số phương án Top-1 vừa ngân sách (trên 24) | Tổng thiếu hụt tiền mặt ban đầu |
| --- | ---: | ---: |
| Đối chiếu kỹ năng đơn giản (chỉ đếm kỹ năng trùng) | 8/24 (33.3%) | 52,200,000 ₫ |
| Thuật toán đa tiêu chí V13 (Kỹ năng xác nhận + Tài chính thống nhất + Thời gian) | **11/24 (45.8%)** | **33,750,000 ₫** |

## 2. Đánh giá độ nhạy khi thay đổi Ngân sách, Hỗ trợ & Quỹ thời gian
*(Hồ sơ kiểm thử cố định kỹ năng: `discipline`, `basic_it`)*

| Kịch bản tham số | Nghề Top-1 | Tiền mặt trực tiếp | Thiếu hụt so với ngân sách |
| --- | --- | ---: | ---: |
| Ngân sách thấp (1tr, tự túc, 8g/tuần) | `aircraft_cabin` | 3,450,000 ₫ | 2,450,000 ₫ |
| Có hỗ trợ QĐ 46/12 (1tr + 3tr hỗ trợ, 10g/tuần) | `aircraft_cabin` | 950,000 ₫ | 0 ₫ |
| Ngân sách trung bình (3tr, tự túc, 12g/tuần) | `aircraft_cabin` | 3,450,000 ₫ | 450,000 ₫ |
| Bộ đội xuất ngũ (2tr + 6tr thẻ học nghề, 16g/tuần) | `aviation_security` | 1,550,000 ₫ | 0 ₫ |

## 3. So sánh Phân bổ ngân sách đào tạo: Thông thường (Greedy) vs Google OR-Tools CP-SAT
*(Cùng giả định hoàn thành 70%, cùng bộ khóa học và trần sức chứa)*

| Quy mô | Ngân sách (triệu ₫) | Greedy: Đào tạo | Greedy: Dự kiến có việc | CP-SAT: Đào tạo | CP-SAT: Dự kiến có việc | Chênh lệch CP-SAT vs Greedy | Trạng thái | Thời gian (ms) |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | ---: |
| 500 | 500 | 269 | 188 | **269** | **188** | **+0** | OPTIMAL | 193.069 |
| 1,000 | 1,000 | 516 | 361 | **524** | **367** | **+6** | OPTIMAL | 116.241 |
| 1,000 | 2,000 | 759 | 531 | **834** | **584** | **+53** | FEASIBLE | 799.576 |
| 5,000 | 3,000 | 1,128 | 790 | **1,128** | **790** | **+0** | OPTIMAL | 159.313 |
| 5,000 | 6,000 | 1,128 | 790 | **1,128** | **790** | **+0** | OPTIMAL | 83.693 |

## 4. Kiểm tra tính công bằng (Fairness Check)
- Thuật toán V13 đã loại bỏ hoàn toàn biến tuổi, giới tính và các thuộc tính nhạy cảm khỏi hàm tính điểm.
- Kỹ năng do văn bản gợi ý không được cộng điểm tự động cho tới khi người dùng bấm xác nhận.
- Các điều kiện pháp lý/sức khỏe đặc thù của từng nghề (như Phiếu Lý lịch tư pháp số 2, thị lực hàng không, chứng chỉ xe nâng) được hiển thị tách biệt kèm nguồn tham chiếu.
