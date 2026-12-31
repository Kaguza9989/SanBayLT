# Mô hình phân bổ của TerraWing V5

**Câu hỏi của Policy Lab** là trong một lịch lớp và xe đã chọn, có thể dành bao nhiêu gói hỗ trợ mà không vượt quỹ, chỗ học và chỗ ngồi? Mỗi hồ sơ có tối đa một phương án. Người dùng thay lịch và chạy lại. Bộ giải không tự tìm giờ xe hoặc xếp lại toàn bộ mạng lưới.

Trang [ShiftWay](http://localhost:3000/shiftway) dùng [backend/shiftway.py](../../../backend/shiftway.py). Trang mô phỏng đào tạo dùng [backend/optimization.py](../../../backend/optimization.py) với nhiều nghề và nhiều phương án học. Hai bài có chung thư viện OR-Tools, nhưng đơn vị quyết định và dữ liệu khác nhau. Xem [thực nghiệm](EXPERIMENT_RESULTS.md) và [độ nhạy](SENSITIVITY_ANALYSIS.md).

## 1. Bài theo ca, một lộ trình

### Đầu vào và đơn vị

| Ký hiệu | Ý nghĩa trong mã |
|---|---|
| I, i | Tập hồ sơ mô phỏng và số thứ tự `person` duy nhất. Demo sử dụng 12 dòng, seed 45. |
| Z, zᵢ | Hai vùng 0, 1. Mỗi vùng tối đa C hồ sơ (`cap`). |
| E | Tập con của I có `reason` rỗng. Cần qua điều kiện đầu vào và có đầy đủ hành trình bắt buộc. |
| T, Tᵢ | Tập mã chuyến và các chuyến của i. Mã gồm giai đoạn học hoặc làm, chiều đi hoặc về và phút khởi hành modulo 1.440. |
| B, S, H | Ngân sách đồng, số chỗ học chung, ghế trên **mỗi** chuyến. Tất cả là số nguyên không âm. |
| F, W, P | Học phí toàn khóa (đồng), số tuần học, giá mỗi lượt (đồng). |
| qᵢ | Phần trăm hỗ trợ giả định 25, 50, 75 hoặc 100. Đây là đầu vào cố định của từng người. |

Trong `cohort`, dòng đầu khớp giờ mẫu. Các dòng sau luân phiên vùng, rút ngẫu nhiên độ lệch giờ học, ca, tăng giảm giờ cuối ca, cờ đạt đầu vào và gói hỗ trợ. Cờ đầu vào là biến mô phỏng. Chưa thẩm tra chứng chỉ, điều kiện từng doanh nghiệp hay khả năng chi trả cá nhân.

`evaluate` gọi `journey` trước khi tối ưu. Lớp và việc làm thuộc hai giai đoạn riêng, mỗi giai đoạn cần cả đi và về. Mô hình chọn chuyến đi khả thi muộn nhất và chuyến về khả thi sớm nhất. Không đổi sang chuyến khác nếu chuyến đã chọn đầy. Hai vùng có thể đi bộ khác nhau nhưng dùng cùng khung giờ và cùng ghế trên chuyến trùng mã. Xem [kiểm tra lịch](SHIFTWAY_VALIDATION.md).

### Hàm mục tiêu và ràng buộc

Gọi h bằng 1 khi W > 0, ngược lại bằng 0. Mỗi i ∈ E có biến xᵢ ∈ {0,1}. Giá trị 1 nghĩa là chọn người đó. Các hồ sơ ngoài E mặc định xᵢ = 0. Việc kiểm tra mã trùng ngay trước phân bổ giữ đúng một biến mỗi người. Chi phí gói bằng

**cᵢ = h × ⌊(F + 6WP) qᵢ / 100⌋ đồng.**

Có 3 buổi mỗi tuần, 2 lượt mỗi buổi. Chỉ tính vé học và học phí. Vé đi làm, lương bị giảm, tiền sinh hoạt và chi phí điều chỉnh lịch chưa nằm trong quỹ này. Ví dụ F = 2.500.000, W = 12, P = 12.000, qᵢ = 75 thì vé học là 864.000 đồng, gói là 2.523.000 đồng.

| Ràng buộc | Diễn giải |
|---|---|
| Σᵢ cᵢ xᵢ ≤ B | Tổng gói không vượt quỹ. |
| h Σᵢ xᵢ ≤ S | Chỉ tiêu thụ chỗ học khi có khóa. |
| Σᵢ thuộc vùng z xᵢ ≤ C, với từng z ∈ Z | Không vượt trần từng vùng. Không có chỉ tiêu tối thiểu. |
| Σᵢ có t ∈ Tᵢ xᵢ ≤ H, với từng t ∈ T | Mỗi lượt chung giữ đúng sức chở. |

`allocate` tối đa hóa **J = (B + 1) Σᵢ xᵢ − Σᵢ cᵢ xᵢ**. Giữa hai nghiệm khả thi, chênh lệch chi không vượt B. Thêm một người tăng phần đầu B + 1 nên J tăng ít nhất 1. Khi số người bằng nhau, phương án rẻ hơn có J lớn hơn. Thứ tự ưu tiên này không bảo đảm công bằng phân phối, thu nhập ròng hay cơ hội được tuyển. Hai nghiệm cùng J có thể chọn mã khác nhau.

Ba cách nhận cùng E, cùng quỹ và giới hạn.

- **FIFO** xét theo thứ tự hồ sơ mô phỏng. Gặp phương án vượt nguồn lực thì bỏ qua và xét người sau. Không có thời điểm nộp thực.
- **Ưu tiên gói rẻ** sắp cᵢ tăng dần, hòa giữ thứ tự ban đầu, sau đó dùng cùng cách kiểm tra.
- **CP-SAT** xét biến nhị phân đồng thời, một luồng, giới hạn 2 giây mỗi lần giải. `OPTIMAL` đã chứng minh theo mô hình. `FEASIBLE` chỉ chứng nhận có nghiệm khả thi. Các trạng thái còn lại được xử lý như lỗi thay vì dựng phương án. [Định nghĩa của OR-Tools](https://developers.google.com/optimization/cp/cp_solver).

Với các giới hạn không âm, chọn rỗng luôn khả thi. Không ai đạt điều kiện dẫn đến số suất 0, quỹ nguyên vẹn và chi bình quân để trống. Quỹ bằng 0 vẫn cho phép gói 0 đồng. Nếu đầu vào sai như mã trùng hoặc chi phí âm, hàm từ chối. Khi bộ giải không trả nghiệm, cần giữ thông báo lỗi và thử lại, tuyệt đối không diễn giải lỗi thành không có người phù hợp.

`reachable` đếm lịch đủ chiều trước khi xét quỹ và ghế. `eligible` đếm E, `both` đếm người được bố trí. `trained` là số **chỗ học được phân bổ**, chưa có kết quả tốt nghiệp. Trước V5, đường đi làm trực tiếp W = 0 vẫn trừ chỗ học và tăng `trained`. V5 bỏ điều kiện S, đặt cᵢ = 0, `trained` = 0, còn `both` là số điều phối được xe, vẫn xét vùng và đầu vào. `excluded` ghi một nguyên nhân đầu tiên trên nguồn lực còn lại, không chứng minh nguyên nhân duy nhất.

### Tự kiểm một phản ví dụ

Ba người đã qua điều kiện, mỗi chuyến 1 ghế. Quỹ 4 đơn vị, 3 chỗ học, trần vùng 3. Hai chặng còn lại của mỗi người có xe riêng.

| Người | Hai chuyến có thể trùng | Chi |
|---|---|---:|
| 1 | a1, b1 | 1 |
| 2 | a1, b2 | 2 |
| 3 | a2, b1 | 2 |

Chọn 1 trước khóa cả a1 và b1 nên FIFO và ưu tiên rẻ chỉ lấy một người. Chọn 2 và 3 dùng các chuyến khác nhau, chi 4, được hai người. Đây là bài dựng kiểm hàm phân bổ, không phải tần suất gặp trong lịch demo. [Bộ thử V5](../../../tests/test_policy_v5.py) còn liệt kê các tập con của 40 bài 9 người, kiểm độc lập ngân sách, lịch khả thi, trần vùng, sức chứa, ID, số suất và chi tối thiểu. [Bài 12 người](../../../tests/test_shiftway.py) đi từ đầu vào giờ thực của mô phỏng tới nghiệm.

## 2. Bài nhiều ngành, nhiều phương án học

Trong [backend/optimization.py](../../../backend/optimization.py), `possible_plans` liệt kê khóa bù kỹ năng thiếu và các tiền đề. Chỉ xét ca học người đó rảnh, kết thúc trong hạn và đúng thứ tự tiền đề. Hai môn cùng ca không được chồng khoảng tuần học. Người đã đủ kỹ năng ngành không cần suất đào tạo ngành ấy. Không có lịch xe ở bài này.

- G là các nhóm hồ sơ có cùng tập phương án khả thi Pᵍ. Mỗi nhóm có nᵍ người. L là các lớp và K là các ngành.
- Biến y(g,p) nguyên từ 0 đến nᵍ đếm người của nhóm g nhận phương án p. Tổng trong mỗi g không quá nᵍ. Mỗi người thuộc một nhóm và có thể được gán tối đa một phương án.
- Mỗi lớp l ∈ L có tổng y của các phương án chứa l không quá sức chứa của lớp. Mỗi ngành k ∈ K có tổng y của phương án hướng đến k không quá nhu cầu giả định của ngành.
- Học phí fₚ tính theo 10.000 đồng. Tổng Σ fₚ y(g,p) không quá ⌊B/10.000⌋. wₚ là tuần học cộng dồn, có thể khác số tuần lịch nếu hai lớp khác ca học song song.
- Pha 1 tối đa Σ y. Khi chứng minh tổng N tối ưu, cố định tổng và tối thiểu hóa Σ [(N × max wₚ + 1) fₚ + wₚ] y(g,p). Một đơn vị học phí lớn hơn toàn bộ chênh lệch tuần học có thể có.

Mỗi pha tối đa 0,95 giây và 0,18 đơn vị thời gian xác định của bộ giải. Nếu hết thời gian ở pha 2, số lượng có thể đã được chứng minh trong khi chi phí chưa tối ưu. Khi pha 1 thiếu nghiệm hoặc kém cách tham lam, có nhánh `FALLBACK`. `gap` trong [bảng nhu cầu](../../../research/v5_policy/results/demand.csv) là chênh số suất với mức tối ưu đã chứng minh, để trống nếu chưa có chứng minh. Đây là đại lượng khác với khoảng cách mục tiêu J của Policy Lab. [Bài kiểm tra riêng](../../../tests/test_optimization.py) gồm so với liệt kê từng phép gán nhỏ, lớp trùng giờ, thiếu điều kiện và chỉ tiêu ngành bằng 0.
