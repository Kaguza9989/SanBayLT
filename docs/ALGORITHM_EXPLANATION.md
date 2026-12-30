# Từ mục tiêu nghề nghiệp đến phân bổ ngân sách

AeroLink giải hai bài toán ở hai quy mô. Người dân chọn lộ trình từ danh mục nghề. Người lập kế hoạch thử một chính sách trên nhóm giả lập độc lập. Việc chuyển màn hình không đưa hồ sơ người dân vào tập tính ngân sách.

## 1. Đồ thị kỹ năng và lộ trình cá nhân

Mỗi nút là nghề, kỹ năng, chứng chỉ hoặc khóa học. Cạnh mô tả một quan hệ như cần có hoặc được dạy. Bấm một nút để xem các liên hệ, dùng phím mũi tên để di chuyển. Hãy phân biệt yêu cầu xuất phát từ tin đăng với đầu ra của khóa học.

Gọi K là tập kỹ năng đã khai báo cộng kết quả học đã ghi nhận, G là kỹ năng bắt buộc và chứng chỉ của nghề. Khoảng trống là G trừ K. Tên chứng chỉ được lưu riêng với tiền tố `cert:` nên biết vận hành xe nâng và có giấy chứng nhận là hai điều kiện khác nhau.

Ví dụ J06 trong [kết quả thực thi](../research/competition_matching.json) dùng kiến thức vận hành thiết bị đã có. Khóa C01 bổ sung an toàn lao động, 650.000 đồng trong 3 tuần. Sau đó C07 yêu cầu cả vận hành thiết bị lẫn an toàn, học phí 1.950.000 đồng trong 4 tuần. Tổng cộng 2.600.000 đồng, 7 tuần học cộng dồn. Cần xác nhận chứng chỉ thật khi hành nghề.

[Planner.solve](../backend/intelligence.py) tìm các khóa có thể mở được từ kiến thức hiện có, đi ngược từ yêu cầu thiếu đến các khóa cung cấp, rồi kiểm tra xem có thể sắp trước sau theo đủ mọi điều kiện đầu vào hay không. Thuật toán loại khóa dư và không giả định một vòng phụ thuộc tự mở được. Tìm nhiều nhất 3.000 tập khóa khác nhau cho một nghề. Khi `truncated` bật, cần báo khả năng chưa duyệt hết. `uncovered` liệt kê yêu cầu còn thiếu.

| Chế độ | Tiêu chí xếp theo ưu tiên |
|---|---|
| Ít học phí | Tổng phí thấp, rồi ít tuần, rồi dùng lại nhiều kỹ năng |
| Nhanh nhất | Ít tuần, rồi phí thấp, rồi dùng lại nhiều kỹ năng |
| Tận dụng kỹ năng | Dùng lại nhiều, rồi phí thấp, rồi ít tuần |

Tổng tuần cá nhân là phép cộng thời lượng. Đây chưa phải lịch khai giảng được trường giữ chỗ. Ca học và ngân sách là tín hiệu tính điểm, có thể xuất hiện cảnh báo khi vượt. Chỉ số `feasible` ở cấp này nói về khả năng bù các yêu cầu trong danh mục.

## 2. Cùng một bài toán phân bổ cho mọi phương pháp

[Mã nguồn](../backend/optimization.py) dựng nhóm người giả lập bằng bộ sinh có hạt giống. Mỗi người có hai hướng nghề, kỹ năng ban đầu, ca rảnh và tuần muộn nhất. Với từng hướng, chỉ lập phương án bù điều kiện còn thiếu. Người đã đủ tiêu chuẩn của một hướng không nhận thêm suất theo hướng đó. Kiểm tra chỗ, ca, thời hạn, lớp trùng giờ và thứ tự hoàn tất điều kiện tiên quyết. Nhóm những người có **cùng toàn bộ lựa chọn khả thi** để giảm số biến. Cùng ngành chưa đủ điều kiện để gộp.

Đặt x(g,p) là số người nguyên không âm ở nhóm g nhận lộ trình p. Một người học hai lớp vẫn tính một suất hỗ trợ, đồng thời dùng một chỗ ở mỗi lớp.

- Tổng x trong nhóm không vượt số người của nhóm.
- Tổng x của các phương án sử dụng lớp c không vượt sức chứa c.
- Tổng x cho ngành s không vượt nhu cầu s.
- Tổng học phí của các lộ trình nhân số người không vượt ngân sách. Đơn vị giải là 10.000 đồng, phần lẻ trần chi bị làm tròn xuống. API trả đồng.

CP-SAT trước hết tối đa tổng x. Khi chứng minh được số lượng tối đa, giữ cố định số đó rồi giảm chi phí và sau cùng giảm tổng tuần học. Hệ số của chi phí ở lượt sau lớn hơn mọi chênh lệch tuần học có thể có. Giới hạn mỗi lượt 0,95 giây và 0,18 đơn vị thời gian xác định của bộ giải, một luồng. Thời gian toàn API còn gồm chuẩn bị, đối chứng và tổng hợp.

| Trạng thái | Cách trình bày |
|---|---|
| OPTIMAL | Đã chứng minh tối ưu trong mô hình đang xét |
| FEASIBLE | Có phương án hợp lệ. Đọc `count_proven` để biết số người đã được chứng minh tối đa chưa |
| FALLBACK | Dùng phương án tham lam dự phòng khi bộ giải không trả được kết quả hữu ích. Không tuyên bố thắng đối chứng |

## 3. Đối chứng và thước đo

**Đối chứng chính là tham lam**. Xếp tất cả phương án hợp lệ theo phí rồi số tuần tăng dần, cấp tối đa số chỗ còn nhận được rồi chuyển sang phương án kế tiếp. Khác biệt cốt lõi là tham lam không quay lui. Nếu có hai lớp còn một chỗ và người thứ nhất học được cả hai, xếp người này vào lớp duy nhất người thứ hai có thể học có thể làm mất một suất. CP-SAT xét đồng thời các lựa chọn.

Hai cách tham khảo khác là xáo thứ tự người và lộ trình bằng cùng hạt giống, hoặc chia đều trần chi theo ngành rồi cấp luân phiên. Cách chia đều tự đặt thêm trần theo ngành và không chuyển phần dư. Vì thế dùng tham lam làm mốc chính. Mọi phương án đi qua `validate_allocation` trên cùng đối tượng bài toán.

- Chi phí bình quân bằng số đồng đã chi chia số người được bố trí rồi làm tròn đến đồng.
- Độ phù hợp trước học của một người bằng phần kỹ năng bắt buộc đã có trong ngành được phân. Ví dụ có 2 trong 3 thì được 2/3. Lấy trung bình trên người được chọn, nhân 100. Trong mô phỏng mỗi lớp dạy một kỹ năng thiếu. Có thể tính ngược từ tập bắt buộc trừ kỹ năng do lộ trình dạy. Bỏ qua điều kiện phụ nằm ngoài tập bắt buộc. Xem [kiểm thử](../tests/test_optimization.py).
- Vị trí dự kiến đáp ứng bằng số suất nhân giả định hoàn thành rồi làm tròn gần nhất, 0,5 làm tròn lên. Phân bổ vốn đã bị chặn theo nhu cầu. Giả định hoàn thành áp dụng chung, chưa đo khả năng được tuyển. Độ phủ bằng số vị trí dự kiến chia tổng nhu cầu nhân 100. Không có nhu cầu thì quy ước độ phủ bằng 0.
- Không có người được chọn thì hiển thị gạch ngang với hai tỷ số trên người. `vs_greedy` là phương án đề xuất trừ tham lam **cùng cấu hình**. `delta_expected` là thay đổi so với **kịch bản mặc định cùng hạt giống**, trả lời câu hỏi khác.

Độ phù hợp trước học không phải điểm 53,4 của J06. Nó cũng không đo lượng kiến thức tăng lên. Hai phương pháp có thể chọn những người khác nhau. Tối đa số suất có thể ưu tiên người chỉ thiếu một kỹ năng. Trước thí điểm phải cùng địa phương thảo luận tiêu chí tiếp cận cho người cần đào tạo dài hơn rồi chạy lại cả hai phương pháp dưới cùng điều kiện mới.
