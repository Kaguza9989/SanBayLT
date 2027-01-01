# Điều kiện nghiệm thu TerraWing sơ khảo

- [x] Mốc gốc đã xác minh trên Git và hai project. Bản sao cục bộ kiểm được. Đã chụp giao diện trước thay đổi.
- [x] Mã nghiệp vụ và hành trình đã kiểm tra đủ tình huống, không bỏ bài thử (`203/203 pytest`, `77/77 Playwright`).
- [x] Đã xem ảnh sáng/tối, kiểm tra bàn phím, thu nhỏ, chuyển động, PDF và offline (cả trên staging và production).
- [x] Có số đo hiệu năng và rà bảo mật. Phân biệt phép đo phòng thử với thực địa ([RELEASE_REPORT.md](RELEASE_REPORT.md)).
- [x] Staging, preview, diff và gói riêng không có dữ liệu riêng tư (`BUNDLE_HYGIENE=CLEAN`, `0` khóa bypass còn sót).
- [x] Production khớp mã đã kiểm (`tw10.1-dc6cecf4e775a55e`) và phiên cũ (`profile-v6`) truy cập lại được, tự cập nhật cache.
- [ ] Hồ sơ theo đúng mẫu BTC, rà số trang, QR, chữ ký và truyền thông *(đã đồng bộ nội dung V10.1, kiểm `25/25 PDF` sạch lỗi & `4/4 QR` sống; giữ trống vì còn chờ đội lấy mẫu DOCX gốc từ BTC, tự ký tên thật và tự đăng bài Facebook công khai)*.
- [x] Tag, bản sao sạch, manifest và hướng dẫn khôi phục ([ROLLBACK_GUIDE.md](ROLLBACK_GUIDE.md)).

Xem từng bằng chứng trong [nhật ký](PROGRESS.md) và [báo cáo phát hành](RELEASE_REPORT.md). Mục chưa xác minh bởi con người/BTC giữ trống trung thực.
