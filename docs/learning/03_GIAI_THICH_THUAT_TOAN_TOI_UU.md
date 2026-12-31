# 03 · Chọn khóa và chia nguồn lực

Một lộ trình là chuỗi khóa có điều kiện đầu vào. [Planner](../../backend/intelligence.py) xét tập kỹ năng và chứng chỉ đã có. Nếu khóa C yêu cầu A và B thì đi qua A chưa đủ. Đổi tiêu chí chi phí, thời gian, tận dụng sẽ thay phương án. Cờ truncated báo tìm kiếm có giới hạn.

## Tự tính trên hồ sơ J01

C01 (3 tuần, 650.000) → C02 (4 tuần, 750.000) → C03 (5 tuần, 1.100.000). Cộng thành 12 tuần, 2.500.000 đồng. Đây là bộ mẫu, lịch gốc các khóa khác nhau. ShiftWay đang thử khả năng tổ chức chúng theo một khung giờ chung.

Ba buổi mỗi tuần × 12 tuần × 2 lượt × 12.000 = 864.000 đồng. Giảm thu nhập 1.500.000 × 12 × 12/52 ≈ 4.153.846 đồng. Tổng 7.517.846 đồng khi chưa hỗ trợ. Đi làm 22 ca tốn 528.000 đồng/tháng. Chênh ròng = 9.500.000 − 6.000.000 − 528.000 = 2.972.000 đồng. Cần làm tròn lên 3 tháng đi làm. Khi chênh lệch ≤ 0, không hoàn vốn. Quỹ 3,5 triệu đủ trả trước 3,364 triệu. Trong thời gian học thu còn 4,5 triệu, sinh hoạt 4 triệu nên không thiếu theo dòng tiền đều. [Hàm income](../../frontend/lib/shiftway.ts) kiểm tra cả đầu và cuối kỳ.

## Từ một người đến cả nhóm

```text
Lịch hai giai đoạn → loại phương án thiếu điều kiện → xᵢ thuộc {0,1}
                  → kiểm quỹ, số suất, trần vùng, từng chuyến → tổng hợp
```

[Mô hình](../../backend/shiftway.py) chỉ có một gói mỗi người. Không phân bổ trùng. Với quỹ B và chi phí cᵢ, tổng cᵢxᵢ ≤ B. Trên chuyến t, tổng xᵢ của những người cần t ≤ số ghế. Tương tự với chỗ học và giới hạn vùng. Tối đa (B+1) × tổng xᵢ − tổng cᵢxᵢ. Vì tổng chi không vượt B, thêm một người luôn đáng giá hơn khoản tiết kiệm có thể đạt. Khi cùng số người thì chọn rẻ hơn.

Ví dụ quỹ 6 đơn vị, ba người lần lượt cần 5, 3, 3 và còn hai ghế. Theo thứ tự chọn một, ưu tiên rẻ và tối ưu chọn hai. Nếu tất cả cần chung một ghế thì cả ba cách chỉ được một. Thử quỹ 0, nghiệm rỗng vẫn hợp lệ. OPTIMAL chứng minh tối ưu trong mô hình, FEASIBLE mới có phương án. Đọc [tài liệu OR-Tools](https://developers.google.com/optimization/cp/cp_solver).

Đối chiếu [nhóm 12](../../research/results45/manual.json) với [vét cạn tối đa 2¹² tập](../../tests/test_shiftway.py). [Thực nghiệm](../../research/shiftway45.py) thay seed và giữ cùng người cho các cách. Xem [bảng kết quả](../competition/THUC_NGHIEM.md). /simulation là bài toán ngành kế thừa, không thay số ShiftWay bằng kết quả ở đó.
