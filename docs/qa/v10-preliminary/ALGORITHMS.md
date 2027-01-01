# Kiểm định thuật toán và dữ liệu mô phỏng

Ngày 01/01/2027 · TerraWing Đồng Nai, DNTU SKYROOTS. Kiểm trên mã kế thừa 04428a6 với thay đổi sơ khảo. Dữ liệu hoàn toàn mô phỏng. Phần này kiểm tra các hàm và API nội bộ qua SQLite trong bộ nhớ. Việc đối chiếu máy chủ đang phục vụ được ghi riêng trong nhật ký phát hành.

## Ghép nghề và kiểm tra đầu vào

- [Mã xếp hạng](../../../backend/intelligence.py) đọc 40 nghề, 31 khóa từ danh mục mẫu. Cả hai bản đều sử dụng cùng trọng số. Tối đa 38 điểm cho kỹ năng bắt buộc, 8 cho ưu tiên, 20 cho độ gần ngữ nghĩa, 8 cho khả năng chuyển đổi, 6 cho khoảng cách, 6 cho học phí, 4 cho lịch học, 6 cho sở thích và 4 cho thu nhập. Cộng các thành phần trước khi làm tròn một chữ số. Điểm này không dự báo khả năng được tuyển.
- [Bộ đối chiếu](../../../research/v5_ai/evaluate.py) chạy hai tiến trình mới trên [28 hồ sơ](../../../research/v5_ai/cases.json). Máy cục bộ nạp MiniLM ONNX, CPU, 384 chiều. Mã API công khai sử dụng TF-IDF và SVD 40 chiều, hạt giống 42. Cùng một hồ sơ có thể cho thứ hạng khác nhau. Trên 13 tình huống D có tín hiệu ở cả hai mô hình, hạng nhất trùng 7/13 và danh sách ba nghề có tổng 33/39 vị trí giao nhau, tính theo tập. Đây là mức trùng giữa mô hình. Chưa có nhãn độc lập để kết luận độ chính xác. Đối chiếu dữ liệu trả về trước và sau sửa cho cả hai nhánh, 28/28 hồ sơ không đổi ở mỗi nhánh.
- Phát hiện danh sách sau dấu phẩy, dấu hai chấm hoặc phủ định dài có thể kích hoạt gợi ý nghề, điểm sở thích, lịch và gợi ý MiniLM. Đã thống nhất phạm vi phủ định, giữ mệnh đề khẳng định rõ ràng và phân biệt “hàng không”. Ý định học hoặc chuyển nghề không được dùng làm bằng chứng đã hành nghề. Loại ánh xạ “sửa máy” sang “vận hành thiết bị”. [Bộ đọc CV cục bộ](../../../backend/documents.py) phân biệt học vấn đang học, chứng chỉ dự định lấy hoặc đã hết hạn với phần khai đã có. Luật ngôn ngữ có giới hạn, người dùng phải xác nhận.
- [Kiểm thử mới về ghép nghề](../../../tests/test_matching_v10.py) đi từ lỗi có thể tái hiện đến đạt. [Kiểm thử cũ](../../../tests/test_ai_v5.py) vẫn kiểm từ đồng nghĩa, phủ định, điểm tính tay, thứ tự khi hòa, học vấn và chứng chỉ. Các gợi ý theo quy tắc có thể đóng góp vào độ gần và khả năng chuyển đổi. Chúng không tự điền các kỹ năng bắt buộc đã đạt.
- Đã gọi mã API mẫu bằng TestClient cục bộ, không mở cổng. Trong sáu ca D01, D07, D10, D12, D13, D14, phản hồi ghi LSA và không lưu cache. D01, D07 và D14 có thể duyệt J01 nhưng điểm của cả 40 nghề đều bằng 0. Cùng được 69 điểm cho J01, D12 thiếu chứng chỉ Nghiệp vụ kho nên có lộ trình 1.100.000 đồng, D13 đã khai chứng chỉ nên chi phí học bằng 0. Điểm không thay thế điều kiện đầu vào.
- [Kiểm thử lộ trình](../../../tests/test_intelligence.py) kiểm toàn danh mục, tiên quyết đồng thời, vòng phụ thuộc và so với vét cạn trên 40 bài nhỏ. Ba chế độ ưu tiên lần lượt học phí, thời gian hoặc số kỹ năng có thể dùng lại. Chỉ xét lớp còn chỗ và không thêm lớp thừa. Nếu chạm giới hạn 3.000 tập khóa thì cờ `truncated` yêu cầu thận trọng. Khả năng phủ kỹ năng và chứng chỉ bằng lộ trình không nói lên học vấn, khả năng chi trả, giờ học hay việc làm đã được xác nhận.

## Một ca làm và một nhóm 12 hồ sơ

[ShiftWay](../../../backend/shiftway.py) dùng thời gian địa phương theo phút, tách giai đoạn đi học và đi làm. Dữ liệu tuyến giả định, không suy ra lịch xe ngoài đời. `min_shuttle` là số phút dịch chuyến về tính từ lịch gốc cho ca mẫu. Thử 0 đến 120, bước 5, cần đúng cả lượt đi và về, có dịch vụ và có ghế. Giá trị rỗng khi không tìm được. Không xét lịch học, ngân sách hay ghế đã giành cho người khác. Ca mẫu 14:00–22:00 cần tối thiểu 10 phút vì còn 5 phút đi bộ tới trạm.

- [Kiểm thử mới](../../../tests/test_policy_v10.py) phủ 13 trường hợp dịch giờ, gồm sáng, chiều, qua nửa đêm, chạm giới hạn 120 phút, thiếu lịch, ngày nghỉ, hết chỗ và không đủ thời gian chuyển tuyến. Đối chiếu độc lập thêm 21.600 tổ hợp tại máy, tất cả trùng. Duyệt đủ 1.440 phút bắt đầu × 5 độ dài 0, 90, 480, 600, 1.439 phút × 3 khoảng dự phòng 0, 10, 45 phút. Ca dài 0 bị loại. Mỗi lần, tìm chuyến đi khởi hành 40 phút trước lúc tới nơi, đến sớm từ thời gian dự phòng tới 90 phút. Chọn độ dời nhỏ nhất đưa chuyến về vào khoảng từ 5 đến 95 phút sau tan ca. Giữ các ngày kề nhau khi tính.
- Đầu vào J01 gồm 12 tuần, học phí 2.500.000 đồng, vé 12.000 đồng, 6 lượt học mỗi tuần, quỹ 16 triệu, 8 chỗ học, mỗi chuyến 5 ghế và mỗi vùng tối đa 6 suất. Đây là thông số giao diện, khác mặc định 6 tuần và học phí 2 triệu của API. Chi gói đầy đủ là 2.500.000 + 6 × 12 × 12.000 = 3.364.000 đồng. Từng hồ sơ đề nghị 25%, 50%, 75% hoặc 100% gói, làm tròn xuống đơn vị đồng.

| Lịch mô phỏng | Đủ đầu vào và lịch | Suất được bố trí | Quỹ sử dụng (đồng) | Quỹ còn lại (đồng) | Suất theo nhóm 25 / 50 / 75 / 100% |
| --- | ---: | ---: | ---: | ---: | --- |
| A · Giữ nguyên | 3 | 3 | 3.364.000 | 12.636.000 | 2 / 1 / 0 / 0 |
| B · Dời lớp 30 phút | 4 | 4 | 4.205.000 | 11.795.000 | 3 / 1 / 0 / 0 |
| C · Dời xe 30 phút | 8 | 5 | 8.410.000 | 7.590.000 | 2 / 1 / 2 / 0 |
| D · Dời cả hai 30 phút | 10 | 5 | 5.887.000 | 10.113.000 | 3 / 2 / 0 / 0 |

D mở thêm 2 trường hợp đủ điều kiện so với C, vẫn bị giới hạn ở 5 ghế. D dùng ít hơn 2.523.000 đồng nhưng nhóm cần hỗ trợ 75% từ 2 suất xuống 0. Cả hai còn thiếu dữ liệu chi phí tổ chức đổi giờ xe, dời lớp và tác động thực tế. Không đủ căn cứ để khuyến nghị duy nhất D.

Mỗi kết quả FIFO, ưu tiên gói rẻ và CP-SAT có thêm `spent`, `support_groups` theo tỷ lệ xin hỗ trợ và `zones` theo vùng mô phỏng. `total` là tổng hồ sơ, `eligible` xét đầu vào và lịch, `selected` đã xét cả hạn mức. Khi không có chi phí học và vé đi học, mảng nhóm hỗ trợ rỗng. Khi số tuần bằng 0, bỏ học phí, chỗ học và xe đi học. Quỹ cộng đồng bằng 0 được hiểu theo giá trị thực, chỉ gói miễn phí mới có thể được bố trí. Riêng hồ sơ ghép nghề quy ước ngân sách và thu nhập mục tiêu 0 là chưa nhập. [Mô phỏng ngành riêng](../../../SIMULATION.md) có khoảng ngân sách từ 100 triệu tới 10 tỷ đồng.

## Lịch phối hợp, thuật toán và công bằng

- Đã chạy lại [đối soát độc lập](../../../research/v5_policy/review.py) trên [1.530 bản ghi](../../../research/v5_policy/results/policy.csv), 510 tổ hợp và ba phương pháp. Kiểm lại từng quyết định từ đầu vào lưu trữ, không huấn luyện hay tạo lại dữ liệu. [Bản CSV công khai](../../../frontend/public/paired-policy.csv) khớp nguồn. Kiểm thử mới so từng cặp cùng quy mô, hạt giống và điều kiện. **510/510 cặp CP-SAT và ưu tiên gói rẻ hòa cả số suất và tổng chi.** Trong bộ thử có một chuyến về chung và hạn mức ghế đồng nhất, chọn các gói rẻ lần lượt sau khi áp trần vùng đã đạt kết quả tốt nhất cho hai mục tiêu đang xét.
- Khi giữ nguyên thuật toán và so lịch phối hợp với lịch gốc trên cùng 30 nhóm mỗi cỡ, mức tăng trung bình là 8,40 suất ở 100 hồ sơ, 41,33 ở 500 và 82,73 ở 1.000. Đó là tác động của lịch trong dữ liệu mô phỏng. Ví dụ 12 hồ sơ và [thử nghiệm 120 hồ sơ](../../../research/results45/paired.csv) là hai bộ khác, không gộp vào phép so sánh này.
- [Phản ví dụ 6 ứng viên](../../../tests/test_shiftway_v9.py) đã vét cạn 64 tập con. Gói rẻ nhất chiếm cùng lúc hai chuyến một ghế, khiến tham lam chỉ lấy 2 suất. CP-SAT lấy 3, trùng nghiệm vét cạn cả số suất và tổng chi, chênh lệch với cận bằng 0. [Kiểm thử 40 bộ nhỏ](../../../tests/test_policy_v5.py) đối chiếu cả hai mục tiêu, kiểm mã trùng và các giới hạn.
- Ở lịch phối hợp cỡ 500, gộp 30 lượt, cả CP-SAT và ưu tiên gói rẻ chọn 2.606/2.606 lượt đủ điều kiện ở nhóm 25%, 1.894/2.684 ở nhóm 50%, 0/2.631 ở nhóm 75% và 0/2.630 ở nhóm 100%. Tối đa số suất rồi giảm chi có thể loại nhóm cần trợ giúp nhiều nhất. Các lượt này không phải số người đã được hỗ trợ hoặc có việc. Không dùng kết quả để cấp quyền lợi thật.

## Tái kiểm tra trên máy

Dùng môi trường .venv của dự án, chọn thư mục kết quả mới khi chạy lại đối chiếu. Tệp xếp hạng và phiếu chấm để riêng trong .runtime. Bài thử tình huống V9 hiện xuất vào thư mục tạm pytest nhằm bảo toàn báo cáo gốc.

```powershell
.venv/Scripts/ruff.exe check --no-cache backend tests research scripts deploy --exclude node_modules
.venv/Scripts/python.exe -m pytest -p no:cacheprovider -q tests
.venv/Scripts/python.exe -m research.v5_policy.review research/v5_policy/results
.venv/Scripts/python.exe -m research.v5_ai.evaluate --out .runtime/v10/algo/verified
```

Lượt kiểm tra ngày 01/01/2027 đạt Ruff và 203 bài pytest, lần đầu 18,63 giây và sau định dạng tệp kiểm thử 22,16 giây. Python 3.12.10, scikit-learn 1.10.0, NumPy 2.6.0, ONNX Runtime 1.32.0. `pip check` không phát hiện xung đột phụ thuộc. Lượt nghiệm thu toàn bộ sản phẩm ghi riêng trong [PROGRESS](PROGRESS.md).
