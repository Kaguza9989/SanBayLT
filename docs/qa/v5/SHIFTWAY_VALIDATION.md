# Kiểm định hành trình và Income Planner

[Mã lịch và phân bổ](../../../backend/shiftway.py) · [Kiểm thủ công](../../../tests/test_shiftway_v5.py) · [Kiểm cũ](../../../tests/test_shiftway.py) · [Công thức tiền](../../../frontend/lib/shiftway.ts) · [Kiểm giao diện](../../../frontend/tests/validation-v5.spec.ts).

## 1. Kiểm tra độc lập theo phút

Đây là mô hình lịch lặp cho một hành lang giả định. Gọi t là phút đón, w là số phút đi bộ ở đầu nhà. Đi theo thứ tự nhà → điểm đón → chỗ đổi xe → xe nối → đích → cửa lớp hoặc nơi làm. Mảng phút đi là [t−w, t, t+10, t+15, t+35, t+40]. Chiều ngược với xe về lúc b có mảng [b−5, b, b+20, b+25, b+35, b+35+w]. Khoảng đổi xe thực có 5 phút ở cả hai chiều.

- Chọn chuyến đi muộn nhất để đến sớm từ mức dự phòng đến 90 phút. Chọn chuyến về sớm nhất trong [tan+5, tan+95]. Hai biên được nhận. Không so giờ sau khi lấy dư 1.440, vì sẽ đảo thứ tự khi qua ngày.
- Cùng giờ bắt đầu và kết thúc được coi thiếu lịch. Ca kết thúc sớm hơn giờ vào thì cộng 1.440 phút. Ngày nghỉ giả định không chạy xuyên suốt hành trình, không có lịch thứ trong tuần. Lịch học và lịch làm thuộc hai thời kỳ.
- V5 bổ sung mức đổi xe tối thiểu, ngày nghỉ, lớp bận 18:00–18:30 (giao khoảng nửa mở từ rời nhà đến khi về), từ chối lịch thành phần không đầy đủ, phân biệt hết ghế với không có giờ. Hỗ trợ lớp giả định cho cả nhóm. Đây chưa phải thuật toán tìm mọi đường trong mạng nhiều tuyến.

| Ca thử độc lập | Kỳ vọng và đối chiếu được trong test | Gợi ý thay đổi |
|---|---|---|
| Vào 14:00, dự phòng 0 | 13:20 + 40 = 14:00 đạt. 13:21 đến 14:01 bị loại | Chọn xe sớm hơn |
| Dự phòng 10/11 phút | 13:10 đến 13:50 đủ 10, thiếu 1 khi yêu cầu 11 | Đổi chuyến, không tự giảm biên an toàn |
| Đi quá sớm | 11:50 đến 12:30 vừa 90 phút, 11:49 bị loại | Kiểm lịch đón |
| Không có tuyến đi hoặc về | Danh sách rỗng làm mất đúng chiều đó. Một phần tử thiếu thời gian cho kết quả thiếu lịch | Xác nhận tuyến, không suy từ tọa độ |
| Tan 22:00 | Xe 21:55 lỡ. Dời 9 phút vẫn thiếu một phút. Dời 10 phút vừa kịp. Dời 30 phút lên 22:25, về nhà 23:08 khi w=8 | Kiểm lại chi phí dời xe |
| Chờ quá lâu | 23:35 còn đạt, 23:36 chờ 91 phút bị loại. Dời 101 phút làm kết quả xấu đi | Xem chuyến sớm hơn |
| Ca 22:00–06:00 | Đón 21:00. Tan phút 1.800, xe 1.810, về nhà 1.853 tức 06:53 hôm sau | Xác minh ngày phục vụ hôm sau |
| Đổi tuyến | Cần 5 phút thì đủ, cần 6 mất cả hai chiều | Cần xe nối khác |
| Hết ghế | bus=0 vẫn có thời gian chạy nhưng cả ba cách cấp 0 | Xác nhận xe tăng cường |
| Bận lớp | Xung đột khi 18:00–18:30 nằm trong hành trình. Lớp 08:00 dài 180 phút có hai chiều, không xung đột | Xét cả lúc đi về |
| Ngày nghỉ hoặc thiếu dữ liệu | holiday=true và service=false có thông báo riêng khi thử từng cờ, đều không cấp | Xác minh trước khi mở dịch vụ |
| Không học | weeks=0 bỏ chuyến học, ghế học, học phí và hỗ trợ học. Có thể bố trí xe đi làm ngay cả khi quỹ học 0 | Phải xác nhận đã đủ kỹ năng |

Bài kiểm duyệt 288 mốc vào ca cách nhau 5 phút × 5 mức dời chuyến, xét thứ tự, độ dài từng chặng, biên chờ và tính nhất quán của cờ khả thi trên 1.440 kết quả. Không bao phủ mọi tổ hợp. Sơ đồ 2D minh họa hành lang. Số người, trần ghế, thời gian và vé không phải dữ liệu điều độ. [Chứng cứ phân bổ riêng](OPTIMIZATION_MODEL.md).

## 2. Kiểm tra thu nhập bằng tay

Đơn vị đồng. Giả định 3 buổi học/tuần, 22 ca/tháng, mỗi buổi và ca có hai lượt. Thu nhập cũ đã trừ chi phí đi làm cũ. Học W tuần tương đương M = 12W/52 tháng. Các khoản tiền làm tròn tới đồng theo mã.

1. Trả đầu kỳ U = học phí + phí khác một lần + 6W × vé. Nếu W=0 chỉ còn phí khác.
2. Mất thu nhập L = làm tròn M × min(mức giảm mỗi tháng, thu nhập cũ). Tổng G = U + L. Hỗ trợ dùng H = min(G, hỗ trợ khai báo). Còn phải bù G−H.
3. Tiền lúc đóng F = dự phòng + H−U. Cuối kỳ E = F + làm tròn[(thu nhập cũ−sinh hoạt)M]−L. Thiếu quỹ = max(0,−F,−E). Giả định hỗ trợ nhận trước, tiền đều, sinh hoạt không cộng lần hai.
4. Thu nhập mới mỗi kịch bản = mức mới × 90%, 100% hoặc 110%. Chênh tháng Δ = thu nhập mới − 44 vé − thu nhập cũ. Số tháng sau học = làm tròn lên (G−H)/Δ nếu Δ dương. Nếu chưa biết mức mới thì để trống dự báo. Δ ≤ 0 không có phần tăng để hoàn vốn. Dư sau sinh hoạt là thu nhập mới trừ vé và sinh hoạt, tách khỏi Δ.

| Dữ kiện thay đổi từ ví dụ 13 tuần | Kết quả kiểm được |
|---|---|
| Học phí 2.500.000, vé 12.000, cũ 6 triệu, giảm 1,5 triệu, mới 9,5 triệu, sinh hoạt 4 triệu, dự phòng 3 triệu, phí khác và hỗ trợ 0 | M=3. Vé học 936.000, U=3.436.000, L=4.500.000, G=7.936.000. F=−436.000, E=1.064.000. Thiếu 436.000 dù cuối kỳ dương. Δ=2.972.000. Hoàn vốn sau 3 tháng đi làm |
| Thu nhập 6.528.000 rồi 0 | Δ=0 rồi −6.528.000. Cả hai không hoàn vốn |
| Để trống mức mới | Không hiện biểu đồ hoặc tháng hoàn vốn giả. Vẫn tính chi phí |
| Học miễn phí, giữ 13 tuần | Tổng 5.436.000 do vé và giảm thu nhập |
| Hỗ trợ 9 triệu | Chỉ dùng 7.936.000, chi phí còn 0. Với Δ dương, 0 tháng |
| Không học và không phí khác | Chi phí, vé học và phần mất bằng 0 |
| Vé 100.000, giảm khai vượt lương, mức mới 4 triệu | Giảm giới hạn 18 triệu trong 3 tháng. Vé đi làm 4,4 triệu/tháng. Sau vé và sinh hoạt còn âm 4,4 triệu, cần tìm cách đi khác |

[Planner và Passport](../../../frontend/components/planner.tsx) dùng cùng phép tính. Không suy thành khả năng vay, lương ký hợp đồng hay hỗ trợ chắc chắn. Chưa tính thuế, biến động việc làm, chi phí cơ hội khác, lãi vay, ngày chi trả cụ thể. Quỹ nhóm không tự lấy tiền cá nhân làm điều kiện. Xem [thử lọc bổ sung](SENSITIVITY_ANALYSIS.md).
