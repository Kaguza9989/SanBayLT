# Bàn giao sơ khảo · TerraWing Đồng Nai

## Mốc trước thay đổi

- Đúng kho Kaguza9989/SanBayLT, main 04428a674cb61952fe01b8b3eec9679182109105. Không có Git diff trước chỉnh sửa. Bản sao riêng ở .runtime/v10/checkpoint/baseline.bundle. Không đưa vào Git.
- Vercel scope kaguza. Web aerolink-dntu, dpl_6PZHSvfcw92bShVB56XpwxctX68U, CLI a236825 31/12/2026 13:33 ICT. API aerolink-dntu-api, dpl_7b2UV2PvPJCxo6X7YknwrcxxLCxC, CLI 9e09c55 13:25. Hai mốc quay lui, không xóa.
- Lúc 16:02 ngày 01/01/2027 hai dự án đã liên kết Git main, root mặc định. Hai lượt phát hành CLI diễn ra trước commit V9 (21:58 ngày 31/12). Không có bản triển khai V9 trong danh sách. Chưa thấy bằng chứng đã deploy nhầm V9 bằng thư mục cũ. Công khai còn lời khẳng định về bỏ việc và CTA cũ. V9 đã bỏ khẳng định nhưng còn ví dụ giờ xe ở trang chủ.
- V6 dùng hai thư mục rút gọn, gói web thay local-demo và bật chế độ mẫu, API không gắn DB. scripts/prepare_stage.py có thể sao chép đè lên stage45 mà không loại file đã mất. Tạo đầu vào mới và đối chiếu với Git trước mỗi deploy. Không deploy toàn kho. Xem [cấu hình Git Vercel](https://vercel.com/docs/project-configuration/git-configuration).
- Dữ liệu thử nghiệm, ảnh và log ở .runtime/v10. Dùng STOP.bat với đúng biến môi trường. Hồ sơ đội và mã dự phòng chỉ để máy cục bộ.

## Tiếp tục sau kiểm tra chức năng

QA dev dùng cổng 3000/8100 và PostgreSQL 55433. Bằng chứng trước sửa ở `.runtime/v10/before`, phiên Chromium cũ nằm riêng để kiểm tra cập nhật sau phát hành. Xem [nhật ký](PROGRESS.md) và [danh sách lỗi](ISSUES.md). Chưa đẩy thay đổi, chưa trỏ tên miền, chưa ký hồ sơ hoặc gửi biểu mẫu.
