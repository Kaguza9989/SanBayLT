# Minh chứng kiểm thử giao diện · 30/12/2026

Bản Next.js production trên Chromium và PostgreSQL thử nghiệm riêng. [Nhật ký](verification.txt) · [Thông số 156 ảnh trang](results.json) · [Thông số 120 ảnh tương tác](states.json) · [Đo thời gian](timing.json) · [Cách tái hiện](../../DEPLOYMENT_GUIDE.md).

Mỗi tệp WebP gồm 12 ảnh. Hàng trên là sáng, hàng dưới là tối. Đọc từ trái sang phải theo 1920×1080, 1440×900, 1366×768, 768×1024, 390×844 và 360×800. Các ảnh PNG gốc ở `.runtime/competition-qa/screens` trên máy kiểm thử, ngoài gói mã nguồn.

| Phần xem | Ảnh |
|---|---|
| Điều hướng và tài khoản | [Trang đầu](home.webp) · [Đăng nhập](login.webp) · [Đăng ký](register.webp) · [Nguồn](sources.webp) |
| Danh mục | [Việc làm](jobs.webp) · [Bản đồ](map.webp) · [Khóa học](courses.webp) |
| Tư vấn và trình diễn | [Tư vấn](career.webp) · [Mở demo](demo.webp) · [Xác nhận](confirm.webp) · [Lý do và điểm](fit.webp) · [Đồ thị](graph.webp) · [Lộ trình](roadmap.webp) |
| Chính sách | [Mô phỏng](simulation.webp) · [Chênh lệch](impact.webp) · [Biểu đồ](budget.webp) · [Kịch bản đô thị](city.webp) |
| Đối chiếu tin | [AeroShield](shield.webp) · [Cảnh báo](risk.webp) |
| Nghiệp vụ | [Doanh nghiệp](employer.webp) · [Nhà trường](school.webp) · [Quản lý](admin.webp) · [Báo cáo](dashboard.webp) |

Đã đối chiếu chiều rộng của 276 khung nhìn, chủ đề, tồn tại ảnh gốc và lỗi giao diện. Kiểm tra trực quan qua ảnh ghép và phóng riêng các màn hình quan trọng. Danh sách lựa chọn nghề có thể vuốt ngang trên màn hình hẹp, bảng so sánh chuyển tên chỉ số lên một dòng riêng. Đây là kiểm tra theo kích thước trình duyệt, chưa phải thử trên điện thoại vật lý hay chứng nhận WCAG.

Bảy lượt trên cùng tab Chromium 1366×768 sau một lượt làm nóng, không dùng service worker. Trung vị từ điều hướng tới nút phân tích hiện là 78 ms. Từ bấm phân tích qua hai lần xác nhận tự động tới tiêu đề giải thích là 471 ms. Từ đổi góc nhìn tới bảng so sánh là 865 ms. Đo tại localhost, gồm chi phí thao tác Playwright, chưa thử người dùng đồng thời. [Mã đo](../../../frontend/measure.mjs).
