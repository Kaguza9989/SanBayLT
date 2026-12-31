# TerraWing Đồng Nai · V4.5 · DNTU SKYROOTS

## 31/12/2026 · Tiếp nhận

Đọc README, hợp đồng, kiến trúc, ghi chú nghiên cứu và QA V3–4, AGENTS, Next đi kèm. HEAD 909426a có thay đổi V4 chưa commit. Sao lưu 284 tệp Git khác HEAD gồm tệp chưa theo dõi, ZIP kiểm tra CRC đạt, trong `.runtime/v45/v4-909426a.zip`. Muốn đối chiếu, giải nén vào thư mục trống trên nền 909426a rồi so sánh. Giữ nguyên dữ liệu, khóa, .env, bản Vercel cũ. Chromium đọc /, /career, /demo, /sources trước sửa (8 ảnh, before/), đã dừng bằng STOP.bat. Không chạy tích hợp trên bản chính.

Đọc bản quét 10 và 7 trang từ hai liên kết được cung cấp, OCR cục bộ. Thể lệ mục 4 và 6, KH 774 ngày 23/12 xác nhận hạn 04/01/2027 và trách nhiệm giải trình AI. Chưa có mẫu chính thức. Tiếp theo làm mô hình theo lịch, thực nghiệm ghép cặp, nối trang và kiểm tra staging riêng. Một thành viên phụ trách phần mềm với AI, chưa gán danh tính hoặc thành tích.

## Mô hình và nhận diện

Thêm backend/shiftway.py, POST /api/shiftway, mở rộng BRIDGES, đổi SVG, PWA, metadata, xuất báo cáo và giao diện. Giữ khóa và tài khoản demo. Thay đúng nhãn chức năng Shield trong ba tệp kiểm thử. `.venv/Scripts/python.exe -m pytest tests/test_shiftway.py -q` đạt 18. `.venv/Scripts/python.exe -m research.shiftway45` tạo manual.json, paired.csv và experiment.txt. 30 seed × 120 hồ sơ giả lập, D ngang heuristic ở cả 30 lượt. Đang nối UI, bản in, staging và thử lại toàn bộ.

## Tích hợp đợt đầu
Đã nối career, /shiftway, /demo, /sources, ba kịch bản tài chính, SVG hai chiều và Passport qua hộp thoại in. QA 55433, 94 pytest đạt. Lượt đầu Chromium đạt 36/39, lỗi danh sách endpoint độc lập chưa có /api/shiftway, chờ sai tên nút thoát toàn màn hình, hai vùng status trong lúc lưu. Đã sửa danh sách (vẫn cấm cookie), kiểm đúng nhãn thoát sau khi vào, tách aria-live và gỡ khung bị lặp trên điện thoại. Passport A4 một trang đã kiểm tra ảnh. Chạy lại, đo hiệu năng, kiểm staging cổng 3100/8110 với AEROLINK_STAGING=1. Không bật cùng biến QA.

## Kết quả sau sửa
43/43 Playwright trong 1,6 phút gồm bốn bài mới. Smoke OK và kiểm staging bằng node frontend/stage-check.mjs đạt. Kiểm tra 176 ảnh của 8 chiều rộng sáng và tối. Bộ khảo sát, đánh giá và chương 01–04 đã soạn. Lượt Lighthouse đầu trang chủ, demo và nguồn tốt, /career và /shiftway mobile khoảng 80 vì chân trang nhảy khi chờ API. Đang dành chỗ tải, đo lại và hoàn thiện tài liệu.

## Kiểm tra đầu cuối
VERIFY.bat trả 0 với 96 pytest, 43 Playwright, smoke và build. Đã sửa dòng trắng ở ba mẫu CSV. Lượt Lighthouse thứ hai đạt trung vị mobile 88 ở /career và 89 ở /shiftway. Luồng 90 giây thực đo 91,166 giây kể cả chờ dữ liệu. Đã chuyển sang đồng hồ đơn điệu bù độ trễ, tách phần giới thiệu tĩnh khỏi biểu mẫu đọc target, rút câu địa điểm lặp. Sẽ kiểm lại phiên bản này. Hoàn chỉnh 10 chương, bộ 100 câu và các tệp dự thi. Bản in mẫu 1, 5 và 1 trang A4.

## Tiếp quản lúc 09:29 ngày 31/12

Xác nhận prompt 4.5 từ tệp đã cung cấp và bổ sung vận hành một người. HEAD 909426a. Bản tiếp quản lưu .runtime/v45/resume-0929.zip. Không có dịch vụ đang nghe khi tiếp nhận. Nhật ký lần chạy ngay trước gián đoạn có 96 pytest, 42/43 Playwright do tiêu đề /career đổi cấp HTML khiến hiệu ứng arrive không còn khớp. Đã bổ sung selector đúng cấp trong frontend/app/motion.css dưới điều kiện cho phép chuyển động, giữ kiểm thử cũ. Demo hết 90,438 giây kể cả chờ và chụp kết quả. Cần chạy lại QA và đo tiếp Lighthouse, làm chỉ mục kiểm chứng rồi bật lại bản chính.

## 09:35 ngày 31/12/2026 · Hoàn tất lượt kiểm sau tiếp quản

Đã xử lý việc còn mở lúc 09:29. PostgreSQL QA 55433 tự phục hồi lúc 09:29:36. Chạy lại sau sửa CSS, đạt Ruff, ESLint, TypeScript, build 16/16, smoke, pytest 96/96 và Playwright 43/43. [Báo cáo và log](README.md) có 176 trạng thái ở hai chế độ màu, gồm 16 ảnh tư vấn đã chụp lại. Lượt đo demo 90,438 giây. Trung vị Lighthouse di động 100 ở trang chủ, demo, ShiftWay và nguồn. Trang tư vấn 89, kiểm riêng thêm 89, 88, 89. Vẫn thiếu đo trên thiết bị thật. Tái tính 360 dòng thực nghiệm khớp 8 trường, chưa kiểm chứng tác động thực địa.

Staging và QA đã dừng. Bản chính mở lại bằng START.bat, chỉ nghe 127.0.0.1 tại 3000, 8100, 55432. [Sáu GET trả HTTP 200](logs/health.txt), gồm health trả ok. Không chạy kiểm thử ghi trên bản chính. Không commit, push, deploy hay nộp bài. Bước tiếp theo là [đối chiếu hồ sơ với BTC](../../competition/V4.5_COMPLIANCE.md), xác minh nguồn và tự thực hành [demo dự phòng](../../learning/07_HUONG_DAN_DEMO.md).
