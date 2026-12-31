# TerraWing Đồng Nai · kiểm chứng V4.5

Ngày 31/12/2026 · DNTU SKYROOTS · Windows, Chromium và ứng dụng cục bộ. [Bàn giao](HANDOFF.md) · [Nhật ký](PROGRESS.md) · [Ảnh đối chiếu](compare.html) · [Bộ dự thi](../../competition/README.md) · [Bảo mật](SECURITY.md).

## Kết quả

| Phép kiểm | Bằng chứng, kết quả |
|---|---|
| Production build Next.js 16.5.3 | [Log QA](logs/qa4.txt), tạo 16/16 trang. Khi khởi động lại sau gián đoạn, PostgreSQL **QA** cảnh báo còn dấu tiến trình. Log máy ghi phục hồi tự động và sẵn sàng 09:29:36. Không xóa dữ liệu. |
| Python và frontend | [Ruff, pytest, ESLint, TypeScript và smoke](logs/check4.txt). Đạt 96/96 pytest trong 12,43 giây. API hoạt động, nhận diện mô hình MiniLM ONNX. |
| Playwright | [43/43 qua trong 1,7 phút](logs/playwright.txt). Bao gồm kiểm quyền, lưu hồ sơ, cơ sở đào tạo, xuất tệp, mạng chậm, ngoại tuyến, không WebGL, reduced motion, axe, thử ca đêm, lỗi API, chi phí, đổi lịch và Passport. Cảnh báo màu NO_COLOR của Node trên stderr được PowerShell ghi dưới NativeCommandError, tiến trình trả mã 0. |
| Lỗi trước gián đoạn | [42/43 ở lượt trước](logs/regression.txt). Bọc tiêu đề bằng career-intro để tách khung tĩnh đã làm mất CSS arrive. Sửa selector, không thay điều kiện kiểm tra. [Bài 26 và đo lại 16 tổ hợp](logs/retake.txt) đều đúng. |
| Phạm vi cơ sở dữ liệu | [Test API](../../../tests/test_api.py) dùng SQLite tạm. [Playwright tổ chức](../../../frontend/tests/workspace.spec.ts) và quy trình lưu hồ sơ đi qua PostgreSQL QA 55433. Không thử tích hợp trên cụm chính. |
| Staging chỉ đọc | [Build](logs/stage4.txt) và [kiểm tra qua Next.js cổng 3100](logs/stagecheck4.txt) với service 8110, LSA. Endpoint vận hành không có trên public. Đã dừng bằng STOP.bat với cờ staging. |
| Đồng hồ | [Chạy liên tục](logs/journey3.txt) trước lần sửa CSS cuối. 90,438 giây từ lúc bấm đến nút phát lại gồm chờ dữ liệu, sáu nhịp 15 giây. Đã thử riêng đường tư vấn → so trước/sau → sửa hỗ trợ → kiểm giờ xe → Policy Lab → Passport. |
| Bản in | [Kiểm 7 trang A4](logs/pdf.txt). In từ Chromium, đọc PyMuPDF và PDFium, xem ảnh từng trang. Đã thử Passport mẫu 1 trang, thuyết minh 5, tóm tắt 1. Chưa thử máy in vật lý hay tất cả cấu hình phông chữ. |
| Điều hướng | [46 URL nội bộ, 12 trang, 176 lựa chọn ảnh](logs/inventory.txt) qua kiểm tra. Không bảo đảm các URL bên ngoài luôn sẵn sàng. |
| Tái lập | [Kết quả đợt mới](experiment.txt), [tái tính độc lập từ đầu vào](logs/repeat.txt), [bảng và giới hạn](../../competition/THUC_NGHIEM.md). Đây là kiểm tra lặp trên cùng mã, chưa có nhóm bên ngoài đánh giá. |
| Bản chính sau START.bat | [Lúc 09:35](logs/health.txt) trang chủ, tư vấn, demo, ShiftWay, nguồn và health trả HTTP 200. Health trả ok. Chỉ lắng nghe loopback tại 3000, 8100 và 55432. |

## Ảnh và Lighthouse

Trước sửa có 8 ảnh V4 ở [before](before). [Xem ảnh cặp](compare.html) hoặc mở [verified](verified) với 11 trạng thái × 8 chiều rộng 360, 390, 430, 768, 1024, 1366, 1440, 1920 × sáng và tối. [Báo cáo 176 ảnh](verified/visual.json) và [chụp lại riêng trang tư vấn sau sửa CSS](verified/career-review.json). Không phát hiện tràn ngang toàn trang, NaN, undefined, lỗi console hoặc neo thiếu trong các lượt ghi. Bảng có thể cuộn ngang trong khung ở màn hình hẹp. Xem trực tiếp các ảnh đại diện và bản in. Hai thư mục after và final là mốc đo trung gian trước lần kiểm cuối.

Lighthouse 13.9.1, ba lượt riêng cho mỗi chế độ mỗi đường dẫn. Điểm hiệu năng trung vị, LCP tính theo giây. Khả năng tiếp cận tự động đạt 100 cho cả 30 lượt. [JSON theo trang và lần đo](verified). Sáu lượt di động cho trang chủ và demo đã ghi xong trước gián đoạn, giữ nguyên vì lần sửa chỉ tác động tiêu đề tư vấn. Một phần phép đo trùng thời gian kiểm thử khác. Có lượt đo tách riêng bên dưới.

| Trang | Di động | Desktop | LCP di động | LCP desktop | CLS di động |
|---|---:|---:|---:|---:|---:|
| / | 100 | 100 | 1,654 | 0,669 | 0,00117 |
| /demo | 100 | 100 | 1,655 | 0,365 | 0,00017 |
| /shiftway | 100 | 100 | 0,905 | 0,244 | 0,00722 |
| /career | 89 | 100 | 3,771 | 0,770 | 0,05206 |
| /sources | 100 | 100 | 0,906 | 0,244 | 0,00000 |

**Trang tư vấn di động còn dưới mục tiêu 90.** Ba điểm 89, 79, 89. [Ba lượt tách tải](isolated) là 89, 88, 89. Mốc đầu 80, giữa 88. Ưu tiên lần sau đo phần tải danh mục và lần dựng biểu mẫu trên điện thoại thật. Trang chủ và demo duy trì trung vị 100 so với [V4](../v4/PERFORMANCE.md). Đây là chỉ số lab lúc tải trang. Chưa đo INP thực địa, dữ liệu di động thật, Safari, Firefox, vận hành dài hạn hay tải phân tán.

## Cách lặp

Tại thư mục gốc dừng bản đang chạy bằng đúng STOP.bat rồi dùng VERIFY.bat. [Lượt kiểm trọn quy trình](logs/verify2.txt) thực hiện trước tối ưu tải cuối. Nhóm lệnh tương đương trên bản sau sửa gồm Ruff, pytest, npm.cmd run lint/build/typecheck --prefix frontend (chạy riêng từng script), chạy START với AEROLINK_QA=1, smoke và npm.cmd test --prefix frontend. [Cách giữ QA mở, staging và giới hạn](HANDOFF.md). Tệp tạm đo bằng Chromium, Sharp và Lighthouse nằm trong .runtime/v45, module đo cục bộ ở .runtime/v4/lab. Không chia sẻ hoặc triển khai .runtime. Khi đo phiên bản mới, dùng thư mục đích mới để tránh ghi đè hoặc bỏ qua kết quả đã có.
