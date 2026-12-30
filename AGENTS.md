# Làm việc trong AeroLink

- Chỉ thao tác trong thư mục dự án này. Tách riêng dữ liệu, cổng, tiến trình và môi trường Python. Không sửa Ghé Đồng Nai.
- Đọc README.md, PROGRESS.md và hợp đồng liên quan. Với Next.js, xem thêm frontend/AGENTS.md và tài liệu đi cùng phiên bản đã cài.
- Web nằm trong frontend, API và thuật toán trong backend, thực nghiệm trong research. Bản Windows dùng PostgreSQL cục bộ. Không đặt mật khẩu thật hoặc tệp người dùng trong mã nguồn.
- Duy trì mô phỏng biệt lập, giữ nguồn và giới hạn. Bất kỳ chỉ số nào cũng phải truy về kết quả chạy hoặc công thức. Dữ liệu mẫu có nhãn, không đại diện cư dân.
- Sau thay đổi chạy lint, typecheck, pytest, production build, Playwright và kiểm tra ảnh chụp ở hai chế độ màu. Chỉ chạy kiểm thử tích hợp trên bản cục bộ. Lưu kết quả thật và những phần chưa xác nhận vào PROGRESS.md.
- Giữ nguyên dữ liệu .runtime/pgdata và khóa cục bộ khi cập nhật mã. Tắt dịch vụ bằng STOP.bat. Không dùng lệnh dừng tất cả Python hay Node trên máy.
