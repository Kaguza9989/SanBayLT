# Rà soát bảo mật cho bản trình diễn

**Kết luận ngày 30/12/2026.** Có thể trình diễn trên một máy có kiểm soát bằng dữ liệu giả lập. Không mở cổng ra Internet, không nhập CV thật vào tài khoản mẫu. Kết quả là rà soát mã, kiểm thử chức năng bảo vệ và kiểm tra cấu hình tại máy. Chưa có kiểm toán độc lập hoặc chứng nhận tuân thủ.

## Phân quyền thực thi ở API

| Người dùng | Thao tác cho phép | Giới hạn chính |
|---|---|---|
| Khách | Danh mục công khai, tư vấn, thử mô phỏng, đọc tệp và kiểm tra tin ở ứng dụng chính | Không xem báo cáo tổng hợp riêng hoặc lưu hồ sơ |
| Lao động, sinh viên | Lưu dữ liệu cá nhân, đánh dấu đã học, dùng chức năng công khai | Không quản trị tổ chức hay xem thống kê riêng |
| Doanh nghiệp được duyệt | Tin và đơn của mình, báo cáo tổng hợp | Không sửa tin doanh nghiệp khác |
| Trường được duyệt | Nhận đơn, quản lý lớp của mình, báo cáo tổng hợp | Không nhận trùng đơn đã tiếp nhận |
| Quản lý | Xét và thu hồi xác minh, xem và xuất báo cáo | Đăng ký công khai không tạo được vai trò này |

Tổ chức mới được bổ sung thông tin trước khi duyệt. Kiểm tra vai trò và quyền sở hữu nằm tại [auth.py](../backend/auth.py), [listings.py](../backend/listings.py) và [reports.py](../backend/reports.py). Giao diện ẩn nút chỉ là bước hỗ trợ trải nghiệm.

## Phòng thủ đã kiểm tra

- **Phiên.** Mật khẩu băm Argon2id, token ngẫu nhiên, CSDL lưu bản băm token, cookie HttpOnly và SameSite Strict. Phiên hết hạn sau 8 giờ. Secure bật mặc định ngoài chế độ mẫu. Bản Windows cục bộ dùng HTTP và chủ động bật tài khoản mẫu. Tắt cờ mẫu thì API không nhận phiên cũ của người dùng mẫu và không cho đăng nhập nhanh.
- **Tách demo.** Kể cả khi có cookie quản lý, sáu đường dẫn phục vụ trình diễn không phát sinh truy vấn SQL trong phép đo bằng sự kiện SQLAlchemy trên CSDL thử. Đối chứng dương là `/api/me` vẫn thực thi SQL. Playwright kiểm riêng các yêu cầu API ở A–D khi đã đăng nhập quản lý trên Chromium. Các lệnh gọi này không đính kèm cookie. Không có tải CV, lưu hồ sơ, phê duyệt hoặc nạp báo cáo quản lý trong demo. Phần trình diễn không đóng vai trò khóa trình duyệt. Rời demo có thể quay lại phiên cũ, nên mở cửa sổ riêng tư và không đăng nhập quản trị khi giao máy.
- **Đầu vào.** Từ chối trường thừa, kiểu không đúng, một số ký tự điều khiển, miền tiền và số lượng sai, thời gian đảo ngược. Phản hồi lỗi tránh lặp tên trường lạ. Lệnh ghi kiểm Origin và Sec-Fetch-Site. Kiểm soát này bổ sung cho xác thực. Tệp báo cáo có xử lý chuỗi đầu ô có nguy cơ bị phần mềm bảng tính hiểu là công thức.
- **Giới hạn.** Trong 60 giây trên một tiến trình theo địa chỉ khách và nhóm yêu cầu, đăng nhập 24, đăng ký 10, CV và OCR 15 mỗi loại, tư vấn, suy luận, mô phỏng, dashboard 90 mỗi loại, kiểm tra tin hoặc không gian tổ chức 120 mỗi nhóm, danh mục 180, tải báo cáo 30. Demo và ứng dụng chính dùng chung bộ đếm tương ứng. Tối đa hai tác vụ đồng thời cho mỗi nhóm đọc tệp, ghép nghề và giải mô phỏng. Máy chủ trả 429 khi quá tải. Bộ đếm bộ nhớ không đồng bộ giữa máy, proxy có thể khiến nhiều người dùng chung hạn mức.
- **CV.** Thân JSON thông thường tối đa 256 KiB. CV nhận PDF, DOCX. OCR nhận PDF, PNG, JPEG. Tệp tối đa 5 MiB, PDF tối đa 8 trang, ảnh tối đa 12 triệu điểm ảnh. Kiểm tra định dạng, giới hạn gói DOCX, đọc bằng tiến trình riêng có hạn 25 giây. Không có bảng lưu bản gốc. Dữ liệu có thể được ghi tạm trong quá trình nhận hoặc đọc. Văn bản trích trả về cho người dùng duyệt. Không có tiêu đề kinh nghiệm thì không chép mặc định cả CV. Bỏ qua một số dòng chứa điện thoại, email, địa chỉ và mã định danh. Bộ lọc có thể bỏ sót. Người dùng vẫn cần đọc và bỏ thông tin riêng trước khi bấm lưu.
- **Nhật ký.** Đã ẩn tham số SQL trong lỗi của engine và tắt access log Uvicorn trong trình khởi chạy. Sự kiện nghiệp vụ chỉ cần mã thao tác, thời gian và mã tài khoản nếu có. Không ghi CV, cookie, mật khẩu hoặc đầu vào đầy đủ khi tái hiện lỗi. API dùng no-store. PWA không đưa API vào cache. Chưa kiểm toán log của mọi lớp hệ điều hành, proxy và công cụ bên ngoài.
- **Bí mật.** Tệp mật khẩu PostgreSQL, cấu hình cục bộ, CSDL và tệp mô hình không thuộc gói nguồn. Thông tin đăng nhập mẫu công bố cho mục đích minh họa, có cả quản lý. Không dùng lại thông tin đó cho dịch vụ thật.

Xem [kiểm thử API](../tests/test_api.py), [kiểm thử tài liệu và mất mạng](../frontend/tests/files.spec.ts), [phép đo cô lập](../frontend/tests/competition.spec.ts) và [cấu hình](../SECURITY.md). Tham khảo [hướng dẫn ghi log của OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html) và [hướng dẫn nhận tệp của OWASP](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html).

## Điều kiện nên hoàn tất trước khi dùng dữ liệu thật

| Ưu tiên | Việc còn thiếu | Cách kiểm chứng |
|---|---|---|
| Trước hết | Tách hệ thống thật, tắt người dùng mẫu, quản lý bí mật, HTTPS, kiểm soát tài khoản quản trị | Kiểm tra cấu hình từng môi trường và thử đăng nhập, thu hồi phiên |
| Trước hết | Chính sách xử lý CV, thông báo mục đích, thời hạn lưu, rút đồng ý, xóa bản sao, quản lý truy cập và xử lý sự cố | Rà soát với đơn vị chịu trách nhiệm và chạy thử quy trình bằng hồ sơ giả |
| Trước hết | Cách ly bộ đọc tệp ở cấp hệ điều hành, quét tệp, kiểm soát bộ nhớ, dọn dữ liệu tạm | Kiểm tra quy trình bằng bộ tài liệu thử đã phê duyệt |
| Trước mở rộng | Giới hạn dùng chung, giám sát, sao lưu mã hóa, khôi phục thử, kiểm tra phụ thuộc và kiểm toán độc lập | Có biên bản khôi phục, tải đồng thời, sai lệch và báo cáo sửa lỗi |

Khi có sự cố, dừng tiếp nhận, cô lập dịch vụ qua quy trình của dự án, bảo quản bằng chứng đã che dữ liệu và liên hệ người phụ trách. Tránh gửi cơ sở dữ liệu hay log thô vào nhóm chat.
