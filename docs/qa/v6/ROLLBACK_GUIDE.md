# Quay lui V6

Hai miền chính đã được xác minh ngày 31/12/2026, trước khi phát hành. Bản cũ ở trạng thái READY, cùng nguồn Git `909426a69f5533bd3358054c41f4e351398d7d9b`. Giữ nguyên hai dự án trong nhóm `kaguza`.

| Dự án | Miền chính | Deployment ổn định trước V6 |
|---|---|---|
| aerolink-dntu | [Web](https://aerolink-dntu.vercel.app) | `dpl_3wmPScHv4RvHJQhAUnX1koiwwvdD` |
| aerolink-dntu-api | [API](https://aerolink-dntu-api.vercel.app/api/health) | `dpl_36rv7tYQR3F2nqEsLGamGnxiESdE` |

Nếu build chưa được promote và hai miền vẫn đang chạy bản ổn định, dừng phát hành và sửa trên preview. Khi trang chính không mở được, kết quả sai nghiêm trọng, API lỗi liên tục hoặc có dấu hiệu lộ dữ liệu, xác định deployment hiện hành qua Dashboard, ngừng sử dụng dữ liệu thật và khôi phục sớm. Không in biến môi trường hoặc nội dung người dùng vào log.

1. Đối chiếu ID của từng project, deployment hiện hành và lịch sử. Dùng **Instant Rollback** trong đúng project hoặc CLI dưới đây, từ gốc kho của máy phát hành. Hobby chỉ cho quay lại bản production liền trước. Các ID này dành cho sự cố ngay sau V6. Nếu đã phát hành tiếp, kiểm tra lại bản đích.
2. Khi cả hai đã chuyển, quay web về trước vì web cũ không cần ShiftWay, sau đó mới quay API. Nếu chỉ có API đã chuyển và gặp lỗi, chỉ quay API. Đợi mỗi lệnh thành công trước khi tiếp tục.

```powershell
vercel.cmd rollback dpl_3wmPScHv4RvHJQhAUnX1koiwwvdD --scope kaguza --cwd .runtime/tw6-rc/frontend
vercel.cmd rollback dpl_36rv7tYQR3F2nqEsLGamGnxiESdE --scope kaguza --cwd .runtime/tw6-rc/service
```

3. Kiểm tra lại miền chính trong trình duyệt sạch, trang chủ, /demo, /map, GET /api/health và /api/catalog. Xác nhận tính năng của bản vừa khôi phục. V3 cũ có thể hiển thị AeroLink và thiếu /shiftway. Không áp tiêu chí V6 cho V3.
4. Ghi giờ và ID. Nếu có sự cố dữ liệu, tách quyền truy cập và xử lý riêng. Quay lui không thu hồi dữ liệu đã lộ. Giữ nguyên Git, PostgreSQL cục bộ và khóa. Thử lại bằng preview trước khi promote bản sửa.

[Hướng dẫn CLI rollback](https://vercel.com/docs/cli/rollback) · [Điều kiện Instant Rollback](https://vercel.com/docs/instant-rollback). Quy trình chưa được diễn tập trên miền thật.
