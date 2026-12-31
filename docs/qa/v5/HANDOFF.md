# Bàn giao V5 · TerraWing Đồng Nai

DNTU SKYROOTS · Trường Đại học Công nghệ Đồng Nai · 31/12/2026. Cây làm việc tại C:\SanBayLT trên main, HEAD 909426a. Giữ thay đổi chưa commit của các phiên trước. [Nhật ký](PROGRESS.md) · [Kết luận và mức độ lỗi](SCIENTIFIC_VALIDATION.md) · [Kết quả kiểm thử](FINAL_TEST_REPORT.md).

## Một người vận hành

1. Chạy `.\START.bat` từ PowerShell ở thư mục dự án hoặc nhấp đúp. Chờ TerraWing ready rồi kiểm [health](http://localhost:3000/api/health). [Trang chủ](http://localhost:3000) · [Demo](http://localhost:3000/demo) → Phát hành trình 90 giây. [ShiftWay](http://localhost:3000/shiftway) → thử ngày nghỉ, xem cảnh báo, bỏ chọn rồi đổi lịch. Thu nhập → xóa mức mới và nhập lại. Policy Lab → điều chỉnh ghế. Passport → xem giả định.
2. Dừng bằng `.\STOP.bat`. Muốn tự kiểm dùng `.\VERIFY.bat` sau khi dừng, xong mở lại START.bat. Cổng chính 3000, 8100, 55432. QA dùng 3000, 8100 và DB 55433. [Tách QA, staging và xử lý sự cố](../v4.5/HANDOFF.md) · [khôi phục khi trình diễn](../../learning/07_HUONG_DAN_DEMO.md). Đóng tab cũ trên máy dùng chung. Không xóa pgdata, khóa hay dừng hàng loạt tiến trình.
3. Kiểm staging trong cửa sổ PowerShell riêng ở gốc, đặt `$env:AEROLINK_STAGING='1'`, chạy START.bat, chờ cổng 3100 và 8110 sẵn sàng. Chạy `node frontend/stage-check.mjs` rồi STOP.bat cùng cờ. Đóng cửa sổ này. Không dùng cùng cờ QA. Chưa xác minh hạ tầng public, chưa có lệnh phát hành.
4. Nếu máy yếu, dùng [ảnh](visual) hoặc [video V4.6](../v4.6/TerraWing-V4.6-Demo.mp4) làm minh họa có ghi phiên bản. Video cũ là đoạn trích. V5 không có phim mới.

## Tra cứu và chạy lại

| Câu hỏi | Báo cáo |
|---|---|
| Khác gì công cụ có sẵn? | [Điều tra tính mới](COMPETITOR_RESEARCH.md) |
| Có thể tin AI đến đâu? | [Kiểm AI, bộ chấm mù và lệnh tái lập](AI_EVALUATION.md) |
| Tính xe và tiền có đúng? | [ShiftWay và Income Planner](SHIFTWAY_VALIDATION.md) |
| Bộ giải chọn ai? | [Mô hình](OPTIMIZATION_MODEL.md) · [Thực nghiệm](EXPERIMENT_RESULTS.md) · [Độ nhạy, đóng góp và công bằng](SENSITIVITY_ANALYSIS.md) |
| Dữ liệu nào đã xác minh? | [Nguồn](DATA_PROVENANCE.md) · [Phòng thủ](SECURITY_REVIEW.md) |
| Có thể thí điểm thế nào? | [Đề xuất vận hành](REAL_WORLD_DEPLOYMENT.md) |
| Trước khi thi | [Thể lệ và rủi ro](COMPETITION_COMPLIANCE.md) · [56 câu khó](JURY_REVIEW.md) · [Học từ cơ bản](../../learning/README.md) |

Ưu tiên xác nhận mẫu, quyền sử dụng và đóng góp thực tế. Dùng 2 người chấm bộ mù độc lập, xác minh ca và lịch xe với đơn vị cung cấp, so chi phí dời xe, rà bất lợi cho gói 75–100%. Chưa gửi dữ liệu hay bài dự thi. Một thành viên phụ trách phần mềm với AI coding agent. Không tự nhận khảo sát, hợp tác hoặc kiểm toán bên ngoài.
