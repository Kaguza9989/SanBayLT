# 04 · Vì sao đến được nơi làm vẫn có thể lỡ ca?

ShiftWay thử điểm đón, xe trung chuyển, một lần đổi xe và điểm đến trong một hành lang giả định. Bản đồ SVG biểu diễn thứ tự điểm. Khoảng cách trên hình không dùng suy ra thời gian. Không định vị nhà riêng.

```text
Nơi ở — đi bộ 8′ → đón — 10′ → đổi xe 5′ — 20′ → xuống — đi bộ 5′ → nơi học/làm
Tan ca — đi bộ 5′ → xe về — 20′ → đổi xe 5′ — 10′ → điểm đón — đi bộ 8′ → nhà
```

| Giai đoạn | Xuất phát đi | Xuất phát về |
|---|---|---|
| Học | 06:50, 12:30, 17:00, 17:30 | 11:30, 16:30, 20:20, 21:10 |
| Làm | 05:00, 06:05, 12:30, 13:00, 16:30, 21:00 | 06:10, 07:30, 15:05, 17:30, 21:55 |

Tất cả là lịch **MÔ PHỎNG** lặp hằng ngày. Dự phòng mặc định 10 phút. [journey](../../backend/shiftway.py) chọn chuyến đi muộn nhất đến sớm 10–90 phút và chuyến về sớm nhất sau khi đi bộ ra bến, chờ tối đa 90 phút. Giả định chuyển xe được bảo đảm. Không tìm tuyến thay thế ngoài danh sách. Với ít chuyến, duyệt tuyến tính dễ kiểm tra hơn mô hình đường phố.

## Tính tay trước khi kéo thanh

Ca 14:00–22:00. Ra nhà 12:52, xe 13:00, vào nơi làm 13:40. Ra điểm về sớm nhất 22:05. Xe cuối 21:55 đã rời bến. Dời 10 phút là vừa đủ. Dời 30 phút tạo chuyến 22:25, chờ 20 phút, về nhà 23:08. Dời xe có thể bất lợi cho ca khác. Thử kéo tới +120 phút và đọc lại lý do.

Ca 22:00–06:00. Lưu 22×60 = 1320 và 6×60+1440 = 1800. Chuyến về 06:10 là phút 1810. So trước khi chia dư 1440, nếu không sẽ nhầm về hôm trước. Giờ bắt đầu bằng giờ kết thúc được coi là thiếu thông tin. Bỏ dấu Có dữ liệu lịch xe để thử. [Kiểm thử biên](../../tests/test_shiftway.py) xét cả chuyến ngày trước, không tuyến và thiếu giờ.

A giữ giờ gốc, B dời lớp, C dời xe về của các ca, D làm cả hai. Xe học không bị dời. [Giao diện](../../frontend/components/transit.tsx) lấy cả sơ đồ và timeline từ một bản ghi. Màu đỏ báo lượt thiếu, xem chữ để phân biệt. Ghế chỉ được kiểm ở phân bổ nhóm, có lịch chưa đảm bảo được giữ chỗ.
