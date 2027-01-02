# Hệ thống Dữ liệu & Truy xuất Nguồn — TerraWing Đồng Nai V13

Ngày rà soát gần nhất: **02/01/2027**  
Đội thi: **DNTU SKYROOTS · Trường Đại học Công nghệ Đồng Nai**

## 1. Cập nhật cơ quan quản lý & địa giới hành chính Đồng Nai (Đã xác minh `.gov.vn`)

| Hạng mục | Nội dung xác minh hiện hành | Nguồn kiểm chứng | Phân loại |
| --- | --- | --- | --- |
| Cơ quan quản lý lao động & việc làm | **Sở Nội vụ tỉnh Đồng Nai** (thành lập trên cơ sở hợp nhất Sở Nội vụ & Sở LĐ-TB&XH từ `01/03/2025`), phối hợp **Sở Giáo dục và Đào tạo** về mạng lưới cơ sở giáo dục nghề nghiệp. | `dongnai.gov.vn`, `chinhphu.vn` (kiểm tra `02/01/2027`) | **Đã xác minh** |
| Đơn vị hành chính vùng sân bay Long Thành | **Nghị quyết 1662/NQ-UBTVQH15** (`16/06/2025`, hiệu lực `01/07/2025`): sắp xếp toàn bộ thị trấn Long Thành, xã Lộc An, xã Bình Sơn và xã Long An thành **xã Long Thành**. | `chinhphu.vn` (kiểm tra `02/01/2027`) | **Đã xác minh** |
| Đề án nguồn nhân lực tại chỗ Long Thành | **QĐ 366/QĐ-UBND** (`07/02/2025`): mục tiêu đào tạo ~4.800 lao động (1.600 + 3.200) giai đoạn 2024–2026, định hướng 2030; tổng kinh phí >121 tỷ ₫ (gồm >72 tỷ ₫ vốn vay HS-SV). | `dongnai.gov.vn` (kiểm tra `02/01/2027`) | **Đã xác minh** |
| Hỗ trợ học nghề hộ thu hồi đất & nông thôn | **QĐ 12/2024/QĐ-TTg** (hiệu lực `01/08/2024`, thời hạn 5 năm) & **QĐ 46/2015/QĐ-TTg** Điều 4: trần tối đa 3.000.000 ₫ (thu hồi đất / hộ nghèo), 2.500.000 ₫ (cận nghèo), 2.000.000 ₫ (lao động nông thôn khác). | `chinhphu.vn` (kiểm tra `02/01/2027`) | **Đã xác minh** |
| Thẻ học nghề bộ đội xuất ngũ | **Nghị định 27/2016/NĐ-CP** & **Nghị định 61/2015/NĐ-CP**: thanh toán học nghề sơ cấp qua Thẻ học nghề (hạn 12 tháng, tối đa 12 tháng lương cơ sở tùy chi phí khóa học). Mức `6.000.000 ₫` mặc định là con số tham khảo có thể tự chỉnh. | `chinhphu.vn` (kiểm tra `02/01/2027`) | **Đã xác minh (khung) / Ước tính (mặc định)** |

## 2. Cơ sở đào tạo & Kênh tuyển dụng chính thống (Đã xác minh)

1. **Trường CĐ Công nghệ Quốc tế LILAMA 2 (D-TEC):** `https://dtec.lilama2.edu.vn` (Km 32, QL51, Long Phước, Đồng Nai).
2. **Trường CĐ Cơ giới & Thủy lợi (VCMI):** `https://vcmi.edu.vn` (QL1A, Hố Nai 3, Đồng Nai).
3. **Trường Đại học Công nghệ Đồng Nai (DNTU):** `https://dntu.edu.vn` (Trảng Dài, Biên Hòa, Đồng Nai).
4. **Trung tâm Dịch vụ việc làm tỉnh Đồng Nai:** `https://vieclamdongnai.gov.vn` (trực thuộc Sở Nội vụ Đồng Nai).
5. **Kênh tuyển dụng hàng không chính thống:** `acv.vn`, `viags.vn`, `sags.vn`, `dongnai.gov.vn`.

## 3. Phân tách minh bạch dữ liệu Thực tế vs Ước tính vs Mô phỏng

- **Đã xác minh (`verified`):** Văn bản pháp luật, tên 4 cơ sở đào tạo, kênh công lập ngoài hệ thống (`vieclamdongnai.gov.vn`, `acv.vn`, `viags.vn`), tọa độ khu vực và bản đồ đường bộ OpenStreetMap ODbL (`/roads.json`).
- **Tham khảo (`reference`):** Khung lương một số vị trí kho vận đối chiếu bản tin cũ `vieclamdongnai.gov.vn` (DN05) và mô tả vị trí lịch sử VIAGS/SASCO.
- **Ước tính (`estimate`):** Học phí khóa ngắn hạn, chi phí hồ sơ theo đặc thù nghề (`350k–750k ₫`), khoảng cách đường bộ (`1,28 × đường thẳng`, ~34 km/h xe máy) khi chưa có API định tuyến thời gian thực.
- **Mô phỏng (`simulated`):** 4 tin tuyển dụng đối tác mẫu dùng để kiểm chứng luồng nộp CV & mời phỏng vấn, hồ sơ ứng viên mẫu trong phiên trải nghiệm, cơ cấu phân rã nhóm ngành theo tổng 4.800 lao động QĐ 366 và 6 tình huống Thử nghề `/practice`.
- **Hết hạn (`expired`):** Toàn bộ các tin tuyển dụng cũ năm 2026 (VIAGS Nội Bài, SASCO TSN, ACV 11/2026, DN05/DN06) chỉ lưu trong bảng lịch sử tại `/sources`, **không dùng làm tin đang tuyển** trên `/jobs`.

## 4. Trạng thái khảo sát thực địa

- Biểu mẫu khảo sát của đội: `https://forms.gle/Kmvwy9Giiq8DvqGb9`.
- Số phản hồi đã ẩn danh và xác minh hiện có trong kho mã nguồn: **0** (không tự tạo phản hồi giả, không tự điền form). Đội thi có thể xuất CSV ẩn danh sau khi khảo sát thực địa và nạp trực tiếp tại `/sources`.
