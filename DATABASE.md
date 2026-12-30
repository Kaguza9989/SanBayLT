# Cơ sở dữ liệu AeroLink Đồng Nai

## Cách khởi tạo

Khi khởi động FastAPI, [backend/main.py](backend/main.py) gọi Alembic nâng cấp cơ sở dữ liệu theo [migration 0001](backend/migrations/versions/0001_entities.py) rồi mới tạo dữ liệu mẫu. ORM nằm trong [backend/db.py](backend/db.py). Tác vụ nâng cấp dùng cùng kết nối SQLAlchemy với ứng dụng, không cần sửa mật khẩu trong mã nguồn hoặc tệp cấu hình Alembic. Đối chiếu [tài liệu SQLAlchemy 2.0](https://docs.sqlalchemy.org/en/20/) và [hướng dẫn Alembic](https://alembic.sqlalchemy.org/en/latest/tutorial.html).

| Chế độ | Nơi lưu và phạm vi |
|---|---|
| Windows qua `START.bat` | PostgreSQL cục bộ ở `127.0.0.1:55432`. Thư mục dữ liệu `.runtime/pgdata` và mật khẩu sinh riêng ở `.runtime/pgpass`. |
| Docker Compose | PostgreSQL theo `DATABASE_URL` của dịch vụ API. Dùng ổ lưu riêng của Compose. |
| FastAPI chạy thủ công khi thiếu `DATABASE_URL` | SQLite tại `backend/aerolink.db`. Tự bật khóa ngoại. Không đồng bộ với PostgreSQL. |
| Kiểm thử API | Tạo SQLite mới dưới thư mục tạm của pytest cho từng ca. |
| Chế độ trình diễn | `/api/catalog?demo=true`, `/api/demo/match` và `/api/demo/shield` sử dụng mẫu. Mô phỏng chạy biệt lập. Đo sáu lệnh gọi API của demo không phát sinh truy vấn SQL trong phép thử ASGI. |
| Kiểm thử trình duyệt | Đặt AEROLINK_QA=1 cho cả START.bat và STOP.bat. Cụm PostgreSQL riêng 55433 ở .runtime/competition-qa, dùng lần lượt với bản chính. |

Khi đã cấu hình `DATABASE_URL` trong tiến trình, có thể nâng cấp riêng bằng lệnh `.venv\Scripts\python -m backend.db` từ thư mục gốc. Cú pháp máy chủ PostgreSQL là `postgresql+psycopg://USER:PASSWORD@HOST:PORT/DB`. Kiểm tra đúng máy chủ và đúng tên cơ sở dữ liệu trước khi chạy. Không dùng chung cơ sở dữ liệu với ứng dụng khác. Lệnh khởi động ở Windows đã cấu hình địa chỉ riêng.

## Bảng và ràng buộc

| Bảng | Trường chính | Ý nghĩa |
|---|---|---|
| `users` | `id`, `email` duy nhất, `name`, `password_hash`, `role`, `verified`, `demo`, `profile` JSON | Người lao động và sinh viên chỉ tự cập nhật hồ sơ bản thân. Tổ chức lưu mã đăng ký, địa bàn và tên miền trong `profile.organization`. |
| `sessions` | `digest`, `owner`, `expires` | Chỉ lưu mã băm của phiên và thời điểm hết hạn theo giây Unix. Mỗi tài khoản có thể đăng nhập trên nhiều thiết bị. |
| `listings` | `id` UUID dạng chuỗi, `owner`, `kind`, `payload` JSON, `created`, `accepted_by` | Ba loại bản ghi là tin tuyển dụng, khóa học và đơn đặt hàng đào tạo. Ngày tạo tính theo UTC+7. |
| `events` | `id`, `actor`, `action`, `timestamp` | Dấu vết thao tác tạo, sửa, xóa, duyệt, nhận đơn và đăng nhập. Không lưu nội dung tài liệu. |
| `alembic_version` | `version_num` | Phiên bản lược đồ do Alembic quản lý. |

Các khóa `sessions.owner` và `listings.owner` trỏ đến `users.id` và được xóa theo chủ sở hữu. Khi trường bị xóa, `listings.accepted_by` trở về rỗng để đơn đào tạo được nhận lại. Khi xóa tài khoản, `events.actor` trở về rỗng. Dữ liệu trong tệp sao lưu đã tạo trước thời điểm xóa cần được xử lý theo vòng đời sao lưu riêng.

API kiểm tra kiểu và giới hạn trong [backend/contracts.py](backend/contracts.py). Số đã tuyển không vượt nhu cầu. Số người có việc sau khóa học không vượt số tốt nghiệp, số tốt nghiệp không vượt số ghi danh và số ghi danh không vượt sức chứa. Chỉ một trường có thể nhận mỗi đơn qua cập nhật có điều kiện `accepted_by IS NULL`. Đơn đã nhận không cho doanh nghiệp tự sửa hoặc xóa qua màn hình quản lý. Mã JSON giúp thử nghiệm nhiều biểu mẫu nhanh. Khi quy mô và truy vấn tăng, nên tách học viên, lịch học, kỹ năng và xác minh thành các bảng quan hệ có định danh riêng.

## Ba tập dữ liệu cần phân biệt

1. Danh mục nghề và khóa học tại [backend/catalog.json](backend/catalog.json) là dữ liệu mô phỏng đóng gói. Ở môi trường mẫu, lần khởi tạo đầu bổ sung một tin thực tập, một khóa học và một đơn đào tạo trong SQL. Cờ sự kiện `seed` tránh tự khôi phục các bản ghi tổ chức đã xóa. Tài khoản mẫu bị xóa sẽ được tạo lại với hồ sơ mẫu khi khởi động lại ở chế độ demo.
2. [backend/reports.py](backend/reports.py) sinh 1.000 hồ sơ không định danh bằng hạt giống 2026, chọn nghề từ danh mục rồi lấy mẫu kỹ năng. Đây là bộ số liệu minh họa cho biểu đồ và bản đồ. Nhu cầu tuyển dụng tính trên vị trí còn trống, sau khi trừ số đã tuyển. Chỉ số thiếu kỹ năng là tổng số lượt yêu cầu còn thiếu, một người có thể thiếu nhiều kỹ năng. Cột thời gian của tin tĩnh chia vòng theo 12 tháng năm 2026, không phải diễn biến thị trường. Ngày của tin do tổ chức đăng lấy từ SQL. Số chuyển nghề của mẫu được sinh theo giả định đổi lĩnh vực, đủ kỹ năng bắt buộc và phép chọn ngẫu nhiên. Chỉ tiêu không đo hiệu quả chính sách.
3. Bộ hồ sơ của [trình tối ưu](OPTIMIZATION.md) có lược đồ riêng để kiểm tra chi phí, thời gian, sức chứa và điều kiện học. Cùng số lượng người không đồng nghĩa cùng nhóm người. Không cộng kết quả hai bộ.

Chi phí mỗi chương trình bằng học phí nhân số ghi danh. Tỷ lệ phù hợp chương trình là phần trăm kỹ năng đầu ra xuất hiện trong tập yêu cầu bắt buộc của các tin đang xét. Kết quả đầu ra khóa mẫu được sinh lại từ mã khóa, còn bản ghi của trường dùng các số liệu do trường tự khai. Bộ lọc ngày áp dụng cho thời điểm đăng tin, bộ lọc ngành và trình độ áp dụng cho nghề mục tiêu. Chương trình được giữ khi có kỹ năng giao với tập yêu cầu đã lọc. Không có truy vấn nào dùng hồ sơ người lao động đã đăng ký để tạo báo cáo. Khi tắt demo, chưa có dữ liệu cung lao động thật nên con số cung bằng 0 phải được hiểu là chưa có dữ liệu.

## Bảo toàn dữ liệu

Dừng bằng `STOP.bat` để giữ nguyên cụm PostgreSQL. Không đóng gói `.runtime`, `.env` hoặc tệp SQLite khi chuyển mã nguồn. Khi cần di chuyển dữ liệu, dùng công cụ sao lưu PostgreSQL tương thích phiên bản, xác minh khôi phục trên cơ sở dữ liệu riêng và cấp lại quyền. Không sao chép thư mục cụm đang chạy như một bản sao lưu hoàn chỉnh. Trước đợt thí điểm thực, cần tách tài khoản quản trị lược đồ và tài khoản ghi ứng dụng, đặt thời hạn lưu, mã hóa ổ lưu và kiểm tra phục hồi có sự cho phép.

