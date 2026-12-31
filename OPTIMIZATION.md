# Tối ưu đào tạo và mô phỏng nhu cầu

Đây là mô hình mô phỏng số thử nghiệm. Bộ dữ liệu, mức học phí, sức chứa, tỷ lệ hoàn thành và địa điểm đều là **giả định mô phỏng**. Mô hình giúp so sánh các lựa chọn trước khi thảo luận kế hoạch. Kết quả không xác lập quyền nhận trợ cấp, tuyển sinh hay tuyển dụng.

## Chạy lại

Từ thư mục dự án, sau khi cài môi trường Python theo README, chạy trong PowerShell.

```powershell
.venv\Scripts\python -m pytest -q tests\test_optimization.py
.venv\Scripts\python -m research.optimization
```

- [Mã thuật toán](backend/optimization.py) sinh hồ sơ, dựng các lộ trình khả thi, giải và kiểm tra ràng buộc. [Hợp đồng API](SIMULATION.md) mô tả các trường và đơn vị. Bộ giải sử dụng số nguyên và trả trạng thái theo [tài liệu CP-SAT của Google](https://developers.google.com/optimization/cp/cp_solver).
- [Hồ sơ mô phỏng](research/optimization_population.csv) gồm 1.000 dòng ở seed 2026. Mỗi dòng chỉ có mã giả lập, vùng, kỹ năng, hai ngành quan tâm, ca và thời gian có thể học. Mã giả lập không liên kết tài khoản.
- [Chương trình thực nghiệm](research/optimization.py) ghi [CSV so sánh](research/optimization_results.csv) và [JSON đầu vào cùng kết quả chi tiết](research/optimization_results.json). Dữ liệu xuất lại thay thế phiên bản cũ. Khi cần đối chứng nên lưu bản cũ trước.

## Phương pháp

1. Với mỗi hướng nghề, kiểm tra một kỹ năng chuyên ngành và hai kỹ năng nền. Bỏ qua hướng nghề mà người học đã đạt cả ba. Liệt kê các tổ hợp học bù kỹ năng thiếu, kể cả tiền đề gián tiếp. Các kỹ năng đã có không cần học lại. Từng môn phải kết thúc trước khi học môn phụ thuộc. Các môn cùng ca không được giao nhau, người học phải tham gia được ca đó và hoàn thành trong số tuần cho phép. Lịch cố định nên đổi thời lượng có thể làm mất một lộ trình.
2. Gộp những người có **cùng toàn bộ tập lộ trình khả thi**. Phép gộp bảo toàn tập nghiệm về số lượng vì mọi người trong một nhóm đều có thể đổi chỗ cho nhau. Với mỗi nhóm g và lộ trình p, đặt biến nguyên không âm x(g,p) bằng số người tham gia.
3. Tổng số người theo nhóm không vượt quy mô nhóm. Tổng số người qua từng lớp không vượt sức chứa của lớp. Tổng số người theo từng hướng nghề không vượt chỉ tiêu mô phỏng của ngành đó. Tổng học phí của các lượt đăng ký không vượt ngân sách. Chi phí tính theo đơn vị 10.000 đồng, làm tròn gần nhất khi áp dụng hệ số học phí. Ngân sách làm tròn xuống khi lập ràng buộc, phần lẻ vẫn nằm trong dư ngân sách.
4. Pha một tối đa hóa tổng x. Khi chứng minh được nghiệm tối ưu N, pha hai giữ tổng x = N, tối thiểu hóa **C × (N × W + 1) + T**. C là tổng học phí tính theo đơn vị trên, W là số tuần học cộng dồn lớn nhất của một lộ trình, T là tổng tuần học của tất cả học viên. T không vượt N × W nên giảm một đơn vị chi phí luôn được ưu tiên hơn thời gian. Giảm chi phí tổng với N cố định cũng giảm chi phí bình quân.
5. Mỗi pha dùng một luồng, cùng seed, giới hạn 0,95 giây và 0,18 đơn vị thời gian xác định của bộ giải. OPTIMAL chứng minh cả hai mục tiêu. FEASIBLE báo có phương án khả thi nhưng chưa chứng minh đủ. Khi hết hạn trước khi có phương án, hoặc phương án pha đầu kém hơn cách tham lam, hệ thống trả FALLBACK. Nếu chưa chứng minh số lượng tối đa, khoảng cách đến tối ưu để trống. Mỗi phương án được kiểm lại trước khi trả.

## Cách đọc

- Số dự kiến bổ sung đủ tiêu chí kỹ năng là số người bố trí được nhân tỷ lệ hoàn thành **giả định cho cả lộ trình**, làm tròn gần nhất. Tỷ lệ chung này không thay đổi thứ tự lựa chọn. Chi phí tính cho mọi người được bố trí, kể cả người có thể bỏ học. Chưa mô hình hóa xác suất đỗ sát hạch hoặc có việc làm.
- Tỷ lệ bao phủ chia số dự kiến trên cho tổng vị trí giả lập. Thiếu hụt bằng số vị trí trừ số dự kiến. Chỉ tiêu này đo khả năng đóng góp của đợt đào tạo, chưa trừ nguồn lao động đã đạt điều kiện trên thị trường. Kỹ năng còn thiếu của nhóm quan tâm được đếm trước đào tạo. Một người có thể quan tâm hai ngành.
- Vùng không tham gia hàm mục tiêu. Để đánh giá tiếp cận, số chỗ trong nhóm được phân tỷ lệ theo dân số nhóm ở mỗi vùng, dùng phần dư lớn nhất và seed để xử lý đồng hạng. Tỷ lệ tiếp cận là số người được bố trí chia cho dân số mô phỏng của vùng. Nhu cầu vị trí được phân bổ theo trọng số địa bàn giả định riêng của từng ngành. Hai số liệu khác nhau về đối tượng, chưa tính hành trình đi lại.
- Các kịch bản áp dụng sau tham số người dùng. Hàng không tăng 50% chỉ tiêu dịch vụ mặt đất, kỹ thuật hàng không và vận tải. Kịch bản đóng cửa loại toàn bộ lớp của cơ sở B. Công nghệ tăng gấp đôi chỉ tiêu cả hai ngành CNTT và an toàn thông tin. Ngoại ngữ giảm 50% phí. Đăng ký tăng 50%, tối đa 10.000 người. Giảm ngân sách 30% áp dụng cả khi mức cơ sở là 100 triệu đồng. Kịch bản logistics tăng 500 và tăng gấp đôi là hai thử nghiệm riêng.

## Thực nghiệm 2

Mỗi lần dùng chung lộ trình khả thi, nhóm, ngân sách, sức chứa và nhu cầu cho cả bốn cách. Phân bổ đều chia trần chi bằng nhau cho các ngành có nhu cầu, lần lượt chọn chỗ rẻ nhất trong ngành, không chuyển phần dư. Ngẫu nhiên xáo thứ tự người và lộ trình bằng seed. Tham lam lấy phương án chi phí thấp nhất trước, ưu tiên thời gian ngắn nếu đồng giá. CP-SAT xét đồng thời các lựa chọn. Thời gian thuật toán trong CSV không tính bước dựng dữ liệu dùng chung. Thời gian toàn mô phỏng gồm cả bốn cách và tổng hợp kết quả, chưa tính truyền mạng hay trình duyệt.

Lần chạy trên Windows, Python 3.12.10 và OR-Tools 9.15.6755. Với mỗi quy mô, dùng ba seed 2026, 2027, 2028 và lặp ba lần cho mỗi seed. Bảng cho biết số người trung bình có thể được bố trí và thời gian trung vị do mã thực nghiệm ghi lại. Ngân sách bằng một triệu đồng nhân quy mô. Thêm tám kịch bản ngoài cơ sở, mỗi kịch bản lặp ba lần ở seed 2026. Có 69 lượt mô phỏng, 276 dòng so sánh và 69 lượt CP-SAT trả OPTIMAL. Đo lại trên máy khác có thể thay đổi thời gian và trạng thái.

| Quy mô | Đều | Ngẫu nhiên | Tham lam | CP-SAT | Trung vị CP-SAT (ms) | Toàn mô phỏng (ms) |
|---:|---:|---:|---:|---:|---:|---:|
| 100 | 42,3 | 40 | 52,7 | 52,7 | 13,0 | 18,3 |
| 500 | 230,3 | 200 | 264,7 | 265 | 47,9 | 58,9 |
| 1.000 | 471 | 395,3 | 513,3 | 522 | 89,9 | 106,4 |
| 5.000 | 1.128,7 | 1.105 | 1.128,7 | 1.128,7 | 40,6 | 110,7 |
| 10.000 | 1.145 | 1.108,3 | 1.145 | 1.145 | 31,8 | 101,7 |

Ở seed 2026, 1.000 người, ngân sách một tỷ đồng và tỷ lệ hoàn thành giả định 85%, CP-SAT bố trí 524 người, dự kiến 445 người bổ sung đủ tiêu chí với chi phí 998 triệu đồng. Tham lam bố trí 516 người và dự kiến 439 người. Khi logistics tăng gấp đôi chỉ tiêu từ 80 lên 160, CP-SAT bố trí 533 người toàn mô hình và dự kiến 453 người bổ sung đủ tiêu chí.

## Phản biện và giới hạn

- Kết quả không chứng minh CP-SAT luôn vượt tham lam. Ở 10.000 người, ba cách đạt cùng số lượng trong bảng. Vị trí, lớp và sức chứa không tự tăng theo dân số. Các nhóm lớn có nhiều người đủ kỹ năng nền nên bài toán có thể dễ giải hơn.
- Tối đa số người có thể làm ngành học phí cao thiếu chỗ. Ví dụ cơ sở seed 2026 bố trí 0 người cho an toàn thông tin. Tăng nhu cầu công nghệ chưa làm tăng số người toàn mô hình. Cần thảo luận mục tiêu theo ngành, chi phí cơ hội và mức tiếp cận tối thiểu trước khi xét thử nghiệm tại địa phương.
- Ba lần đo cùng seed chủ yếu kiểm tra độ ổn định thời gian. Ba seed chưa đại diện cho dân cư. Chưa thể suy luận tác động nhân quả hay dự báo thị trường. Cần hiệu chỉnh bằng số liệu có sự đồng ý, chỉ tiêu còn hiệu lực, năng lực trường, lịch học và dữ liệu theo dõi sau đào tạo.

## Bài toán theo ca V4.5
[Thực nghiệm riêng](docs/competition/THUC_NGHIEM.md) dùng 30 seed, ba cách và bốn lịch, có ràng buộc ghế theo chuyến và trần vùng. Không suy diễn từ số V3 ở trên.
