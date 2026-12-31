# TerraWing Đồng Nai · hướng dẫn hiện hành

Mở [demo](http://localhost:3000/demo), chọn **Phát hành trình 90 giây**. Xem [khôi phục khi gặp lỗi](docs/learning/07_HUONG_DAN_DEMO.md) và [lời nói 5 phút](docs/competition/THUYET_TRINH.md).

---

**Tài liệu các phiên bản trước được lưu để tra cứu**

# Trình diễn trước hội đồng

Xem [lời thoại 90 giây và các trường hợp dự phòng](docs/DEMO_SCRIPT.md).

Mở [AeroLink Demo](http://localhost:3000/demo). Nhấn nút toàn màn hình. Đầu vào chỉ có hiệu lực ở kịch bản hiện tại. Bấm **Đặt lại demo** để quay về A và xóa thay đổi trong trình diễn. Không đặt lại hồ sơ người dùng, tin đăng hay lớp trên PostgreSQL.

## A · Từ nông nghiệp đến kho vận

1. Chọn Lao động nông nghiệp. Nhấn Phân tích kỹ năng. Chỉ chọn Vận hành thiết bị và Quản lý vật tư. Trường hợp này có học vấn THPT, vùng Lộc An – Bình Sơn và mặc định xếp theo điểm.
2. Xem nghề và lộ trình. Phân biệt kỹ năng bắt buộc với kỹ năng ưu tiên. Mở cách tính điểm, chọn một nút trên đồ thị và đọc điều kiện thiếu. Lần chạy MiniLM đã lưu xếp nghề xe nâng J06 trước nghề kho vận J01. Nếu đổi mô hình hoặc dữ liệu thì dùng kết quả đang hiển thị.
3. Chuyển giữa ít học phí, nhanh nhất và tận dụng kỹ năng. Xem học phí, lịch, chứng chỉ và điều kiện trước khi chọn. Đánh dấu học xong một môn để minh họa đánh giá lại. Không hứa tuyển dụng.

## B · Tối ưu ngân sách

Giữ 1.000 hồ sơ và 1 tỷ đồng. Xem chỉ tiêu có thể đào tạo và số dự kiến đạt thêm tiêu chí sau giả định hoàn thành 85%. Kéo thanh ngân sách hoặc tăng học phí. Bật so sánh chi tiết với ba chiến lược cơ sở. Chờ trạng thái tính toán kết thúc. Phân biệt nghiệm tối ưu được chứng minh với nghiệm khả thi và phương án dự phòng.

## C · Đối chiếu nguồn

Nhấn Kiểm tra tin trên mẫu đã chỉnh sửa. Chỉ khoản cọc và phần khác biệt về học vấn, lương, hạn nộp và liên hệ. Đọc nguồn AL-027 giả lập ngay trong kết quả. Chọn Mẫu gốc và kiểm tra lại. Thử văn bản không đủ căn cứ để giải thích khi nào cần người xác minh. Không nhập thông tin riêng tư.

## D · Mô phỏng đô thị

Kiểm tra kịch bản Logistics tăng gấp đôi. Nhấp các vòng tròn địa bàn và chuyển sang Ngành nghề, Lớp học. So sánh ngành nhận thêm chỗ với ngành mất chỗ, sau đó thay đổi học phí hay sức chứa. Nếu không có Internet, dùng dữ liệu nền cục bộ và tránh mở nguồn web ngoài.

## Dự phòng và phản biện

Nếu trình duyệt chặn toàn màn hình, dùng F11. Nếu máy chủ mất kết nối, khởi động lại START.bat, kiểm tra /api/health rồi mở lại trang. Các [ảnh đối chiếu](docs/qa/README.md) và [biên bản](EXPERIMENTS.md) là minh họa tĩnh cho lần chạy đã ghi. Tuyệt đối không giới thiệu ảnh tĩnh như kết quả đang tính. Có thể dùng [kịch bản sáu phút](docs/HUONG_DAN_THUYET_TRINH.md).
