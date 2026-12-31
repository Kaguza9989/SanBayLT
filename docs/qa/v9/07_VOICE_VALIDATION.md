# Kiểm định Voice-to-Career (07_VOICE_VALIDATION.md)

**Tệp triển khai:** [frontend/lib/voice-parser.ts](file:///c:/SanBayLT/frontend/lib/voice-parser.ts) và [frontend/components/voice.tsx](file:///c:/SanBayLT/frontend/components/voice.tsx), tích hợp trực tiếp trong `frontend/components/career.tsx` (dùng chung cho `/career` và `/demo`, không tạo trang độc lập).

## 1. Các tính năng đã triển khai & kiểm chứng

- **Nút micro thân thiện người lớn tuổi:** Tiêu đề *"Kể khoảng 15 giây về công việc và mong muốn của bạn"*, hỗ trợ `SpeechRecognition` / `webkitSpeechRecognition` ngôn ngữ `vi-VN` với đủ nút **Bắt đầu nói**, **Dừng ghi**, **Hủy**, **Nghe lại** (`speechSynthesis`), ô sửa văn bản trực tiếp và **Xác nhận & điền vào hồ sơ**.
- **2 ví dụ mẫu dự phòng có nhãn mô phỏng:**
  - `V1`: *"Chú ở Lộc An, trước làm vườn, từng chạy xe tải nhỏ, có khoảng ba triệu để học nghề, không làm ca đêm sau 22 giờ."* → trích xuất `Lộc An – Bình Sơn`, `3.000.000 ₫`, `no_work_after_22` và cảnh báo không tự khẳng định có bằng lái.
  - `V2`: *"Chị ở Long Thành, trước làm phụ kho và đóng gói nông sản, có khoảng hai triệu rưỡi học nghề, muốn làm kho vận và phải về nhà trước 22 giờ."* → trích xuất `Long Thành`, `2.500.000 ₫`, `home_before_22`.
- **Phân biệt rạch ròi 3 kiểu giới hạn mốc 22 giờ:**
  1. `no_work_after_22`: Không muốn làm việc sau 22:00.
  2. `home_before_22`: Phải về đến nhà trước 22:00 (chặt hơn giờ tan ca — cần cộng thời gian đi về).
  3. `no_start_at_22`: Không thể bắt đầu ca lúc 22:00.
- **Xử lý số tiền tiếng Việt nói tự nhiên:** `"ba triệu"` → `3.000.000`, `"hai triệu rưỡi"` → `2.500.000`, `"3,5 triệu"` → `3.500.000`, `"500 nghìn"` → `500.000`.
- **An toàn & Quyền riêng tư:** Không tự kích hoạt micro; không lưu tệp âm thanh mặc định; không tự xác nhận kỹ năng hoặc bằng lái từ lời nói; hiển thị rõ thông báo khi trình duyệt có thể xử lý giọng nói qua dịch vụ nhận dạng trực tuyến; khi trình duyệt không có Web Speech API hoặc mất Internet, ô nhập chữ và 2 ví dụ mẫu dự phòng vẫn hoạt động 100% (đã kiểm tự động trong `frontend/tests/v9-final.spec.ts`).
