# Phạm vi kiểm tra phòng thủ

Ngày 31/12/2026. Chỉ kiểm tra cục bộ trên dữ liệu QA và staging. Không can thiệp dịch vụ bên ngoài. Đọc kiểm soát và chạy kiểm thử hồi quy, chưa có chứng nhận an toàn hoặc kiểm toán độc lập.

| Bề mặt | Cơ chế đã xem và cách kiểm | Phần còn lại |
|---|---|---|
| Quyền và phiên | [auth](../../../backend/auth.py), [listings](../../../backend/listings.py), [test API](../../../tests/test_api.py), [luồng vai trò](../../../frontend/tests/workspace.spec.ts). Cookie HttpOnly, SameSite strict, hạn 8h. Chỉ dùng tài khoản thử trên loopback. | Secure phụ thuộc môi trường, không mang chế độ demo lên Internet. Chưa diễn tập xử lý sự cố. |
| Tệp và dữ liệu | [documents](../../../backend/documents.py), CV/OCR chỉ ở local. Kiểm hạn mức, trích xuất và thử xóa bản xem trước. Báo cáo [safe](../../../backend/reports.py) xử lý ô có thể bị hiểu là công thức. Passport dùng văn bản JSX và chức năng in của máy. | Kiểm quyền đọc thư mục tải và máy in. Không lưu hồ sơ, ảnh người dùng hay khảo sát vào repo. |
| Origin, CORS, tần suất | [main](../../../backend/main.py) chặn ghi chéo nguồn, giới hạn thân yêu cầu, hàng đợi theo endpoint và semaphore. [Bài kiểm thử](../../../frontend/tests/shiftway.spec.ts) kiểm 403, 422 và không phản chiếu trường lạ. | Đếm theo tiến trình, sau reverse proxy có thể gộp nhiều người. Chưa kiểm tải phân tán. |
| Demo | [client](../../../frontend/lib/client.tsx) gửi omit cho /demo, giới hạn đường dẫn. Nhóm cố định, /api/shiftway không nhận profile hay địa chỉ. Không ghi CSDL. | Trình duyệt in PDF vẫn tạo tệp do người sử dụng giữ. Dùng máy sạch. |
| Public | [Dịch vụ riêng](../../../deploy/service/api/index.py), không nhập DB hoặc trình đọc tài liệu. Chỉ JSON, chặn Origin lạ khi ghi, thông báo 422 chung, không mở tài khoản. [Kiểm staging](../../../frontend/stage-check.mjs) gồm LSA và chặn tính năng vận hành. | Cần cấu hình đúng origin HTTPS và lớp giới hạn tại biên. Không giả định giới hạn bộ nhớ dùng chung giữa các phiên serverless. |
| Nhật ký và bí mật | Khởi chạy API bằng --no-access-log, bộ đóng gói giới hạn mã và dữ liệu mẫu. Không sao chép pgpass, pgdata, .env, cấu hình .vercel hay bản quét Drive sang bộ dự thi. | Kiểm log nền tảng và chính sách lưu giữ trước khi phát hành. .runtime chứa nhật ký nội bộ, không chia sẻ nguyên thư mục. |

Mọi số liệu thực địa cần đồng ý, phân quyền, mục đích và thời hạn xóa. Không thu CCCD hay địa chỉ nhà. Bản public chỉ cho thử dữ liệu minh họa. [Hướng dẫn học bảo mật](../../learning/05_GIAI_THICH_BAO_MAT.md).
