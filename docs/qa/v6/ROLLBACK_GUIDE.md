# Quay lui V6

Nhóm `kaguza`, gói Hobby. Trước khi chuyển miền, cả hai bản cũ ở trạng thái READY, cùng nguồn Git `909426a69f5533bd3358054c41f4e351398d7d9b`.

| Dự án | Miền chính | Bản ổn định trước V6 |
|---|---|---|
| aerolink-dntu | [Web](https://aerolink-dntu.vercel.app) | `dpl_3wmPScHv4RvHJQhAUnX1koiwwvdD` |
| aerolink-dntu-api | [API](https://aerolink-dntu-api.vercel.app/api/health) | `dpl_36rv7tYQR3F2nqEsLGamGnxiESdE` |

## Chỉ cần gỡ thay đổi robots.txt

Web đã được cập nhật hai lần trong đợt này. Bản ngay trước web cuối là V6 `dpl_DUJaYooYE1zGZAZMr6xrVg9WY6P3`, commit `9e09c55`, đã qua kiểm tra công khai. Giữ API V6. Xác nhận lại ID hiện hành trong Dashboard rồi chạy từ gốc trên máy phát hành.

```powershell
vercel.cmd rollback dpl_DUJaYooYE1zGZAZMr6xrVg9WY6P3 --scope kaguza --cwd .runtime/tw6-seo/frontend
```

## Lỗi nghiêm trọng trong V6

1. Dừng phát hành khi phát hiện nguy cơ lộ dữ liệu, kết quả sai nghiêm trọng hoặc gián đoạn. Nếu hai miền vẫn phục vụ bản ổn định thì giữ nguyên và sửa ở preview. Kiểm tra lại lịch sử từng project. [Instant Rollback](https://vercel.com/docs/instant-rollback) trên Hobby chỉ quay về bản liền trước. Không chọn nhầm web V6 đầu tiên khi cần về trước V6.
2. Nếu cần khôi phục cả cặp, đưa web cũ về trước vì nó không phụ thuộc ShiftWay. Xác nhận bản web trước V6 còn sẵn trong Deployments, kiểm tra nguồn và nội dung. Chọn **Promote to Production** nếu đủ điều kiện. Nếu không, dựng lại từ mã và cấu hình tương ứng của đợt cũ đã lưu trong `.runtime/vercel-909426a`, dùng thư mục sạch, preview và kiểm tra trước khi promote. Không tải toàn bộ thư mục lưu trữ. Nếu chưa thể khôi phục an toàn, dùng [demo tại máy](http://localhost:3000/demo) và xử lý nguyên nhân trước.
3. Sau khi xác nhận web cũ hoạt động, nếu cần khôi phục API và đích vẫn là production liền trước, dùng lệnh dưới. Không quay API về bản thiếu /shiftway khi web V6 còn chạy.

```powershell
vercel.cmd rollback dpl_36rv7tYQR3F2nqEsLGamGnxiESdE --scope kaguza --cwd .runtime/tw6-rc/service
```

4. Đối chiếu ID và kiểm tra miền chính trong trình duyệt sạch, trang chủ, /demo, /map, /api/health và /api/catalog. Bản trước V6 có thể hiện AeroLink và không có /shiftway. Lưu thời gian, ID và phạm vi ảnh hưởng. Không in bí mật, không sửa Git hoặc cơ sở dữ liệu. Nếu có sự cố dữ liệu, thu hồi quyền liên quan và xử lý riêng. Quay lui không thu hồi dữ liệu đã lộ.

[CLI rollback](https://vercel.com/docs/cli/rollback) · [Promote](https://vercel.com/docs/deployments/promoting-a-deployment). Các phương án trên chưa được diễn tập trên miền thật.
