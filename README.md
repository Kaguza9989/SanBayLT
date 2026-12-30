# AeroLink Đồng Nai

**Từ nhường đất đến cơ hội việc làm.** Nền tảng thử nghiệm hỗ trợ chuyển nghề và lập kế hoạch đào tạo cho đô thị sân bay Long Thành. Dự án sinh viên độc lập, chưa có đối tác vận hành hay dữ liệu việc làm thực địa. Mức lương, học phí, nhu cầu và hồ sơ trong bản trình diễn là giả lập.

[Trang chủ](http://localhost:3000) · [Trình diễn](http://localhost:3000/demo) · [Tra cứu nguồn](http://localhost:3000/sources) · [Hướng dẫn demo](DEMO_GUIDE.md) · [Tiến độ và kiểm thử](PROGRESS.md) · [Tài liệu đề tài](docs/README.md)

## Bản V3

Mở [/sources](http://localhost:3000/sources) để tra tin lịch sử, mô tả khóa học, [đường chuyển nghề](http://localhost:3000/sources#pathway) và [thực nghiệm](http://localhost:3000/sources#research). Tin tham khảo tách khỏi danh mục và bộ giải. Ở bước xác nhận, có thể từ chối một gợi ý để loại khỏi lần tính này. Đổi mô tả sẽ đặt lại các từ chối.

[Bàn giao](HANDOFF.md) · [Hồ sơ V3](docs/README.md) · [Kết quả](docs/VALIDATION_REPORT.md) · [Bộ khảo sát](docs/SURVEY_GUIDE.md) · [Kiểm thử](docs/qa/v3/README.md) · [Tự chấm V3](docs/COMPETITION_REVIEW_V3.md)

## Bản kiểm định dự thi trước V3

[Hồ sơ bàn giao](docs/README.md) · [Kịch bản 90 giây](docs/DEMO_SCRIPT.md) · [Kết quả và giới hạn](docs/EXPERIMENT_RESULTS.md) · [Bản nháp PDF](docs/HO_SO_NHAP.pdf) · [Đối chiếu thể lệ và bài giới thiệu nháp](docs/COMPETITION_REVIEW.md) · [Biên bản kiểm thử](docs/qa/competition/README.md)

Mở /demo để xem nghề xếp theo điểm và đối chiếu hai phương án cùng ngân sách. Ở /career, hồ sơ nông nghiệp thông thường vẫn có nghề mục tiêu để minh họa lựa chọn chủ động. Hồ sơ thi cần đội bổ sung thông tin và chuyển sang mẫu Ban Tổ chức.

## Mở trên máy đã cài

1. Nhấp đúp **START.bat** trong thư mục dự án. Đợi dòng AeroLink ready. Mở [http://localhost:3000](http://localhost:3000). Cổng API 8100, PostgreSQL 55432. Tất cả chỉ nhận kết nối cục bộ.
2. Chọn **Xem demo** để dùng dữ liệu độc lập. Nếu muốn thay đổi và lưu dữ liệu qua các vai trò, chọn **Đăng nhập**, sau đó chọn vai trò mẫu hoặc đăng ký mới.
3. Nhấp đúp **STOP.bat** khi kết thúc. Lệnh chỉ dừng tiến trình đã ghi nhận cùng thời điểm khởi tạo và cụm PostgreSQL riêng. Không xóa dữ liệu. Sau khi sửa mã hãy dừng rồi khởi động lại.

## Cài trên máy Windows x64 khác

Cần quyền ghi trong thư mục cục bộ, Internet cho lần chuẩn bị, [Python 3.12 x64](https://www.python.org/downloads/windows/) có venv và pip, [Node.js](https://nodejs.org/en/download) kèm npm, Windows PowerShell 5.1. Môi trường đã chạy gồm Python 3.12.10, Node 26.7.0 và npm 11.19.0. Khi cài Python hãy chọn thêm vào PATH. Các thư viện native có thể yêu cầu [Visual C++ Redistributable x64](https://learn.microsoft.com/en-us/cpp/windows/latest-supported-vc-redist).

- Sao chép mã nguồn, tệp khóa, ảnh và thư mục backend/tessdata. Bỏ qua .runtime, .venv, node_modules, .next, log, CSDL, .env và tệp tạm. Có thể mang theo .models nếu điều kiện phân phối cho phép.
- Chọn thư mục ngắn như C:\SanBayLT. Kiểm tra bằng `python --version`, `node --version` và `npm.cmd --version`. Chạy START.bat bằng tài khoản người dùng bình thường.
- Lần đầu, script cài nhị phân PostgreSQL và tạo cụm riêng có mật khẩu sinh tại máy, tạo .venv, cài gói Python, tải và kiểm tra mô hình MiniLM, cài frontend bằng npm ci và chạy next build. Không cài PostgreSQL thành dịch vụ hệ thống. Có thể mất vài phút.
- Nếu máy không tải được mô hình, ứng dụng dùng LSA sau khi đã cài đủ thư viện. Để khôi phục MiniLM, chạy `.venv\Scripts\python -m backend.fetch_model` tại gốc dự án khi có Internet, sau đó STOP.bat và START.bat.
- Sau khi chuẩn bị xong, có thể ngắt Internet. Mở /demo trên cùng máy khi ba tiến trình còn chạy. Font, ảnh, dữ liệu bản đồ và OCR đều ở máy. Cài PWA từ chức năng cài ứng dụng của Chrome hoặc Edge nếu trình duyệt cung cấp. Khi máy chủ dừng, PWA chỉ hiển thị trang hướng dẫn kết nối lại.

## Tài khoản mẫu

Mật khẩu chung **AeroLink!2026**. Chỉ dùng cho demo cục bộ. Dữ liệu thay đổi trong các tài khoản này có thể được người khác trên cùng máy nhìn thấy.

| Vai trò | Email | Cách thử |
|---|---|---|
| Người lao động | worker@aerolink.test | Phân tích kỹ năng, chọn nghề, đánh dấu học xong, lưu hồ sơ. |
| Sinh viên | student@aerolink.test | Nhập CV mẫu PDF hoặc DOCX, sửa thông tin và đối chiếu chứng chỉ. |
| Doanh nghiệp | employer@aerolink.test | Lập tin hoặc thực tập, cập nhật số đã tuyển, đặt lớp với trường. |
| Nhà trường | school@aerolink.test | Nhận đơn, tạo chương trình, cập nhật số học viên, tốt nghiệp và có việc. |
| Quản lý | admin@aerolink.test | Lọc, xuất báo cáo, mở mục Quản lý để xác minh tổ chức, chạy mô phỏng. |

## Cách sử dụng

- **Tư vấn AI** tại /career cho phép dùng không cần CV. Chọn kỹ năng đúng với kinh nghiệm. Mở mục mục tiêu để nhập ngân sách, lịch, chứng chỉ và nghề. Dùng **Xem nghề và lộ trình** để xem căn cứ. Chọn nghề bên trái hoặc vuốt ngang ở màn hình nhỏ. Chọn phương án học, phóng to, kéo, chọn nút trên đồ thị. **In / Lưu PDF** mở hộp thoại in, chọn đích Lưu dưới dạng PDF. Chỉ đánh dấu môn học thật sự đã hoàn thành. Dùng Lưu hồ sơ sau khi thay đổi.
- **Việc làm** tại /jobs và /map lọc theo nhóm ngành, học vấn, kỹ năng, mức lương và bán kính. Mở bộ lọc nâng cao trên màn hình nhỏ. Điều chỉnh lớp bản đồ, nhấp điểm để xem đơn vị, chọn nghề để tạo lộ trình. Chi phí di chuyển ước tính bằng quãng đường thẳng nhân 1,3 và 1.500 đồng/km. Hệ số là giả định. Xem chương trình tại /courses.
- **AeroShield** tại /shield nhận văn bản, URL, PDF, JPEG, PNG. Đọc lại phần OCR trước khi kiểm tra. Không truy cập URL người dùng nhập. Xem phần đánh dấu và nguồn đối chiếu. Kết quả thiếu bằng chứng cần xác minh ngoài hệ thống.
- **Cổng tổ chức** tại /workspace dành cho nhà trường, doanh nghiệp và quản lý. Tài khoản tổ chức mới bổ sung hồ sơ trước khi quản lý xét duyệt. Mở các trình duyệt hoặc cửa sổ riêng tư khác nhau để trình bày nhiều vai trò đồng thời. Dùng Làm mới sau khi bên khác cập nhật.
- **Phân tích nhân lực** tại /dashboard phục vụ tổ chức được duyệt và quản lý. Lọc theo ngày đăng, khu vực, học vấn, nghề và lĩnh vực. Xuất báo cáo từ phần hiệu quả chương trình. **Mô phỏng** tại /simulation có thể chỉnh ngân sách, học phí, quy mô, nhu cầu, lịch và sức chứa. Xem [quy tắc và giả định](SIMULATION.md).
- Chọn **VI** trên desktop hoặc **Menu** trên điện thoại để chuyển ngôn ngữ, bật chữ lớn hoặc giao diện tối. Dữ liệu gốc, một số giải thích nghiệp vụ và thông báo máy chủ giữ nguyên tiếng Việt. Chọn Tài khoản để đăng xuất hoặc xóa tài khoản.

## Kiểm thử và phát triển

Dùng cụm QA riêng, cổng CSDL 55433. Dừng bản chính đang chạy bằng STOP.bat trước. Playwright tạo và xóa dữ liệu kiểm thử. Không chạy trên môi trường chứa dữ liệu thật. Xem [quy trình đầy đủ](docs/DEPLOYMENT_GUIDE.md).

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

## Bàn giao mã nguồn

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

- Mở [kiểm tra sức khỏe](http://localhost:3000/api/health). Nếu lỗi, xem .runtime/api.err, .runtime/web.err, .runtime/pg.log. Nếu bị báo trùng cổng, dừng bản AeroLink cũ bằng STOP.bat. Không tắt ứng dụng khác.
- Nếu OCR kém, dùng ảnh sắc nét, thẳng và chữ rõ. Tệp giới hạn 5 MiB và PDF tối đa tám trang. Có thể dán văn bản thay thế.
- Nếu khôi phục dữ liệu, xem [DATABASE.md](DATABASE.md) trước. Không xóa .runtime như một cách xóa cache. Không đưa mật khẩu, CSDL hoặc log vào bản chia sẻ.

Xem [kiến trúc](ARCHITECTURE.md), [quyết định](DECISIONS.md), [API](API.md), [bảo mật](SECURITY.md), [nguồn](DATA_SOURCES.md), [nghiên cứu](RESEARCH.md), [thuật toán](ALGORITHMS.md), [tối ưu](OPTIMIZATION.md) và [thực nghiệm](EXPERIMENTS.md).
