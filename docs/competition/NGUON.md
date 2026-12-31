# Nguồn và phạm vi · 31/12/2026

Đối chiếu các trang sau ngày 31/12/2026 theo ngày máy dự án. Nguồn công khai cung cấp bối cảnh, không phải dữ liệu đầu vào cho số suất hoặc học phí.

1. [Cổng Đồng Nai · Việc làm vùng dự án](https://dongnai.gov.vn/vi/news/San-bay-Long-Thanh/giai-quyet-viec-lam-cho-nguoi-dan-vung-du-an-san-bay-long-thanh-13338.html) · 27/09/2020. Bối cảnh tái định cư Lộc An – Bình Sơn và sinh kế. Bài lịch sử, không dùng dự báo tiến độ hay tọa độ.

2. [Trảng Bom · Phiên giao dịch việc làm](https://trangbom.dongnai.gov.vn/vi/news/thong-bao/thong-bao-thong-tin-ve-phien-giao-dich-viec-lam-1590.html) · 08/05/2026. Thông báo hoạt động của Trung tâm Dịch vụ việc làm tại Nghĩa Trung. Nguồn đăng lại, không phải danh sách vị trí còn tuyển.

3. [Cao đẳng Kỹ thuật – Công nghệ Đồng Nai · Logistics](https://www.dncet.edu.vn/logistics/) · Chưa thấy ngày. Tham chiếu ngành đào tạo của trường. Chưa xác nhận lịch, đầu vào hay học phí của khóa ngắn hạn.

4. [Nhơn Trạch · Tuyển dụng phục vụ cảng Long Thành](https://nhontrach.dongnai.gov.vn/vi/news/thong-tin-tuyen-truyen/day-manh-tuyen-dung-lao-dong-cho-cang-hang-khong-quoc-te-long-thanh-1009.html) · 05/05/2026. Cổng địa phương dẫn thông tin Sở Nội vụ theo đề nghị ACV. Chỉ dùng bối cảnh ngành. Phải xác minh lại thời hạn với nơi tuyển.

5. [Sở Xây dựng Đồng Nai · Tăng chuyến xe](https://sxd.dongnai.gov.vn/vi/news/Trung-tam/bai-viet-tang-cuong-chuyen-xe-ket-noi-ben-xe-nga-tu-vung-tau-ben-xe-mien-dong-moi-phuc-vu-hanh-khach-hoc-sinh-sinh-vien-dip-nam-hoc-moi-13900.html) · 12/10/2026. Kết nối Bến xe Ngã tư Vũng Tàu và Bến xe Miền Đông mới. Tuyến khác, không suy ra giờ xe về từ sân bay.

6. [J. M. Plotts · Portland State University](https://pdxscholar.library.pdx.edu/open_access_etds/6900/) · 14/04/2025. Luận văn về khả năng đi làm ngoài giờ ban ngày bằng vận tải công cộng. Gợi ý câu hỏi nghiên cứu, không chuyển số liệu sang Đồng Nai.

[Thông báo ACV](https://acv.vn/vi/tuyen-dung/thong-bao-tiep-tuc-tuyen-dung-lao-dong-nam-2026-cang-hkqt-long-thanh?id=124231) lần đầu chỉ đọc được tiêu đề. V5 đã đọc trang đăng 11/11/2026 cùng [phụ lục](https://drive.google.com/file/d/1ZyIhIZzvVU6bfdBqXOEj-Ufvl1n9O6As/preview). Hạn trong thông báo là 20/11/2026. Ba chức danh kỹ thuật không cho biết số chỗ. Không đưa mức lương của đợt này vào hồ sơ mô phỏng. Chưa xác nhận tin còn tuyển, tài trợ, lịch xe, học phí, hợp tác hay tuyển dụng dành riêng cư dân. [Đối chiếu V5](../qa/v5/DATA_PROVENANCE.md). [Thể lệ](https://drive.google.com/file/d/1fCugWOi2jqw5GgoNaG4IJDy_9pGXrUBA/view) và [Kế hoạch](https://drive.google.com/file/d/1J0fM3WkW_xdh7jxU0634F1aUcMe8qZGX/view) đã đọc, xem [đối chiếu](V4.5_COMPLIANCE.md).

## Kiểm soát địa lý

Tên Lộc An – Bình Sơn và sân bay Long Thành có căn cứ từ nguồn 1. /map kế thừa dữ liệu nền và ghi công trong [tập lệnh](../../scripts/basemap.py). Các lat/lng trong [catalog](../../backend/catalog.json) là mốc minh họa khu vực, ví dụ 10,799 và 107,024 cho Lộc An – Bình Sơn. Không đủ nguồn để xác nhận chính xác tâm khu, cổng vào, điểm đón hay địa chỉ từng cơ sở. Không biến các điểm này thành tọa độ đã kiểm định. /shiftway dùng tọa độ đồ họa SVG, không dùng kinh vĩ độ để phát sinh giờ xe, không dẫn đường. Trước thí điểm ghi nguồn bản đồ công khai, hệ quy chiếu, ngày và người kiểm, sai số so với điểm công cộng do đơn vị vận hành xác nhận. Không ghi vị trí nhà.

## Tách năm lớp

[Danh mục nguồn](../../frontend/lib/evidence45.json) lưu tên, URL, công bố, ngày đọc, phạm vi, trạng thái và giới hạn. [Sổ cũ](../../frontend/lib/sources.json) ghi ngày thu thập và ngày rà soát. Xem mục VIAGS đã sửa hạn. Khảo sát trực tiếp chưa có. Hồ sơ và lịch giả lập ở [mô hình](../../backend/shiftway.py). Hệ số tài chính ở [bộ tính](../../frontend/lib/shiftway.ts). Kết quả tính tách ở [research](../../research/results45). Không công bố mức chính xác AI từ dữ liệu tự sinh. Hướng dẫn [phiên OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) và [trạng thái CP-SAT](https://developers.google.com/optimization/cp/cp_solver) dùng để giải thích kỹ thuật.
