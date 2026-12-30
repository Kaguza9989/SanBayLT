# Kiến trúc và luồng dữ liệu

Đọc theo đường đi của một lần nhấn nút. Tất cả dịch vụ của bản Windows chỉ lắng nghe trên máy cục bộ. [Hướng dẫn chạy](DEPLOYMENT_GUIDE.md) · [Hợp đồng API](../API.md) · [Mô phỏng](../SIMULATION.md).

```text
Trình duyệt → Next.js 16.5.3 tại 127.0.0.1 cổng 3000
               ├─ trang, ảnh, phông chữ, bản đồ cục bộ và bộ nhớ PWA
               └─ /api/* → FastAPI tại 127.0.0.1 cổng 8100
                            ├─ mô hình MiniLM hoặc LSA, đồ thị, lập lộ trình
                            ├─ dữ liệu mô phỏng riêng và CP-SAT
                            ├─ đọc tệp trong tiến trình con, kiểm tra tin bằng luật
                            └─ SQLAlchemy → PostgreSQL 55432 hoặc cụm thử 55433
```

## Mở đúng tệp khi cần sửa

| Nhu cầu | Điểm bắt đầu | Trách nhiệm |
|---|---|---|
| Mở, dừng và kiểm tra phiên bản | [local.ps1](../scripts/local.ps1) | Cụm riêng, môi trường, kiểm tra cổng, PID và thời điểm khởi tạo |
| Giao diện | [app](../frontend/app/page.tsx), [shell](../frontend/components/shell.tsx), [client](../frontend/lib/client.tsx) | Chuyển trang, đăng nhập, cỡ chữ, ngôn ngữ, trạng thái chờ và API |
| Trình diễn | [demo](../frontend/app/demo/page.tsx), [tư vấn](../frontend/components/career.tsx), [so sánh](../frontend/components/impact.tsx) | Giữ bản nháp trong trang, đổi góc nhìn, gắn kết quả với đầu vào |
| API | [main](../backend/main.py), [contracts](../backend/contracts.py) | Kiểm tra dữ liệu, nguồn yêu cầu, giới hạn tần suất và xử lý lỗi |
| Phiên và tổ chức | [auth](../backend/auth.py), [listings](../backend/listings.py) | Xác thực, kiểm tra quyền, tin, lớp, đơn và trạng thái |
| Dữ liệu | [db](../backend/db.py), [migration](../backend/migrations/versions/0001_entities.py) | Người dùng, phiên, bản ghi nghiệp vụ và sự kiện |
| Tư vấn | [intelligence](../backend/intelligence.py), [đồ thị](../frontend/components/skillgraph.tsx) | Nhận diện, lập kế hoạch, giải thích và dựng nút |
| Quản lý | [reports](../backend/reports.py), [optimization](../backend/optimization.py) | Tổng hợp và xuất báo cáo, mô phỏng theo ràng buộc |
| Tài liệu và tin tuyển | [documents](../backend/documents.py), [read_document](../backend/read_document.py), [shield](../backend/shield.py) | Tách văn bản, OCR, đối chiếu cục bộ |
| Kiểm chứng | [thí nghiệm](../research/competition.py), [kiểm định](../research/validation.py), [kiểm thử trình duyệt](../frontend/tests/competition.spec.ts) | Tạo số liệu và phát hiện hồi quy |

## Ba đường đi cần trình bày rõ

**Khách xem /demo.** Trang dùng phiên giao diện riêng và không tải thông tin đăng nhập. Trình duyệt chỉ gọi danh mục mẫu, suy luận, ghép nghề demo, mô phỏng, tin mẫu và kiểm tra tin demo. Các lệnh gọi API bỏ cookie. `/api/demo/match` buộc dùng danh mục cố định. `/api/demo/shield` chỉ dùng tham chiếu mẫu. Thay đổi tab hoặc đặt lại hủy bản nháp. Khi bấm biểu trưng để rời demo, ứng dụng chính đọc lại phiên hiện có. Demo không đăng xuất người dùng bên ngoài.

**Người dùng lưu hồ sơ.** Ngoài demo, `/career` có thể đọc CV qua API. Màn hình trả về văn bản cho người dùng duyệt. Phân tích và ghép nghề không tự ghi hồ sơ. Khi chọn lưu, API kiểm tra tài khoản, loại vai trò và từng trường trước khi ghi. Việc đánh dấu học xong là tự khai. Bản PDF cá nhân dùng hộp thoại in của trình duyệt.

**Tổ chức và quản lý.** Đăng ký trường hoặc doanh nghiệp, bổ sung thông tin, chờ tài khoản quản lý duyệt. Chủ tin tạo hoặc sửa tin và đơn. Trường nhận đơn, soạn khóa và cập nhật số học viên. Mỗi đơn chỉ một trường được nhận. Báo cáo đọc các bản ghi đã lọc và chỉ số mẫu. Quản lý có thể nạp nhu cầu tổng hợp vào `/simulation` ngoài demo để thử phương án. Thao tác này không chuyển thông tin định danh hoặc phân bổ tiền thật.

## Các tập dữ liệu dễ nhầm

1. [Danh mục tĩnh](../backend/catalog.json) của bản demo có 40 nghề, 31 khóa, 100 kỹ năng, 10 ngành. Danh mục thông thường có thể thêm tin còn hiệu lực, còn nhu cầu, do tổ chức được duyệt đăng và lớp công bố.
2. Bảng phân tích lấy một nhóm 1.000 hồ sơ giả lập riêng, thông tin tổ chức và số liệu chương trình thử nghiệm. Không lấy CV của tài khoản cá nhân làm thống kê dân cư.
3. Bộ giải tự dựng hồ sơ và lớp theo [cấu hình mô phỏng](../backend/optimization.py). Mặc định có 20 lớp, dù danh mục tư vấn có 31 khóa. Các lớp này được đơn giản hóa để có ca, tuần, điều kiện, sức chứa và chi phí kiểm tra được.

## Điểm cần lưu ý khi tăng quy mô

Một tiến trình API xử lý nhiều yêu cầu với giới hạn cho khâu nặng. Lần nạp mô hình đầu có thể chậm. Ứng dụng dùng lại bộ mã hóa và biểu diễn danh mục. Trước khi chạy nhiều máy cần quản lý giới hạn dùng chung, theo dõi tải, định nghĩa phiên bản dữ liệu và thử khôi phục CSDL. Mã hiện tại chưa cung cấp cụm sản xuất hay tích hợp dữ liệu của cơ quan công quyền.
