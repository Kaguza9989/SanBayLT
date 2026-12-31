# Thực nghiệm V4.5 · khi nào phối hợp giờ giúp ích?

[Chương trình](../../research/shiftway45.py) chạy từ gốc bằng `.venv\Scripts\python.exe -m research.shiftway45`. Lưu bản cũ trước khi tái lập vì sẽ ghi lại tệp kết quả và thời gian phụ thuộc máy. Kiểm [bản ghi](../qa/v4.5/experiment.txt), [dòng thô](../../research/results45/paired.csv), [mô hình](../../backend/shiftway.py). Đây là đợt chạy V4.5 riêng, không tái dùng số V3.

## Kiểm bằng tay

[12 người, seed 45](../../research/results45/manual.json), hai vùng xen kẽ, 8 chỗ học, 5 ghế/chuyến, trần 6 người/vùng, quỹ 16 triệu, học phí 2,5 triệu trong 12 tuần, vé 12.000 đồng. Hỗ trợ 25%, 50%, 75% hoặc 100% học phí và vé học. Một suất mỗi người, phải qua ngưỡng đầu vào và đủ các chặng. Ca và lớp lấy giờ gốc cộng độ lệch trong inputs. Thứ tự trường là vùng, lệch lớp, lệch ca, tăng giảm cuối ca, đạt đầu vào, % gói. Vé và thời gian đều giả định. Khi dời lịch, không cộng phí vận hành tăng thêm.

| Lịch | Có lịch đủ hai chiều trước xét | Được cấp theo CP-SAT | Mã được chọn trong lượt ghi | Quỹ còn (đồng) |
|---|---:|---:|---|---:|
| Gốc A | 3 | 3 | 3, 4, 5 | 12.636.000 |
| Dời lớp B | 5 | 4 | 3, 4, 5, 12 | 11.795.000 |
| Dời xe về C | 8 | 5 | 3, 4, 5, 10, 11 | 7.590.000 |
| Phối hợp D | 11 | 5 | 3, 4, 5, 7, 12 | 10.113.000 |

Tự cộng cột cost của các mã D được 5.887.000. Kiểm không quá 5 lượt trên mỗi mã chuyến và trần 6 mỗi vùng. Đối chiếu toàn bộ tập con hợp lệ bằng [pytest](../../tests/test_shiftway.py). Nghiệm đồng hạng có thể khác mã. Người mẫu có xe chưa chắc được cấp. Chỉ số “đào tạo” và “đủ cả” trùng do chỉ cấp gói đầy đủ.

## Đối chứng ghép cặp

30 nhóm 120 hồ sơ mỗi nhóm, seed 4501–4530. Giữ cùng nhóm cho ba cách và bốn lịch. 68 triệu, 60 suất, 36 ghế từng chuyến, trần mỗi vùng 32. Cả hai thay đổi giờ đều +30 phút. Phân bổ lần lượt theo thứ tự, ưu tiên gói rẻ, tối ưu số rồi tối thiểu chi. Tất cả 120 lần CP-SAT trả OPTIMAL. Trung bình ± độ lệch chuẩn mẫu tính bằng statistics.stdev, không phải khoảng tin cậy.

| Lịch | Thứ tự | Ưu tiên rẻ | CP-SAT | Chênh CP − thứ tự | Hòa thứ tự / 30 | ms trung bình ba cách |
|---|---:|---:|---:|---:|---:|---|
| A | 30,033 ± 3,469 | 30,700 ± 3,697 | 30,700 ± 3,697 | 0,667 ± 1,241 | 21 | 0,114 / 0,105 / 1,659 |
| B | 32,267 ± 2,434 | 35,500 ± 0,861 | 35,500 ± 0,861 | 3,233 ± 2,208 | 4 | 0,151 / 0,152 / 4,539 |
| C | 31,933 ± 2,258 | 35,933 ± 0,254 | 35,933 ± 0,254 | 4,000 ± 2,197 | 3 | 0,172 / 0,173 / 4,584 |
| D | 32,267 ± 2,100 | 36,000 ± 0 | 36,000 ± 0 | 3,733 ± 2,100 | 4 | 0,224 / 0,267 / 13,169 |

So lịch trong cùng CP-SAT, D − A = 5,300 ± 3,697, hai seed không tăng. C gần bằng D. Tất cả 120 cặp CP và rẻ bằng nhau về số lượng. CP-SAT tốn thêm thời gian và cho chứng nhận nghiệm theo mô hình. Không có bằng chứng số suất cao hơn heuristic rẻ. Thời gian tính từ lúc phân bổ, chưa tính sinh lịch, truyền mạng hay giao diện.

Độ phân tán D bằng 0 phù hợp với việc cùng chạm trần 36 ghế chuyến dùng chung. Đây là cấu hình hẹp, tỷ lệ hỗ trợ ngẫu nhiên và không mô hình hóa chi phí dời lịch hay độ trễ chuyến. Khả năng chi trả trong Planner được người dùng tự xem, chưa phải ràng buộc tài chính hộ cá thể trong bài toán nhóm. Chưa suy ra tác động nhân quả, thu nhập hay số người tìm được việc. Thử tiếp lịch thực, chi phí vận hành, nhiều khung ca, nhiều tuyến thay thế và đối chứng có người tham gia.
