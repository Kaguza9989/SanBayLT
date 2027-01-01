# Hướng dẫn Quay lui (Rollback) · TerraWing Đồng Nai V10.1

Nhóm Vercel: `kaguza` (gói Hobby). Trước khi promote V10.1, cả hai bản V6 đều ở trạng thái `READY` và đã phục vụ ổn định trên miền chính.

| Dự án | Miền chính | Bản V10.1 hiện hành (`ec3b593`) | Bản V6 ổn định liền trước (Mốc quay lui) |
|---|---|---|---|
| `aerolink-dntu` | https://aerolink-dntu.vercel.app | `dpl_GZYfFb65P4fHfkgQGCdApRPtvNEj` | **`dpl_6PZHSvfcw92bShVB56XpwxctX68U`** (`a236825`) |
| `aerolink-dntu-api` | https://aerolink-dntu-api.vercel.app | `dpl_BiAbf5XW7FNMDm8MYdFgyazVt7tF` | **`dpl_7b2UV2PvPJCxo6X7YknwrcxxLCxC`** (`9e09c55`) |

## Thứ tự quay lui an toàn (Web trước → API sau)

Khi nâng cấp chúng ta promote **API trước → Web sau** (vì API V10.1 giữ đầy đủ trường tương thích ngược cho Web V6, cộng thêm `spent`, `support_groups`, `zones`, `min_shuttle` và header `X-TerraWing-Release`).
Ngược lại, khi cần **quay lui về V6**, phải đưa **Web về V6 trước → API về V6 sau** để tránh trường hợp Web V10.1 gọi API V6 cũ chưa có trường `support_groups` / `X-TerraWing-Release`:

```powershell
# Bước 1: Quay lui Web về bản V6 ổn định trước
vercel.cmd rollback dpl_6PZHSvfcw92bShVB56XpwxctX68U --yes --scope kaguza --cwd .runtime/release-v101/frontend

# Bước 2: Sau khi xác nhận https://aerolink-dntu.vercel.app tải bình thường, quay lui API về V6 (nếu lỗi nằm ở API)
vercel.cmd rollback dpl_7b2UV2PvPJCxo6X7YknwrcxxLCxC --yes --scope kaguza --cwd .runtime/release-v101/service
```

> **Lưu ý Vercel:** Sau khi dùng `vercel rollback`, chế độ tự gán miền sẽ tạm dừng cho tới lần `vercel promote` tiếp theo. Nếu thư mục `.runtime/release-v101` không còn trên máy mới, chỉ cần tạo một thư mục tạm trống, chạy `vercel.cmd link --yes --project aerolink-dntu --scope kaguza` rồi chạy lệnh `rollback` với đúng ID `dpl_...` ở bảng trên.

## Kiểm tra sau khi quay lui & Phương án dự phòng ngoại tuyến

1. Mở trình duyệt ẩn danh mới, kiểm tra `/`, `/demo`, `/shiftway`, `/sources`, `/robots.txt` và `https://aerolink-dntu-api.vercel.app/api/health`.
2. Nếu người xem từng mở V10.1 trên cùng trình duyệt, yêu cầu tải lại cứng (`Ctrl+Shift+R`) hoặc xóa dữ liệu trang để gỡ Service Worker `terrawing-tw10.1-...`.
3. **Dự phòng tại phòng thi không cần mạng:** Chạy `START.bat` tại `C:\SanBayLT` trên laptop của đội và mở `http://localhost:3000/demo` (hoặc dùng video `COMPETITION_FINAL/07_VIDEO_DEMO/TERRAWING_DEMO_90S.mp4` kèm PDF thuyết minh/phụ lục).
