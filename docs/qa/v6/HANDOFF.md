# Bàn giao TerraWing Đồng Nai V6

**DNTU SKYROOTS · 31/12/2026** · [Web](https://aerolink-dntu.vercel.app) · [Demo](https://aerolink-dntu.vercel.app/demo) · [Kho mã](https://github.com/Kaguza9989/SanBayLT) · [API](https://aerolink-dntu-api.vercel.app/api/health)

## Trình diễn trước hội đồng

1. Mở tab mới, vào Demo rồi bấm **Phát hành trình 90 giây**. Dùng Space để tạm dừng, phím 4 để thấy lỡ xe, phím 5 để thấy phương án có cả lượt đi và về. Dùng P khi cần độ tương phản cao.
2. Tại [Tư vấn AI](https://aerolink-dntu.vercel.app/career), thử hồ sơ nông nghiệp, xác nhận kỹ năng, xem nghề. Qua [ShiftWay](https://aerolink-dntu.vercel.app/shiftway) và áp dụng hồ sơ trước khi tải lại. Thử ngày nghỉ không xe. Trong **Thu nhập**, thử xóa lương mới rồi nhập lại. Mở **Policy Lab**, điều chỉnh ghế và xem giới hạn. Dùng **Passport → In / Lưu TerraWing Passport** rồi chọn Lưu dưới dạng PDF.
3. Mở [Trung tâm minh chứng](https://aerolink-dntu.vercel.app/sources#proof). Phân biệt thí nghiệm 120 người, ví dụ 12 người và mô phỏng đa ngành. Dữ liệu không đại diện cư dân. Không tuyên bố có nhà tuyển dụng, chuyến xe hoặc số việc làm đã xác nhận.

## Khi mất Internet

Tại `C:\SanBayLT` trên máy đã cài, dùng `START.bat`. Chờ thông báo sẵn sàng rồi mở [demo cục bộ](http://localhost:3000/demo). Kiểm tra [health](http://localhost:3000/api/health) nếu lỗi. Nếu dịch vụ đã mở thì dùng ngay. Dùng `STOP.bat` khi kết thúc. Không xóa `.runtime/pgdata` hoặc `.runtime/pgpass`. Làm lần cài đầu và mở thử khi vẫn còn mạng. PWA công khai chỉ có trang báo mất kết nối.

## Tài liệu

- [Bản phát hành và miền](RELEASE_REPORT.md) · [Kiểm chứng và ảnh](PRODUCTION_TESTS.md) · [Nhật ký](PROGRESS.md).
- [Khác biệt hai bản](LOCAL_VS_PUBLIC.md) · [Cách cập nhật](DEPLOYMENT_GUIDE.md) · [Quay lui](ROLLBACK_GUIDE.md).
- [Giới hạn khoa học](../v5/SCIENTIFIC_VALIDATION.md) · [Quy trình kiểm định AI](../v5/AI_EVALUATION.md) · [Bộ hồ sơ dự thi](../../competition/README.md). Chưa đăng Facebook, chưa nộp hồ sơ. Đội cần xác nhận quyền dùng nội dung, thể lệ và mẫu nộp.
