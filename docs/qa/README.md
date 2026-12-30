# Kiểm tra giao diện trên Chromium

[Ảnh và phép đo của bản dự thi](competition/README.md). Các ảnh và số liệu dưới đây lưu mốc nguyên mẫu trước đợt hoàn thiện.

Ngày 30/12/2026 · Windows x64 · Bản Next.js production chạy cục bộ với API FastAPI.

[Nhật ký kiểm thử và build](ket-qua.txt) · [Độ rộng trang đo từ trình duyệt](metadata.json) · [Hướng dẫn chạy lại](../../README.md)

## Cách đọc ảnh

Mỗi đường dẫn dưới đây mở một ảnh ghép. Hàng trên là giao diện sáng, hàng dưới là giao diện tối. Từ trái qua phải là các khung nhìn 1920×1080, 1440×900, 1366×768, 768×1024, 390×844 và 360×800. Một số ảnh chụp sau khi cuộn đến khu vực đang kiểm tra.

| Nhóm | Màn hình hoặc trạng thái |
|---|---|
| Tra cứu | [Trang chủ](home.webp) · [Việc làm](jobs.webp) · [Bản đồ](map.webp) · [Khóa học](courses.webp) · [Nguồn](sources.webp) |
| Công cụ | [Tư vấn](career.webp) · [AeroShield](shield.webp) · [Mô phỏng](simulation.webp) · [Trình diễn](demo.webp) |
| Tổ chức | [Phân tích](dashboard.webp) · [Doanh nghiệp](employer.webp) · [Nhà trường](school.webp) · [Quản lý](admin.webp) |
| Tài khoản | [Đăng nhập](login.webp) · [Đăng ký](register.webp) |
| Tình huống trình diễn | [Đồ thị kỹ năng](graph.webp) · [Lộ trình](roadmap.webp) · [Ngân sách](budget.webp) · [Đối chiếu tin](risk.webp) · [Nhu cầu logistics](city.webp) |

## Phương pháp và phát hiện

- [visual.mjs](../../frontend/visual.mjs) chụp 13 màn hình, tổng cộng 156 ảnh. [visual-states.mjs](../../frontend/visual-states.mjs) thao tác đăng ký, đăng nhập và bốn kịch bản rồi chụp thêm 84 ảnh. Tệp PNG gốc được lưu trong .runtime/visual trên máy chạy. Bản ZIP chứa ảnh ghép WebP.
- Đã kiểm tra bằng mắt trên ảnh ghép và mở một số ảnh ở kích thước gốc để xem bố cục. Đã chỉnh bố cục vùng tiêu đề và ảnh máy bay trên máy tính bảng, khoảng cách trên màn hình hẹp, nhãn bản đồ và độ tương phản. Đã xử lý cảnh báo tải trước tài nguyên trên các trang có liên quan.
- Trong lần chụp sau chỉnh sửa, không ảnh nào trong 240 trường hợp có chiều rộng tài liệu lớn hơn khung nhìn. Nhật ký hai lệnh chụp không có lỗi JavaScript, cảnh báo console hay phản hồi HTTP lỗi. Vùng cuộn ngang cục bộ dùng để xem bảng và danh sách nghề vẫn được phép cuộn.
- [Ảnh kiểm tra bổ sung AeroShield ở 390 px](risk-check.png) ghép ba tin thử từng bị bỏ sót thành một đoạn để xem cơ chế tô sáng. Trình duyệt hiển thị ba căn cứ gồm khoản bảo đảm, kinh nghiệm và mức lương. Ảnh này nằm ngoài ma trận 240 ảnh.
- Playwright chạy 10 kịch bản, trong đó có đọc PDF, OCR, phân quyền, nhận đơn đào tạo, xuất báo cáo và kiểm tra khi chặn truy cập Internet. Phản hồi từ chối truy cập sai quyền là kết quả mong đợi ở bài kiểm tra phân quyền.
- axe chạy các nhóm quy tắc WCAG 2.0 và 2.1 mức A, AA trên /, /career, /jobs, /courses, /shield, /demo, /simulation và /sources. Không có vi phạm được công cụ phát hiện trong các trạng thái đã kiểm tra.

Các ảnh là khung nhìn giả lập trên Chromium máy tính. Cần kiểm tra thêm trên thiết bị cảm ứng thật, Safari, Firefox, trình đọc màn hình và với người dùng thực địa. Kiểm tra tự động chưa đủ để chứng nhận tuân thủ WCAG hoặc loại trừ mọi lỗi cắt chữ trong từng thành phần.
