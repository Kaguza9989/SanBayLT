# Kiến trúc hệ thống

```mermaid
flowchart LR
    P[Trình duyệt và PWA] --> N[Next.js 3000]
    N -->|REST cùng nguồn| F[FastAPI 8100]
    F -->|SQLAlchemy và Alembic| DB[(PostgreSQL 55432)]
    F --> I[MiniLM và Skill Graph]
    F --> O[CP-SAT và đối chứng]
    F --> S[AeroShield]
    F --> R[Báo cáo tổng hợp]
    S --> D[OCR cục bộ]
    F --> D
    K[Danh mục mô phỏng] --> I
    K --> R
    N --> M[Bản đồ OSM tại máy]
```

## Ranh giới chức năng

- frontend/app chứa các tuyến. Shell quản lý ngôn ngữ, kích thước chữ, chế độ màu, phiên đăng nhập và điều hướng. Biểu mẫu dùng API chung trong frontend/lib/client.tsx. Việc xác thực quyền thực hiện ở backend.
- backend/main.py khởi tạo, nâng cấp lược đồ và ghép router. backend/auth.py quản lý phiên. backend/listings.py quản lý bản tin, lớp, hồ sơ tổ chức và đơn đặt hàng. backend/reports.py tổng hợp và xuất báo cáo. [Cơ sở dữ liệu](DATABASE.md) và [API](API.md) mô tả chi tiết.
- backend/documents.py kiểm soát tệp. backend/read_document.py xử lý trong tiến trình con. Kết quả chỉ là dữ liệu đề xuất. backend/shield.py không tải URL người dùng nhập.
- backend/intelligence.py trả các gợi ý nghề, thành phần, điều kiện và phương án học. Mô hình đọc từ .models/minilm. backend/optimization.py sinh đoàn hệ và phương án, chỉ trả số liệu tổng hợp. research/ chạy các hàm mô hình trực tiếp, không lấy số từ màn hình.

## Vòng đời dữ liệu

1. Khách có thể phân tích văn bản và CV. Khi lưu, người dùng đăng nhập, kiểm tra trường trích xuất và gửi hồ sơ. Kỹ năng suy luận chờ xác nhận. Dấu hoàn thành môn là tự khai.
2. Tổ chức nộp hồ sơ. Quản lý xác minh thủ công. Tin đang hạn và chưa tuyển đủ được đưa vào danh mục. Trường có thể nhận một đơn và tạo lớp. Đầu ra đào tạo do trường nhập dưới dạng số đếm.
3. Dashboard dùng số liệu tổng hợp. Khi nạp nhu cầu từ dashboard vào mô phỏng, chỉ số lượng theo ngành được chuyển. Người quản lý không xem hồ sơ cá nhân. Kịch bản trình diễn không nạp bảng vận hành.
4. Bản đồ dùng tọa độ khu vực và điểm giả lập, không yêu cầu GPS. Báo cáo phát sinh trong bộ nhớ và tải về trình duyệt. PDF lộ trình dùng hộp thoại in có kiểu trang riêng.

## Hạ tầng

Bản Windows dùng PostgreSQL trong thư mục riêng. SQLite chỉ là cấu hình nhẹ nếu chạy Uvicorn thủ công mà thiếu DATABASE_URL. Docker Compose có mạng riêng, kiểm tra sức khỏe và chỉ ánh xạ web vào 127.0.0.1. Cần một DB riêng cho mỗi môi trường. Xem [quyết định](DECISIONS.md) và [bảo mật](SECURITY.md).

## TerraWing V4.5
[Transition](frontend/components/transition.tsx) được dùng lại trong kết quả nghề, /shiftway và /demo. Thu nhập và Passport xử lý cục bộ, lịch và phân bổ do [shiftway.py](backend/shiftway.py) tính, không phụ thuộc DB. [Kiến trúc học tập](docs/learning/01_KIEN_TRUC_HE_THONG.md) và [staging](docs/qa/v4.5/HANDOFF.md).
