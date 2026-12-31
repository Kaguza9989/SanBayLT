# Nguồn dữ liệu và phạm vi sử dụng

[Sổ nguồn chi tiết V3](docs/REAL_DATA_SOURCES.md) và [JSON tách biệt](frontend/lib/dongnai.json) được đọc trực tiếp ở /sources, không qua scripts/sources.py.

Bộ trình diễn tách **danh mục giả lập** khỏi **tài liệu công khai**. Không có thỏa thuận, sự bảo trợ hay quan hệ đối tác nào được xác nhận qua việc dẫn nguồn. Không có thông báo tuyển dụng trong bảng dưới đây được chuyển thành tin đang nhận hồ sơ.

[Đối chiếu độc lập V5](docs/qa/v5/DATA_PROVENANCE.md) ngày 31/12/2026 ghi quyền sử dụng, kiểm tra liên kết và thay đổi ở mục VIAGS.

## Dữ liệu mô phỏng

| Tệp | Nội dung | Giới hạn |
|---|---|---|
| `backend/catalog.json` | 40 vị trí J01–J40, 100 kỹ năng, 31 khóa C01–C31, 10 nhóm ngành, 7 vùng, vị trí bản đồ và từ điển đồng nghĩa | Kịch bản kỹ thuật do nhóm xây dựng. Tên bên tuyển, yêu cầu, mức lương, cung cầu, học phí, lịch học, tọa độ, thời hạn và xác nhận khóa đều là giả định. |
| `research/optimization_population.csv` | 1.000 người học tổng hợp cho thí nghiệm tối ưu | Không thu thập danh sách cư dân, không mô tả cơ cấu dân số thực tế. |
| `research/matching_cases.json` | 16 tình huống kiểm thử chức năng gợi ý nghề | Nhãn kỳ vọng do người xây dựng tình huống đặt. Chưa có nhãn độc lập từ chuyên gia hay người tìm việc. |
| `research/shield_cases.json` | Các tình huống đối chiếu thông báo | Kiểm thử xử lý nội dung. Không được dùng để suy luận mức độ gian lận ngoài thực tế. |

Các địa danh là nhãn vùng minh họa phục vụ khám phá. “Lộc An – Bình Sơn” chỉ khu tái định cư. Ranh giới không phản ánh hệ thống đơn vị hành chính hiện hành. Khoảng cách tính từ điểm quy ước của vùng, không dùng địa chỉ cư trú. Sự xuất hiện của DNTU trên bản đồ và trong tài khoản thử nghiệm không chứng minh trường đã cung cấp khóa học mô phỏng.

Trong API, bản ghi mẫu có `simulated=true`. Nguồn của từng vị trí là mã nội bộ trên giao diện và trong JSON. `verified=false` cho biết nội dung mẫu chưa được xác minh là tin thật. Việc phê duyệt tổ chức và việc xác minh từng tin là hai bước khác nhau.

## Nhật ký khảo cứu

Ngày thu thập và cập nhật là ngày nhóm ghi nhận nguồn tại máy dự án. Nếu nguồn công khai không ghi ngày cập nhật nội dung, nhóm không suy đoán ngày sửa trang. Trạng thái “đã đọc” chỉ áp dụng cho nội dung công khai được ghi trong cột phạm vi.

| Nguồn và URL | Thu thập | Cập nhật | Mốc thời gian hoặc thời hạn | Trạng thái và cách dùng |
|---|---|---|---|---|
| [Cổng thông tin Đồng Nai, đề án đào tạo nguồn lực tại chỗ](https://dongnai.gov.vn/vi/news/San-bay-Long-Thanh/ho-tro-dao-tao-viec-lam-phuc-vu-san-bay-long-thanh-51051.html) | 30/12/2026 | 31/12/2026 | Tin ngày 10/02/2025, giai đoạn 2024–2026 và định hướng 2030 | Đã đọc bài giới thiệu đề án. Phân biệt mục tiêu chính sách với kết quả đã đạt. |
| [Báo Đồng Nai, sinh kế sau tái định cư](https://baodongnai.com.vn/kinh-te/ha-tang-du-an/202608/dong-nai-tai-dinh-cu-khong-chi-la-noi-o-moi-ma-se-la-khoi-dau-moi-4403161/) | 30/12/2026 | 31/12/2026 | Bài báo 29/08/2026, không có hạn nộp | Đã đọc đoạn về khu Lộc An – Bình Sơn và nhu cầu định hướng nghề. Không nhân rộng phát biểu cá nhân thành kết quả khảo sát. |
| [ACV, ngày hội việc làm Long Thành](https://acv.vn/vi/tin-tuc/tin-tuc-hoat-dong-tong-cong-ty/gan-3-000-co-hoi-viec-lam-tai-ngay-hoi-viec-lam-cang-hkqt-long-thanh) | 30/12/2026 | 31/12/2026 | Thông báo ngày 14/08/2025 về sự kiện dự kiến 23/08/2025 | Chỉ dùng làm bối cảnh lịch sử. Số cơ hội dự kiến không thể hiện kết quả tuyển hoặc nhu cầu hiện nay. |
| [VIAGS, phục vụ hành khách tại Nội Bài](https://www.viags.vn/tuyen-dung/noi-bai/nhan-vien-phuc-vu-hanh-khach-cac-chuyen-bay-nam-2026-viags-noi-bai) | 30/12/2026 | 31/12/2026 | Đăng ký trực tuyến đến 20/08/2026, nộp trực tiếp 24/08/2026, đã qua | Đã đọc điều kiện ngoại ngữ và mốc nộp tại Nội Bài. Không áp dụng cho Long Thành. |
| [VIAGS, phục vụ hành lý tại Nội Bài](https://www.viags.vn/tuyen-dung/nhan-vien-phuc-vu-hanh-ly-viags-noi-bai) | 30/12/2026 | 31/12/2026 | Hạn đăng ký trực tuyến 30/12/2026 đã qua | TerraWing Shield dùng bản tóm tắt lịch sử đã đối chiếu trên trang VIAGS. Chưa xác minh trực tiếp với đơn vị phát hành. |
| [SAGS, thi tuyển tại Đà Nẵng](https://sags.vn/recruitment-dad.html) | 30/12/2026 | 31/12/2026 | Lịch thi phục vụ hành lý 09/12/2026 đã qua | Chỉ thấy mốc thi trong bản lập chỉ mục, chưa xác nhận lại ở trang động. Không áp dụng lịch ở Đà Nẵng cho Long Thành. |
| [SASCO, bán hàng tại Tân Sơn Nhất](https://www.sasco.com.vn/find-jobs/nhan-vien-ban-hang-san-bay-quoc-te-tan-son-nhat--1700) | 30/12/2026 | 31/12/2026 | Hạn 31/10/2026, đã qua | Đã đọc phần mô tả và hạn. Lương thỏa thuận. Chỉ tham khảo loại hình việc làm tại nhà ga. |
| [DNTU, ngành Logistics và Quản lý chuỗi cung ứng](https://dntu.edu.vn/index.php/logistics-va-quan-ly-chuoi-cung-ung) | 30/12/2026 | 31/12/2026 | Trang giới thiệu ngành, không có hạn nộp được dùng | Đã đọc phần giới thiệu kỹ năng. Không lấy chỉ tiêu, học phí hoặc tỷ lệ việc làm từ đây. |
| [Cao đẳng Công nghệ Quốc tế LILAMA 2, đào tạo hàng không](https://lilama2.edu.vn/home/thong-tin-tuyen-sinh/tuyen-sinh-chuong-trinh-hang-khong-nam-2024-1896.html) | 30/12/2026 | 31/12/2026 | Tin 19/04/2024, đợt cũ | Đọc nội dung giới thiệu bảo dưỡng tàu bay, không coi là khóa mở đăng ký. |
| [Reimers và Gurevych, Sentence-BERT](https://aclanthology.org/D19-1410/) | 30/12/2026 | 31/12/2026 | Công bố 2019, không áp dụng thời hạn | Bài khoa học đã công bố. Cơ sở dùng vector câu và độ tương tự cosin. |
| [Reimers và Gurevych, biểu diễn câu đa ngôn ngữ](https://aclanthology.org/2020.emnlp-main.365/) | 30/12/2026 | 31/12/2026 | Công bố 2020, không áp dụng thời hạn | Cơ sở tham khảo về chuyển giao biểu diễn giữa các ngôn ngữ. |
| [Thẻ mô hình MiniLM đa ngôn ngữ](https://huggingface.co/sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2) | 30/12/2026 | 31/12/2026 | Phiên bản cố định trong `backend/fetch_model.py` | Đã đối chiếu kho chính thức, giấy phép Apache-2.0, kiểm tra mã băm hai tệp khi tải. |

## Nền bản đồ

| Nguồn và URL | Thu thập | Cập nhật | Thời hạn | Cách dùng |
|---|---|---|---|---|
| [OpenStreetMap và các cộng tác viên](https://www.openstreetmap.org/copyright) | 30/12/2026 | 31/12/2026 | Ảnh chụp dữ liệu ngày 30/12/2026, không có thời hạn tuyển dụng | Trích 5.926 đối tượng đường, sông và sân bay qua Overpass. Dữ liệu địa lý theo ODbL, không xác minh địa điểm tuyển dụng. |

Bản trích nằm ở [roads.json](frontend/public/roads.json), chương trình lấy dữ liệu ở [basemap.py](scripts/basemap.py), truy vấn qua [Overpass](https://overpass-api.de/api/interpreter). Không cần chạy lại để trình diễn. Giữ thông tin ghi công và [giấy phép ODbL](https://opendatacommons.org/licenses/odbl/1-0/) khi phân phối bản trích. Để cập nhật trang /sources từ bảng nguồn sau khi chỉnh sửa, chạy `python scripts/sources.py` rồi dựng lại frontend.

## Trước khi nhận dữ liệu vận hành

1. Đề nghị đơn vị phát hành xác nhận quyền sử dụng và cung cấp URL gốc cùng ngày đăng, ngày sửa, hạn áp dụng và tiêu chí tuyển.
2. Ghi phiên bản và kết quả xác minh từng bản tin. Lấy mẫu kiểm tra thủ công sai lệch giữa văn bản gốc và dữ liệu đã chuẩn hóa.
3. Loại khỏi kết quả hiện hành nếu quá hạn hoặc bị thu hồi. Đưa bản lưu phục vụ nghiên cứu vào kho tách biệt có chính sách lưu giữ và xóa.
4. Chỉ đo kết quả có việc làm khi có bằng chứng được phép sử dụng. Không suy ra việc làm từ việc hoàn thành khóa học.
