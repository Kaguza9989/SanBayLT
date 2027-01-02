# Hướng dẫn Quay lui (Rollback) · TerraWing Đồng Nai V11

Nhóm Vercel: `kaguza` (gói Hobby). Mốc ổn định liền trước V11 là bản sơ khảo chính thức **V10.1** (`tw10.1-dc6cecf4e775a55e`, commit `ec3b593` / `4545937`).

| Dự án | Miền chính | Bản V11 hiện hành (`d54bb5f`) | Bản V10.1 ổn định liền trước (Mốc quay lui) |
|---|---|---|---|
| `aerolink-dntu` | https://aerolink-dntu.vercel.app | `dpl_Fd92S3wKFsauBAAhg7dthuqcwiXf` | **`dpl_GZYfFb65P4fHfkgQGCdApRPtvNEj`** |
| `aerolink-dntu-api` | https://aerolink-dntu-api.vercel.app | `dpl_J6qUi8tHrpMXitX1ZknikSic48Hy` | **`dpl_BiAbf5XW7FNMDm8MYdFgyazVt7tF`** |

## Thứ tự quay lui an toàn (Web trước → API sau)

```powershell
# Bước 1: Quay lui Web về V10.1 trước
vercel.cmd rollback dpl_GZYfFb65P4fHfkgQGCdApRPtvNEj --yes --scope kaguza --cwd .runtime/release-v11/frontend

# Bước 2: Sau khi xác nhận https://aerolink-dntu.vercel.app ổn định, quay lui API về V10.1 để khớp mã phiên bản tw10.1-dc6cecf4e775a55e
vercel.cmd rollback dpl_BiAbf5XW7FNMDm8MYdFgyazVt7tF --yes --scope kaguza --cwd .runtime/release-v11/service
```

Sau khi quay lui, kiểm tra `/`, `/demo`, `/version.json` và `https://aerolink-dntu-api.vercel.app/api/health` trong trình duyệt ẩn danh mới. Dự phòng ngoại tuyến tại phòng thi: chạy `START.bat` trong `C:\SanBayLT` rồi mở `http://localhost:3000/demo` (dừng bằng `STOP.bat`).
