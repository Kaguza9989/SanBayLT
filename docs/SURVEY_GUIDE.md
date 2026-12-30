# Hướng dẫn khảo sát tại chỗ

[In 4 trang A4](PHIEU_KHAO_SAT.pdf) · [Mẫu CSV trống](KHAO_SAT.csv) · [Công cụ tổng hợp](../scripts/survey.py)

## Trước khi mời

Đề nghị trường duyệt cách mời và quản lý dữ liệu. Chỉ mời người trưởng thành tự nguyện. Chỉ định một người giữ phiếu, chốt kênh rút lui, ngày tổng hợp và nơi cất phiếu trước khi bắt đầu. Đọc lời mở trên phiếu. Không ghi âm, chụp người, lấy tên, CCCD, tài khoản, số điện thoại hay CV. Không nhập dữ liệu khảo sát vào AeroLink. Nếu từ chối hoặc rút đồng ý, dừng và hủy phiếu tương ứng. Không suy luận quan hệ hợp tác từ câu trả lời.

Mỗi phiếu dùng mã ngẫu nhiên P và 5 ký tự chữ hoa A–Z hoặc số, không ghép từ ngày sinh hay mã sinh viên. Giao mã cho người tham gia. Chỉ nhóm phụ trách truy cập. Xóa phiếu và CSV thô trong 30 ngày hoặc sớm hơn khi rút đồng ý. Chỉ báo cáo kết quả gộp, không công bố ô ít hơn 5 người. Nếu theo dõi dài hơn phải có quy trình và đồng ý riêng.

## Điều phối

- Trang 1 LD cho người lao động, trang 2 DN cho người tuyển dụng, trang 3 DT cho cơ sở đào tạo. Đọc nguyên văn, khoanh tối đa một lựa chọn mỗi câu. DN/DT chỉ trả lời trong phạm vi họ biết. Nếu họ có văn bản công khai, đối chiếu qua quy trình sổ nguồn riêng.
- Trang 4 là phần tự nguyện thêm cho LD. Giữ cùng mã, hỏi lại đồng ý. Không yêu cầu đăng nhập. Dùng cùng thiết bị, cỡ chữ, ngôn ngữ và điều kiện mạng. Cho thời gian làm quen chuột hoặc chạm. Không chỉ nút hay gợi ý đáp án.
- Giao bộ A gồm DN01 và DT01, bộ B gồm DN05 và DT01 trong [sổ nguồn](REAL_DATA_SOURCES.md). G dùng đúng bài gốc, W mở [/sources](http://localhost:3000/sources) và có thể bấm nguồn. Luân phiên theo khối bốn phiếu LD bắt đầu thử, theo thứ tự GW với A trước, WG với A trước, GW với B trước, WG với B trước. Lượt hai đổi cả cách và tin. Đánh dấu thứ tự trên trang 4. Ghi số thứ tự khối bằng thứ tự nhập, giữ nguyên thứ tự dòng. Nếu trang gốc đổi hoặc không truy cập được, dừng đợt để kiểm tra lại, không tính thành lỗi người dùng.
- Đọc nhiệm vụ trên trang 4 và nêu tên tin được giao. Bắt đầu khi người thử sẵn sàng, dừng khi họ chốt câu trả lời hoặc sau 180 giây. Làm tròn lên giây, tối thiểu 1. Nếu có hỗ trợ thao tác, ghi 1. Không đọc hộ đáp án. Sau từng lượt hỏi mức dễ dùng. Chỉ giải thích sau hai lượt.
- Chấm đúng khi đủ 3 ý gồm thao tác có trong DT01 như lái an toàn, điều còn phải hỏi như học phí hoặc loại chứng chỉ, và tình trạng tin kèm lý do. DN01 thiếu hạn nên phải hỏi lại. DN05 hết hạn 25/07/2026. Hai người chấm độc lập trước khi thống nhất mã cuối, nếu bất đồng thì tra lại nguồn. Đừng đánh dấu đạt khi câu trả lời là chắc chắn được nhận việc.

## Nhập và kiểm tra

Dùng bản sao trong vùng dữ liệu cục bộ được bảo vệ, không sửa mẫu. Nếu nhập bằng Excel, chọn nhập văn bản UTF-8, phân cách dấu phẩy, xuất CSV UTF-8 giữ nguyên tên cột. Không nhập ghi chú tự do. Một dòng mỗi mã, kể cả khi làm cả hai lượt. Chỉ nhập khi dong_y bằng 1. Nhập nhom đúng LD, DN hoặc DT. Mã lựa chọn là số thứ tự trên phiếu, bỏ trống câu không trả lời và nhóm khác.

| Nhóm | Các cột theo thứ tự câu |
|---|---|
| LD | rao_can, ca, uu_tien |
| DN | yeu_cau, kiem_tra |
| DT | dau_ra, con_lop |
| Thử LD | thu_tu là GW hoặc WG. Với mỗi đuôi goc và web, giay từ 1–180, dung và giup là 0/1, de từ 1–5 hoặc trống. Lượt bỏ dở ghi dung=0, lượt chưa bắt đầu trống toàn bộ. |

```powershell
New-Item -ItemType Directory -Force .runtime/field
# Chỉ tạo lần đầu, không chép đè file đang nhập
if (!(Test-Path .runtime/field/data.csv)) { Copy-Item docs/KHAO_SAT.csv .runtime/field/data.csv }
.venv\Scripts\python.exe -X utf8 scripts/survey.py .runtime/field/data.csv
```

Chương trình không gửi dữ liệu. Lỗi chỉ định dòng và cột. JSON in ra terminal có đếm lựa chọn, số bỏ qua, mẫu số, tỷ lệ đúng (0–1), số cần giúp, trung vị giây của lượt đúng, số đánh giá và trung vị dễ dùng. Mục cap so từng cặp đã làm cả hai, chênh thời gian chỉ tính cặp cùng đúng. null nghĩa là chưa đủ dữ liệu, không diễn giải thành 0. Đổi thứ tự giảm nhưng không loại hết hiệu ứng nhớ. Nhóm tự nguyện nhỏ không đại diện cư dân.
