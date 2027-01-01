# Rà lỗi sơ khảo

| Mã | Ưu tiên | Quan sát lúc nhận | Trạng thái cuối V10.1 |
| --- | --- | --- | --- |
| 01 | P0 | Production là V6, cảnh báo bỏ việc không có căn cứ. Hai cấu hình Git trỏ gốc kho | **Đã đóng** · Thêm `vercel.json` chặn tự deploy gốc (đã kiểm sau `git push`), phát hành V10.1 từ gói tách biệt `tw10.1-dc6cecf4e775a55e` |
| 02 | P0 | Mốc trước thay đổi bị tính lại khi chỉnh kịch bản, chẩn đoán tài chính chưa theo quỹ hiện hành | **Đã đóng** · Giữ mốc lịch gốc độc lập trong `Transition`/`WhatIfPanel`, khóa bằng `decision-v10.spec.ts` |
| 03 | P0 | Gói demo cần tạm dừng khi tương tác, lịch 7 mốc và lối đi tiếp | **Đã đóng** · Trình phát 7 cảnh (`90s`/`30s`), tự dừng khi chạm/cuộn/ẩn tab, khóa bằng `demo-v10.spec.ts` & `release-check.mjs` |
| 04 | P0 | Chưa thấy mẫu DOCX gốc BTC | **Chờ đội & BTC** · Giữ bản nháp chuẩn `8/8` trang A4 (trần 10 trang), để trống chữ ký và chờ đội chuyển sang mẫu BTC chính thức |
| 05 | P1 | Hero kỹ thuật, chuyện trùng, thiếu trải nghiệm ngắn và liên kết khảo sát | **Đã đóng** · Trang chủ 5 phần, 5 hồ sơ mẫu ghép nghề sống trong bộ nhớ, liên kết khảo sát `forms.gle/Kmvwy9Giiq8DvqGb9` không gửi kèm dữ liệu |
| 06 | P1 | CLS di động cao trong báo cáo cũ, chưa có đo thực địa | **Đã đóng (phòng thử)** · CLS trung vị Lighthouse 13.9.1 di động giảm còn `0,0007` trên `/` và `0` trên `/demo`; tách rõ chưa có đo thực địa |
| 07 | P0 | Cùng số suất dễ bị hiểu là ngang nhau hoặc công bằng | **Đã đóng** · Hiện đủ số đủ điều kiện, quỹ dùng, quỹ còn lại, phân bố nhóm 25/50/75/100% (`support-groups.csv`) và giới hạn |
| 08 | P1 | Yêu cầu khởi tạo phiên bị hủy vẫn hiện thông báo trên dev | **Đã đóng** · Bỏ qua phản hồi của yêu cầu `AbortController` đã hủy, giữ cảnh báo lỗi mạng thật (`shell.tsx`, `sample.tsx`) |
| 09 | P0 | Phủ định, nghề mong muốn và một số từ chứa “kho” gây nhận sai kinh nghiệm | **Đã đóng** · Khóa phạm vi phủ định, ý định và từ “khoảng” trong `intelligence.py`, `documents.py`, `voice-parser.ts` (`test_matching_v10.py`, `preliminary.spec.ts`) |
| 10 | P1 | Có đường dẫn tệp nội bộ và hai dự toán thí điểm dễ nhầm trên trang minh chứng | **Đã đóng** · Tách rõ thí điểm 6 tuần (`5,94 triệu ₫`) với các phép thử khác trên `/sources`, khóa bằng `sources-v10.spec.ts` |
| 11 | P1 | Tab `"Trước và sau"` chưa hiện tên mô hình trước khi bấm thử bổ sung kỹ năng; selector `"Thêm"` cũ trong `controls.spec.ts` | **Đã đóng** · Hiện `{result.model}` ngay đầu `WhatIfPanel` và cập nhật selector điều hướng trong `controls.spec.ts` (`77/77` & staging/prod PASS) |
