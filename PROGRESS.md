# Tiến độ TerraWing Đồng Nai · V13 Competition Edition · 02/01/2027

DNTU SKYROOTS · [Website Production](https://aerolink-dntu.vercel.app) · [Demo 10 bước](https://aerolink-dntu.vercel.app/demo) · [Kế hoạch V13](docs/v13/PLAN.md) · [Bàn giao V13](docs/v13/HANDOFF.md) · [Kiểm định thuật toán](docs/v13/ALGORITHM_VALIDATION.md) · [Nguồn dữ liệu](docs/v13/DATA_SOURCES.md) · [Báo cáo QA](docs/v13/QA_REPORT.md) · Sao lưu V12 trước khi sửa: `.runtime/v13-backup/v12-working-tree.zip` (`1.966` tệp). **Đã đẩy GitHub (`origin/main`) và phát hành Production lên Vercel** (mã gói đồng bộ **`tw13-36847ae55008f123`**, API `dpl_8vS38EP1ZcPqpeLGpJ2VZizLw6FQ` → `https://aerolink-dntu-api.vercel.app`, Web `dpl_CUx32ptUixmBRFdJyhC4zdrvsWZ3` → `https://aerolink-dntu.vercel.app`; mốc quay lui V11 giữ nguyên `dpl_Fd92S3wKFsauBAAhg7dthuqcwiXf` / `dpl_J6qUi8tHrpMXitX1ZknikSic48Hy`).

- **Bảo toàn & Tinh gọn trải nghiệm 5 giây:** Giữ nguyên `0` dòng thay đổi `frontend/components/airport.tsx`, `frontend/app/motion.css`, `frontend/lib/motion.ts`, `frontend/app/globals.css` và `.runtime/pgdata`; loại bỏ thuật ngữ kỹ thuật (*Module 1..7, RBAC, LocalStorage*) khỏi trang chủ và ưu tiên 3 hành động (*Tìm nghề phù hợp với tôi*, *Thử nghề trước khi đăng ký học*, *Tìm việc và tạo hồ sơ*).
- **Full-Stack hai chế độ (PostgreSQL + Alembic `0002` & `0003` + `backend/v13.py`):** Tách biệt *Chế độ Trải nghiệm* (mã phiên 6 ký tự + **mã QR SVG ngoại tuyến** hạn 4 giờ, hỗ trợ đồng bộ đa thiết bị Điện thoại A ↔ Máy tính B) và *Chế độ Vận hành thực tế* (xác thực cookie + kiểm soát quyền RBAC phía server `401`/`403`, chống ghi trùng `idempotency_key`, lịch sử trạng thái hồ sơ, ẩn PII & kiểm duyệt báo cáo cộng đồng, bảng `v13_course_enrollments` đồng bộ lượt đăng ký khóa học và thống kê ẩn danh kỹ năng thiếu / quan tâm nghề).
- **Nghiên cứu, Dữ liệu xác minh & Tính năng chủ lực:** Cập nhật **Sở Nội vụ Đồng Nai** (hợp nhất Sở LĐ-TB&XH từ `01/03/2025`) và **Nghị quyết 1662/NQ-UBTVQH15** (`xã Long Thành`); xây dựng `/practice` (**6 bài thử nghề tương tác** bằng kéo-thả HTML5, bàn phím & cảm ứng), `/profile` (kế hoạch chuyển nghề tuần/tháng + xuất PDF A4), **một hàm tính tài chính duy nhất + 3 kịch bản** (*Thận trọng / Cơ sở / Thuận lợi*, đồng bộ ngay cả khi người dùng tự chỉnh giả định), thuật toán định hướng nghề công bằng (bỏ phạt tuổi & ngưỡng `38–96%`, tách 5 nhóm kỹ năng, 3 phương án khóa học), `/jobs` 4 tab (phân biệt tin nội bộ vs kênh công lập ngoài hệ thống), `/shield` 3 mức trung thực, `/map` (nền **Esri World Topo** không cần API key + vector ngoại tuyến `/roads.json` + đường thẳng vs ước tính đường bộ + chỉ đường), `/partner` (quản lý CV chia sẻ, bảng theo dõi lượt đăng ký từng khóa học, duyệt Shield), `/governance` (tách thực tế/demo/mô phỏng, đủ 7 nhóm chỉ số tổng hợp không PII, thanh trượt giả định việc làm tự chỉnh, so sánh Greedy vs OR-Tools CP-SAT), `/sources` (5 loại dữ liệu + nhập CSV khảo sát ẩn danh), Trợ lý 6 câu hỏi gợi ý theo ngữ cảnh và `/demo` 10 bước trình diễn 90–120s kèm mã QR SVG & thử nghề trực tiếp.
- **Phân quyền 1 người – 1 không gian chức năng & Giao diện Qiaomu UI Learn (`shell.tsx`, `partner/page.tsx`, `governance/page.tsx`, `page.tsx`, `modules.css`):** Tách bạch hoàn toàn giữa *Chế độ Trải nghiệm* (xem thử 3 vai trò) và *Chế độ Đăng nhập tài khoản* (khi đăng nhập bằng tài khoản nào sẽ **ẩn sạch thanh đổi cổng**, chỉ hiển thị đúng menu của vai trò đó và tự khóa chặn truy cập chéo cổng); đồng thời áp dụng bộ thẩm mỹ **Bento Grid × Frutiger Aero × Liquid Glass** từ plugin **Qiaomu UI Learn** (lưới Bento bất đối xứng 12 cột dưới trang chủ, khung tiêu đề Aero-Editorial có vệt sáng xanh trời – cánh đồng, thanh chuyển vai dạng *Segmented Control*, nút ánh sáng aqua sheen) trong khi giữ `0` dòng thay đổi ở 4 tệp bảo vệ (`airport.tsx`, `motion.css`, `motion.ts`, `globals.css`).
- **Kiểm định & Kết quả kiểm thử thực tế (`scripts/verify.ps1`, Exit `0`):** `research/v13_validation.py` ghi nhận đề xuất nghề V13 tăng tỷ lệ phương án vừa ngân sách từ `33,3%` lên `45,8%` (giảm `35,3%` tổng thiếu hụt tiền mặt) và OR-Tools CP-SAT vượt Greedy `+6` đến `+53` suất dự kiến trên cùng ngân sách; Ruff `0` lỗi · **`207/207 pytest`** · ESLint `0` lỗi / `0` cảnh báo · TypeScript `0` lỗi · Next.js build `18/18` tuyến · `smoke.py` `12/12` trang + MiniLM ONNX + OR-Tools CP-SAT · **Playwright `4/4` nhóm đạt (`33,2s`)** (gồm đồng bộ 2 browser context độc lập Điện thoại A ↔ Máy tính B qua PostgreSQL, QR SVG, đăng ký khóa học, đăng nhập RBAC vận hành, chế độ mất mạng, in PDF A4, `reload()` giữ trạng thái, kiểm tra tile bản đồ HTTP `200` `> 8 KB`, `0` liên kết nội bộ hỏng, **`0` lỗi Critical/Serious `axe-core` WCAG 2.1 AA trên 10/10 trang** và `0` tràn ngang trên 7 cỡ màn hình `360–1920px`) · đã kiểm tra trực quan bộ ảnh Light/Dark tại `docs/v13/screenshots/after/`.
- **Phần chưa xác nhận:** Chưa có tệp phản hồi khảo sát thực địa đã xác minh trong kho (`0` phản hồi), chưa có tập dữ liệu gán nhãn chuyên gia để đo Accuracy/Precision/Recall/F1, chưa chạy Lighthouse CLI cục bộ riêng cho V13, chưa thử trên điện thoại vật lý thực địa; trên bản công khai Vercel, các phiên mẫu V13 chạy trên bộ nhớ serverless tạm thời không lưu thông tin cá nhân (chế độ vận hành đăng nhập PostgreSQL đầy đủ chạy trên bản cục bộ).

---

# Tiến độ TerraWing Đồng Nai · V12 Full-Stack Ecosystem Rebuild · 02/01/2027

DNTU SKYROOTS · [Bàn giao V12](docs/qa/v12/HANDOFF.md) · Sao lưu trước khi sửa: `.runtime/v12-rebuild/v11-pre-rebuild.bundle` (commit `1166125`). **Chưa push GitHub, chưa deploy Vercel** (chờ người dùng duyệt).

- **Tái cấu trúc 7 module thực tế & đồng bộ 3 vai trò qua `localStorage`:** Giữ nguyên 100% hiệu ứng máy bay (`frontend/components/airport.tsx`, `frontend/app/motion.css`, `frontend/app/globals.css`, `0` dòng thay đổi), Light/Dark mode, `Chữ lớn (A+)`, song ngữ VI/EN và toàn bộ backend Python/PostgreSQL (`.runtime/pgdata` nguyên vẹn). Gỡ bỏ hoàn toàn `/shiftway`, `/simulation`, `/dashboard`, `/workspace`, `/demo`, Policy Lab 12 hồ sơ và mọi logic xe buýt/ca đêm/skeleton kéo dài; chuyển `/courses` → `/jobs?tab=courses` và đưa `/sources` về trang phụ liên kết ở footer cùng Modal *Minh bạch Công nghệ, AI & Ma trận RBAC*.
- **7 module & tiện ích mới:** Trang chủ `/` (Hero máy bay + *Bắt đầu nhanh 60 giây* 4 đối tượng + số liệu QĐ `366/QĐ-UBND`), `/career` (Form 3 bước + Top 3 nghề + lộ trình Tháng 1–3 + đối chiếu MiniLM/LSA Backend), `/finance` (3 KPI + biểu đồ 24 tháng + chính sách Đồng Nai, mặc định `6.000.000 ₫` tự chỉnh cho Bộ đội xuất ngũ theo NĐ `27/2016/NĐ-CP & 61/2015/NĐ-CP`), `/jobs` (chỉ km & phút đi xe máy + 4 trường nghề thật LILAMA 2/VCMI/DNTU/DVVL + Tạo CV 5 dòng in PDF A4 + *Hồ sơ của tôi*), `/shield` (3 tin mẫu + tô đỏ cụm từ bẫy + báo cáo cộng đồng), `/map` (Leaflet sửa triệt để lỗi trắng trang với CSP OSM + `/roads.json` + 3 lớp điểm), `/partner` (duyệt CV đồng bộ ngược về `/jobs` + đăng tin/khóa học qua kiểm duyệt Shield), `/governance` (biểu đồ ngành, tiến độ tái định cư, thanh trượt 100–5.000 lao động + đối chiếu OR-Tools CP-SAT + xuất CSV/PDF) và Trợ lý AI nổi góc phải.
- **Kết quả kiểm chứng thực tế (`scripts/verify.ps1`, Exit `0`):** Ruff `0` lỗi · **`203/203 pytest`** · ESLint `0` lỗi · TypeScript `0` lỗi · `next build` `15/15` tuyến tĩnh · `scripts/smoke.py` OK trên 9 trang + MiniLM ONNX + OR-Tools CP-SAT · **`5/5` nhóm Playwright E2E** (`v12-ecosystem.spec.ts`) kiểm chứng đầy đủ đồng bộ 3 vai trò, Shield chặn tin giả, bản đồ Leaflet, Mobile `390px` & Desktop `1366px` `0` tràn ngang · đã mở kiểm tra trực quan ảnh chụp Sáng & Tối tại `docs/qa/v12/screenshots/`.
- **Phần chưa xác nhận:** Chưa đẩy GitHub hoặc triển khai Vercel; các tin tuyển dụng mẫu, khung lương tham khảo và hồ sơ CV mẫu được gắn nhãn *Minh họa*; chuyển vai không mật khẩu chỉ dùng cho môi trường demo.

---

# Tiến độ TerraWing Đồng Nai · V11 Production Release · 02/01/2027

DNTU SKYROOTS · [Báo cáo phát hành V11](docs/qa/v11/RELEASE_REPORT.md) · [Quay lui V11](docs/qa/v11/ROLLBACK_GUIDE.md) · [Bàn giao V11](docs/qa/v11/HANDOFF.md) · [Nhật ký V11](docs/qa/v11/PROGRESS.md) · [Đối soát giao diện V11](docs/qa/v11/UI_REVIEW.md).

Hoàn tất nâng cấp cục bộ, đẩy GitHub (`d54bb5f`) và phát hành **TerraWing Đồng Nai V11** lên [Website chính thức](https://aerolink-dntu.vercel.app) và [Demo 7 cảnh](https://aerolink-dntu.vercel.app/demo) ngày `02/01/2027` (mã gói đồng bộ **`tw10.1-c320a1bcddc2a952`**, Web `dpl_Fd92S3wKFsauBAAhg7dthuqcwiXf`, API `dpl_J6qUi8tHrpMXitX1ZknikSic48Hy`, mốc quay lui V10.1 giữ nguyên `dpl_GZYfFb65P4fHfkgQGCdApRPtvNEj` / `dpl_BiAbf5XW7FNMDm8MYdFgyazVt7tF`, bảo toàn 100% `.runtime/pgdata` và hoạt ảnh máy bay).

- **Kết quả kiểm chứng Production & Preview:** Preview (`702` HTTP 200, `0/0` khóa bypass còn sót) và Production ẩn danh mới (`861` HTTP 200, `44` API `no-store`, `0` lỗi) đều đạt **PASS** ở `1366` sáng và `390` tối + PDF Passport A4 + Service Worker offline; phiên người dùng V10.1 cũ (`.runtime/v11/profile-v101`) tự xóa `terrawing-tw10.1-dc6cecf4e775a55e` và nâng mượt sang `terrawing-tw10.1-c320a1bcddc2a952`. **Lighthouse 13.9.1 di động trực tiếp trên `https://aerolink-dntu.vercel.app` (3 lượt):** trung vị **`97 / 100 / 100 / 100`** tại `/` (LCP `2.667 ms`, CLS `0,0007`) và **`99 / 100 / 100 / 100`** tại `/demo` (LCP `2.100 ms`, CLS `0`).

- **Nâng cấp trải nghiệm quyết định & minh bạch chính sách:** Chuyển luồng dẫn dưới hero trên `/` thành 5 bước hỗ trợ bàn phím (`←/→/Home/End`) nối thẳng vào Passport không lưu PII vào URL/bộ nhớ trình duyệt (tự co lưới 3+2 ở `≤390 px` khi bật `Chữ lớn`, cập nhật rõ khi đổi hồ sơ mẫu); bổ sung khung `Thử trước khi đổi nghề` thử trực tiếp mức dời xe về tối thiểu (`+10 phút` → xe về `22:05`, về nhà `22:48`) ngay trên `/` và `/career` kèm hoàn tác sạch trạng thái khi `Khôi phục phương án gốc`, chống ghi trùng bản sao khi bấm `Đặt lại gốc` liên tiếp, hủy phản hồi trễ và nêu đúng nhóm điều kiện cần xác minh (không lặp chứng chỉ/không bỏ trống thiếu học vấn); mở so sánh 2–3 nghề không trùng nhau (ẩn nút so sánh khi chỉ có 1 nghề, bọc `Number.isFinite` chống lỗi `toLocaleString` trên dữ liệu `null`, sửa lỗi độ ưu tiên CSS bóp cột `CareerCompare` trên màn hình `≤968 px`, xóa nhãn `Hồ sơ mẫu` khi bấm `Sửa hồ sơ`); kiểm tra thu nhập sau vé so với mức sinh hoạt (`afterLiving`), chế độ đón tại nhà (`walk = 0`), tổng phí đi lại mỗi lượt, diễn đạt đúng `Trở về giờ xe gốc` khi `shuttleOption = 0`, chặn báo sai `Đã gỡ trong mô phỏng` khi đặt `weeks = 0` và khóa thanh giờ lớp/chỗ học tại `ShiftWay` & `Policy Lab` khi `weeks = 0`; chuẩn hóa `ShiftBar` 24h theo phút liên tục qua nửa đêm (`(+1)`) không tạo chuyến/nghỉ giả khi lỡ xe, ngày nghỉ, trùng lớp hoặc hết ghế, kèm nút `Xem lịch gốc` / `Lịch đang thử`; nâng cấp `Policy Lab` với 7 thanh trượt trực tiếp (giữ nguyên tham số nhóm khi đưa giờ cá nhân về `0`), khóa số cũ khi đang tính lại và vùng `Kết quả bố trí nguồn lực` nêu rõ đánh đổi chi phí – nhóm hỗ trợ `75%` khi `C` và `D` hòa `5/12` suất; tách rõ mô phỏng ngành `100–10.000` người tại `/simulation` với nhóm `12` hồ sơ theo ca và bổ sung hướng dẫn đọc 3 bước trên `/sources#proof`.
- **Kết quả kiểm chứng thực tế:** `scripts/verify.ps1` trên PostgreSQL QA `55433` (`.runtime/v11/logs/verify-v11-final.log`) thoát `0` — Ruff sạch, **`203/203 pytest`** (`20,27 s`), ESLint `0` lỗi, TypeScript `0` lỗi, `next build` (Next.js `16.5.3`) `17/17` tuyến, `smoke.py` OK, **`91/91 Playwright`** (`3,0 phút`, gồm `77` bài V10.1 và `14` bài V11 mới, kể cả hồi quy các ca cạnh và tải trọng `null`), lặp `competition.spec.ts:269 --repeat-each=15` đạt `15/15`. Hai bộ quét tấn công cạnh `.runtime/v11/break-probe.cjs` và `break-probe-v2.cjs` đạt `0` lỗi ứng dụng trên cả 4 tổ hợp sáng/tối × `Chữ lớn` × VI/EN (`320–1366 px`). Trên bản staging cô lập cuối `tw11-final` (`3100/8110`, mã gói `tw10.1-c320a1bcddc2a952`; `airport.tsx`, `globals.css`, `motion.css` giữ nguyên `0` thay đổi): hoạt ảnh máy bay khớp **`42/42`** ma trận biến đổi `.jet`, `7/7` khung `.sky` và `7/7` cấu hình Web Animations so với `.runtime/v11/before`; **`390/390` ảnh chụp sáng/tối** (`320–1920 px`) đạt `0` lỗi, `0` tràn ngang (`max_ov = 0`), `0` nhãn bị cắt (`3.996` HTTP 200), đã mở xem trực tiếp 13 ảnh sáng/tối (`320–1366 px`); QR Passport trùng SHA-256 gốc; Lighthouse 13.9.1 di động cục bộ đạt `92/100/100/100` tại `/`, `93/100/100/100` tại `/demo` và **`100/100/100/100`** tại `/career`, `/shiftway`, `/sources`. Toàn bộ tiến trình QA và staging đã dừng sạch bằng `STOP.bat`.
- **Phần chưa xác nhận & giới hạn trung thực:** Bản V11 hiện chỉ ở cây làm việc cục bộ (chưa commit/push/deploy lên Vercel nên chưa có số đo mạng thực tế của V11 trên Internet); trên trang `/` và `/sources`, biên giới streaming `app/loading.tsx` kế thừa từ V10.1 có cửa sổ `<div hidden id="S:0">` (~300 ms qua `$RV`) nên kịch bản kiểm thử không chờ dọn `S:0` đôi khi có thể chạm trùng selector nếu tải quá nhanh (chạy lặp `competition.spec.ts:269` đạt `15/15`); dữ liệu danh mục, lịch xe và phân bổ là mô phỏng; chưa có khảo sát cư dân đã xác minh, nhãn chấm mù độc lập từ chuyên gia, cam kết đối tác, chưa thử trên Safari/Firefox hay điện thoại vật lý tại thực địa Long Thành, và các thủ tục nộp bài của đội trước hạn `04/01/2027` giữ nguyên như mục V10.1 bên dưới.

---

# Tiến độ TerraWing Đồng Nai · V10.1 Official Preliminary Release · 01/01/2027

DNTU SKYROOTS · [Bàn giao V10.1](docs/qa/v10-preliminary/HANDOFF.md) · [Báo cáo phát hành](docs/qa/v10-preliminary/RELEASE_REPORT.md) · [Quay lui](docs/qa/v10-preliminary/ROLLBACK_GUIDE.md) · [Nghiệm thu](docs/qa/v10-preliminary/ACCEPTANCE.md) · [Thuật toán](docs/qa/v10-preliminary/ALGORITHMS.md) · [Nguồn](docs/qa/v10-preliminary/SOURCES.md) · [Bộ hồ sơ thi](COMPETITION_FINAL/HANDOFF.md).

Đã phát hành chính thức bản sơ khảo **V10.1** lên [Website](https://aerolink-dntu.vercel.app) và [Demo 7 cảnh](https://aerolink-dntu.vercel.app/demo) ngày `01/01/2027` (mã gói tất định đồng bộ Web & API: **`tw10.1-dc6cecf4e775a55e`**, Web `dpl_GZYfFb65P4fHfkgQGCdApRPtvNEj`, API `dpl_BiAbf5XW7FNMDm8MYdFgyazVt7tF`, giữ nguyên mốc quay lui V6 `dpl_6PZHSvfcw92bShVB56XpwxctX68U` / `dpl_7b2UV2PvPJCxo6X7YknwrcxxLCxC` và dữ liệu cục bộ `.runtime/pgdata`).

- **Kết quả kiểm chứng đa tầng:** `VERIFY` cục bộ đạt Ruff, `pip check`, `npm audit --omit=dev` (`0` lỗ hổng), ESLint, TypeScript, `next build` `17/17`, `smoke.py`, **`203/203 pytest`** (`20,99s`), **`77/77 Playwright`** (`2,7m`). Staging cô lập (`892` HTTP 200), Vercel Preview (`698` HTTP 200, đã thu hồi sạch `0/0` khóa bypass) và Vercel Production (`838` HTTP 200) đều đạt **PASS** trên cả `1366` sáng và `390` tối + giảm chuyển động + in PDF Passport A4 + Service Worker offline. Phiên Chromium V6 cũ (`.runtime/v10/profile-v6`) tự động xóa cache `terrawing-v6` và cập nhật lên `terrawing-tw10.1-dc6cecf4e775a55e`.
- **Lighthouse 13.9.1 di động (phòng thử, 3 lượt lặp):** Trực tiếp trên `https://aerolink-dntu.vercel.app` đạt trung vị **`99 / 100 / 100 / 100`** tại `/` (LCP `1.887 ms`, **CLS `0,0007`**) và **`100 / 100 / 100 / 100`** tại `/demo` (LCP `1.810 ms`, **CLS `0`**). Bộ hồ sơ `COMPETITION_FINAL/` đã đồng bộ V10.1 với `25/25 PDF` sạch lỗi (`bad []`) và `4/4 QR` sống.
- **Phần chưa xác nhận & việc của đội:** Dữ liệu danh mục và phân bổ là mô phỏng; chưa có khảo sát cư dân đã xác minh để công bố, chưa có nhãn chấm mù từ chuyên gia độc lập, chưa có cam kết đối tác, chưa đo thực địa trên điện thoại thật tại Long Thành, và còn chờ đội lấy mẫu DOCX gốc từ BTC, tự ký tên thật mục 12 và tự đăng bài Facebook công khai trước hạn `04/01/2027`.

---

# Tiến độ TerraWing Đồng Nai · V9 Final Competition Edition · 31/12/2026

DNTU SKYROOTS · [Tóm tắt điều hành](docs/qa/v9/01_EXECUTIVE_SUMMARY.md) · [Bàn giao V9](docs/qa/v9/HANDOFF.md) · [Kết quả kiểm thử](docs/qa/v9/15_TEST_RESULTS.md) · [Nghiệm thu](docs/qa/v9/23_FINAL_ACCEPTANCE.md) · [Tuân thủ BTC](docs/qa/v9/16_COMPETITION_COMPLIANCE.md) · [Bộ hồ sơ thi](COMPETITION_FINAL/HANDOFF.md).

Hoàn tất nâng cấp cục bộ **V9 Final Competition Edition** tại `C:\SanBayLT` (bảo toàn `.runtime/pgdata`, sao lưu gốc `.runtime/v9/checkpoint/repo_v6_base.bundle`; **chưa push GitHub, chưa deploy Vercel, chưa đăng Facebook, chưa nộp bài, chưa tự ký tên**).

- **Sản phẩm & Trải nghiệm:** Tinh gọn menu chính còn 4 mục người dân (`Chọn nghề`, `Việc làm`, `Khóa học`, `Ca làm & thu nhập`) + nút `Demo 90s` + menu phụ `Khám phá`; rút gọn trang chủ 5 giây với hành trình 7 bước tương tác & giả thuyết nghiên cứu; mở rộng AI tiếng Việt đời thường & bảo vệ không tự cấp bằng lái (`backend/intelligence.py`); tích hợp Voice-to-Career (`vi-VN`, 2 mẫu mô phỏng, fallback ngoại tuyến) trong `/career` & `/demo`; thêm `Opportunity Gap` (9 nhóm rào cản, 4 trạng thái icon+chữ) nối thẳng `What If` (gợi ý đổi nhỏ nhất trong tập thử, Hoàn tác/Đặt lại); nâng cấp `ShiftWay 24h` (đồng hồ `00:00→23:59` + `(+1)`, `+5/+10/+15/+30p`, bản đồ Leaflet ODbL ↔ 2D ngoại tuyến); nâng cấp `Income Planner` (phí chứng chỉ, tháng chờ việc, 2 đường so sánh 12/24 tháng); nâng cấp `Passport` (30–60–90 ngày + QR SVG thuần TS giải mã thật `https://aerolink-dntu.vercel.app/demo?ref=J01-D`, 0 PII + phóng to trình chiếu); bổ sung 2 nguồn Đồng Nai xác minh `HTTP 200` (`E07` >121 tỷ đồng & `E08` 16 tuyến xe buýt) và bộ công cụ thực địa trống `docs/field/`.
- **Kết quả kiểm chứng thực tế (trên QA DB cô lập `55433`, `3m14s`, Exit `0`):** `ruff check` sạch · **`166/166 pytest`** (gồm 19 biên ShiftWay + `Asia/Ho_Chi_Minh` + vét cạn 6 người CP-SAT 3 vs Greedy 2 + 12+1 tình huống người dùng) · `eslint .` 0 lỗi · `next build` `17/17` tuyến · `tsc --noEmit` 0 lỗi · `smoke.py` OK · **`55/55 Playwright`** · **`24/24` axe-core WCAG 2.2 AA = 0 lỗi** (Sáng/Tối/Chữ lớn) · `0` tràn ngang trên 12 độ rộng (`320–1920px`) · 24 ảnh BEFORE + 24 ảnh AFTER + 5 ảnh mở rộng (`0` lỗi HTTP/console) · `25/25 PDF` trong `COMPETITION_FINAL/` sạch `bad []` (gồm mới `TOM_TAT_SANG_KIEN_1_TRANG.pdf` `1/1`, cập nhật `BAT_DAU_TU_DAY.pdf` `2/2` & `DANH_MUC_NGUON_VA_DU_LIEU.pdf` `2/2`).
- **Phần chưa xác nhận & việc của đội:** Chưa có khảo sát cư dân thật, chưa có nhãn chấm AI từ chuyên gia độc lập, chưa có đối tác ký kết, chưa cài sẵn Lighthouse CLI cục bộ (đo trực tiếp Core Web Vitals 3 lượt; Mobile `/` CPU 4× có CLS `0.223` cần tối ưu font swap tiếp), và còn 4 hạng mục bắt buộc do đội tự làm trước hạn `04/01/2027` tại [22_HUMAN_VALIDATION_CHECKLIST.md](docs/qa/v9/22_HUMAN_VALIDATION_CHECKLIST.md).

---

# Tiến độ TerraWing Đồng Nai · V6 · 31/12/2026

DNTU SKYROOTS · [Bàn giao](docs/qa/v6/HANDOFF.md) · [Nhật ký phát hành](docs/qa/v6/PROGRESS.md) · [Kiểm tra](docs/qa/v6/PRODUCTION_TESTS.md) · [Khôi phục](docs/qa/v6/ROLLBACK_GUIDE.md).

Đã phát hành [web](https://aerolink-dntu.vercel.app) và [demo](https://aerolink-dntu.vercel.app/demo) ngày 31/12/2026. API 9e09c55, web a236825. Cả hai READY, đã mở công khai. Bản cuối đạt Ruff, ESLint, TypeScript, pytest 146/146, Next build 17/17, smoke, Playwright 49/49 trên QA 55433, staging 3100/8110 và 814 phản hồi HTTP 200 trong lượt trình duyệt production. Đã kiểm ảnh sáng và tối. Giữ máy chính đang chạy. Còn cảnh báo Pillow local, một health hơn 20 giây, một lượt SEO 91 và chưa thử thiết bị thật. Xem [báo cáo V6](docs/qa/v6/RELEASE_REPORT.md). Nội dung dưới đây là lịch sử của các phiên trước.

---

# Tiến độ TerraWing Đồng Nai · V5

**V5 · Kiểm định khoa học và mức sẵn sàng dự thi · 31/12/2026** · DNTU SKYROOTS. [Bàn giao và chỉ mục 15 báo cáo](docs/qa/v5/HANDOFF.md) · [Kết luận](docs/qa/v5/SCIENTIFIC_VALIDATION.md) · [Kiểm thử](docs/qa/v5/FINAL_TEST_REPORT.md) · [Thể lệ](docs/qa/v5/COMPETITION_COMPLIANCE.md).

- [Website](http://localhost:3000) · [Demo](http://localhost:3000/demo) · [ShiftWay](http://localhost:3000/shiftway). Dùng START.bat, STOP.bat, sau khi dừng dùng VERIFY.bat để tự kiểm. Bản chính khởi động lại, PostgreSQL 55432 tự phục hồi lúc 10:50:08. Sáu GET đạt lúc 10:51. Giữ DB và khóa. Không commit, push hay triển khai.
- V5 giữ bố cục V4.6, sửa AI và đọc CV, điều kiện chuyển tuyến, lịch bận và nghỉ, xử lý không học, lương chưa biết, lưu tạm hồ sơ và nguồn lịch sử. [Nhật ký và sao lưu](docs/qa/v5/PROGRESS.md). VERIFY đạt Ruff, 146 pytest, lint, build 16/16, TypeScript, smoke, 49 Playwright. 20 ảnh sáng/tối. Staging cục bộ đạt. [Cảnh báo Pillow](docs/qa/v5/SECURITY_REVIEW.md) còn mở.
- [Thực nghiệm](docs/qa/v5/EXPERIMENT_RESULTS.md) tại 500 hồ sơ mô phỏng, lịch phối hợp tăng trung bình 41,33 suất so với gốc. Không chứng minh thêm việc làm. CP-SAT hòa ưu tiên gói rẻ về số suất ở 510/510 cặp. [Cần rà công bằng](docs/qa/v5/SENSITIVITY_ANALYSIS.md). Không có nhãn độc lập, khảo sát cư dân hoặc bằng chứng triển khai thực địa. Chưa xác nhận mẫu và URL nộp.

## Lịch sử trước V5

<!-- end-v5 -->

**31/12/2026 · Mốc trước là TerraWing Đồng Nai V4.6 (Design Excellence) của DNTU SKYROOTS.** [Mở trang chủ](http://localhost:3000) · [Trình diễn 90 giây](http://localhost:3000/demo) · [ShiftWay](http://localhost:3000/shiftway) · [Bàn giao V4.6](docs/qa/v4.6/HANDOFF.md) · [So sánh ảnh](docs/qa/v4.6/compare.html) · [Video MP4](docs/qa/v4.6/TerraWing-V4.6-Demo.mp4).

## V4.6 · Design Excellence · 31/12/2026

Sao lưu an toàn 1.022 tệp V4.5 chưa commit tại `.runtime/v46/backup-v45-before.zip` (CRC `bad=None`) và giữ nguyên toàn bộ thuật toán nghiên cứu, lược đồ CSDL, API contract và `.runtime/pgdata`.

- **Art Direction & Design System:** Thiết lập bảng màu nguyên bản *Cánh đồng → Chuyển đổi → Đường băng → Cánh bay* (`#f6f7f2` phù sa ấm, `#0a7256` xanh ruộng đồng, `#0a56c2` xanh cánh bay, `#ea6c15` cam tín hiệu đường băng; chế độ tối buồng lái `#07131f`), hệ 6 màu biểu đồ an toàn tương phản, đưa **ShiftWay** lên thanh điều hướng chính. [DESIGN_SYSTEM.md](docs/qa/v4.6/DESIGN_SYSTEM.md).
- **Trang chủ & Câu chuyện 8 chặng (`/`):** Bổ sung lớp ruộng bậc thang nối đường băng vào hero SVG, 2 CTA rõ (*Khám phá lộ trình chuyển nghề*, *Xem demo 90 giây*), xây dựng `StoryArc` đủ 8 chặng `01 → 08` truy nguồn thực nghiệm, thay 4 ô ảnh trống bằng 7 thẻ hệ sinh thái với huy hiệu vector sắc nét ở cả hai chế độ màu.
- **ShiftWay & Biểu đồ dữ liệu:** Nâng cấp bản đồ hành lang ShiftWay thích ứng sáng/tối, thêm nhãn giờ động tại từng điểm đón/đổi xe, thanh dòng thời gian ca (`ShiftBar`), thẻ so sánh Trước/Sau `A ↔ D`, 3 tình huống thử nhanh cho giám khảo; thêm biểu đồ dòng tiền 12 tháng + mốc hòa vốn (90%/100%/110%) và cơ cấu chi phí ở *Thu nhập*, biểu đồ 3 thuật toán & phân rã nguyên nhân chưa tiếp cận ở *Policy Lab*, biểu đồ đóng góp điểm tại `/career`, thanh thiếu hụt kỹ năng tại `/dashboard`, nối liền hồ sơ `/career` → `/shiftway` qua `sessionStorage` và tự động dự phòng SVG khi tắt Canvas/WebGL.
- **Chế độ trình diễn 90 giây (`/demo`):** Thêm nút **Máy chiếu** độc lập (chữ lớn tương phản cao, phím `P`), khung khởi động 6 nhịp, thanh tiến độ 90 giây, phím tắt `←/→/Space/1–6/R/F/P`, tự chuyển *Thao tác trực tiếp* và giữ nguyên giá trị slider khi chuyển bước.
- **Kiểm thử & Hiệu năng đo thực tế (trên QA cổng 55433):**
  - Ruff **0 lỗi**, Pytest **96/96** (11,73 s), ESLint **0 lỗi/0 cảnh báo**, TypeScript **0 lỗi**, Next.js 16.5.3 production build **16/16**, Smoke **OK**.
  - Playwright **46/46 đạt** (1,8 phút), gồm toàn bộ 43 bài V4.5 nguyên gốc và 3 bài V4.6 mới (`v46-design.spec.ts`), **0 vi phạm axe WCAG 2.0/2.1 A & AA** ở cả sáng và tối.
  - Quét responsive 8 cỡ (360–1920 px) × 2 màu × 6 trang: **96/96 đạt**, 0 tràn ngang, 0 lỗi console.
  - **Lighthouse 13.9.1 (30 lượt = 5 trang × Mobile & Desktop × 3 lượt):** Toàn bộ **30/30 lượt đạt 100/100/100/100** (Perf / A11y / Best Practices / SEO). Đặc biệt `/career` di động tăng từ **89 → 100** (LCP 3,771 s → **0,904 s**, CLS 0,052 → **0,00009**), `/` di động LCP giảm từ 1,654 s → **1,056 s**.
  - Đã ghi và kiểm tra `docs/qa/v4.6/TerraWing-V4.6-Demo.mp4` (H.264 1440×900, 25 fps, 23,8 s).
- **Phần chưa xác nhận & giới hạn giữ nguyên:** Chưa có khảo sát người dân thực địa, chưa xác nhận lịch xe/tin tuyển/học phí thực tế từ đối tác, chưa đo tốc độ/trợ năng trên điện thoại vật lý (Safari/Android) và chưa triển khai công khai. Không commit, push hay deploy.

---

# Lưu trữ mốc TerraWing Đồng Nai · V4.5

**31/12/2026 · Bản hiện hành là TerraWing Đồng Nai V4.5 của DNTU SKYROOTS.** [Mở demo](http://localhost:3000/demo) · [Bàn giao và khôi phục](docs/qa/v4.5/HANDOFF.md) · [Kiểm thử](docs/qa/v4.5/README.md) · [Học và tự kiểm chứng](docs/learning/README.md) · [Bộ dự thi](docs/competition/README.md).

## 09:35 ngày 31/12/2026 · Đã tiếp tục sau gián đoạn

Phần mềm do một thành viên phụ trách với AI coding agent. Cây làm việc trên nhánh main chứa cả V4 và V4.5 chưa commit, HEAD 909426a. Đã lưu bản thay đổi trước nâng cấp và khi tiếp quản ở .runtime/v45. Giữ cụm PostgreSQL và khóa hiện hữu. Không khôi phục ZIP cũ đè lên thư mục này.

- Từ V4 đã đồng bộ thương hiệu hiển thị, giữ định danh kỹ thuật. Nối tư vấn và so kỹ năng trước/sau → chi phí, ba kịch bản thu nhập → ShiftWay kiểm cả chiều về → Policy Lab → Passport. Có [demo 90 giây](http://localhost:3000/demo), [sổ minh chứng](http://localhost:3000/sources#proof), [hồ sơ thực địa](docs/field/README.md) và [ba PDF](output/pdf).
- [Thực nghiệm](docs/competition/THUC_NGHIEM.md) trên 30 bộ hồ sơ mô phỏng, mỗi bộ 120 người. Tái tính khớp 8 trường của 360 dòng. Giữ quỹ 68 triệu đồng, số suất CP-SAT trung bình từ 30,70 lên 36 khi phối hợp lịch. Bằng cách ưu tiên gói rẻ về số suất ở mọi cặp. Chưa tính chi phí dời lịch. Chưa có xác nhận từ thực địa hoặc nhãn độc lập.
- Sau sửa selector chuyển động ở trang tư vấn, Ruff, ESLint, TypeScript, build 16/16, smoke, 96 pytest và 43 Playwright đạt. PostgreSQL QA 55433 tự phục hồi sau gián đoạn. [Bộ ảnh hai chế độ màu](docs/qa/v4.5/compare.html) có 176 trạng thái tại 8 cỡ. Lighthouse di động trang tư vấn trung vị 89, dưới mục tiêu 90. Chưa thử trên điện thoại thật.
- Bản staging giới hạn đã qua kiểm tra cục bộ. Đã dừng staging, QA và chạy lại START.bat. [Kiểm tra bản chính chỉ đọc](docs/qa/v4.5/logs/health.txt) đạt 6/6. Dùng STOP.bat để dừng, VERIFY.bat để kiểm riêng sau khi dừng, START.bat để mở lại. Xem [khôi phục demo](docs/learning/07_HUONG_DAN_DEMO.md).
- Tiếp theo cần xác nhận mẫu, đường nộp, quy tắc tương tác và đóng góp thực tế theo [checklist](docs/competition/V4.5_COMPLIANCE.md). Bản public chưa được xác minh trên hạ tầng thật. Không commit, push, triển khai, đăng bài hay gửi hồ sơ.

## Lưu trữ các mốc AeroLink V3 và V4

**31/12/2026 · Mốc cũ V4.** [Mở demo](http://localhost:3000/demo) · [Bàn giao và kiểm thử](docs/qa/v4/README.md) · [Đối chiếu](docs/qa/v4/compare.html). Xem các mốc V4 cuối tệp. Phần V3 dưới đây là lịch sử.


**Mốc cũ · V3** — [Bàn giao](HANDOFF.md) · [Minh chứng](docs/VALIDATION_REPORT.md) · [Kiểm thử](docs/qa/v3/README.md) · [Thuyết minh](docs/HO_SO_NHAP.pdf). Xem các giai đoạn 0–7 cuối tệp. Các mốc bên trên thuộc phiên trước.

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

## Chuyển động AeroLink · Kiểm tra trên PostgreSQL cục bộ ngày 30/12/2026

- Trang chủ dùng đường bay SVG vẽ một lần, mở cảnh sân bay trong 2,4 giây, tiêu đề và hành động lần lượt hiện lên. Dùng Framer Motion cho chỉ mục điều hướng và kịch bản demo, CSS cho bước tiến độ, hộp thoại, thẻ, tiêu đề hồ sơ nguồn và thanh minh chứng. IntersectionObserver trì hoãn chuyển động ngoài màn hình. Không thêm phụ thuộc npm. Khi giảm chuyển động, giữ thông tin và trạng thái cuối, tắt hiệu ứng không thiết yếu và cuộn mượt.
- Đã loại bỏ nháy nền sáng và thẻ khi React tiếp quản. Đã sửa nét bay mờ trên điện thoại tối và điểm sáng bị cắt ở 1920 × 768. Đối chiếu khung hình ở 160, 980, 1450, 2500 ms và khi bật giảm chuyển động. Ảnh ghép cục bộ ở `.runtime/motion-check/stages.jpg`. Đã ghi video trình duyệt `.runtime/motion-check/AeroLink-preview.mp4` 1440 × 900, 17,04 giây, cắt bớt khoảng chờ tải. FFmpeg giải mã trọn tệp không báo lỗi.
- Trên CSDL QA riêng cổng 55433, build production Next.js 14/14, npm.cmd run lint, npm.cmd run typecheck, Ruff, pip check, scripts/smoke.py đều đạt. Pytest 76/76 trong 17,40 giây. Lượt kiểm tra chuyển động ban đầu có 1 lỗi trên 4 bài do popup Leaflet cũ còn trong DOM. Sau sửa và bổ sung bài biểu đồ, chạy npm.cmd test --prefix frontend đạt 35/35 trong 1,5 phút, kể cả 5 bài bản đồ và chuyển động, kiểm tra tự động WCAG, bàn phím và hoạt động ngoại tuyến. Nhật ký ở `.runtime/motion-check` gồm build3.txt, types3.txt, lint3.txt, backend3.txt, smoke3.txt và suite.txt.
- Script visual và visual-states kiểm tra 156 ảnh trang và 120 ảnh theo trạng thái ở sáu độ rộng từ 360 đến 1920 px. Đã xem mẫu ảnh sáng và tối. Sau bản sửa Leaflet, kiểm tra thêm 48 ảnh của trang chủ, demo, nguồn và bản đồ. Không phát hiện tràn ngang toàn trang. Bốn ảnh ghép do lượt kiểm tra bổ sung ghi vào docs/qa/competition đã được tách sang `.runtime/motion-check/verified/contact` và khôi phục ảnh gốc, đối chiếu khớp từng byte. Chưa đo tốc độ khung hình trên thiết bị thật hoặc kiểm tra trên Safari và Firefox.
- Đã STOP.bat cụm QA và START.bat bản chính. Chỉ các cổng dự án 3000, 8100, 55432 lắng nghe trên 127.0.0.1. API trả ok, trang chủ, /demo, /map và /sources trả HTTP 200. Đã giữ dữ liệu chính, khóa cục bộ và bản đóng gói V3. Mã và bộ skill được ghi nhận ở 909426a trong lúc phiên khác đồng bộ Git.

## Cập nhật Vercel · 30/12/2026

- Hai dự án production đều READY, có metadata aeroSource trùng commit 909426a69f5533bd3358054c41f4e351398d7d9b. Trang [AeroLink](https://aerolink-dntu.vercel.app) chạy dpl_3wmPScHv4RvHJQhAUnX1koiwwvdD, API chạy dpl_36rv7tYQR3F2nqEsLGamGnxiESdE. Truy cập công khai GET /, /demo, /map, /sources, /api/catalog, /api/health và CSS trả 200. CSS đã có draw-route và prefers-reduced-motion. Đã thu hồi cả hai khóa tự tạo bởi vercel curl khi xem trước.
- Bản trình diễn dùng LSA và danh mục mô phỏng, tách khỏi dữ liệu, tài khoản và tải CV cục bộ. Chuẩn bị thư mục .runtime/vercel-909426a từ mã Git và cấu hình công khai của đợt trước, thêm rejected vào bộ xử lý match. Dự án Vercel chưa liên kết GitHub tự động.
- Kiểm thử cục bộ trên bản sao cấu hình demo tại 3137 và 8237. Build, typecheck đạt, lint có một cảnh báo window.location.assign của nút mở demo. Lượt đầu 10/11 Playwright vì bài kiểm tra liên kết đối chiếu giả định thứ hạng đầu thuộc nhóm kho vận. Sau khi chọn Nhân viên kho vận trong bản kiểm thử riêng cho LSA, đạt 11/11. Không thay đổi xếp hạng hoặc bài gốc trong kho. Đã xem public-dark.png và public-light.png. Pytest của kho đạt 76/76. Chỉ kiểm tra đọc trên production.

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
