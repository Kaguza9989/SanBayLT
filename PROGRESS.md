# Tiến độ AeroLink Đồng Nai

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
