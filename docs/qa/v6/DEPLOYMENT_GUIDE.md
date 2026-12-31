# Cập nhật Vercel lần sau

Chạy PowerShell tại `C:\SanBayLT`. Kho là [Kaguza9989/SanBayLT](https://github.com/Kaguza9989/SanBayLT), nhánh `main`. V6 dùng Vercel CLI 69.5.1, tài khoản `kaguza9989`, nhóm `kaguza`. Hai dự án đã tồn tại, không liên kết Git khi phát hành V6. Kiểm tra lại trước mỗi lần push.

## 1. Chuẩn bị

- Đọc `AGENTS.md`, `frontend/AGENTS.md`, [hợp đồng](../../../CONTRACT.md) và [các giới hạn](LOCAL_VS_PUBLIC.md). Chạy `git status -sb`, `git remote get-url origin`, `git fetch origin main`, `git rev-list --left-right --count HEAD...origin/main`. Nếu remote đi trước, đối chiếu thay đổi trước khi tiếp tục. Không ghi đè lịch sử.
- Dùng `vercel.cmd whoami` và Dashboard để xác minh đúng nhóm, hai miền, Git integration, bảo vệ preview và tên biến môi trường. Lưu hai ID production đang hoạt động trước khi cập nhật. Không xuất giá trị bí mật. [Quay lui](ROLLBACK_GUIDE.md).
- [Cài máy mới](../../../README.md). Trên máy đã cài, chạy `.\STOP.bat` rồi `.\VERIFY.bat`. Kiểm thử ghi chỉ được chạy trên QA biệt lập. Trong cửa sổ riêng, đặt `$env:AEROLINK_STAGING='1'`, chạy `.\START.bat`, chờ 3100 và 8110. Kiểm tra bằng `node frontend/stage-check.mjs` và `node frontend/release-check.mjs http://localhost:3100 local-check` từ gốc. Chạy `.\STOP.bat` trong cùng cửa sổ rồi đóng cửa sổ.
- Kiểm tra các gói, quyền sử dụng tài liệu, ảnh, nguồn mô phỏng và toàn bộ diff. Chỉ dùng mẫu trống trong docs/field, không điền phản hồi trực tiếp vào kho. Không tải .runtime, khóa, DB, CV, khảo sát thực, cache, video, ảnh QA lớn hay tệp .env lên mạng.

## 2. Dựng và liên kết hai thư mục mới

```powershell
$dir = "release-" + (Get-Date -Format yyyyMMddHHmmss)
.venv\Scripts\python.exe scripts/prepare_stage.py --release $dir
if ($LASTEXITCODE) { throw 'Dừng vì chưa chuẩn bị được gói mới' }
$api = ".runtime/$dir/service"
$web = ".runtime/$dir/frontend"
vercel.cmd link --yes --project aerolink-dntu-api --scope kaguza --cwd $api
vercel.cmd link --yes --project aerolink-dntu --scope kaguza --cwd $web
```

Chỉ liên kết sau khi đã xác minh dự án có sẵn. Kiểm tra từng `.vercel/project.json` tại máy trước khi deploy. Ở V6, có thể dùng bản sao liên kết đã xác minh trong `.runtime/vercel-909426a`. Không đưa liên kết vào Git. Danh sách tệp do [prepare_stage.py](../../../scripts/prepare_stage.py) chọn, thay mô-đun đăng nhập mẫu bằng bản vô hiệu hóa. Kiểm tra thư mục đầu ra sau khi tạo, tránh lẫn tệp chưa theo dõi. Nếu sửa mã, tạo thư mục mới. Không chạy deploy từ gốc kho hoặc trực tiếp từ frontend.

## 3. Preview

```powershell
$site = 'https://aerolink-dntu.vercel.app'
$apiArgs = @('--env','OPENBLAS_NUM_THREADS=1','--env','OMP_NUM_THREADS=1')
vercel.cmd deploy --scope kaguza --cwd $api @apiArgs
```

Đợi READY, xác nhận ID, dự án và địa chỉ HTTPS của API preview. Gán URL đó cho `$previewApi`, không thêm dấu gạch chéo cuối. Không dùng URL production để kiểm thử web preview.

```powershell
function Get-TerraWingWebFlags([string]$ApiOrigin) {
  foreach ($pair in @("BACKEND_URL=$ApiOrigin","SITE_URL=$site","NEXT_PUBLIC_SAMPLE=1")) {
    '--build-env'
    $pair
    '--env'
    $pair
  }
}
$webArgs = Get-TerraWingWebFlags $previewApi
vercel.cmd deploy --scope kaguza --cwd $web @webArgs
```

Vercel tự đặt `VERCEL_ENV`. API chỉ cho phép origin preview đúng khuôn tên web và nhóm trong môi trường preview. Nếu Vercel đổi cách đặt tên, cập nhật phép kiểm hẹp trong [API mẫu](../../../deploy/service/api/index.py) và [test](../../../tests/test_defense_v5.py). API production chỉ nhận origin đã khai báo khi trình duyệt gửi Origin.

Mở URL web preview khi đã xác thực trong đội. Có thể tự động kiểm tra bằng `node frontend/release-check.mjs $previewWeb preview` khi đã cấp quyền tự động tạm thời cho đúng hai dự án qua biến tiến trình `TW_TEST_ACCESS`. Bài kiểm tra gửi header tới URL preview, không dùng khóa trong URL. Không lưu khóa vào file, dòng lệnh hay báo cáo. Thu hồi ngay khi kiểm xong. Không tắt bảo vệ toàn dự án. Xem [hướng dẫn của Vercel](https://vercel.com/docs/deployment-protection/methods-to-bypass-deployment-protection/protection-bypass-automation).

## 4. Push an toàn và chuyển production

Sau preview, chọn rõ tệp trong `git add`. Kiểm `git diff --cached --stat`, `git -c core.whitespace=cr-at-eol diff --cached --check` và toàn bộ nội dung sẽ commit. Quét cả dữ liệu nén. Xác minh lại remote, trạng thái liên kết Vercel và phương án quay lui. Commit, dùng `git push origin HEAD:refs/heads/main` rồi so `git ls-remote origin refs/heads/main` với `git rev-parse HEAD`. Các lệnh sau giả định hai project vẫn đang triển khai thủ công.

```powershell
$sha = git rev-parse HEAD
$webArgs = Get-TerraWingWebFlags 'https://aerolink-dntu-api.vercel.app'
vercel.cmd deploy --scope kaguza --cwd $api --prod --skip-domain --meta "aeroSource=$sha" @apiArgs --env "AEROLINK_ORIGINS=$site"
vercel.cmd deploy --scope kaguza --cwd $web --prod --skip-domain --meta "aeroSource=$sha" @webArgs
```

Kiểm cả hai bản READY, metadata đúng mã nguồn, tên miền cũ vẫn trả lời và API mới trả health. Gán `$apiId`, `$webId` theo đúng kết quả mới nhận, không lấy ID cũ làm đích. Dừng nếu gặp lỗi nghiêm trọng hay nguy cơ lộ dữ liệu.

```powershell
vercel.cmd promote $apiId --scope kaguza --cwd $api
if ($LASTEXITCODE -or !(Invoke-RestMethod 'https://aerolink-dntu-api.vercel.app/api/health').ok) { throw 'Kiểm tra lại API trước khi chuyển web' }
vercel.cmd promote $webId --scope kaguza --cwd $web
if ($LASTEXITCODE) { throw 'Kiểm tra lại miền web và hướng dẫn quay lui' }
node frontend/release-check.mjs $site production
```

Xem [cách promote](https://vercel.com/docs/deployments/promoting-a-deployment). Đối chiếu lại ID đích ở Vercel. Kiểm metadata, ảnh chia sẻ, API, CORS, thao tác in, PWA, mạng và console trong phiên mới. Lưu báo cáo rút gọn sau kiểm thử. Không chạy bộ tích hợp tạo tài khoản trên mạng.
