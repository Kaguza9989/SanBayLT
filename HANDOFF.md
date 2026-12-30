# Bàn giao AeroLink Đồng Nai · V3

Mục tiêu của DNTU AIRSHIFT (tên dự kiến) là chứng minh một đường chuyển nghề có thể tra cứu ở Đồng Nai và so sánh cách phân bổ suất học theo thể lệ sơ khảo. Đọc từ mốc cuối để tiếp quản, tra lệnh trong [README](README.md). Chỉ làm trong C:\SanBayLT, giữ .runtime, .models và thay đổi chưa commit. Không đẩy mã, triển khai hoặc nộp bài khi chưa có yêu cầu mới.

## Trạng thái bàn giao

**Bản chính đang chạy** tại [demo](http://localhost:3000/demo) và [minh chứng](http://localhost:3000/sources#research). Đã xong phần cục bộ, không có tác vụ nền đang chỉnh mã. Thay đổi V3 chưa commit trên main. Đừng ghi đè bằng df77e3f, dùng git status --short và git diff trước khi sửa. Xem [toàn bộ hồ sơ](docs/README.md) và [các giới hạn](docs/LIMITATIONS.md).

### Tiếp quản

1. Đọc AGENTS.md, README, PROGRESS, CONTRACT, API, frontend/AGENTS.md và tài liệu Next.js cục bộ. Sao lưu cả tệp mới chưa theo dõi. Bản trước V3 nằm ở .runtime/v3/before.zip. Bản giao mới ở AeroLink-V3.zip. Giữ .runtime/pgdata, .runtime/pgpass và .models.
2. Trước 04/01, ưu tiên xin xác nhận DN01 và DT01, lấy mẫu nộp chính thức và ghi nhận đóng góp thật. [Phiếu khảo sát](docs/SURVEY_GUIDE.md) chưa có dữ liệu. Chỉ nhập bản sao ở .runtime/field sau khi có đồng ý. Chưa đưa ra kết luận thực địa.
3. Nếu điều chỉnh thuật toán, tạo tập giữ riêng tiếp theo. Đọc [phương pháp](docs/RESEARCH_METHODOLOGY.md) trước khi chạy, giữ lại kết quả cũ, dựng lại JSON giao diện và kiểm tra số trong báo cáo. Không thay đổi nhãn để tăng điểm.
4. .\STOP.bat trước khi sửa build. Theo [lệnh QA](README.md) với AEROLINK_QA=1 cho cả START và STOP, AEROLINK_V3=1 khi chụp ảnh. Gỡ biến QA trước khi mở bản chính. Chi tiết lệnh và kết quả theo từng giai đoạn bên dưới.

### Giai đoạn 0

30/12/2026 · V3 tiếp quản main df77e3f, git status sạch, diff và staged rỗng. Đã kiểm tra CRC bản sao .runtime/v3/before.zip tạo bằng git archive HEAD. Không có sửa dở. API chính trả ok trước khi dừng bằng STOP.bat. Đã đọc hợp đồng và rà soát tài liệu, giữ nguyên kho mô phỏng.

Đang đối chứng bản gốc trên QA 55433. Tiếp theo kiểm tra dữ liệu địa phương, tình huống xếp hạng mới và thí điểm. Chưa có dữ liệu người tham gia.

### Giai đoạn 1

Mốc trước sửa · .venv\Scripts\python.exe -m pytest -q tests đạt 66/66 (14,72 s). START.bat với AEROLINK_QA=1 và npm.cmd test --prefix frontend đạt 26/26 (1,1 phút), gồm demo, offline và các vai trò. Log .runtime/v3/base-*.txt. 276 ảnh là của lượt trước. Chưa có bằng chứng để sửa điểm 48/70.

Tiếp theo tách nguồn nghề thật khỏi danh mục mô phỏng.

### Giai đoạn 2

frontend/lib/dongnai.json và frontend/app/sources có 6 tin lịch sử (2 tin hết hạn rõ ràng), 2 chương trình đã đọc, 1 thông báo ACV chưa đọc được toàn văn. docs/REAL_DATA_SOURCES.md lưu phạm vi từng nguồn. Không có xác nhận đang tuyển hoặc mở lớp.

Tiếp theo kiểm tra suy luận phủ định, quyết định từ chối và chạy đối chứng mở rộng. Chưa build giao diện mới.

### Giai đoạn 3

backend/intelligence.py, contracts.py, main.py và frontend/components/career.tsx bổ sung từ viết tắt, phủ định, từ chối và hoàn tác. research/validate_v3.py (MiniLM) ghi nhận 7 → 14/16 ca trích kỹ năng giữ riêng đạt điều kiện, trượt đếm thùng và ecxel. 24 hồ sơ mới có NDCG@3 kết hợp 0,97445 so với TF-IDF 0,97111. Không dùng để suy rộng. research/policy_v3.py khớp 34/34 lượt cũ ngoài thời gian, thêm 165 cặp (69 tăng, 96 hòa), 2 FEASIBLE. research/evidence.py tạo JSON tổng hợp.

Tiếp theo nối nguồn vào kết quả tư vấn, minh chứng và thí điểm. Chưa kiểm thử cuối.

### Giai đoạn 4

frontend/app/sources/research.tsx và research.module.css nối ca nông nghiệp, kho vận và khóa học với nguồn. Biểu đồ, dự toán và thí điểm nằm trên /sources, liên kết từ J01/J06/J20. npm.cmd run build --prefix frontend tạo 14/14. Đang chạy frontend/tests/evidence.spec.ts và bộ cũ, QA 55433.

Tiếp theo tạo bộ phiếu, CSV trắng và công cụ tổng hợp tách khỏi nguồn web.

### Giai đoạn 5

docs/PHIEU_KHAO_SAT.pdf gồm 3 nhóm và tờ ghi tác vụ. docs/SURVEY_GUIDE.md, docs/KHAO_SAT.csv, scripts/survey_forms.py, scripts/survey.py chuẩn bị nhập. Chạy scripts/survey.py trên mẫu xác nhận trống, tỷ lệ và trung vị chưa xác định. Không có phiếu thật hoặc người giả.

Tiếp theo hoàn thiện báo cáo và thuyết minh. Đang chạy lại QA sau lỗi tìm ô trước khi trang tải xong.

### Giai đoạn 6

Đã cập nhật docs/README.md, THUYET_MINH, AI_USAGE_DISCLOSURE, các biên bản cũ, bổ sung REAL_DATA_SOURCES, RESEARCH_METHODOLOGY, VALIDATION_REPORT, SOCIAL_IMPACT, PILOT_PLAN, SURVEY_GUIDE, INNOVATION_ANALYSIS, LIMITATIONS, COMPETITION_REVIEW_V3. scripts/competition_brief.py dựng docs/HO_SO_NHAP.pdf 7 trang A4. Kiểm tra kích thước, chữ và ảnh kết xuất cả hai PDF. Chưa có mẫu chính thức đi kèm.

Tiếp theo đóng gói riêng V3 và chốt trạng thái. Chưa gửi hồ sơ.

### Giai đoạn 7

Kết thúc V3 ngày 30/12/2026. Xem [biên bản QA](docs/qa/v3/README.md). npm.cmd run lint, typecheck, build trong frontend đạt. .venv\Scripts\python.exe -m pytest -q tests đạt 76/76 (21,50 s), Ruff và scripts/smoke.py đạt. npm.cmd test --prefix frontend đạt 30/30 (1,1 phút) sau hai lượt 28/30 do bộ chọn khớp cả HTML tạm ẩn. Đã chạy visual.mjs và visual-states.mjs, không phát hiện tràn ngang toàn trang ở 276 ảnh, xem ảnh hai chế độ và 8 ảnh bổ sung. Kiểm tra offline bằng chặn mạng ngoài ở trình duyệt, không ngắt mạng máy. Không thử trên điện thoại thật. Đã STOP.bat QA, mở lại START.bat bản chính. Health ok, /demo và /sources trả HTTP 200, chỉ loopback 3000/8100/55432. Giữ nguyên dữ liệu và khóa chính. Không commit, push hay deploy.

[Tự chấm](docs/COMPETITION_REVIEW_V3.md) 48 → 50/70. Nhóm cần kiểm chứng thực địa, đối chiếu với trường và doanh nghiệp, xác nhận tác giả và mẫu hồ sơ, chưa xác minh tương tác. scripts/package_source.py --v3 tạo riêng AeroLink-V3.zip, 299 tệp. Không dùng gói phiên trước để trình bày V3.

## Đối soát khi tiếp quản Prompt 3 · 30/12/2026

### Tiếp nhận và bảo toàn bản V3

Đã đọc các mốc 0–7, kiểm tra Git trên main tại df77e3f. Có 28 tệp sửa, 67 tệp chưa theo dõi, vùng chờ commit trống. Kiểm tra CRC và so từng byte cho thấy 299/299 tệp của AeroLink-V3.zip trùng với toàn bộ mã, tài liệu và tệp mới thuộc dự án trước khi thêm nhật ký này. Bản sao lưu gồm cả thay đổi chưa commit ở .runtime/v3-review-20261230-225408/initial.zip. Bản ZIP gốc được giữ nguyên. Không có giai đoạn phát triển nào dang dở trong nhật ký. Việc còn lại trong phạm vi máy là kiểm tra căn cứ công khai còn thiếu và đối soát bản giao độc lập. Không đổi thuật toán, nhãn, bộ mô phỏng hoặc số liệu.

### Kiểm tra các nguồn còn bỏ ngỏ

Đã kiểm tra thêm [bản tin tháng 12 của Trung tâm Dịch vụ việc làm](https://vieclamdongnai.gov.vn/tu-van/tong-hop-tuyen-dung-thang-12-2026-tu-03-12-2026-15-12-2026-21725.html). Mục Optima ghi các vị trí khác, chưa xác nhận tin kho – xe nâng DN01 còn mở hay đã đóng. Trang [DT01 của LILAMA 2](https://dtec.lilama2.edu.vn/san-pham/co-khi-dong-luc/van-hanh-xe-nang-23.html) vẫn chưa cho phép chốt phí, lịch hoặc chứng chỉ. Hai đường dẫn của ACV trả thông báo chặn, giữ CX01 chưa xác minh. Không tự chuyển tin thành đang tuyển.

Chưa tìm được mẫu hồ sơ và liên kết đăng ký chính thức trong tài liệu đã nhận hoặc kết quả công khai theo tên cuộc thi và số kế hoạch. Trang 2 và 10 [thể lệ](https://drive.google.com/file/d/1fCugWOi2jqw5GgoNaG4IJDy_9pGXrUBA/view) giao việc cung cấp mẫu cho Ban Tổ chức. Giữ bản thảo 7 trang và điểm tự chấm 50/70. Chưa có bằng chứng mới từ người tham gia, cơ sở đào tạo hoặc doanh nghiệp. Không gửi thông tin ra ngoài.

### Kiểm thử và kết thúc đối soát

- Thử từ bản giải nén riêng tại .runtime/v3-review-20261230-225408/AeroLink. npm.cmd ci --offline lấy gói từ bộ nhớ đệm trên cùng máy. Dùng Python trong .venv của AeroLink và bản sao MiniLM cục bộ. Không phải phép thử cài mới trên máy khác. npm cảnh báo phiên bản ESLint 9.39.5 trong tệp khóa đã ngừng hỗ trợ. Giữ phiên bản để kiểm tra đúng gói V3.
- npm.cmd run build --prefix frontend đạt 14/14, npm.cmd run lint --prefix frontend và npm.cmd run typecheck --prefix frontend đạt. python -m pytest -q tests đạt 76/76 trong 18,25 giây. Ruff và pip check đạt. Playwright từ thư mục đối soát chạy node.exe AeroLink/frontend/node_modules/@playwright/test/cli.js test --config=package.config.ts đạt 30/30 trong 1,2 phút, gồm demo và chặn đường mạng ngoài. Cấu hình kiểm thử riêng dùng SQLite tạm, web 3100 và API 8200. Cụm PostgreSQL thử 55433 chỉ được khởi động và dừng bằng STOP.bat ở bản giải nén. Kết quả trên PostgreSQL của mốc 7 giữ riêng. Không ghi vào CSDL chính.
- Đã đối chiếu đủ 9 thẻ nguồn và URL hiển thị với JSON trên Chromium 390 px tối và 1366 px sáng, kiểm tra trực quan DN05 và DT01. Từ kết quả đã lưu, kiểm độc lập 96 dòng xếp hạng, điều kiện của 16 câu trước và sau, 660 dòng phân bổ thuộc 165 cấu hình, các chỉ số trên trang 6 PDF, khổ A4 của hai PDF và 428 liên kết nội bộ Markdown trong ZIP. Không phát hiện chênh lệch. Không sinh lại số nghiên cứu hoặc điền khảo sát.
- Log và công cụ kiểm tra cục bộ trong .runtime/v3-review-20261230-225408 gồm production.txt, eslint.txt, types.txt, py.txt, package-browser.txt, package.config.ts, screen.mjs, light.png, dark.png, audit.py và consistency.txt. Kiểm tra cuối chỉ còn các cổng chính 3000, 8100, 55432 trên 127.0.0.1. Health trả ok, /demo và /sources trả 200.

**Kết luận tiếp quản** · Phần kỹ thuật của Prompt 3 đã hoàn tất. Không có lỗi tồn đọng cần sửa trong lần kiểm này. Chỉ nối thêm nhật ký HANDOFF.md và PROGRESS.md, giữ bản ZIP gốc 299 tệp không chứa nhật ký bổ sung. Phiên sau bắt đầu ở [việc cần đội làm](docs/COMPETITION_REVIEW_V3.md), chỉ cập nhật khi có mẫu Ban Tổ chức, xác nhận của đơn vị, khai báo đóng góp hoặc dữ liệu có đồng ý. Chưa gửi yêu cầu xác nhận, đăng bài, nộp hồ sơ, commit, push hoặc triển khai.

## Chuyển động giao diện AeroLink · 30/12/2026

### Giai đoạn 1 · Chọn skill
Đã đối chiếu trạng thái main, giữ các thay đổi và nhật ký đối soát V3. Bản sao trước khi làm giao diện ở `.runtime/motion-check/before.zip`. Đã cài 7 skill giới hạn trong `.agents/skills` kèm giấy phép MIT. Năm skill từ iart-ai/web-animation-skills ở 4aeef54 gồm micro-interaction, svg-animation, page-transition-animation, accessible-animation và 60fps-animation. Hai skill từ C-Jeril/framer-motion-skills ở 837d726 gồm framer-motion-layout và framer-motion-react. Dùng Framer Motion đã có và CSS của Next.js. Chưa thay đổi thư viện, dữ liệu hay bản ZIP V3.

### Giai đoạn 2 · Trang chủ và điều hướng
Giữ nguyên terminal.webp, bổ sung cung SVG trang trí và điểm sáng dừng sau một lượt. Các phần chữ, thẻ khám phá, nút hành động, thanh điều hướng, trang nội dung và hộp thoại có chuyển động ngắn. Giữ nguyên trạng thái của Next.js và Radix. Kiểu mặc định hiển thị đầy đủ. Dùng truy vấn hệ thống để bỏ chuyển động, kể cả cuộn mượt của dải thẻ. git diff --check trong frontend đạt. Tiếp theo là kịch bản demo, minh chứng và kiểm thử cục bộ.

### Giai đoạn 3 · Demo và minh chứng
Đã nối hiệu ứng đổi kịch bản A–D, tiến độ và tiêu đề demo. Dùng chung hook useReveal cho thẻ trang chủ và thanh biểu đồ ở /sources. Chỉ chuyển động phần hiển thị, giữ nguyên giá trị và nhãn, không chặn lấy nét hay nhập liệu. Typecheck và lint đạt. Pytest 76/76 trong 14,18 giây, Ruff và pip check đạt. Đang chuyển từ bản chính sang bản QA để kiểm tra production build, Playwright và khung hình.

### Mở rộng bộ skill web · 30/12/2026
Đã giữ nguyên 7 skill ban đầu và bổ sung 29 skill từ 9 kho GitHub vào .agents/skills. Kiểm tra 156 tệp theo Git blob tại các commit đã chọn, chỉ lấy tài liệu, metadata và giấy phép. Đã sửa dấu nháy trong mô tả YAML của framer-motion-core. Cả 36 skill đọc được. Không đổi phụ thuộc npm. Bản sao trước bước này nằm tại .runtime/web-skills-2305/before.zip. Tiếp theo kiểm tra riêng phản hồi khi chọn điểm việc làm trên bản đồ.

### Chuyển động bản đồ việc làm · 30/12/2026
Đã thêm vòng sáng quanh điểm chọn và hiệu ứng mở hộp thông tin ở /map. Lớp trang trí không nhận chuột hay bàn phím, không lặp lại khi dựng lại lớp cùng lựa chọn. Đã sửa trường hợp Leaflet giữ hộp cũ thêm 200 ms khi chuyển việc bằng phím Enter. Kiểm thử map-motion.spec.ts đã đạt sau sửa. Danh mục và phiên bản skill tại [.agents/WEB_SKILLS.md](.agents/WEB_SKILLS.md). Đang kiểm tra thêm trên bản sao đồng bộ với các thay đổi trang chủ mới nhất.

### Giai đoạn 4 · Hiệu chỉnh theo ảnh và kiểm thử chuyển động

Đã nâng nét SVG ra trước lớp phủ tối, giữ đủ khoảng trời trên màn hình rộng thấp và chỉnh thời điểm áp dụng giao diện lưu sẵn. Ghi khung hình Chromium trước và sau cho thấy hết hiện tượng nền sáng thoáng qua và thẻ biến mất rồi xuất hiện lại khi React tiếp quản. Đã thêm frontend/tests/motion.spec.ts kiểm tra khung SVG, giảm chuyển động trên điện thoại, bàn phím, demo và độ dài thanh minh chứng. Ảnh và log riêng dưới .runtime/motion-check. Đã kiểm tra 276 ảnh ở hai chế độ và chụp theo thời điểm, giữ nguyên docs/qa/v3.

Trong lúc làm, main và origin/main được cập nhật tới 95c7f36, một phiên khác bổ sung 29 skill và phản hồi ở /map. Đã giữ các thay đổi này. Lần chạy đầu bài bản đồ cũng gặp hai popup Leaflet. Đã dựng lại sau khi có bản sửa fadeAnimation và đang chạy toàn bộ test trên QA 55433. Dùng Windows PowerShell với đường dẫn module của chính nó để chạy START.bat từ pwsh khi tiến trình con chưa tìm được Get-FileHash. Không đổi thiết lập máy.

### Hoàn tất kiểm thử skill và bản đồ · 30/12/2026
Bản sao Preview đã qua build, lint, typecheck, pytest 76/76, Playwright 34/34 và kiểm tra bổ sung nhóm chuyển động 5/5 gồm một bài mới. Đã xem ảnh hai chế độ màu và video chuyển động. Xem PROGRESS.md và .agents/WEB_SKILLS.md. Video và gói skill riêng ở .runtime/web-skills-2305. Không đổi thư viện, PostgreSQL, khóa, gói V3 hoặc dịch vụ chính. Chưa commit hoặc đẩy các thay đổi giao diện và skill.
