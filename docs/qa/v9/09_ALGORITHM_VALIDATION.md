# Kiểm định Thuật toán Tối ưu CP-SAT & Công bằng (09_ALGORITHM_VALIDATION.md)

**Tệp mã nguồn:** [backend/shiftway.py](file:///c:/SanBayLT/backend/shiftway.py), [research/v5_policy/](file:///c:/SanBayLT/research/v5_policy/), [tests/test_policy_v5.py](file:///c:/SanBayLT/tests/test_policy_v5.py), [tests/test_shiftway_v9.py](file:///c:/SanBayLT/tests/test_shiftway_v9.py).

## 1. Mô hình toán học OR-Tools CP-SAT

- **Biến quyết định:** Với mỗi ứng viên đủ điều kiện $i \in V$, $x_i \in \{0, 1\}$.
- **Hàm mục tiêu hai tầng chính xác:** $\max \sum_{i \in V} (B + 1 - c_i)\, x_i = (B + 1)\, N - C$, với $B$ là ngân sách (đồng), $N = \sum x_i$, $C = \sum c_i x_i$. Vì mọi nghiệm khả thi thỏa $C \le B$, tăng 1 suất luôn mang lại lợi ích $\ge 1$, ưu tiên tuyệt đối số suất trước khi giảm chi.
- **Ràng buộc:** Tổng chi $\le B$; chỗ học $\le S$ (khi `weeks > 0`); ghế từng chuyến đi/về $\le H$; trần mỗi vùng $\le \text{cap}_r$.
- **Trạng thái solver:** Tách bạch `OPTIMAL` (chứng minh tối ưu trong mô hình, `absolute_gap == 0`), `FEASIBLE` (khả thi, chưa chứng minh tối ưu), `INFEASIBLE`/`UNKNOWN` (báo lỗi minh bạch).

## 2. Chứng minh bằng vét cạn trên cỡ nhỏ & Đối chứng 3 phương pháp

1. **Chứng minh vét cạn V9 (`test_19_infeasible_zero_candidates_and_exhaustive_cpsat_proof`):** Trên bài toán 6 ứng viên có xung đột chéo chuyến `B1/B2` (`2^6 = 64` tập con), thuật toán tham lam chọn gói rẻ nhất (`cheap`) lấy ứng viên 1 (chi phí 100, chiếm cả `B1` và `B2`) nên chỉ đạt **2 suất**; trong khi **CP-SAT** đạt đúng nghiệm vét cạn **3 suất** (`OPTIMAL`, `absolute_gap = 0`).
2. **Đối chiếu thực nghiệm V5 (1.530 dòng, 30 seed 5001–5030, đã đối soát độc lập bằng `research/v5_policy/review.py`):**
   - Cỡ `n=100` (quỹ 40tr): Phối hợp lịch tăng từ `21,47` lên `29,87` suất (`+8,40`, KTC 95% `[7,43; 9,37]`).
   - Cỡ `n=500` (quỹ 200tr): Phối hợp lịch tăng từ `108,67` lên `150,00` suất (`+41,33`, KTC 95% `[39,73; 42,93]`); so với FIFO cùng lịch phối hợp (`95,80`), CP-SAT cao hơn `+54,20` suất.
   - Cỡ `n=1.000` (quỹ 400tr): Phối hợp lịch tăng từ `217,27` lên `300,00` suất (`+82,73`, KTC 95% `[79,77; 85,70]`).
   - **Thừa nhận trung thực (rất quan trọng):** Trong cấu hình 1 chuyến về chung của bộ thử V5, cách `cheap` (ưu tiên gói rẻ) hòa CP-SAT về số suất và tổng chi ở cả **510/510 cặp** (chứng minh độc lập bằng tiền tố rẻ nhất). Lợi ích lớn nhất trong bộ thử này đến từ **phối hợp giờ học & giờ xe** chứ không gán công riêng cho bộ giải.

## 3. Phân tích độ nhạy & Cảnh báo công bằng

- Chi tiết 10 phép thay đổi độ nhạy đơn lẻ (quỹ, học phí, vé xe, giờ học, giờ xe, chỗ học) giữ nguyên hiệu lực từ [docs/qa/v5/SENSITIVITY_ANALYSIS.md](file:///c:/SanBayLT/docs/qa/v5/SENSITIVITY_ANALYSIS.md) (mã lõi `backend/shiftway.py` không đổi).
- **Rủi ro công bằng đã công khai:** Ở cỡ 500 lịch phối hợp (gộp 30 seed), cả CP-SAT và `cheap` chọn `2.606/2.606` lượt nhóm hỗ trợ 25%, `1.894/2.684` nhóm 50%, nhưng **0/2.631** nhóm 75% và **0/2.630** nhóm 100%. Do đó, **không bao giờ** dùng mô hình để tự động quyết định quyền lợi người thật; khi triển khai phải bổ sung mức sàn cho nhóm cần hỗ trợ cao và con người xét duyệt.
