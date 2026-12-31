# Kiểm thử V5 · Windows 31/12/2026

Kết quả do công cụ chạy cục bộ, không lấy số V4.6 làm kết quả V5. [Log VERIFY.bat](logs/verify.txt) ghi lượt cuối trên mã ứng dụng và bộ dữ liệu sửa, đã bỏ các dòng PID dừng tiến trình.

| Phép kiểm | Kết quả và phạm vi |
|---|---|
| Ruff, ESLint, tsc --noEmit | Đạt. Lượt đầu Ruff báo 5 quy tắc kiểu viết ở test mới, đã chuyển sang literal và pairwise, chạy lại sạch |
| pytest | 146/146, 21,18 giây ở lượt VERIFY. Bao gồm kiểm AI, lịch, phân bổ, biên dữ liệu và bảo mật. SQLite riêng cho ASGI |
| Next.js 16.5.3 | Build production 16/16 trang tĩnh. Không xuất bản |
| Smoke | MiniLM ONNX, 40 nghề, 31 khóa, 10 ngành, 100 kỹ năng mẫu, mô phỏng và ShiftWay qua API |
| Playwright Chromium | 49/49, 1,9 phút. Trên bản QA tại 3000, 8100, 55433. Bao gồm quyền và lưu, điều hướng, trạng thái thiếu dữ liệu, xuất, chế độ màu, chuyển động, không WebGL và kiểm axe có giới hạn. Cảnh báo màu đầu ra Node không làm hỏng kiểm thử |
| Kiểm bổ sung | [Ba bài V5](logs/newtests.txt) về tiền, chuyển tuyến, ngày nghỉ, lưu hồ sơ tạm. Nằm trong tổng 49 |
| Giao diện | [Danh sách 20 ảnh](visual/review.json) và [log](logs/visual2.txt) cho 390 và 1366 px × hai màu × lịch, nghỉ, thu nhập, chưa biết lương, chính sách. Không phát hiện tràn trang, lỗi console, giá trị không hữu hạn hay undefined trên các mẫu. Xem ảnh tổng hợp hai màu. [Ví dụ sáng](visual/shift-1366-light.webp) và [tối](visual/holiday-390-dark.webp) |
| Staging | [Build riêng](logs/stagebuild.txt). [Lượt kiểm trực tiếp](logs/stagecheck.txt) và [lặp sau khởi động riêng](logs/stagecheck2.txt) đạt, mode LSA, từ chối tài khoản, upload và ghi chéo nguồn. Không mở DB vận hành |
| Thực nghiệm | [AI](AI_EVALUATION.md) hai lượt trùng bảy tệp. [Phân bổ](logs/policy-review.txt) đọc lại 1.530 dòng, khớp số suất và chi phí 510/510 trường hợp theo ca. [Đợt đa ngành](EXPERIMENT_RESULTS.md) tách riêng |
| Audit | [Một cảnh báo Python chưa đóng](SECURITY_REVIEW.md). npm và 6 phụ thuộc trực tiếp staging không báo lỗi đã biết ở lượt kiểm |
| Bản chính | Sau khi QA và staging dừng, START.bat. PostgreSQL báo dấu phiên cũ, tự chạy phục hồi và checkpoint, sẵn sàng lúc 10:50:08 theo .runtime/pg.log. [Sáu GET chỉ đọc](logs/local.txt) lúc 10:51:01 đều HTTP 200, health ok. Chỉ nghe loopback 3000, 8100, 55432. Chưa đối soát từng bản ghi DB chính |

**Sự cố khi đo.** Script ảnh lần đầu tìm nút desktop trên di động. Đã đổi sang Menu → Tối và chạy lại đủ 20 ảnh. Lệnh gộp khởi động staging và kiểm thử bị chờ stdout của dịch vụ trên Windows, phần kiểm chạy sau khi đã tắt nên nhận ECONNREFUSED. Đã tách hai lần gọi, kiểm khi máy chủ thực sự lắng nghe, rồi STOP.bat. Không dùng lần thất bại làm bằng chứng đạt.

Chạy lại từ gốc theo [hướng dẫn](HANDOFF.md). Để lặp ảnh trong lúc QA đang mở dùng `node research/v5_checks/visual.mjs .runtime/v5/visual-new`. Không đo lại Lighthouse V5, chưa thử Safari, Firefox, điện thoại hay máy chiếu thật, dịch vụ cloud, trận tải dài, máy in, lịch xe thật hoặc tác động thực địa. Không suy kết quả tự động thành chứng nhận.
