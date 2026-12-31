# TerraWing Đồng Nai · vận hành V4.5

Chạy START.bat, STOP.bat. VERIFY.bat dùng QA riêng. Để kiểm bản giới hạn, xem [cấu hình staging mới](qa/v4.5/HANDOFF.md). Không triển khai thư mục gốc. Bản V4.5 chưa được công bố.

---

**Tài liệu các phiên bản trước được lưu để tra cứu**

# Chạy và bàn giao trên Windows

## Máy hiện tại

Mở PowerShell. Lệnh khởi động chỉ dùng dịch vụ trong dự án.

```powershell
Set-Location C:\SanBayLT
.\START.bat
```

Chờ “AeroLink ready”. Mở [trình diễn](http://localhost:3000/demo), [trang chính](http://localhost:3000) hoặc [kiểm tra kết nối](http://localhost:3000/api/health). Bản trình diễn không yêu cầu đăng nhập. Dùng cửa sổ riêng tư, không dùng CV hoặc tài khoản thật. Sau khi xong, tại cùng thư mục chạy `.\STOP.bat`. Không dừng đồng loạt Python, Node hay PostgreSQL.

Bản chính dùng web 3000, API 8100 và PostgreSQL 55432 trên loopback. Dữ liệu chính nằm ở `.runtime\pgdata`. Giữ file mật khẩu cục bộ đi cùng cụm. Không xóa cụm, sửa khóa hoặc gửi các file này kèm mã nguồn. Nếu báo cổng bận, kiểm tra đó là dự án nào. Chỉ dừng bản AeroLink tương ứng đã khởi chạy.

## Máy Windows x64 mới

1. Giải nén gói nguồn vào thư mục mới có quyền ghi và mở thư mục **AeroLink** chứa START.bat. Nếu cập nhật máy đang dùng, dừng đúng dịch vụ, sao lưu an toàn và so sánh mã đã sửa trước khi ghép. Không giải nén đè thư mục làm việc.
2. Chuẩn bị Python 3.12 x64, Node.js kèm npm, Windows PowerShell và thư viện hệ thống như [README](../README.md). Kiểm tra `python --version`, `node --version` và `npm.cmd --version`. Cần kết nối Internet lần đầu cho gói cài và mô hình.
3. Chạy `.\START.bat`. Script dùng môi trường `.venv`, cài thư viện theo khóa, tải nhị phân PostgreSQL vào dự án, tạo cụm và mật khẩu riêng nếu chưa có, chạy migration và chuẩn bị Next.js. Thời gian phụ thuộc mạng và máy. Không dùng máy sạch lần đầu ngay tại sân khấu.
4. Thiếu mô hình thì có thể dùng LSA sau khi đã cài thư viện. Tải lại MiniLM khi có mạng bằng `.\.venv\Scripts\python.exe -m backend.fetch_model` rồi khởi động lại đúng dự án. Kiểm `model` khi diễn tập.
5. Chạy thử A và B, xem [ảnh dự phòng](qa/competition/README.md). Khi đã cài xong có thể ngắt Internet nhưng vẫn cần máy chủ nội bộ. PWA khi mất máy chủ chỉ hướng dẫn kết nối lại.

Gói không chứa PostgreSQL đang chạy, dữ liệu cá nhân, mật khẩu thật, môi trường, cache hay trọng số MiniLM. Chưa cài lại trên một máy trắng trong đợt kiểm định này. Chưa thử Linux, Docker hay triển khai công cộng.

## Kiểm thử bằng cụm QA riêng

Đóng bản chính bằng `.\STOP.bat` trước. Chỉ chạy với dữ liệu mẫu. Môi trường QA có cụm riêng ở `.runtime\competition-qa` cổng 55433. Web và API cần các cổng 3000 và 8100 trống. Dùng cùng một cửa sổ PowerShell cho toàn bộ đoạn sau. Cài Chromium của Playwright nếu máy chưa có. Giữ biến QA khi dừng.

```powershell
Set-Location C:\SanBayLT
$env:AEROLINK_QA = "1"
$env:NEXT_TELEMETRY_DISABLED = "1"
.\START.bat
.\.venv\Scripts\python.exe -X utf8 scripts\smoke.py
.\.venv\Scripts\python.exe -m pytest -q tests
.\.venv\Scripts\ruff.exe check backend tests research scripts --exclude node_modules
.\.venv\Scripts\python.exe -m pip check
npm.cmd run lint --prefix frontend
npm.cmd run typecheck --prefix frontend
Set-Location frontend
npx.cmd playwright install chromium
npm.cmd test
node.exe visual.mjs
node.exe visual-states.mjs
node.exe measure.mjs
Set-Location ..
.\STOP.bat
Remove-Item Env:AEROLINK_QA
npm.cmd run build --prefix frontend
```

Sau khi build và tắt QA, chạy lại `.\START.bat` nếu cần bản chính. Hai bộ ảnh QA lưu ảnh gốc ở `.runtime\competition-qa\screens`, ảnh ghép trong `docs\qa\competition`. Kết quả đo thời gian ghi `timing.json`. Chỉ chạy thử nghiệm số liệu từ [hướng dẫn thực nghiệm](EXPERIMENT_RESULTS.md) khi muốn cập nhật tệp kết quả.

## Khi gặp sự cố

Kiểm tra tệp `api.err` và `web.err` trong thư mục runtime tương ứng. Xác minh API trước, sau đó web, cuối cùng thử trình duyệt riêng tư. Nếu PostgreSQL không khởi động, lưu lại lỗi và kiểm tra đúng cụm, quyền và cổng. Không xóa tệp PID hoặc tạo lại dữ liệu để thử vận may. Không chép log có nội dung riêng tư ra ngoài.

Nếu cần dựng lại bản thuyết minh, chạy `.\.venv\Scripts\python.exe -X utf8 scripts\competition_brief.py` trên Windows sau bước chụp ảnh QA. Script sử dụng Arial của Windows, dữ liệu nghiên cứu đã lưu và ảnh đồ thị 390 px. Tệp PDF đã tạo có sẵn trong gói. Sau thay đổi thực nghiệm, kiểm tra cả nội dung diễn giải và các trường hợp mẫu trước khi xuất lại.

Đóng gói lại bằng `.\.venv\Scripts\python.exe scripts\package_source.py --competition`. Tùy chọn này tạo hoặc ghi lại `AeroLink-Competition.zip`, giữ gói cũ. Kiểm tra CRC, danh mục nguồn và tài liệu trước khi bàn giao. Gói kỹ thuật này khác hồ sơ PDF gửi cuộc thi.
