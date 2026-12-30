# Tiến độ AeroLink Đồng Nai

**Mới nhất · V3** — [Bàn giao](HANDOFF.md) · [Minh chứng](docs/VALIDATION_REPORT.md) · [Kiểm thử](docs/qa/v3/README.md) · [Thuyết minh](docs/HO_SO_NHAP.pdf). Xem các giai đoạn 0–7 cuối tệp. Các mốc bên trên thuộc phiên trước.

**30/12/2026 · Bản trình diễn cục bộ trên Windows x64.** [Trang chủ](http://localhost:3000) · [Bốn tình huống demo](http://localhost:3000/demo) · [Kiểm tra API và CSDL](http://localhost:3000/api/health)

Dự án riêng tại C:\SanBayLT. Bản này chạy bằng Next.js trên cổng 3000, FastAPI trên 8100 và PostgreSQL trên 55432. Cả ba chỉ lắng nghe tại máy cục bộ. Không triển khai công khai hoặc mua dịch vụ. [README](README.md) ghi hướng dẫn Windows, cách chạy khi mất Internet và tài khoản mẫu cho năm vai trò.

## Đã triển khai và tích hợp

1. **Kiến trúc và giao diện.** Next.js App Router, TypeScript strict, Tailwind, thành phần Radix, Framer Motion, Recharts, Leaflet. Font và ảnh lưu tại máy. Có giao diện sáng, tối, chữ lớn, đổi ngôn ngữ và PWA. [Thiết kế](docs/THIET_KE.md) · [Kiến trúc](ARCHITECTURE.md).
2. **Dữ liệu.** PostgreSQL riêng, SQLAlchemy, Alembic và dữ liệu khởi tạo. Danh mục demo độc lập gồm 40 nghề, 100 kỹ năng, 31 khóa, 10 nhóm ngành. Bộ thực nghiệm có 1.000 hồ sơ giả lập. Danh mục ngoài demo có thêm dữ liệu do tài khoản tổ chức quản lý. Có [sổ nguồn](DATA_SOURCES.md) và [trang tra cứu](http://localhost:3000/sources).
3. **Người lao động và sinh viên.** Nhập tay hoặc đọc CV, xác nhận kỹ năng, ghép nghề bằng MiniLM, quy tắc và điểm đa tiêu chí. Có dự phòng LSA, đồ thị tương tác, so sánh nghề, theo dõi tiến độ, đánh giá lại và in lộ trình thành PDF. Có bản đồ lọc và tra cứu khóa học. [Thuật toán](ALGORITHMS.md).
4. **Tối ưu đào tạo.** OR-Tools CP-SAT tính phân bổ theo nhóm và so sánh với ba phương pháp cơ sở. Có kiểm thử nghiệm nhỏ và thực nghiệm đến 10.000 người giả lập. [Mô hình](OPTIMIZATION.md) · [Chương trình và kết quả](EXPERIMENTS.md).
5. **Doanh nghiệp, trường và quản lý.** Đăng ký, duyệt tổ chức, quản lý tuyển dụng, thực tập, đặt lớp và ghi nhận đầu ra. Dashboard có bộ lọc, biểu đồ, bản đồ và báo cáo CSV, Excel, PDF. [API](API.md) · [Dữ liệu](DATABASE.md).
6. **Mô phỏng số.** Bảy kịch bản, thay đổi tham số, đối chiếu phương án cơ sở và xem bản đồ thay đổi khi nhu cầu logistics tăng gấp đôi. Bốn phần A–D có chế độ trình chiếu và đặt lại. [Hướng dẫn demo](DEMO_GUIDE.md).
7. **AeroShield và bảo mật.** OCR Việt, Anh, đối chiếu nội dung và URL với tài liệu mẫu, bốn trạng thái kèm lý do. Không tự truy cập URL. Kiểm soát quyền phía API, phiên đăng nhập, băm mật khẩu, giới hạn truy cập và tệp tải lên, nhật ký thao tác và xóa tài khoản. [Bảo mật](SECURITY.md).
8. **Kiểm thử và hồ sơ dự thi.** Đã sửa giao diện hẹp, tương phản, bố cục ảnh và nhãn trên bản đồ sau khi xem ảnh. Đã viết [bộ tài liệu đề tài](docs/README.md), gồm tự phản biện sáu góc nhìn, phần thuyết trình và câu hỏi của giám khảo.

## Kiểm tra trên máy dự án

| Hạng mục | Kết quả ghi nhận |
|---|---|
| Python | 55 kiểm thử đơn vị và tích hợp đạt trong 11,44 giây. Có thêm 15 trường hợp kiểm tra cách diễn đạt trong tin tuyển dụng. Ruff và pip check đạt. |
| Frontend | ESLint, TypeScript, next build đạt. npm audit --omit=dev không báo lỗ hổng tại thời điểm kiểm tra. |
| Trình duyệt | Playwright Chromium đạt 10/10 trong 27,4 giây. Có bài chặn Internet, OCR, lưu hồ sơ, tương tác đồ thị, phân quyền và liên thông giữa các vai trò. |
| Khả năng tiếp cận | axe không phát hiện vi phạm trong các nhóm quy tắc A và AA của WCAG 2.0 và 2.1 trên tám trang công khai đã chọn. |
| Giao diện | 20 màn hình và trạng thái × 6 kích thước × 2 chế độ màu. 240 ảnh không tràn ngang toàn trang. Đã xem ảnh ghép và một số ảnh gốc. [Bằng chứng và giới hạn](docs/qa/README.md). |
| Khởi động | Đã dừng, chạy lại bản Windows và kiểm tra API truy vấn PostgreSQL. Docker Compose qua bước kiểm tra cấu hình. |

### Cài lại từ mã nguồn

Đã giải nén ZIP vào thư mục mới trên chính máy Windows này, dùng START.bat để tạo lại môi trường, cụm PostgreSQL và dữ liệu mẫu, tải và kiểm tra MiniLM, cài các gói khóa phiên bản và chạy next build. Gọi START.bat lần nữa khi dịch vụ đang chạy thành công. 10/10 kiểm thử trình duyệt đạt trên bản cài riêng trước lần mở rộng luật AeroShield. Đã dừng bản cài riêng bằng STOP.bat và khởi động lại thư mục chính. Bản chính qua kiểm tra nhanh web, kết nối CSDL, mô hình MiniLM và CP-SAT sau thay đổi. Thư mục thử nghiệm .runtime/qa-install đã dừng và nằm ngoài ZIP. Máy này đã có Python, Node và bộ nhớ đệm gói. Chưa xác nhận trên máy Windows thứ hai.

## Ý nghĩa và giới hạn

- Dữ liệu lao động, mức lương, học phí, nhu cầu, điểm trên bản đồ và kết quả mô phỏng có mục đích minh họa. Chưa kết nối hệ thống tuyển dụng hay dữ liệu vận hành thực địa. Chưa đủ chuỗi lịch sử để huấn luyện mô hình dự báo. Điểm phù hợp không biểu thị xác suất trúng tuyển.
- Với 1.000 hồ sơ mẫu, ngân sách 1 tỷ đồng và hạt giống 2026, CP-SAT bố trí được 524 người so với 516 của phương pháp tham lam. Con số 445 người dự kiến đáp ứng thêm điều kiện dựa trên giả định hoàn thành 85%. Chưa có số người được tuyển thực tế. Có trường hợp các thuật toán bằng nhau.
- Đánh giá xếp hạng dùng 16 tình huống gán nhãn nội bộ. Sau khi sửa ba lỗi, AeroShield xử lý đúng 36 tình huống ban đầu đã dùng để phát triển. Với 20 biến thể bổ sung, có 8 cảnh báo đúng, 1 cảnh báo nhầm, 2 bỏ sót và 9 trường hợp không cảnh báo đúng. Nguồn đối chiếu còn ít, cần xác minh thủ công. [Số liệu trước và sau sửa](EXPERIMENTS.md).
- Giao diện chính có tiếng Anh. Một số giải thích, dữ liệu và lỗi API giữ tiếng Việt. Chưa thử trên điện thoại thật, kiểm toán bảo mật độc lập hoặc thí điểm với người dân. Docker Engine chưa chạy nên chưa xác nhận dựng và chạy container.
- Ưu tiên tiếp theo trước thí điểm là [kiểm định độc lập](RESEARCH.md), lấy dữ liệu có sự đồng ý và nguồn xác nhận, đo chi phí di chuyển và kết quả việc làm thực tế. Xem [hạn chế và tự phản biện](docs/HAN_CHE.md).

## Video hướng dẫn sử dụng

Đã quay các thao tác trên trình duyệt riêng với dữ liệu mô phỏng và lưu tại `VideoDemo/AeroLink-Huong-dan-su-dung.mp4` trong thư mục dự án, tách khỏi gói mã nguồn. Bản MP4 dài 3 phút 24 giây, 1920×1080, 30 hình/giây, có 30 chú thích và 8 chương. Lời đọc tiếng Việt được tổng hợp cục bộ bằng [Piper VAIS-1000](https://huggingface.co/rhasspy/piper-voices/tree/main/vi/vi_VN/vais1000/medium). Đã giải mã đủ 6.107 khung hình, đối chiếu ảnh từng bước, đo âm lượng và kiểm tra các mốc chương. Video dùng tài khoản quản lý mẫu để minh họa xuất báo cáo, đã đăng xuất khi kết thúc.

## Tiếp tục phát triển

Dùng STOP.bat trước khi thay đổi bản build và START.bat để mở lại. Giữ nguyên .runtime/pgdata và .runtime/pgpass. Chỉ dùng tài khoản demo với dữ liệu giả lập. Chạy lệnh trong README sau khi sửa mã. Lệnh `python scripts/package_source.py` tạo lại gói mã nguồn, không kèm CSDL, bí mật, môi trường cài đặt, tệp yêu cầu riêng hoặc mô hình đã tải.

## 30/12/2026 · Kiểm định phục vụ Student Initiatives for Dong Nai

- [Biên bản 25 mục](docs/PROJECT_AUDIT.md), [bộ 11 tài liệu](docs/README.md), [thể lệ và bài Facebook nháp](docs/COMPETITION_REVIEW.md), [bản thuyết minh nháp](docs/HO_SO_NHAP.pdf), [khai báo AI cần xác nhận](docs/AI_USAGE_DISCLOSURE.md). Nội dung mới là mốc dùng để trình bày. Các biên bản, ảnh và video đã có phản ánh phiên bản trước.
- Thư mục làm việc không có Git khả dụng. Đã lưu bản sao mã nguồn trước đợt sửa ở `.runtime/audit-20261230-214414/source-before.zip`. Không đổi kiến trúc và không tạo migration mới. Dùng `AEROLINK_QA=1` cho START và STOP khi thử tích hợp, web/API dùng lần lượt 3000/8100, PostgreSQL QA 55433 tách dữ liệu, khóa và tiến trình với cụm chính 55432. Không dùng dữ liệu chính trong các phép thử tạo, sửa, xóa.
- Demo 90 giây không đọc thông tin phiên, API giới hạn theo mục đích và bỏ cookie. Đã đo không có truy vấn SQL trong sáu yêu cầu demo trên ứng dụng thử khi có phiên quản lý, có đối chứng dương. Bổ sung căn cứ xếp hạng, chênh hai nghề, phân biệt kỹ năng và chứng chỉ, bảng tác động, tình huống thiếu dữ liệu, lỗi, thử lại và thay đổi thông số. Tối ưu truy vấn, giới hạn đầu vào, quyền xác minh, xử lý CV, nhật ký và đối chiếu tin.
- Bản trước qua 10 bài Playwright. Quá trình kiểm tra mở rộng phát hiện nhãn trợ năng đồ thị và một số bộ chọn kiểm thử sai trạng thái. Đã sửa, chạy lại toàn bộ. Kết quả cuối trên máy Windows gồm Next.js 16.5.3 production hoàn thành 14/14 bước tạo trang, ESLint và TypeScript không báo lỗi hoặc cảnh báo, Ruff và pip check đạt, smoke OK, pytest 66/66 trong 16,65 giây, Playwright 26/26 trong 1,1 phút. [Log và ảnh kiểm chứng](docs/qa/competition/README.md).
- 276 ảnh từ 13 trang và 10 trạng thái, giao diện sáng/tối, 1920×1080, 1440×900, 1366×768, 768×1024, 390×844 và 360×800. Không phát hiện tràn ngang toàn trang, sai chủ đề, lỗi console hoặc JavaScript ở lượt chụp. Kiểm tra trực quan ảnh ghép và ảnh gốc chọn lọc. [Bảy lượt đo](docs/qa/competition/timing.json) trên một tab Chromium đã làm nóng có trung vị 78 ms tới nút phân tích, 471 ms tới kết quả sau thao tác phân tích và xác nhận, 865 ms từ chuyển vai tới bảng phân bổ.
- [Đối chứng ghép cặp](docs/EXPERIMENT_RESULTS.md) với 30 hạt giống, thêm 4 ca biên và demo. Tại hạt giống 2026, trần 1 tỷ, 516 và 524 suất, 439 và 445 vị trí dự kiến theo giả định hoàn thành 85%. Trên 30 cặp, tăng 2–9 suất, tổng chi tăng ở 13 cặp. Không quy đổi thành việc làm thực tế. Đã chạy 16 hồ sơ với MiniLM và LSA, hai bộ 36 và 20 ca AeroShield. Sửa 1 báo nhầm, 2 bỏ sót trên bộ biến thể đã biết. Chưa kiểm chứng độc lập.
- Cụm PostgreSQL chính ban đầu có tệp trạng thái cũ. pg_ctl kiểm tra và tự khởi động thành công, giữ nguyên dữ liệu và mật khẩu. Đã kiểm tra HTTP 200 cho trang chủ, demo, danh mục mẫu và health. Tất cả dịch vụ chỉ lắng nghe loopback.
- [Tự chấm](docs/COMPETITION_REVIEW.md) 48/70 điểm chuyên môn. Còn thiếu đánh giá độc lập, minh chứng người dùng tại địa phương, đầu ra việc làm, đối tác xác nhận, kiểm tra thiết bị thật, nhiều trình duyệt, tải cao, bảo mật độc lập, khôi phục, máy cài mới và xác nhận đóng góp của đội. Chưa có mẫu hồ sơ hoặc biểu mẫu nộp chính thức đi cùng bản thể lệ. Không đăng bài, không gửi hồ sơ và không triển khai công khai.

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

## Skill thiết kế web và phản hồi khi chọn việc · 30/12/2026

- Cài 29 skill mới vào .agents/skills, giữ 7 skill đã có. [Danh mục](.agents/WEB_SKILLS.md) ghi nguồn, commit, giấy phép và gợi ý sử dụng. Đối chiếu 156 tệp gốc với mã Git blob trước khi thêm bản quyền và sửa cách trích dẫn YAML trong framer-motion-core. Đã kiểm tra lại 36 tên, mô tả và giấy phép trong gói ZIP. Chưa kiểm tra việc gọi từng skill trong phiên Codex mới. Không cài gói npm hay chạy mã ví dụ từ các skill.
- Bản đồ có vòng sáng 680 ms khi đổi điểm việc làm và hộp thông tin mở trong 220 ms. Khi bật giảm chuyển động, hai hiệu ứng đều tắt. Đã khắc phục hai hộp cùng tồn tại lúc chuyển việc nhanh bằng cách tắt fadeAnimation của Leaflet. Bài kiểm thử mới tại frontend/tests/map-motion.spec.ts kiểm tra chuột, bàn phím, giảm chuyển động và đóng hộp.
- QA biệt lập ở .runtime/web-skills-2305/Preview, SQLite tạm, web 3111 và API 8211, không dùng cơ sở dữ liệu chính. Build production 14/14 trang tĩnh, ESLint và TypeScript đạt, pytest 76/76 trong 18,93 giây. Playwright đạt 34/34 trong 1,6 phút. Sau khi có thêm bài về độ dài thanh nghiên cứu, nhóm chuyển động đạt 5/5, trong đó 4 bài đã có trong lượt 34. Cấu hình thử đổi cổng sang 8212 không hợp lệ vì Next đã lưu đường dẫn 8211 lúc build. Kết quả lấy từ lượt chạy đúng cổng trong preview-browser.txt và motion2.txt.
- Kiểm tra trực quan trang chủ và bản đồ trên Chromium 1366 × 820 sáng và 390 × 844 tối. Lưu trong .runtime/web-skills-2305 gồm hero-light.png, hero-dark.png, preview-light.png, preview-dark.png, video thực tế AeroLink-motion.mp4 và gói 36 skill AeroLink-web-skills.zip. Chưa đo tốc độ khung hình trên điện thoại vật lý. Không cập nhật gói dự thi V3.
