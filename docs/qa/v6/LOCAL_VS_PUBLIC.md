# Hai cách chạy TerraWing Đồng Nai

| Chức năng | Windows sau START.bat | Vercel |
|---|---|---|
| Kết nối | Web 3000, API 8100, PostgreSQL 55432 trên loopback | HTTPS, Next.js chuyển tiếp /api tới FastAPI. Chỉ nhập ví dụ giả định |
| Kỹ năng và nghề | MiniLM ONNX khi có mô hình đã kiểm tra, LSA dự phòng | LSA qua TF-IDF và TruncatedSVD. Kết quả có nhãn mô hình. Điểm và xếp hạng có thể khác |
| Mô phỏng | Có dữ liệu mẫu riêng. Vai trò có thể dùng dữ liệu vận hành khi đăng nhập | Danh mục mẫu. Dùng chung mã Python cho đối sánh, ca làm, mô phỏng và CP-SAT. Không đọc cơ sở dữ liệu vận hành |
| ShiftWay, thu nhập, Passport | Có. Hồ sơ chuyển tạm giữ trong bộ nhớ trang | Có. Tải lại trang mất lựa chọn tạm. Phép tính thu nhập nằm trong trình duyệt. Lịch, học phí, ngân sách gửi tới máy chủ để tính phương án |
| Tài khoản và tệp | Có đăng nhập, vai trò, OCR, đọc CV, báo cáo CSV/XLSX/PDF theo quyền | Không có API đăng nhập, quản trị, lưu hồ sơ, tải tệp hay xuất báo cáo tổ chức. Shield chỉ đối chiếu văn bản và URL mẫu. In Passport bằng trình duyệt |
| Khi mất Internet | Sau chuẩn bị, cả ba tiến trình còn chạy thì vẫn dùng được tại máy | PWA có trang hướng dẫn ngoại tuyến và biểu tượng. Không lưu phản hồi API, không tính mới khi mất kết nối |

## Phạm vi sử dụng

Hồ sơ là dữ liệu giả lập, không đại diện cho dân cư. Điểm nghề không phải xác suất trúng tuyển. Mức thu nhập, giờ xe, vùng, số ghế và mức hỗ trợ là giả định. Thử đổi vé 10.000 đồng mỗi lượt, thu nhập cũ 6 triệu và mới 9,5 triệu. Với 22 ca, chi phí tháng là 44 × 10.000 = 440.000 đồng, chênh lệch là 3.060.000 đồng. Bỏ trống mức mới khác nhập 0. Xem [công thức](../../../frontend/lib/shiftway.ts), [mô hình](../v5/OPTIMIZATION_MODEL.md), [giới hạn công bằng](../v5/SENSITIVITY_ANALYSIS.md).

Máy chủ công khai nhận JSON. Không nhập định danh, CV hoặc tin có thông tin riêng. Hạn mức 262.144 byte và 180 POST/phút theo tiến trình không phải giới hạn cộng dồn toàn hệ thống. Không có cam kết về log hạ tầng hoặc thời gian khởi động nguội. Đây là bản trình diễn. Cần kiểm toán riêng trước khi tiếp nhận dữ liệu thực.
