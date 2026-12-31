# Rà soát phòng thủ · 31/12/2026

Giới hạn ở mã dự án, ASGI với dữ liệu giả, PostgreSQL QA và staging trên loopback. Không thử hệ thống bên thứ ba. Kiểm tra thư viện qua metadata công khai. Đây chưa phải kiểm toán an toàn độc lập.

| Phạm vi | Thực tế và xử lý | Giới hạn |
|---|---|---|
| Quản lý bí mật | Đối soát 652 tệp văn bản trước bàn giao theo dấu một số loại khóa phổ biến, không thấy khớp. Danh sách Git không gồm .runtime, pgpass hoặc .env. [Khởi động](../../../scripts/local.ps1) giữ khóa cục bộ | Không bao phủ mọi định dạng, tệp nhị phân, lịch sử hoặc log máy. Không chia sẻ thư mục chạy, DB, trace và bản sao lưu |
| Phiên | [Xác thực](../../../backend/auth.py) dùng Argon2id, token ngẫu nhiên lưu dạng digest, hạn 8 giờ, thay khi đăng nhập, xóa khi thoát. Cookie HttpOnly, SameSite Strict, Secure mặc định nếu tắt demo | START cục bộ dùng HTTP loopback và tài khoản mẫu. Cần tắt mẫu, HTTPS và Secure trước vận hành thật |
| Phân quyền | [Test API](../../../tests/test_api.py) kiểm vai trò, sở hữu, xác minh tổ chức, tắt mẫu, đăng ký, xóa và xuất. [Playwright](../../../frontend/tests/workspace.spec.ts) qua PostgreSQL QA | Hồ sơ lưu chủ động vào DB cần quy tắc lưu giữ và quản lý bản sao |
| Riêng tư P1 | V4.6 ghi cả hồ sơ và kết quả vào sessionStorage. [V5](../../../frontend/lib/active-plan.ts) chỉ giữ trong bộ nhớ trang. Xóa khi sửa hồ sơ, đăng nhập, thoát, bỏ hồ sơ tạm hoặc tải lại. [Hồi quy](../../../frontend/tests/validation-v5.spec.ts) kiểm không lưu phiên và chuyển sang ShiftWay | Không đọc hoặc xóa dữ liệu cũ của tab V4.6. Đóng tab cũ khi dùng máy chung. Tùy chọn hiển thị vẫn lưu. Người dùng quản lý bản in |
| Đầu vào và lỗi | [API](../../../backend/main.py) kiểm Origin khi có, Sec-Fetch-Site, hạn mức theo nhóm và client, giới hạn thông thường 262.144 byte. Bổ sung kiểm chữ số ASCII và kiểm kích thước cả khi thiếu khai báo. Thử không phản chiếu đầu vào | Cần proxy đúng và giới hạn phân tán. Không đặt dữ liệu cá nhân vào URL. Chưa kiểm log hạ tầng |
| CORS, cache | [Next](../../../frontend/next.config.ts) chuyển /api cùng nguồn, không bật CORS tùy ý. Hạn chế khung và nguồn ảnh. Bổ sung no-store, nosniff trên các nhánh lỗi của staging. Uvicorn cục bộ tắt access log | CSP chưa siết toàn bộ script. Rà lại header thực qua proxy |
| Tài liệu | [API tệp](../../../backend/documents.py) giới hạn 5 MiB và thời gian đọc 25 giây. [Bộ đọc](../../../backend/read_document.py) giới hạn JPEG/PNG 12 triệu pixel. [Xuất](../../../backend/reports.py) xử lý tiền tố công thức. [Hồi quy](../../../tests/test_defense_v5.py) kiểm định dạng, header và lỗi | Tiến trình phụ cùng quyền hệ điều hành. Cần cách ly và hạn mức bộ nhớ trước tiếp nhận CV thật |
| Public | [Tập tệp](../../../scripts/prepare_stage.py), [API](../../../deploy/service/api/index.py) không mở tài khoản, upload hay DB vận hành. Hạn mức 180 POST/phút mỗi tiến trình. [Log](logs/stagecheck2.txt) | Vẫn nhận JSON, chỉ dùng hồ sơ mẫu. Chưa xác minh serverless, CDN, nhiều instance và giới hạn gói |

## Phụ thuộc

- [npm audit](logs/npm-audit.json) báo 0 cảnh báo. [pip-audit](logs/pip-audit.json) kiểm 71 phiên bản cố định, 1 cảnh báo Pillow 13.0.0. [Cố vấn bảo mật GitHub](https://github.com/advisories/GHSA-rr9w-vmjp-9cg9) chưa liệt kê bản vá khi kiểm. Bộ đọc không gọi ImageMath. Đã thử từ chối TIFF kể cả khi gắn nhãn PNG. **Cảnh báo chưa đóng.** Theo dõi bản vá, cập nhật và thử lại OCR, CV và xuất trước khi cho phép tải tệp thực.
- [Staging](../../../deploy/service/requirements.txt) đã khóa 6 phụ thuộc trực tiếp cùng phiên bản thử. [Audit riêng](logs/pip-stage.json) không cảnh báo ở 6 gói. Chưa kiểm phụ thuộc gián tiếp do máy chủ đám mây giải riêng. Staging dùng .venv hiện có.
- Tái kiểm bằng `npm.cmd audit --prefix frontend --json` và `.runtime\v5\audit\Scripts\python.exe -m pip_audit --disable-pip --no-deps -r backend/requirements.txt`, lặp với deploy/service/requirements.txt. Công cụ audit ở môi trường riêng. Mã thoát 1 của audit Python chính được ghi tách khỏi bộ kiểm thử.

Đối chiếu hướng dẫn OWASP về [phiên](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html), [tải tệp](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html) và [yêu cầu liên nguồn](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html).
