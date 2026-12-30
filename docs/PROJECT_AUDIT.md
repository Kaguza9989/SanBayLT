# Biên bản kiểm định AeroLink Đồng Nai

Biên bản mốc trước V3. Xem [kiểm tra V3](qa/v3/README.md) và [bàn giao](../HANDOFF.md).

**30/12/2026 · Sẵn sàng trình diễn cục bộ trên máy đã chuẩn bị.** Chưa sẵn sàng vận hành với hồ sơ thật hoặc tuyên bố hiệu quả việc làm. [Bộ kiểm thử](qa/competition/verification.txt) · [Ảnh và phép đo](qa/competition/README.md) · [Kịch bản 90 giây](DEMO_SCRIPT.md) · [Hồ sơ và thể lệ](COMPETITION_REVIEW.md).

## Mốc và phương pháp

Kiểm tra cấu trúc thư mục, tài liệu hợp đồng, mã ứng dụng, API, CSDL, thuật toán, đầu vào, script khởi chạy, mã nghiên cứu và kiểm thử. Không kiểm toán mã của mọi thư viện, tệp nhị phân hay từng dòng dữ liệu sinh tự động. Thư mục làm việc không có lịch sử Git khả dụng. Trước khi sửa có lưu bản mã nguồn cục bộ trong `.runtime/audit-20261230-214414/source-before.zip`. Giữ gói nguồn cũ và dữ liệu PostgreSQL chính. Không triển khai ra ngoài.

Bản trước qua 10 bài Playwright sẵn có nhưng chúng chưa kiểm tra kết quả đầu có thực sự đứng đầu, cookie trong demo hay trợ năng ở các bước tương tác. Vì thế cần chạy cả ca thành công, ca thất bại, phép kiểm ở máy chủ và đối chiếu trực quan.

## Những phần đã hoạt động

| Vai trò hoặc khu vực | Đã thao tác trực tiếp trên bản cục bộ | Phạm vi thực tế |
|---|---|---|
| Khách, giám khảo | Điều hướng, đăng nhập sai, bản đồ, bộ lọc, khóa học, nguồn, A–D, đặt lại, toàn màn hình | Danh mục mẫu và tính toán tại máy. Không có tài khoản giám khảo hay quyền quản lý cấp cho khách |
| Người lao động | Đăng ký, tư vấn không CV, xác nhận, so sánh, đồ thị, đổi phương án, in PDF, đánh dấu hoàn thành, lưu và tải lại | Ghi hồ sơ PostgreSQL trong QA. Hoàn thành là tự khai, in qua trình duyệt |
| Sinh viên | Mở hồ sơ mẫu và kiểm tra ngôn ngữ, chữ lớn, giao diện tối sau tải lại. Kiểm riêng luồng CV bằng tệp tự dựng | PDF qua trình duyệt, DOCX qua kiểm thử API. Không có xác thực bằng cấp |
| Doanh nghiệp | Bổ sung hồ sơ, chờ duyệt, đăng và sửa tin thực tập, gợi ý kỹ năng cần duyệt, đặt đào tạo, xem tiến độ, xóa tin thử | Bản ghi SQL, kiểm tra chủ sở hữu. Không truyền đến cổng tuyển dụng ngoài |
| Nhà trường | Làm mới, tiếp nhận, soạn lớp, sửa số liệu học và đầu ra, xóa lớp thử | Liên kết đơn với trường, số liệu do tài khoản nhập. Không cấp chứng chỉ |
| Quản lý | Xác minh và thu hồi, lọc báo cáo, dữ liệu trống, bản đồ, tải PDF/XLSX/CSV, nhập nhu cầu tổng hợp ngoài demo | Có giới hạn quyền API, số lượng mô phỏng và báo cáo lớp chưa đối soát thực địa |
| Nghiên cứu | Kiểm tra 16 hồ sơ, 36 tin và 20 biến thể, so bốn phương pháp trên 34 cấu hình | Có [dữ liệu đầu ra](EXPERIMENT_RESULTS.md), chưa kiểm định độc lập |

Trong các luồng trên, nút chính gọi được API hoặc thay đổi trạng thái giao diện như thiết kế. Một số chức năng là công cụ minh họa. Đồ thị giải thích quan hệ đã cấu trúc. Bản đồ chỉ mô phỏng điểm đặt. Tên doanh nghiệp và mức lương mẫu không phải tin đang tuyển. Bảng theo dõi có dữ liệu sinh bằng mã. “Xác minh” do quản lý xét thủ công. “In / Lưu PDF” gọi hộp thoại in. Chưa có chức năng tự ứng tuyển, ghi danh giữ chỗ, thanh toán, giải ngân hoặc bảo đảm việc làm.

## Vấn đề phát hiện, sửa đổi và kiểm chứng

| Mã | Vấn đề ban đầu hoặc khoảng trống | Thay đổi và cách đối chiếu |
|---|---|---|
| 01 | Màn hình trình diễn vẫn khởi tạo phiên của ứng dụng chính | Tách phần khởi tạo demo, bỏ cookie và giới hạn API. Kiểm tra khi đã đăng nhập quản lý và đo truy vấn SQL |
| 02 | Việc cách ly dữ liệu tư vấn phụ thuộc cờ do giao diện truyền | API demo cố định danh mục, kiểm tra với tin thử bên ngoài và cờ demo=false |
| 03 | Kiểm tra tin demo có thể dùng tham chiếu lịch sử của ứng dụng chính | API riêng chỉ cho mẫu AL-027, đọc nguồn tại chỗ. Kiểm tra tình huống VIAGS và cả tab C |
| 04 | Mẫu nông nghiệp mở sẵn J01, dễ tưởng đó là kết quả xếp đầu | Demo mặc định bỏ mục tiêu. So sánh mã nghề mở ra với phần tử đầu của phản hồi thật. Giữ khả năng chọn mục tiêu thủ công |
| 05 | Người dùng dễ bỏ qua bước xác nhận hoặc hiểu nhầm điểm | Buộc có kỹ năng xác nhận trong demo, phân biệt hạng với mục tiêu, nêu căn cứ, khoản đóng góp, chênh với nghề thứ hai và tín hiệu cần kiểm tra |
| 06 | Trùng tên giữa kỹ năng và chứng chỉ gây nhầm, nhãn lặp | Tách tiền tố chứng chỉ, lọc trùng nhãn, định dạng điểm theo ngôn ngữ. Kiểm tra ảnh và so sánh nghề |
| 07 | Đồ thị hiện tổng tuyển cả khi đã tuyển một phần | Tính nhu cầu còn lại từ chỉ tiêu trừ số đã tuyển. Kiểm tra mã và dữ liệu nghiệp vụ |
| 08 | Hai nút đồ thị không khớp tên truy cập được với chữ hiển thị | Dùng nội dung nhãn thật và mô tả liên kết theo ID. Chạy axe, thử bàn phím, thu phóng và đặt lại |
| 09 | Chưa xem được độ phù hợp trước học và chênh lệch trên cùng đầu vào | Thêm chỉ số, bảng tiền và suất học, hạt giống, cách tính cùng trạng thái nghiệm. Đối chiếu API, tính lại từ bộ kỹ năng và chạy 30 cặp |
| 10 | Có thể nhầm so sánh với gốc, số của lượt trước hoặc phương án dự phòng | Cảnh báo khi đang tính lại, nút chạy đưa đến bảng, nhãn dự phòng, gạch ngang khi mẫu số rỗng. Thử nhu cầu 0, hoàn thành 0 và kết quả bất thường |
| 11 | Mất mạng, lỗi HTTP dạng HTML hoặc kết quả thiếu trường khó hiểu | Hạn chờ, hủy yêu cầu cũ, kiểm tra dạng dữ liệu, thông báo và cơ chế thử lại. Ngắt mạng sau khi đã nhập, mô phỏng 503, lỗi cấu trúc rồi phục hồi |
| 12 | Một lượt tải dữ liệu bản đồ lỗi có thể làm hỏng các lượt sau | Bỏ tham chiếu tải thất bại để lần tải mới có thể thử lại. Kiểm tra bản đồ cục bộ và các lớp |
| 13 | Bộ lọc thiếu kỹ năng phát sinh, bán kính âm, mức lương sai, mã tin cũ và danh mục rỗng | Bổ sung lựa chọn từ nghề và khóa, kiểm tra đầu vào, báo tin đã hết, chỉ dẫn khi trống. Thử giới hạn và xóa bộ lọc |
| 14 | Biểu đồ trống và nhãn thời gian có thể gây hiểu sai | Ẩn biểu đồ khi không có tin, phân biệt tháng với năm và đầu ra tự báo cáo. Thử khoảng ngày đảo ngược và tương lai |
| 15 | Luồng thuyết trình phải tìm đường chuyển vai, thao tác trên màn hình nhỏ khó nhận biết | Bốn mốc tiến trình, nút đổi góc nhìn, gợi ý vuốt ngang, nút về đầu, tiêu điểm, liên kết bỏ qua điều hướng và kích thước vùng chạm. Duyệt hai chủ đề trên sáu kích thước |
| 16 | Đăng nhập mẫu có thể hiện khi hệ thống không cho dùng mẫu | Backend mặc định tắt chế độ mẫu. Giao diện đọc cấu hình máy chủ, phiên mẫu cũng bị chặn khi tắt. Kiểm thử API |
| 17 | Có thể xét tổ chức mới chưa có hồ sơ và nhầm trường trùng tên | Chặn phê duyệt thiếu dữ liệu, khóa bản ghi khi xét, dùng mã tài khoản để xác định đơn đã nhận. Thử duyệt, nhận đơn, thu hồi |
| 18 | Dữ liệu khác kiểu, trường dư, tên miền sai hoặc trường báo cáo quá dài | Kiểm tra kiểu chặt, miền hợp lệ, ký tự điều khiển, giới hạn bộ lọc và chuẩn hóa ô xuất. Kiểm thử phản hồi 422 và bản tải xuống |
| 19 | CV thiếu tiêu đề dễ bị chép toàn văn sang kinh nghiệm | Chỉ lấy đoạn có tiêu đề, bỏ một số dòng liên hệ, thêm xóa bản xem trước. Thử PDF tự dựng có email. Nội dung đã trích vào ô nhập cần người dùng sửa riêng |
| 20 | Tham số SQL, trường lạ hoặc đường dẫn có thể hiện trong log và lỗi | Giấu tham số SQL, giảm phản hồi lỗi, tắt access log Uvicorn. Kiểm thử chuỗi đánh dấu và xem log chạy thử |
| 21 | Thiếu giới hạn ở một số đường dẫn tốn tài nguyên | Dùng chung hạn mức theo nhóm, thêm giới hạn GET, suy luận và số tác vụ song song. Kiểm tra 429 bằng bộ đếm thử |
| 22 | Truy vấn đọc thừa tài khoản, lặp tìm trường và giữ kết nối khi tính điểm | Lọc ở SQL, chỉ lấy cột cần khi công bố, gom tra trường, bỏ tra token rỗng, trả kết nối trước khi xếp nghề. Đo API demo riêng. Chưa có đo tải nhiều người |
| 23 | AeroShield từng bỏ sót điều kiện bằng lái, yêu cầu mua dụng cụ và báo nhầm mô tả phí | Bổ sung kiểm tra theo ngữ cảnh và phủ định. Chạy lại cả bộ cũ và biến thể. [Kết quả cùng hạn chế](EXPERIMENT_RESULTS.md) |
| 24 | Thử tích hợp có thể làm lẫn dữ liệu và ảnh với bản dùng hằng ngày | Cụm PostgreSQL QA riêng, đường dẫn ảnh và gói nguồn riêng. STOP kiểm tra trạng thái cụm, không xóa dữ liệu hay khóa |
| 25 | Thiếu dấu vết so sánh và hướng dẫn phù hợp thời lượng thi | Mã chạy tách biệt, JSON, CSV, ghi thời gian, bài kiểm tra UI, cập nhật hướng dẫn, đánh giá theo bản thể lệ được cung cấp |

## Kiểm tra cuối và giới hạn

- Lint, TypeScript, build production hoàn tất bước tạo trang 14/14 theo log Next.js, Ruff, pip check và kiểm tra nhanh toàn tuyến đều qua. **66 ca pytest** với CSDL tạm, **26 bài Playwright** trên PostgreSQL QA. [Log chạy](qa/competition/verification.txt) và [mã kiểm tra bổ sung](../frontend/tests/controls.spec.ts).
- **276 ảnh** gồm 13 trang và 10 trạng thái, sáng và tối, 390×844, 768×1024, 1366×768, 1920×1080 cùng 360×800 và 1440×900. Không thấy tràn ngang toàn trang, sai chủ đề hay lỗi JS trong lượt chụp. Các lỗi 401, 403, 422, 429, mất mạng và 503 ở ca kiểm tra lỗi được chủ động tạo trong phạm vi cục bộ.
- Kiểm tra trợ năng tự động cho 8 trang công khai và kết quả tư vấn, so sánh ở chế độ tối. Đã xem ảnh ghép và ảnh gốc chọn lọc. Không suy rộng sang mọi kết hợp nút, trình đọc màn hình, phiên bản hệ điều hành hoặc thiết bị. Chưa có thử nghiệm điện thoại thật, máy chiếu, Safari, Firefox, người lao động ít kỹ năng số, tải đồng thời cao, cài mới máy khác hoặc khôi phục sau thảm họa.
- Không tuyên bố thời gian nói thực tế đủ 90 giây, điểm thi chính thức, thỏa thuận đối tác, nguồn tuyển thật hay số người có việc. Cần chủ thể chịu trách nhiệm dữ liệu, bảo vệ CV, đánh giá công bằng và theo dõi sau học trước thí điểm. [Hạn chế bảo mật](SECURITY_REVIEW.md) · [Điều kiện dự thi](COMPETITION_REVIEW.md).
