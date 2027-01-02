# Bàn giao TerraWing Đồng Nai · V11 Production Release · 02/01/2027

DNTU SKYROOTS · [Báo cáo phát hành V11](docs/qa/v11/RELEASE_REPORT.md) · [Quay lui V11](docs/qa/v11/ROLLBACK_GUIDE.md) · [Bàn giao chi tiết V11](docs/qa/v11/HANDOFF.md) · [Nhật ký V11](docs/qa/v11/PROGRESS.md) · [Bộ hồ sơ thi](COMPETITION_FINAL/HANDOFF.md).

Bản **TerraWing Đồng Nai V11** (`tw10.1-c320a1bcddc2a952`, commit mã `d54bb5f`, Web `dpl_Fd92S3wKFsauBAAhg7dthuqcwiXf`, API `dpl_J6qUi8tHrpMXitX1ZknikSic48Hy`) đang phục vụ công khai tại [Trang chủ](https://aerolink-dntu.vercel.app) và [Demo 7 cảnh](https://aerolink-dntu.vercel.app/demo), bảo toàn 100% hoạt ảnh máy bay (`42/42` ma trận `.jet`), tách hoàn toàn khỏi dữ liệu, tài khoản và tải tệp cục bộ. Đã kiểm chứng trên QA `55433` (`203/203 pytest`, `91/91 Playwright`), staging `3100/8110` (`390/390` ảnh sáng/tối), Vercel Preview, Vercel Production ẩn danh mới (`861` HTTP 200) và phiên nâng cấp từ người dùng V10.1 cũ. Mốc quay lui V10.1 (`dpl_GZYfFb65P4fHfkgQGCdApRPtvNEj` / `dpl_BiAbf5XW7FNMDm8MYdFgyazVt7tF`) được ghi tại [ROLLBACK_GUIDE.md](docs/qa/v11/ROLLBACK_GUIDE.md). Dự phòng ngoại tuyến bằng `START.bat` rồi mở `http://localhost:3000/demo` (dừng bằng `STOP.bat`, giữ nguyên `.runtime/pgdata`). Nội dung dưới đây là lịch sử các phiên trước.

---

# Bàn giao TerraWing Đồng Nai · V10.1 Official Preliminary Release · 01/01/2027

DNTU SKYROOTS · [Bàn giao chi tiết V10.1](docs/qa/v10-preliminary/HANDOFF.md) · [Báo cáo phát hành](docs/qa/v10-preliminary/RELEASE_REPORT.md) · [Quay lui](docs/qa/v10-preliminary/ROLLBACK_GUIDE.md) · [Nghiệm thu](docs/qa/v10-preliminary/ACCEPTANCE.md) · [Nhật ký](docs/qa/v10-preliminary/PROGRESS.md) · [Bộ hồ sơ thi](COMPETITION_FINAL/HANDOFF.md).

Bản sơ khảo chính thức **V10.1** (`tw10.1-dc6cecf4e775a55e`, Web `dpl_GZYfFb65P4fHfkgQGCdApRPtvNEj`, API `dpl_BiAbf5XW7FNMDm8MYdFgyazVt7tF`) đã phục vụ công khai tại [Trang chủ](https://aerolink-dntu.vercel.app) và [Demo 7 cảnh](https://aerolink-dntu.vercel.app/demo), tách hoàn toàn khỏi dữ liệu, tài khoản và tải tệp cục bộ (`vercel.json` gốc kho chặn tự deploy toàn kho). Đã kiểm chứng trên QA `55433` (`203/203 pytest`, `77/77 Playwright`), staging `3100/8110`, Vercel Preview, Vercel Production ẩn danh mới và phiên nâng cấp từ người dùng V6 cũ. Dự phòng ngoại tuyến bằng `START.bat` rồi mở `http://localhost:3000/demo` (tắt bằng `STOP.bat`, giữ nguyên `.runtime/pgdata`). Nội dung dưới đây là lịch sử các phiên trước.

---

# Bàn giao TerraWing Đồng Nai · V6 · 31/12/2026

DNTU SKYROOTS · [Bàn giao](docs/qa/v6/HANDOFF.md) · [Nhật ký phát hành](docs/qa/v6/PROGRESS.md) · [Kiểm tra](docs/qa/v6/PRODUCTION_TESTS.md) · [Khôi phục](docs/qa/v6/ROLLBACK_GUIDE.md).

Bản public tách khỏi dữ liệu, tài khoản và tải tệp cục bộ. Đã kiểm tra trên QA 55433 và staging 3100/8110. [Trang chủ](https://aerolink-dntu.vercel.app) và [demo](https://aerolink-dntu.vercel.app/demo) đã được kiểm tra không đăng nhập. Dự phòng bằng START.bat rồi mở http://localhost:3000/demo. Nội dung dưới đây là lịch sử của các phiên trước.

---

# Bàn giao TerraWing Đồng Nai · V5

**V5 · Kiểm định khoa học và mức sẵn sàng dự thi · 31/12/2026** · DNTU SKYROOTS. [Bàn giao và chỉ mục 15 báo cáo](docs/qa/v5/HANDOFF.md) · [Kết luận](docs/qa/v5/SCIENTIFIC_VALIDATION.md) · [Kiểm thử](docs/qa/v5/FINAL_TEST_REPORT.md) · [Thể lệ](docs/qa/v5/COMPETITION_COMPLIANCE.md).

- [Website](http://localhost:3000) · [Demo](http://localhost:3000/demo) · [ShiftWay](http://localhost:3000/shiftway). Dùng START.bat, STOP.bat, sau khi dừng dùng VERIFY.bat để tự kiểm. Bản chính khởi động lại, PostgreSQL 55432 tự phục hồi lúc 10:50:08. Sáu GET đạt lúc 10:51. Giữ DB và khóa. Không commit, push hay triển khai.
- V5 giữ bố cục V4.6, sửa AI và đọc CV, điều kiện chuyển tuyến, lịch bận và nghỉ, xử lý không học, lương chưa biết, lưu tạm hồ sơ và nguồn lịch sử. [Nhật ký và sao lưu](docs/qa/v5/PROGRESS.md). VERIFY đạt Ruff, 146 pytest, lint, build 16/16, TypeScript, smoke, 49 Playwright. 20 ảnh sáng/tối. Staging cục bộ đạt. [Cảnh báo Pillow](docs/qa/v5/SECURITY_REVIEW.md) còn mở.
- [Thực nghiệm](docs/qa/v5/EXPERIMENT_RESULTS.md) tại 500 hồ sơ mô phỏng, lịch phối hợp tăng trung bình 41,33 suất so với gốc. Không chứng minh thêm việc làm. CP-SAT hòa ưu tiên gói rẻ về số suất ở 510/510 cặp. [Cần rà công bằng](docs/qa/v5/SENSITIVITY_ANALYSIS.md). Không có nhãn độc lập, khảo sát cư dân hoặc bằng chứng triển khai thực địa. Chưa xác nhận mẫu và URL nộp.

## Lịch sử trước V5

<!-- end-v5 -->

**31/12/2026 · Mốc trước là TerraWing Đồng Nai V4.5 của DNTU SKYROOTS.** [Mở demo](http://localhost:3000/demo) · [Bàn giao và khôi phục](docs/qa/v4.5/HANDOFF.md) · [Kiểm thử](docs/qa/v4.5/README.md) · [Học và tự kiểm chứng](docs/learning/README.md) · [Bộ dự thi](docs/competition/README.md).

## 09:35 ngày 31/12/2026 · Đã tiếp tục sau gián đoạn

Phần mềm do một thành viên phụ trách với AI coding agent. Cây làm việc trên nhánh main chứa cả V4 và V4.5 chưa commit, HEAD 909426a. Đã lưu bản thay đổi trước nâng cấp và khi tiếp quản ở .runtime/v45. Giữ cụm PostgreSQL và khóa hiện hữu. Không khôi phục ZIP cũ đè lên thư mục này.

- Từ V4 đã đồng bộ thương hiệu hiển thị, giữ định danh kỹ thuật. Nối tư vấn và so kỹ năng trước/sau → chi phí, ba kịch bản thu nhập → ShiftWay kiểm cả chiều về → Policy Lab → Passport. Có [demo 90 giây](http://localhost:3000/demo), [sổ minh chứng](http://localhost:3000/sources#proof), [hồ sơ thực địa](docs/field/README.md) và [ba PDF](output/pdf).
- [Thực nghiệm](docs/competition/THUC_NGHIEM.md) trên 30 bộ hồ sơ mô phỏng, mỗi bộ 120 người. Tái tính khớp 8 trường của 360 dòng. Giữ quỹ 68 triệu đồng, số suất CP-SAT trung bình từ 30,70 lên 36 khi phối hợp lịch. Bằng cách ưu tiên gói rẻ về số suất ở mọi cặp. Chưa tính chi phí dời lịch. Chưa có xác nhận từ thực địa hoặc nhãn độc lập.
- Sau sửa selector chuyển động ở trang tư vấn, Ruff, ESLint, TypeScript, build 16/16, smoke, 96 pytest và 43 Playwright đạt. PostgreSQL QA 55433 tự phục hồi sau gián đoạn. [Bộ ảnh hai chế độ màu](docs/qa/v4.5/compare.html) có 176 trạng thái tại 8 cỡ. Lighthouse di động trang tư vấn trung vị 89, dưới mục tiêu 90. Chưa thử trên điện thoại thật.
- Bản staging giới hạn đã qua kiểm tra cục bộ. Đã dừng staging, QA và chạy lại START.bat. [Kiểm tra bản chính chỉ đọc](docs/qa/v4.5/logs/health.txt) đạt 6/6. Dùng STOP.bat để dừng, VERIFY.bat để kiểm riêng sau khi dừng, START.bat để mở lại. Xem [khôi phục demo](docs/learning/07_HUONG_DAN_DEMO.md).
- Tiếp theo cần xác nhận mẫu, đường nộp, quy tắc tương tác và đóng góp thực tế theo [checklist](docs/competition/V4.5_COMPLIANCE.md). Bản public chưa được xác minh trên hạ tầng thật. Không commit, push, triển khai, đăng bài hay gửi hồ sơ.

## Lưu trữ các mốc AeroLink V3 và V4

**31/12/2026 · Mốc cũ V4.** [Mở demo](http://localhost:3000/demo) · [Bàn giao và kiểm thử](docs/qa/v4/README.md) · [Đối chiếu](docs/qa/v4/compare.html). Xem các mốc V4 cuối tệp. Phần V3 dưới đây là lịch sử.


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

### Giai đoạn 5 · Kết thúc kiểm tra chuyển động trên bản chính

Đã xác nhận main và origin/main cùng ở 909426a, gồm giao diện, skill và bài kiểm thử. Kết quả chạy trong dự án gốc trên PostgreSQL QA 55433 đã ghi ở cuối PROGRESS.md. Build 14/14, lint, typecheck, Ruff, pip check, smoke, pytest 76/76, Playwright 35/35 đạt. Đã đối chiếu ảnh sáng và tối, giảm chuyển động, thẻ khi tải và điểm trên bản đồ. 276 ảnh QA ban đầu cùng 48 ảnh bổ sung được lưu dưới `.runtime/motion-check`, giữ nguyên kho ảnh cũ. Xem `.runtime/motion-check/AeroLink-preview.mp4` hoặc mở http://localhost:3000 và http://localhost:3000/demo. Đã dừng QA và khôi phục bản chính trên 3000, 8100, 55432. Không có thay đổi thuật toán hay dữ liệu nghiên cứu. Chưa thử trên điện thoại thật. Hai mục nhật ký kết thúc được bổ sung sau khi quan sát thấy 909426a.

### Vercel · 30/12/2026
Đã cập nhật [web](https://aerolink-dntu.vercel.app) và API lên nguồn 909426a qua CLI. Dùng hai thư mục độc lập .runtime/vercel-909426a/service và frontend cho bản công khai. Không triển khai nguyên thư mục gốc. Giữ cảnh báo dữ liệu mẫu, giới hạn tải tệp, danh mục riêng, chuyển tiếp API và trường rejected khi cập nhật. Hai dự án chưa tự triển khai khi push. Bản trước là dpl_8GNKPryjsFG2xhu92gUnb1dgmr4v cho web và dpl_3DbgCS38ho62UPsxkhv6QBdAKnpS cho API. Xem PROGRESS.md để biết kết quả và giới hạn.

## V4 · 31/12/2026 · Đối chứng

Nguồn 909426a, giữ hai nhật ký sửa dở và sao lưu giao diện ở .runtime/v4. Đã đọc hướng dẫn dự án, hợp đồng, tài liệu Next.js cục bộ và rà 36 SKILL.md. QA riêng PostgreSQL 55433. Ảnh trước sửa ở docs/qa/v4/before, ảnh PNG riêng trong .runtime/v4/before. Hướng thiết kế dùng Be Vietnam Pro, xanh navy, đường bay cyan và mốc cam. Tách máy bay bằng clip SVG, giữ nguyên ảnh gốc, thêm hành trình năm bước. Chưa sửa nghiệp vụ.

### V4 · Vòng 1

Đã tạo Airport và Journey, cập nhật điều hướng, chuyển động theo dữ liệu tư vấn, đồ thị và lộ trình, biểu đồ phân bổ, dashboard, Leaflet, AeroShield và chế độ trình chiếu. Thanh phân bổ dùng scaleX với nhãn số cuối cùng từ phản hồi, không đếm qua các số trung gian. Giữ nguyên API và dữ liệu nghiên cứu. Đang chạy build và chuẩn bị quan sát trên Chromium.

### V4 · Vòng 2

Build 14/14, lint và pytest 76/76. Đã chụp 180 ảnh trên Chromium. Đã xem ảnh sáng, tối và khung video. Nhóm kiểm tra đầu đạt 14/17. Trace chỉ ra map.stop() chạy sau khi Leaflet đã gỡ khung, gây lỗi đặt lại demo và báo cáo trống. Ở 1920 × 768, điểm cam vượt mép trên. Đã chuyển lệnh dừng pan sang lúc tạo lớp mới, tăng chiều cao tối thiểu, làm mềm đường nối mây, thu gọn demo ở màn hình thấp và điều chỉnh khoảng cách chữ trên tablet. Đang xác nhận lại.

### V4 · Vòng 3

Đã xác nhận sửa lỗi thoát Leaflet và mốc bay. Video nháp 18 giây chạy qua A–D, đặt lại và bản đồ, không có lỗi JavaScript. Kiểm tra lại 2/3 bài lỗi đã đạt, một bài chạy tiếp đến axe và phát hiện nhãn biểu đồ không khớp. Đã dùng chữ hiện có cho tên truy cập, bổ sung chi phí cho trình đọc. Lighthouse 13.9.1 mô phỏng di động lần đầu cho trang chủ 91 điểm, LCP 3,46 s và demo 89 điểm, LCP 3,23 s, CLS 0,1155. Trace chỉ ra ảnh 189 KB và chân trang demo bị đẩy xuống khi nhận danh mục. Đã dành chỗ cho nội dung demo và ưu tiên ảnh 1200 px qua trình tối ưu cục bộ của Next.js. Đang đo lại.

### V4 · Hoàn tất và mở bản cục bộ ngày 31/12/2026

[Biên bản](docs/qa/v4/README.md) · [Ảnh đối chiếu](docs/qa/v4/compare.html) · [Video MP4](docs/qa/v4/AeroLink-V4.mp4) · [Hiệu năng](docs/qa/v4/PERFORMANCE.md) · [Skill](docs/qa/v4/SKILLS.md) · [Log](docs/qa/v4/tests.txt)

- Vòng cuối đã trì hoãn ảnh dải khám phá, giữ bản ảnh gốc cho màn hình rộng, chỉnh banner máy chiếu và đường nối trên điện thoại. Kiểm tra lại nhóm bổ sung 5/5 gồm bài axe đã lỗi. Build 14/14, lint, typecheck, smoke, pytest 76/76 trong 15,73 giây và Playwright 39/39 trong 1,7 phút trên QA. Gồm 9 bài chuyển động và bản đồ. Không thay đổi kiểm thử cũ.
- Đối chứng 204 ảnh. Sau sửa 276 ảnh trang và trạng thái, 48 ảnh bổ sung, sáu cỡ, sáng và tối. Không phát hiện tràn ngang toàn trang, lỗi console hoặc hydration trong lượt cuối. Xem mẫu ảnh và khung hình. Kiểm tra 85 cặp ảnh trên compare.html và giải mã MP4 H.264 1440 × 900, 25 fps, 93,16 giây. Video ghi từ Chromium đã chặn mạng ngoài, không có thuyết minh.
- Ba lượt Lighthouse di động cho mỗi trang trên bản cuối đều 100/100, trung vị LCP 1,655 s cho cả hai. CLS 0,00069 trên / và 0,00017 trên /demo. Thử rAF riêng trên desktop đạt 58,8 và 59,6 Hz. CPU chậm 4 lần còn 47,1 và 50,6 Hz, thấp hơn đối chứng 53 và 51,5 Hz. Chưa có INP thực địa, chưa thử thiết bị thật hoặc trình duyệt khác.
- Đã dừng QA bằng STOP.bat với AEROLINK_QA=1, gỡ biến QA và chạy START.bat. PostgreSQL chính phát hiện phiên trước dừng bất thường, tự phục hồi và sẵn sàng lúc 08:13:55 theo .runtime/pg.log. Giữ cụm cũ và khóa cục bộ. Health trả ok, /, /demo, /map, /simulation trả 200. Chỉ lắng nghe 127.0.0.1 tại 3000, 8100, 55432. Không chạy tích hợp trên cụm chính.
- Mã V4 ở thư mục làm việc, chưa commit. Không push, không deploy, không ghi đè bản công khai hoặc ZIP V3. Không sửa backend, thuật toán và nghiên cứu. Tệp tạm, log gốc và công cụ đo ở .runtime/v4. Lần tiếp theo dùng hướng dẫn QA ở README, tránh ghi đè ảnh V3 và V4.
