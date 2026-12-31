# 07 · Một người chạy demo

## Trước buổi thi

1. Dùng máy Windows đã cài theo [README](../../README.md). Cắm nguồn, đóng thông báo, chuẩn bị màn hình mở rộng, chọn tỷ lệ 100%. Trước buổi thi chạy STOP.bat, VERIFY.bat khi không có dịch vụ đang chạy rồi START.bat. Không chạy bộ kiểm thử trong giờ thi.
2. Đợi TerraWing ready. Mở [trang chủ](http://localhost:3000), [demo](http://localhost:3000/demo), [ShiftWay](http://localhost:3000/shiftway), [nguồn](http://localhost:3000/sources#proof). Chạy thử một lần để kiểm mô hình, chữ và máy chiếu. Dùng cửa sổ riêng, không đăng nhập hay nhập thông tin thật.
3. Mở sẵn [hồ sơ mẫu](../../output/pdf/TerraWing-Passport.pdf) và [kết quả](../competition/THUC_NGHIEM.md) làm minh chứng dự phòng. Số liệu trong tài liệu chỉ ứng với cấu hình ghi kèm.

## Sáu nhịp

Bấm toàn màn hình rồi **Phát hành trình 90 giây**. Mỗi 15 giây chuyển bước. Phím mũi tên khi không ở ô nhập để lùi/tiến, Space khi tiêu điểm ngoài điều khiển hoặc bấm Tạm dừng, Từ đầu và Thoát kịch bản. Để khán giả thử, dừng ở bước 5, kéo giờ xe về. Mốc +5 vẫn thiếu, +10 vừa đủ. Chuyển sang bước 6 và đọc đúng con số mới. Cần xem công thức, mở /shiftway. Muốn dùng nghề khác vào /career, xác nhận kỹ năng, chọn nghề, nhấn Kiểm tra ca và thu nhập. Đổi nghề sẽ đặt lại giả định.

## Cây khôi phục

```text
Mất Internet → localhost vẫn chạy? → có → tiếp tục bằng tab /demo
                                 → không → kiểm tra /api/health và tiến trình
```

| Hiện tượng | Thao tác theo thứ tự |
|---|---|
| Mở nhầm kịch bản | Bấm Đặt lại demo → Phát hành trình. Nếu chỉ sai tham số thì Từ đầu. |
| Dữ liệu cập nhật chậm | Ngừng kéo, chờ trạng thái tính biến mất. Dùng Tính lại. Nếu bị giới hạn tần suất, chờ một phút. |
| Chỉ thấy trang ngoại tuyến | Kiểm tra [health](http://localhost:3000/api/health). Mở lại localhost sau START.bat. Ctrl+F5 hoặc cửa sổ riêng để kiểm tra cache cũ. Không có máy chủ thì chỉ còn trang hướng dẫn và PDF. |
| API không lên | Đọc .runtime/api.err và pg.log tại máy. Dừng đúng bản bằng STOP.bat, chạy START.bat, chờ health trả ok. Không xóa pgdata, pgpass hay tệp PID của PostgreSQL. |
| Cổng bận | Xem Get-NetTCPConnection -State Listen -LocalPort 3000,8100,55432,55433. Chỉ dừng đúng phiên của dự án. Nếu là QA, dùng AEROLINK_QA=1 trong cùng cửa sổ rồi STOP.bat. Không dừng Python hay Node toàn máy. |
| Không có MiniLM | Đọc nhãn LSA và giải thích thay đổi. Tải lại mô hình sau buổi trình bày theo README. |
| Máy chiếu chậm hoặc không có WebGL | Bấm Bỏ qua chuyển động, dùng sơ đồ SVG và hai dòng thời gian. Nếu toàn màn hình bị chặn, dùng F11. |
| Máy hỏng | Mở PDF và bảng kiểm chứng đã mang theo, nói rõ đây là kết quả đã ghi. Không giả thao tác trực tiếp. |

Kết thúc dùng STOP.bat. [Staging và bảo trì](../qa/v4.5/HANDOFF.md) có cổng riêng. Đừng đưa thư mục .runtime lên mạng.
