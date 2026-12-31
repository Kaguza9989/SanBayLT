# 05 · Mỗi người được thấy gì?

```text
Biểu mẫu → kiểm kiểu, kích thước, nguồn → xác thực phiên → quyền và sở hữu → dữ liệu cần trả
Demo     → danh mục mẫu riêng → kết quả tính → không ghi hồ sơ
```

Xác thực trả lời “ai đang dùng”, phân quyền trả lời “được làm gì”. Ẩn nút trên màn hình chưa đủ. [auth.py](../../backend/auth.py) nhận cookie ngẫu nhiên, tìm bản băm của mã phiên và so hạn 8 giờ, tức 28.800 giây. Mật khẩu dùng Argon2id. Đăng xuất xóa phiên. Cookie HttpOnly hạn chế JavaScript đọc, SameSite Strict giới hạn gửi chéo trang. Secure cần HTTPS ngoài máy. [OWASP giải thích phiên](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html).

## Ba tình huống để luyện

- Doanh nghiệp chưa xác minh muốn đăng tin. [listings.py](../../backend/listings.py) kiểm tra vai trò, trạng thái và chủ sở hữu. Thử bằng tài khoản mẫu trong QA, xem [kiểm thử quy trình](../../frontend/tests/workspace.spec.ts).
- Một bảng xuất có ô văn bản bắt đầu bằng dấu bằng. [reports.safe](../../backend/reports.py) xử lý ký tự đầu có thể bị phần mềm bảng tính xem là công thức. Passport do trình duyệt tạo, React hiển thị chuỗi theo văn bản, không ghép HTML từ CV. Kiểm tra máy in và xóa tệp chia sẻ nếu không còn cần.
- Tin nhắn yêu cầu chuyển tiền. [TerraWing Shield](../../backend/shield.py) đối chiếu dấu hiệu và mẫu có sẵn, không mở URL người dùng. Không phát hiện dấu hiệu không đồng nghĩa an toàn. Tự tra đầu mối tuyển dụng công khai.

## Phạm vi phòng thủ

[Middleware](../../backend/main.py) kiểm Origin cho thao tác ghi và chặn cross-site, không mở CORS tùy ý, hạn chế kích thước và tần suất. Trình duyệt gọi cùng nguồn. POST thiếu Origin từ phần mềm ngoài trình duyệt vẫn có thể tới máy chủ nên quyền và kiểm dữ liệu là cần thiết. [Tệp](../../backend/documents.py) giới hạn 5 MiB. Không ghi CV hay khóa vào nhật ký, không chụp log chứa dữ liệu cá nhân. Bản [public](../../deploy/service/api/index.py) không có CSDL, đăng ký, tải tệp, quản trị hay xuất báo cáo vận hành. Giới hạn theo tiến trình không chia sẻ giữa các instance. Chưa kiểm toán độc lập, chưa xét hết rủi ro lưu log của hạ tầng. Không nhận dữ liệu cá nhân thật trên public.
