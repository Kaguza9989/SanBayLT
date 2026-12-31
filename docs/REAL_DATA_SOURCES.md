# Hồ sơ công khai Đồng Nai · kiểm tra lại 31/12/2026

[Bộ dữ liệu](../frontend/lib/dongnai.json) có 9 bản ghi, tra theo mã tại [/sources](http://localhost:3000/sources#local). Mỗi bản ghi có đơn vị, địa bàn, công việc hoặc khóa học, kỹ năng, điều kiện, thu nhập hoặc phí, URL, mục đối chiếu và mốc thời gian. Giá trị null là chưa biết. Ngày cập nhật hay làm mới không thay cho ngày công bố lần đầu. CX01 công bố ngày 11/11/2026. Tám hồ sơ khác chưa có ngày công bố lần đầu. [Kiểm chứng V5](qa/v5/DATA_PROVENANCE.md) giải thích từng nguồn. Chưa có đối tác hoặc xác nhận đang mở.

| Mã | Nguồn và cách kiểm tra | Phạm vi |
|---|---|---|
| DN01–04 | [Trung tâm Dịch vụ việc làm Đồng Nai, cập nhật 26/11](https://vieclamdongnai.gov.vn/tu-van/tong-hop-tuyen-dung-thang-11-2026-tu-19-11-2026-25-11-2026-21702.html), tìm Optima, Koken và Kinbest | Tin lịch sử. Optima nêu kho – xe nâng tại **KCN** Lộc An – Bình Sơn. Kinbest nêu chứng chỉ ở địa bàn khác. Không suy rộng điều kiện giữa các tin. |
| DN05 | [Yong Miao, NTD16417](https://vieclamdongnai.gov.vn/viec-lam/nhan-vien-kho-biet-lai-xe-nang-44833.html) | Hết hạn 25/07/2026. Kiểm tra chứng chỉ, một năm kinh nghiệm, tiếng Trung cơ bản và mức lương đã đăng. |
| DN06 | [Fine Cable Vina, NTD10736](https://vieclamdongnai.gov.vn/viec-lam/nhan-vien-kho-45128.html) | Hết hạn 20/07/2026, kiểm tra văn phòng và lái xe nâng. Địa chỉ liên hệ có thể khác địa điểm làm việc. |
| DT01 | [D-TEC LILAMA 2](https://dtec.lilama2.edu.vn/san-pham/co-khi-dong-luc/van-hanh-xe-nang-23.html) | Đối chiếu nội dung và hình thức đào tạo. Không suy diễn từ mục trống hoặc ô đặt lịch rằng được cấp chứng chỉ hay miễn phí. |
| DT02 | [ĐH Công nghệ Đồng Nai](https://dntu.edu.vn/logistics-va-quan-ly-chuoi-cung-ung) | Mã ngành, tổ hợp, văn bằng, thời lượng. Đây là lộ trình dài hạn. |
| CX01 | [Thông báo ACV](https://acv.vn/vi/bai-viet/thong-bao-tiep-tuc-tuyen-dung-lao-dong-nam-2026-cang-hkqt-long-thanh) | Đã đọc [bản quét](https://drive.google.com/file/d/1ZyIhIZzvVU6bfdBqXOEj-Ufvl1n9O6As/preview) trên trang ACV. Hạn 20/11/2026 tại mục IV.2 đã qua. Phụ lục mô tả ba chức danh kỹ thuật, không nêu số suất. Mức lương ở mục I.2 chỉ áp dụng cho thông báo này. |

[Cổng Đồng Nai](https://dongnai.gov.vn/vi/news/San-bay-Long-Thanh/dao-tao-nghe-cung-ung-lao-dong-cho-san-bay-long-thanh-54727.html) mô tả mục tiêu đào tạo và hỗ trợ tìm việc tới 2030. Đây là căn cứ chọn đề tài. Khu tái định cư là địa bàn **đề xuất** thí điểm, khác với khu công nghiệp ghi trên tin. Không khẳng định cư dân đã tham gia.

## Quy trình cập nhật

1. Lưu một mã cho mỗi cặp đơn vị và vị trí trong mỗi đợt. Chỉ chép thông tin công khai cần thiết, không ghi số liên lạc cá nhân. Kiểm tra lại toàn văn, URL, mốc cập nhật và hạn. Để trống trường thiếu. Người thứ hai cần đối chiếu trước khi dùng ngoài demo.
2. Phân loại documented khi đã đọc mô tả chương trình, historical cho tin được dùng làm mẫu lịch sử, unverified nếu chưa xem được nội dung. Tách hiệu lực expired hoặc unknown. Hiện chưa hỗ trợ phát hành tin còn hiệu lực từ kho này. Muốn xác nhận còn mở phải hỏi đơn vị, ghi bằng chứng, ngày hết hạn và người duyệt. Khi không rõ hoặc bị rút, giữ ngoài tra cứu tin đang tuyển.
3. Dữ liệu giả lập ở backend/catalog.json, có nhãn riêng. Không nhập bản ghi công khai vào API, bản đồ, bộ giải, dữ liệu huấn luyện hay nghiên cứu. Chạy pytest, build lại và kiểm tra từng liên kết trước khi trình bày. Các mô tả có thể thay đổi sau ngày ghi nhận.
