# Giải thích thuật toán dành cho sinh viên năm hai

Mở [trang trình diễn](http://localhost:3000/demo) và [danh mục JSON](../backend/catalog.json) cạnh nhau. Tài liệu dùng vị trí J01 trong môi trường mẫu. Chọn nhân viên kho vận để theo dõi ví dụ, vì nghề đứng đầu có thể khác. Mọi khoản tiền dưới đây đều là dữ liệu mô phỏng.

## 1. Từ một câu kể đến một tập hợp

Giả sử người dùng nhập “Tôi làm nông nghiệp, có kinh nghiệm vận hành máy móc và quản lý vật tư”. Máy chuẩn hóa cách viết và nhận ra “vận hành máy móc” có thể quy về “Vận hành thiết bị”. Các quy tắc về nghề nông còn gợi ý kiểm soát chất lượng và bảo quản hàng hóa.

Nếu người dùng chỉ xác nhận hai kỹ năng đầu, ta khởi tạo hai tập như sau.

```python
da_co = {"Vận hành thiết bị", "Quản lý vật tư"}
bat_buoc = {
    "Quản lý vật tư",
    "Làm việc theo quy trình",
    "Kiểm kê hàng hóa",
    "Quản lý tồn kho",
}
phu_hop = da_co & bat_buoc
con_thieu = bat_buoc - da_co
```

Phép giao cho một kỹ năng đúng yêu cầu bắt buộc. Phép trừ cho ba kỹ năng còn thiếu. “Vận hành thiết bị” là ưu tiên của J01, nên được tính ở phần khác. Ngoài ra còn phải đối chiếu học vấn và chứng chỉ nghiệp vụ kho.

## 2. Máy hiểu hai câu gần nghĩa ra sao?

Một cách đơn giản là đếm từ chung. Với hai câu dài, từ phổ biến như “nhân viên” có thể xuất hiện ở nhiều nghề nên ít giúp phân biệt. TF-IDF giảm ảnh hưởng của từ xuất hiện trong nhiều mô tả và nhấn mạnh từ đặc trưng hơn.

MiniLM mã hóa câu thành một dãy 384 số. Mỗi dãy là một vector. Sau khi chuẩn hóa để chiều dài bằng 1, nhân từng cặp số cùng vị trí rồi cộng lại cho ta độ tương tự cosin. Ví dụ minh họa bằng hai vector hai chiều có độ dài 1 là (1, 0) và (0,6, 0,8), tích vô hướng bằng 0,6. Đây là bài tính tay, không phải kết quả mô hình trên hồ sơ thật.

Trong AeroLink, cụm tiếng Anh “Computer repair” có thể được MiniLM gợi ý thành “Sửa chữa máy tính”. Người dùng vẫn phải xác nhận. Khi thiếu tệp MiniLM, hệ thống dùng LSA để so mức liên quan giữa nghề và kỹ năng trong danh mục.

## 3. Từ nhiều tiêu chí thành một điểm

Có thể hình dung mỗi tiêu chí nhận một ngân sách điểm. Phần kỹ năng bắt buộc chiếm tối đa 38 điểm. Với J01 ở trên, người dùng tự khai một trong bốn kỹ năng, nên nhận 38 × 1/4 = 9,5 điểm ở phần này. Phần ưu tiên chiếm tối đa 8 điểm. Nếu có một trong bốn ưu tiên thì cộng 2 điểm.

Muốn xem các phần còn lại, mở **Cách tính điểm** trong kết quả tư vấn. Nhân giá trị từng dòng với trọng số rồi cộng và nhân 100. Máy dùng số đầy đủ trước khi làm tròn nên khi tính lại từ số hiển thị có thể lệch một phần mười điểm.

**Bài tập.** Thử giữ hồ sơ, đổi học vấn từ THPT sang THCS. Xem lại cảnh báo học vấn và điểm. Điểm có thể giữ nguyên dù một điều kiện bắt buộc không còn được đáp ứng.

## 4. Vì sao đồ thị cần kiểm tra nhiều điều kiện cùng lúc?

Trong đồ thị, một nút có thể là kỹ năng, khóa học hoặc nghề. Một cạnh cho biết quan hệ giữa hai nút. Chọn nút khóa “Quản lý hàng hóa” để thấy hai đầu vào cần có. Một đường đi từ “Quản lý vật tư” sang khóa này chưa chứng minh rằng người dùng có cả “Kiểm kê hàng hóa”.

```python
dau_vao = {"Quản lý vật tư", "Kiểm kê hàng hóa"}
co_the_hoc = dau_vao.issubset(da_co)
```

Biểu thức trả về sai cho hồ sơ ban đầu. Hệ thống tìm khóa cung cấp kỹ năng thiếu, kiểm tra tiếp đầu vào của khóa đó rồi xếp thứ tự sao cho không học môn sau trước môn nền.

| Khóa trong đường chi phí thấp | Học gì phục vụ J01 | Tuần | Phí mô phỏng |
|---|---|---:|---:|
| C01 | Làm việc theo quy trình | 3 | 650.000 đ |
| C02 | Kiểm kê hàng hóa sau khi biết quy trình | 4 | 750.000 đ |
| C03 | Quản lý tồn kho sau khi biết quản lý vật tư và kiểm kê | 5 | 1.100.000 đ |
| Tổng | Học lần lượt | 12 | 2.500.000 đ |

Vì đã có cả quản lý vật tư và vận hành thiết bị, người dùng có thể chọn C05. Khóa này mất 4 tuần, phí 2.900.000 đồng. Đường nhanh và đường tận dụng kỹ năng có thể trùng nhau. Không cần tạo thêm phương án giả chỉ để ba cột khác nhau.

**Bài tập.** Bỏ kỹ năng vận hành thiết bị rồi chạy lại. Tìm xem điều kiện nào khiến C05 không thể học ngay. Thử thêm kiểm kê hàng hóa và xem học phí tối thiểu có đổi không.

## 5. Từ một người sang cả lớp

Xét bài tính tay gồm hai người A, B và hai lớp X, Y, mỗi lớp còn một chỗ. A học được cả X lẫn Y, còn B chỉ học được X. X giá 1 đơn vị và Y giá 2 đơn vị. Có tổng cộng 3 đơn vị ngân sách.

Nếu xét A trước và luôn lấy lớp rẻ nhất, A vào X rồi B không còn chỗ. Xét đồng thời hai lựa chọn sẽ tìm được A vào Y, B vào X. Cả hai người đều học được, tổng chi bằng 3. Đây là ví dụ có nghiệm biết trước để hiểu ràng buộc.

Trong [mô hình thật của chương trình](../OPTIMIZATION.md), nhiều người có cùng các lộ trình khả thi được gộp lại. Mỗi biến nguyên của CP-SAT cho biết có bao nhiêu người trong nhóm đi theo một lộ trình. Tổng theo nhóm, lớp, ngành và học phí đều có giới hạn. Trước hết bộ giải tối đa hóa số người riêng biệt. Nếu chứng minh được số tối đa, bước tiếp theo giữ số người đó và giảm chi phí rồi thời lượng.

Kịch bản ngân sách dùng danh mục mô phỏng riêng. Một người được bố trí học không đồng nghĩa đã hoàn thành hay được tuyển. Ví dụ 524 người được bố trí, nhân tỷ lệ giả định 0,85 cho 445,4 và làm tròn thành 445 người dự kiến đáp ứng thêm tiêu chí.

## 6. Đọc đúng kết quả cảnh báo

AeroShield tìm yêu cầu chuyển tiền, đối chiếu một số trường như lương và liên hệ với nguồn đã biết. Khi thiếu căn cứ, kết quả chuyển sang chưa đủ dữ liệu.

Ở phiên bản đầu, trong 36 ca nội bộ, 20 trường hợp cần cảnh báo và 16 trường hợp còn lại không cần cảnh báo. Hệ thống đưa ra 17 cảnh báo đúng, không báo nhầm trong bộ này và bỏ sót 3 trường hợp cần cảnh báo.

- Precision hỏi “Trong số cảnh báo đã đưa ra, bao nhiêu là đúng?”. Ở đây kết quả là 17/17.
- Recall hỏi “Trong số trường hợp cần cảnh báo, tìm được bao nhiêu?”. Ở đây kết quả là 17/20.
- F1 kết hợp hai chỉ số bằng trung bình điều hòa. Có thể tính từ số ca bằng 2 × 17 / (2 × 17 + 0 + 3).

Ba trường hợp bị bỏ sót cho thấy ngay cả khi Precision trong bộ thử bằng 1, người dùng vẫn cần kiểm tra thêm. Sau khi chỉnh luật, 36 ca này đều trả đúng trạng thái mong đợi. Trong lượt cũ khi dùng thêm 20 biến thể, ta thấy 8 cảnh báo đúng, 1 cảnh báo nhầm và 2 trường hợp bỏ sót. Tự tính lại Precision bằng 8/9 và Recall bằng 8/10. Xem [kết quả sau khi sửa](EXPERIMENT_RESULTS.md). Cả hai bộ đều được dùng để phát triển nên cần một đợt đánh giá độc lập.

## 7. Thực hành trên mã nguồn

Chạy từ thư mục dự án sau khi cài theo README.

```powershell
.venv\Scripts\python -m pytest -q tests/test_intelligence.py
.venv\Scripts\python -m research.matching
```

Mở [CSV kết quả](../research/matching_results.csv), lọc mã LOG01, xem ba mã nghề trong cột `top` và so với `expected`. Tự tính số nghề khớp, chia cho 3 và chia tiếp theo số nhãn kỳ vọng để phân biệt Precision@3 với Recall@3. Xem [biên bản tổng hợp](../EXPERIMENTS.md) để đối chiếu.
