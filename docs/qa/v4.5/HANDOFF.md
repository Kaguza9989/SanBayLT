# Bàn giao TerraWing Đồng Nai V4.5 · DNTU SKYROOTS

**Bản hiện hành ở cây làm việc C:\SanBayLT, HEAD 909426a.** V4 và V4.5 chưa commit. Không dùng ZIP cũ để thay cây làm việc. [QA](README.md) · [Nhật ký](PROGRESS.md) · [Hồ sơ dự thi](../../competition/README.md) · [Khôi phục demo](../../learning/07_HUONG_DAN_DEMO.md).

## Một người vận hành

Tại thư mục dự án trên máy đã chuẩn bị, nhấp START.bat. Web [localhost:3000](http://localhost:3000), API [health](http://localhost:3000/api/health), PostgreSQL chính cổng 55432. Chờ TerraWing ready. [Mở demo](http://localhost:3000/demo) → Phát hành trình 90 giây. Luyện lỡ xe bước 4 rồi dời xe bước 5. [ShiftWay](http://localhost:3000/shiftway) mở ví dụ mặc định. [Tư vấn](http://localhost:3000/career) dùng nghề đang chọn. Dùng STOP.bat khi kết thúc. Giữ cửa sổ sạch, không nhập thông tin cá nhân để trình diễn.

| Chế độ | Cách gọi trong PowerShell ở gốc | Cổng và dữ liệu |
|---|---|---|
| Cục bộ | `.\START.bat` rồi `.\STOP.bat` | 3000, 8100, 55432. Cụm và khóa cũ. |
| Tự kiểm | Sau khi dừng bản chính, `.\VERIFY.bat` | Lint, pytest, build, TypeScript, smoke, Playwright. QA 3000, 8100 và PostgreSQL **55433**. Tự dừng QA khi kết thúc. |
| QA cần giữ mở | `$env:AEROLINK_QA='1'` rồi `.\START.bat` | Cùng cổng QA. Khi xong `.\STOP.bat`, rồi `Remove-Item Env:AEROLINK_QA`. |
| Staging riêng | Trong cửa sổ mới, `$env:AEROLINK_STAGING='1'` rồi `.\START.bat` | 3100, 8110, LSA, không DB. Chạy `node frontend/stage-check.mjs`, sau đó `.\STOP.bat` rồi `Remove-Item Env:AEROLINK_STAGING`. |

Không dùng hai cờ cùng lúc. Các cờ chỉ tác động cửa sổ hiện tại. Nếu QA gián đoạn, đặt đúng cờ QA rồi STOP.bat trước khi mở bản chính. Cổng bận thì xác định đúng tiến trình. Không xóa khóa, pgdata hay dừng đồng loạt theo tên. VERIFY.bat giả định đã cài Playwright Chromium và đã chạy START một lần. Staging cài gói frontend riêng trong .runtime/stage45 khi cần, sử dụng .venv của dự án. Nếu đổi package-lock, cập nhật bằng `npm.cmd ci --prefix .runtime/stage45/frontend` khi staging đã dừng và đã đồng bộ tệp khóa mới.

## Phạm vi đã kiểm

Đã chạy QA sau khi sửa selector tiêu đề, đạt 96/96 pytest và 43/43 Playwright. [Kiểm tra nguồn](../../../tests/test_evidence45.py), [nghiệm nhỏ và lịch](../../../tests/test_shiftway.py), [tài chính, quyền và demo](../../../frontend/tests/shiftway.spec.ts). Đã chạy lại 360 dòng thí nghiệm, các đầu ra xác định khớp. Kết quả tính và thực nghiệm không là số việc làm. Chưa có dữ liệu khảo sát thật hoặc nhãn độc lập. Đọc [giới hạn](../../learning/09_GIOI_HAN_SAN_PHAM.md).

## Public và staging

Cấu trúc hai thư mục đối chiếu với .runtime/vercel-909426a, chưa đụng project đám mây. [Tập lệnh](../../../scripts/prepare_stage.py) chuẩn bị .runtime/stage45/service và .runtime/stage45/frontend từ mã công khai, không sao chép liên kết dự án, dữ liệu cá nhân, khóa, tệp .env hay DB. Không triển khai thư mục dự án gốc. Bản web staging cố định chế độ mẫu. [API staging](../../../deploy/service/api/index.py) không có tài khoản, CV, OCR hay báo cáo vận hành. Giao diện chính và API local giữ MiniLM khi mô hình sẵn sàng. Giá trị model mới là căn cứ. Đã thử local với hai máy chủ Next và FastAPI trên loopback, chưa xác nhận môi trường serverless thật.

Trước một lần phát hành được cho phép riêng, xác minh danh sách tệp mới, khóa phụ thuộc, đặt BACKEND_URL tại build web về đúng dịch vụ API HTTPS và SITE_URL về web, AEROLINK_ORIGINS tại API về đúng origin web, giữ NEXT_PUBLIC_SAMPLE=1 và giới hạn hiện có. Kiểm tra gói OR-Tools, thời gian khởi động nguội, nội dung header qua proxy, log và giới hạn tần suất ngoài tiến trình. Không dùng URL localhost trong cấu hình đám mây. [Rà soát phòng thủ](SECURITY.md). Chưa có quyền triển khai, không push, deploy, đổi domain hay nộp bài.

## Lần tiếp theo

Xem [bảng đối chiếu và checklist](../../competition/V4.5_COMPLIANCE.md). Đội cần xin mẫu chính thức và xác nhận thể lệ mới, quyền ảnh, dữ liệu xe, lịch lớp, điều kiện tuyển, chi phí và đồng ý của người thử. Không điền thay thành viên. [Hướng dẫn 10 chương](../../learning/README.md) và [phân công đề xuất](../../competition/DOI_VA_AI.md) không thay cho xác nhận cá nhân.

---

## Các mốc trước bàn giao, giữ để truy vết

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
