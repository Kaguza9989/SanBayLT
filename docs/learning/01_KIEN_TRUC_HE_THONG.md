# 01 · Một thao tác đi qua hệ thống thế nào?

Một người vận hành chỉ cần giữ ba tiến trình cục bộ. Trình duyệt hiển thị và nhận thao tác. Next.js phục vụ giao diện, chuyển đường dẫn /api sang FastAPI cùng máy. FastAPI gọi hàm tính, hoặc mở một phiên SQLAlchemy cho thao tác dữ liệu. PostgreSQL giữ hồ sơ đã lưu. Không có hàng đợi hay dịch vụ bản đồ bên ngoài bắt buộc.

```mermaid
flowchart LR
 U[Người dùng] --> N[Next.js 3000]
 N -->|/api| F[FastAPI 8100]
 F --> M[MiniLM hoặc LSA và kế hoạch học]
 F --> S[ShiftWay và CP-SAT]
 F -->|luồng vận hành| P[(PostgreSQL 55432)]
 N --> I[Thu nhập và Passport trong trình duyệt]
```

## Theo dấu một hồ sơ

1. [Career](../../frontend/components/career.tsx) nhận mô tả, gọi infer, chờ xác nhận rồi gửi match. Kỹ năng suy ra chưa được tính là đã có.
2. Chọn nghề, nhận danh sách, nghề mục tiêu và phương án học. [Transition](../../frontend/components/transition.tsx) nhận đúng kết quả và hồ sơ. Đổi nghề hoặc kế hoạch sẽ dựng lại giả định.
3. Kéo thanh xe. Sau 135 ms không có thay đổi mới, yêu cầu mang thời gian và giới hạn đến [API](../../backend/main.py). Hủy yêu cầu cũ bằng AbortController. Nếu phản hồi cũ về chậm, không cho ghi đè. Passport chờ phản hồi khớp đầu vào.
4. [Planner](../../frontend/components/planner.tsx) tính thu chi tại máy người xem. Không lưu số dư vào tài khoản. Luồng nhóm dùng 12 dòng giả lập, không nhập danh sách người dùng vào bộ giải.

## Bài thực hành

Mở DevTools → Network ở /demo, chọn hành trình 90 giây. Tìm demo/match và shiftway, kiểm trường model, job.id và phản hồi A–D. Không dùng hồ sơ riêng để thử. Xem [kiểu](../../frontend/lib/types.ts), [hợp đồng](../../CONTRACT.md), [khởi động](../../scripts/local.ps1) và [cách xử lý sự cố](07_HUONG_DAN_DEMO.md). Nếu web lên nhưng dữ liệu trống, kiểm tra lần lượt /api/health, /api/catalog?demo=true rồi nhật ký API. Trang tĩnh hiện được chưa chứng minh cơ sở dữ liệu sẵn sàng.
