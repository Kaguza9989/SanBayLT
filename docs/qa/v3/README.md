# Biên bản QA V3 · Windows · 30/12/2026

Next.js 16.5.3 production, API 8100, Chromium trên web 3000, PostgreSQL QA 55433. [Log chọn lọc](verification.txt) · [156 ảnh trang](results.json) · [120 ảnh trạng thái](states.json). Kết quả cũ giữ trong [competition](../competition/README.md).

Trước sửa đạt 66 pytest và 26 Playwright. V3 đạt 76 và 30. Lượt đầu 28/30, lặp lại 28/30. Trace có vùng tạm ẩn S:0 trong quá trình Next.js ghép nội dung. Hai bài tìm ô hay tiêu đề đã khớp cả vùng ẩn. Sửa để đợi danh mục, dùng tên truy cập và giới hạn trong main. Lượt cuối qua 30/30 với 1 worker. Không bỏ ca cũ. Có kiểm tra demo A–D, phân quyền, API, in, OCR, ngắt mạng ngoài, thông báo dự phòng PWA, từ chối và hoàn tác, hồ sơ nguồn, 3 chế độ nghiên cứu và đầu vào dự toán. Kiểm tra mất Internet chặn yêu cầu ngoài máy, không tắt card mạng.

Chụp 13 trang và 10 trạng thái ở 360, 390, 768, 1366, 1440 và 1920 px, mỗi cỡ hai chế độ, không phát hiện tràn ngang toàn trang hoặc lỗi JS khi chụp. Đã xem ảnh ghép [nguồn](sources.webp), ảnh đại diện và các phần bổ sung. Không suy ra đã xét từng pixel hoặc thử trên thiết bị thật.

| Phần bổ sung | 1366 sáng | 390 tối |
|---|---|---|
| Đường chuyển nghề | [Ảnh](pathway-light.png) | [Ảnh](pathway-dark.png) |
| Suất học | [Ảnh](budget-light.png) | [Ảnh](budget-dark.png) |
| Xếp nghề | [Ảnh](ai-light.png) | [Ảnh](ai-dark.png) |
| Dự toán | [Ảnh](pilot-light.png) | [Ảnh](pilot-dark.png) |

Để tái hiện bộ 276 ảnh đặt AEROLINK_QA=1 và AEROLINK_V3=1 trong PowerShell, khởi chạy bản QA như [README](../../../README.md), trong frontend chạy node visual.mjs và node visual-states.mjs. Ảnh và JSON gốc nằm trong .runtime/competition-qa/screens. Tám ảnh bổ sung chụp riêng các khối pathway và research khi đổi lựa chọn. Không có kiểm thử tải cao, thiết bị di động thật, kiểm toán độc lập hay kiểm tra với dữ liệu khảo sát.
