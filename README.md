# TerraWing Đồng Nai

**DNTU SKYROOTS · Trường Đại học Công nghệ Đồng Nai**
*Từ cánh đồng đến cánh bay · From Fields to Flight*

[Website](https://aerolink-dntu.vercel.app) · [Demo 90 giây](https://aerolink-dntu.vercel.app/demo) · [Tư vấn nghề](https://aerolink-dntu.vercel.app/career) · [ShiftWay](https://aerolink-dntu.vercel.app/shiftway) · [Trung tâm minh chứng](https://aerolink-dntu.vercel.app/sources#proof)

TerraWing giúp thử một quyết định chuyển nghề quanh sân bay Long Thành. Chọn hồ sơ mẫu, xác nhận kỹ năng rồi xem nghề và khóa học phù hợp. Thử đổi giờ xe, chi phí và thu nhập để xem phương án có khả thi. Mở **Passport** để in hoặc lưu PDF.

**Bản công khai chỉ dành cho mô phỏng.** Không cần đăng nhập. Chỉ nhập ví dụ giả định vì máy chủ xử lý nội dung qua API. LSA dùng để so khớp nghề. Điểm phù hợp không dự báo khả năng được tuyển. Ca làm, xe, lương và hồ sơ mẫu không đại diện cư dân. Nguồn công khai và kết quả tính toán có nhãn riêng. Không dùng kết quả để cấp hỗ trợ hay xác nhận tuyển dụng.

## Bản sơ khảo V10.1

- [Bàn giao V10.1](docs/qa/v10-preliminary/HANDOFF.md) · [Báo cáo phát hành](docs/qa/v10-preliminary/RELEASE_REPORT.md) · [Quay lui](docs/qa/v10-preliminary/ROLLBACK_GUIDE.md) · [Nghiệm thu](docs/qa/v10-preliminary/ACCEPTANCE.md) · [Nhật ký](docs/qa/v10-preliminary/PROGRESS.md).
- [Kiểm định thuật toán & công bằng](docs/qa/v10-preliminary/ALGORITHMS.md) · [Demo 7 cảnh](docs/qa/v10-preliminary/DEMO.md) · [Đối soát nguồn & CSV](docs/qa/v10-preliminary/SOURCES.md) · [Bộ hồ sơ dự thi](COMPETITION_FINAL/HANDOFF.md).

## Bản V6

- [Bàn giao](docs/qa/v6/HANDOFF.md) · [Phát hành](docs/qa/v6/RELEASE_REPORT.md) · [Kết quả kiểm tra](docs/qa/v6/PRODUCTION_TESTS.md) · [Khác biệt giữa hai bản](docs/qa/v6/LOCAL_VS_PUBLIC.md).
- [Cập nhật Vercel](docs/qa/v6/DEPLOYMENT_GUIDE.md) · [Quay lui](docs/qa/v6/ROLLBACK_GUIDE.md). Web và API là hai dự án độc lập. Không triển khai cả kho. Tên kỹ thuật AeroLink trong URL, biến môi trường, dữ liệu mẫu và tài liệu cũ được giữ để tương thích.
- [Kiểm định V5](docs/qa/v5/HANDOFF.md) · [Giới hạn](docs/qa/v5/SCIENTIFIC_VALIDATION.md) · [Đánh giá AI](docs/qa/v5/AI_EVALUATION.md) · [Kết quả thực nghiệm](docs/qa/v5/EXPERIMENT_RESULTS.md) · [Hồ sơ dự thi](docs/competition/README.md) · [Mẫu khảo sát trống](docs/field/README.md). Ảnh và video lớn của các đợt QA cũ chỉ lưu ở máy.
- Mã giao diện ở `frontend`, FastAPI và thuật toán ở `backend`, thí nghiệm độc lập ở `research`. Cấu hình API mẫu nằm trong `deploy/service`. Dùng [.env.example](.env.example) để đối chiếu biến triển khai. Không chép các giá trị public vào môi trường chạy Windows.

## Mở trên máy đã cài

1. Nhấp đúp **START.bat** trong thư mục dự án. Đợi dòng TerraWing ready. Mở [http://localhost:3000](http://localhost:3000). Cổng API 8100, PostgreSQL 55432. Tất cả chỉ nhận kết nối cục bộ.
2. Chọn **Xem demo** để dùng dữ liệu độc lập. Nếu muốn thay đổi và lưu dữ liệu qua các vai trò, chọn **Đăng nhập**, sau đó chọn vai trò mẫu hoặc đăng ký mới.
3. Nhấp đúp **STOP.bat** khi kết thúc. Lệnh chỉ dừng tiến trình đã ghi nhận cùng thời điểm khởi tạo và cụm PostgreSQL riêng. Không xóa dữ liệu. Sau khi sửa mã hãy dừng rồi khởi động lại.

## Cài trên máy Windows x64 khác

Cần quyền ghi trong thư mục cục bộ, Internet cho lần chuẩn bị, [Python 3.12 x64](https://www.python.org/downloads/windows/) có venv và pip, [Node.js](https://nodejs.org/en/download) kèm npm, Windows PowerShell 5.1. Môi trường đã chạy gồm Python 3.12.10, Node 26.7.0 và npm 11.19.0. Khi cài Python hãy chọn thêm vào PATH. Các thư viện native có thể yêu cầu [Visual C++ Redistributable x64](https://learn.microsoft.com/en-us/cpp/windows/latest-supported-vc-redist).

- Sao chép mã nguồn, tệp khóa, ảnh và thư mục backend/tessdata. Bỏ qua .runtime, .venv, node_modules, .next, log, CSDL, .env và tệp tạm. Có thể mang theo .models nếu điều kiện phân phối cho phép.
- Chọn thư mục ngắn như C:\SanBayLT. Kiểm tra bằng `python --version`, `node --version` và `npm.cmd --version`. Chạy START.bat bằng tài khoản người dùng bình thường.
- Lần đầu, script cài nhị phân PostgreSQL và tạo cụm riêng có mật khẩu sinh tại máy, tạo .venv, cài gói Python, tải và kiểm tra mô hình MiniLM, cài frontend bằng npm ci và chạy next build. Không cài PostgreSQL thành dịch vụ hệ thống. Có thể mất vài phút.
- Nếu máy không tải được mô hình, ứng dụng dùng LSA sau khi đã cài đủ thư viện. Để khôi phục MiniLM, chạy `.venv\Scripts\python -m backend.fetch_model` tại gốc dự án khi có Internet, sau đó STOP.bat và START.bat.
- Sau khi chuẩn bị xong, có thể ngắt Internet. Mở /demo trên cùng máy khi ba tiến trình còn chạy. Font, ảnh, dữ liệu bản đồ và OCR đều ở máy. Cài PWA từ chức năng cài ứng dụng của Chrome hoặc Edge nếu trình duyệt cung cấp. Khi máy chủ dừng, PWA chỉ hiển thị trang hướng dẫn kết nối lại.

## Dùng thử vai trò trên máy riêng

Bấm **Đăng nhập**, chọn một vai trò mẫu. Đây là tài khoản dùng chung trên cơ sở dữ liệu thử của máy. Chỉ dùng dữ liệu giả định. Bản Vercel không có phiên, tài khoản, chức năng quản trị, tải tệp hoặc cơ sở dữ liệu này.

## Cách sử dụng

- **Tư vấn AI** tại /career cho phép dùng không cần CV. Chọn kỹ năng đúng với kinh nghiệm. Mở mục mục tiêu để nhập ngân sách, lịch, chứng chỉ và nghề. Dùng **Xem nghề và lộ trình** để xem căn cứ. Chọn nghề bên trái hoặc vuốt ngang ở màn hình nhỏ. Chọn phương án học, phóng to, kéo, chọn nút trên đồ thị. **In / Lưu PDF** mở hộp thoại in, chọn đích Lưu dưới dạng PDF. Chỉ đánh dấu môn học thật sự đã hoàn thành. Dùng Lưu hồ sơ sau khi thay đổi.
- **Việc làm** tại /jobs và /map lọc theo nhóm ngành, học vấn, kỹ năng, mức lương và bán kính. Mở bộ lọc nâng cao trên màn hình nhỏ. Điều chỉnh lớp bản đồ, nhấp điểm để xem đơn vị, chọn nghề để tạo lộ trình. Chi phí di chuyển ước tính bằng quãng đường thẳng nhân 1,3 và 1.500 đồng/km. Hệ số là giả định. Xem chương trình tại /courses.
- **TerraWing Shield** tại /shield nhận văn bản, URL, PDF, JPEG, PNG. Đọc lại phần OCR trước khi kiểm tra. Không truy cập URL người dùng nhập. Xem phần đánh dấu và nguồn đối chiếu. Kết quả thiếu bằng chứng cần xác minh ngoài hệ thống.
- **Cổng tổ chức** tại /workspace dành cho nhà trường, doanh nghiệp và quản lý. Tài khoản tổ chức mới bổ sung hồ sơ trước khi quản lý xét duyệt. Mở các trình duyệt hoặc cửa sổ riêng tư khác nhau để trình bày nhiều vai trò đồng thời. Dùng Làm mới sau khi bên khác cập nhật.
- **Phân tích nhân lực** tại /dashboard phục vụ tổ chức được duyệt và quản lý. Lọc theo ngày đăng, khu vực, học vấn, nghề và lĩnh vực. Xuất báo cáo từ phần hiệu quả chương trình. **Mô phỏng** tại /simulation có thể chỉnh ngân sách, học phí, quy mô, nhu cầu, lịch và sức chứa. Xem [quy tắc và giả định](SIMULATION.md).
- Chọn **VI** trên desktop hoặc **Menu** trên điện thoại để chuyển ngôn ngữ, bật chữ lớn hoặc giao diện tối. Dữ liệu gốc, một số giải thích nghiệp vụ và thông báo máy chủ giữ nguyên tiếng Việt. Chọn Tài khoản để đăng xuất hoặc xóa tài khoản.

## Kiểm thử và phát triển

Sau khi đã cài, dùng `STOP.bat` rồi `VERIFY.bat` để chạy bộ kiểm tra. Mở lại bằng `START.bat`. Nếu chạy thủ công, dùng cụm QA riêng, cổng CSDL 55433. Dừng bản chính đang chạy bằng STOP.bat trước. Playwright tạo và xóa dữ liệu kiểm thử. Không chạy trên môi trường chứa dữ liệu thật. Xem [quy trình đầy đủ](docs/DEPLOYMENT_GUIDE.md).

```powershell
$env:AEROLINK_QA = "1"
.\START.bat
.venv\Scripts\python -X utf8 scripts/smoke.py
.venv\Scripts\python -m pytest -q tests
.venv\Scripts\ruff check backend tests research scripts --exclude node_modules
.venv\Scripts\python -m pip check
Set-Location frontend
npm.cmd run lint
npm.cmd run typecheck
npx.cmd playwright install chromium
npm.cmd test
node visual.mjs
node visual-states.mjs
node measure.mjs
Set-Location ..
.\STOP.bat
Remove-Item Env:AEROLINK_QA
```

Ảnh QA đầy đủ nằm tại .runtime/competition-qa/screens, ảnh ghép tại docs/qa/competition. Để build riêng, dừng bản đang chạy bằng STOP.bat rồi chạy `npm.cmd run build --prefix frontend`. Để phát triển, sau khi dừng, chạy `powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/local.ps1 api` rồi `npm.cmd run dev --prefix frontend`. Dừng server dev bằng Ctrl+C trong đúng cửa sổ đã mở, sau đó dùng STOP.bat. Không chạy dev và production cùng cổng.

## Đóng gói đời cũ

Chạy `.venv\Scripts\python.exe scripts/package_source.py --competition` để tạo riêng AeroLink-Competition.zip. Chạy `python scripts/package_source.py` ở thư mục gốc để tạo lại AeroLink-Dong-Nai.zip và kiểm tra CRC. Giải nén, mở thư mục AeroLink rồi chạy START.bat. Gói có mã nguồn, khóa phiên bản, dữ liệu giả lập, tệp OCR, bản đồ, tài liệu và [ảnh kiểm tra](docs/qa/README.md). Mô hình, môi trường chạy, CSDL và mật khẩu PostgreSQL được thiết lập tại máy đích. Khi bổ sung dữ liệu mới, kiểm tra lại nội dung ZIP trước khi chia sẻ.

## Docker Compose tùy chọn

Máy cần Docker Engine đang chạy và hỗ trợ Linux containers. Dừng bản Windows trước. Chạy lần lượt tùy nhu cầu, mỗi lệnh ở thư mục gốc.

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/compose.ps1 config
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/compose.ps1 up
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/compose.ps1 down
```

Script tạo tệp .runtime/compose.env với mật khẩu ngẫu nhiên. Không xóa tệp nếu còn cần dùng volume. Compose gắn .models chỉ đọc, dùng LSA nếu máy chưa tải mô hình. Dữ liệu Compose độc lập với bản Windows. Cấu hình đã qua kiểm tra cú pháp. Chưa xác minh quá trình dựng container trên máy này.

## Xử lý sự cố

- Mở [kiểm tra sức khỏe](http://localhost:3000/api/health). Nếu lỗi, xem .runtime/api.err, .runtime/web.err, .runtime/pg.log. Nếu bị báo trùng cổng, dừng bản TerraWing cũ bằng STOP.bat. Không tắt ứng dụng khác.
- Nếu OCR kém, dùng ảnh sắc nét, thẳng và chữ rõ. Tệp giới hạn 5 MiB và PDF tối đa tám trang. Có thể dán văn bản thay thế.
- Nếu khôi phục dữ liệu, xem [DATABASE.md](DATABASE.md) trước. Không xóa .runtime như một cách xóa cache. Không đưa mật khẩu, CSDL hoặc log vào bản chia sẻ.

Xem [kiến trúc](ARCHITECTURE.md), [quyết định](DECISIONS.md), [API](API.md), [bảo mật](SECURITY.md), [nguồn](DATA_SOURCES.md), [nghiên cứu](RESEARCH.md), [thuật toán](ALGORITHMS.md), [tối ưu](OPTIMIZATION.md) và [thực nghiệm](EXPERIMENTS.md).
