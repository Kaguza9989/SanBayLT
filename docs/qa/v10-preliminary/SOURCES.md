# Nguồn và phép đối soát sơ khảo

Ngày 01/01/2027. Phạm vi gồm các mục 13, 14 và 16. [Dữ liệu cho màn hình minh chứng](../../../frontend/lib/preliminary-evidence.ts) tách khỏi danh mục mô phỏng. Không gửi biểu mẫu, không nhập hồ sơ người thật và không thêm tin đang tuyển.

## Ba nhóm nghề quanh Long Thành

Đã mở và đọc nội dung tám nguồn sau, đối chiếu với vị trí, mốc thời gian và điều kiện của từng bản tin. Ba nguồn bổ sung về kỹ năng phục vụ khách, thiết bị và vận tải nằm ngoài sổ lịch sử. Giữ nguyên sổ và kết quả các đợt QA cũ.

| Nguồn | Điều có thể rút ra | Giới hạn |
| --- | --- | --- |
| [Cổng Đồng Nai, 10/02/2025](https://dongnai.gov.vn/vi/news/San-bay-Long-Thanh/ho-tro-dao-tao-viec-lam-phuc-vu-san-bay-long-thanh-51051.html) | Đề án nêu nhóm hành lý, thiết bị mặt đất, hành khách và các dịch vụ ngoài cảng như thương mại, ăn uống, lưu trú và logistics. | Khoảng 4.800 người tới năm 2030 là mục tiêu hỗ trợ đào tạo và tìm việc của đề án. Không dùng làm đầu vào mô phỏng hoặc số việc làm. |
| [Cổng Đồng Nai, 30/08/2025](https://dongnai.gov.vn/vi/news/San-bay-Long-Thanh/nang-chat-nguon-nhan-luc-don-lan-song-phat-trien-moi-55438.html) | Ý kiến doanh nghiệp tại sự kiện Long Thành về giao tiếp, tiếng Anh, công nghệ và bồi dưỡng nghiệp vụ. | Không dùng một ngưỡng ngoại ngữ cho mọi vị trí, địa bàn hay doanh nghiệp. |
| [Phường Trảng Dài, 19/08/2026](https://trangdai.dongnai.gov.vn/vi/news/cong-khai-thong-tin/cang-hang-khong-quoc-te-long-thanh-tiep-tuc-tuyen-dung-nam-2026-570.html) | Đợt tuyển vận hành, lái thiết bị mặt đất và bảo trì. Tùy chức danh cần bằng chuyên môn, tin học, ngoại ngữ hoặc chứng chỉ nghề. | Hết hạn 22/08/2026. [Bài của phường Nhơn Trạch](https://nhontrach.dongnai.gov.vn/vi/news/thong-tin-tuyen-truyen/thong-tin-chuong-trinh-tuyen-dung-cua-cang-hang-khong-quoc-te-long-thanh-nam-2026-1445.html) xác nhận cùng đợt. Không thay cho dữ liệu tháng 11/2026. |
| [Sở Xây dựng Đồng Nai, 15/01/2026](https://sxd.dongnai.gov.vn/vi/news/Quan-ly-Ha-tang-ky-thuat/san-bay-long-thanh-kich-hoat-giao-thong-da-phuong-thuc-12870.html) | Định hướng logistics hàng không ở Long Thành, ví dụ vận chuyển linh kiện cần giao nhanh. | Không suy ra sản lượng, ngày vận hành hay số lao động. |
| [Đại học Công nghệ Đồng Nai, trang chương trình](https://dntu.edu.vn/logistics-va-quan-ly-chuoi-cung-ung) | Điều phối vận chuyển, lưu kho, giao nhận hàng hóa và kỹ năng phối hợp trong chuỗi cung ứng. | Chương trình đại học, cần xem đề án tuyển sinh hiện hành. |
| [Việc làm Đồng Nai, cập nhật 26/11/2026](https://vieclamdongnai.gov.vn/tu-van/tong-hop-tuyen-dung-thang-11-2026-tu-19-11-2026-25-11-2026-21702.html) | Tìm Optima ở KCN Lộc An – Bình Sơn trong bản tin 19–25/11. Có vị trí kho và xe nâng. | Chưa rõ ca, hạn nộp và loại chứng chỉ. Không xác nhận đơn vị cung ứng cho sân bay. |
| [Việc làm Đồng Nai, tin kho Yong Miao](https://vieclamdongnai.gov.vn/viec-lam/nhan-vien-kho-biet-lai-xe-nang-44833.html) | Kiểm kê, kiểm tra xuất nhập, một năm kinh nghiệm, chứng chỉ lái xe nâng và giao tiếp tiếng Trung cơ bản. | Hết hạn 25/07/2026. Chỉ dùng cho tin này, không gán cho Optima. |
| [LILAMA 2, trang chương trình](https://dtec.lilama2.edu.vn/san-pham/co-khi-dong-luc/van-hanh-xe-nang-23.html) | Có nội dung vận hành xe nâng an toàn, kiểm tra xe và xếp dỡ. | Hỏi trường về thực hành, lịch, phí và giấy tờ được cấp. Hỏi doanh nghiệp xem loại giấy tờ đó có được chấp nhận hay không. |

Đối chiếu riêng hồ sơ CX01. Công cụ tìm kiếm không mở được trang, nhưng khi tải trực tiếp [thông báo ACV ngày 11/11/2026](https://acv.vn/vi/bai-viet/thong-bao-tiep-tuc-tuyen-dung-lao-dong-nam-2026-cang-hkqt-long-thanh) trả HTTP 200. [Bản quét công khai nhúng trong thông báo](https://drive.google.com/file/d/1ZyIhIZzvVU6bfdBqXOEj-Ufvl1n9O6As/preview) dài 5 trang, 1.889.036 byte và có SHA-256 trùng với [bản ghi gốc](../../../research/v5_sources/supplement.json). Đã kiểm lại bằng nhận dạng văn bản cục bộ. Mục IV.2 trang 3 ghi hạn 20/11/2026. Phụ lục trang 4–5 nêu các công việc bảo trì và vận hành thiết bị. Đây là một đợt khác với thông báo tháng 8. [Kho hồ sơ lịch sử](../../../frontend/lib/dongnai.json) có tin không rõ hạn và tin đã hết hạn. Không dùng cho chỉ dẫn ứng tuyển ngay.

## Đối chiếu danh mục và ví dụ

- [Danh mục](../../../backend/catalog.json) có 40 nghề với `simulated=true` và `verified=false`. Cả 31 khóa có `simulated=true`, không có trường `verified`. Câu mô tả cũ rằng mọi khóa đều có `verified=false` không đúng với cấu trúc thực tế.
- Hành trình giả định chỉ chuyển kinh nghiệm quản lý vật tư sang hướng kho. Trong mô hình, J01 yêu cầu THPT và nghiệp vụ kho. J06 yêu cầu THPT và vận hành xe nâng. Không suy ra đủ điều kiện J06 từ J01 hay từ việc làm nông. Phần đọc hai tin thật và nội dung trường dạy chỉ minh họa cách kiểm chứng.
- Ví dụ tại sân bay có J13 đòi hỏi tiếng Anh giao tiếp, J14 và J16 yêu cầu đào tạo an toàn sân đỗ. Ví dụ dịch vụ có J27 dùng tiếng Anh giao tiếp và J29 yêu cầu thẻ hướng dẫn viên phù hợp. Đây là điều kiện của danh mục mẫu. Phải kiểm tra điều kiện của đơn vị tuyển trong đợt cụ thể.
- Các nguồn không chứng minh ai đang tuyển, doanh nghiệp nào đã hợp tác hay người dùng chắc chắn có việc. Hiện chưa có kết quả khảo sát cư dân đã xác minh để công bố.

## Tái lập số liệu

Bảng sau mô tả các thử nghiệm riêng. Đơn vị là số suất theo ràng buộc của mô hình. Tất cả hồ sơ và chuyến xe đều tổng hợp. Chi phí tổ chức đổi lịch chưa được mô hình hóa.

| Dữ liệu | Cách kiểm tra | Kết quả |
| --- | --- | --- |
| 12 hồ sơ | Cửa sổ mô phỏng lấy kết quả động từ kịch bản hiện tại. Chỉ đối chiếu cùng học phí, số tuần, vé, lịch, giới hạn và quỹ. | Không dùng làm mẫu thống kê hay công thức gán sẵn cho ví dụ. |
| [120 hồ sơ](../../../frontend/public/paired45.csv) | 30 bộ 4501–4530 × 4 lịch × 3 cách. Lọc `method=cp`, lấy trung bình `both` theo `scenario`. Quỹ mỗi lần 68 triệu đồng. | A 30,70. B 35,50. C 35,93. D 36,00. Ở D cách ưu tiên rẻ cũng đạt 36. [Thiết kế](../../competition/THUC_NGHIEM.md). |
| [100, 500 và 1.000 hồ sơ](../../../frontend/public/paired-policy.csv) | 30 bộ 5001–5030 mỗi cỡ. Lấy trung bình `allocated` của `cp`, so `joint` với `original` trong từng cỡ trước khi làm tròn. | Mức tăng 8,40, 41,33 và 82,73 suất tương ứng. Không cộng số bộ thành số mẫu độc lập vì các cỡ chia sẻ hồ sơ. [Thiết kế](../v5/EXPERIMENT_RESULTS.md). |
| [Các cấu hình phân bổ](../../../research/v5_policy/results/policy.csv) | Ghép theo `n, seed, case`. So cả `allocated` và `spent` của `cp` với `cheap`. Bộ gốc và phối hợp có 180 cặp. Có thêm 330 cặp trong phép tách bước và thay đổi tham số. | 510/510 cặp bằng nhau trên cả hai tiêu chí. Mỗi cặp dùng chung một chuyến về. Không khẳng định người được chọn luôn giống nhau. |
| [Phép thử xung đột](../../../tests/test_shiftway_v9.py) | Sáu hồ sơ, quỹ 500 đơn vị, năm chỗ học, mỗi chuyến một ghế, mỗi vùng tối đa ba người. Vét cạn 64 tập con. | Gói 100 chiếm cả A và B. Chọn rẻ lấy thêm gói 140 trên C, đạt hai suất. Chọn hai gói 120 trên A và B cùng gói 140 trên C đạt ba suất, chi 380. CP-SAT khớp vét cạn. |
| [Mức hỗ trợ](../../../frontend/public/support-groups.csv) | Lịch phối hợp, 500 hồ sơ mỗi bộ, quỹ 200 triệu đồng, 150 ghế, 30 bộ. Đếm lượt theo tỷ lệ hỗ trợ trên học phí và vé đi học. | Cả CP-SAT và ưu tiên gói rẻ chọn lần lượt 2.606/2.606, 1.894/2.684, 0/2.631, 0/2.630 lượt ở mức 25%, 50%, 75%, 100%. Tối đa số suất có thể bất lợi cho nhóm cần hỗ trợ cao. |

Hai tệp kết quả công khai 360 và 1.530 dòng trùng SHA-256 với các tệp trong nghiên cứu lúc kiểm. Bảng hỗ trợ 12 dòng chỉ chứa tổng số lượt. Mỗi dòng theo phương pháp và mức hỗ trợ, không phải hồ sơ cá nhân. `fifo` xét theo thứ tự, `cheap` ưu tiên gói rẻ, `cp` dùng CP-SAT.

### Tạo và kiểm bảng hỗ trợ

Chạy tại gốc dự án trong PowerShell. Chương trình [review](../../../research/v5_policy/review.py) duyệt điều kiện hành trình, đủ vốn, trần từng vùng, danh sách được chọn, số suất và chi phí từ đầu vào lưu trữ. Nó tính lại các nhóm, không dùng số đếm do giao diện trả về. Đoạn sau kiểm tệp nếu đã có và chỉ tạo khi thiếu.

```powershell
@'
from pathlib import Path
from contextlib import redirect_stdout
from io import StringIO
from research.v5_policy.review import check
import csv
base=Path("research/v5_policy/results")
log=StringIO()
with redirect_stdout(log):
    check(base)
summary=log.getvalue()
assert summary.splitlines()==(base / "review.txt").read_text(encoding="utf8").splitlines()
rows=[line.split() for line in summary.splitlines()[4:]]
assert len(rows)==12 and {(r[0],int(r[1])) for r in rows}=={(m,s) for m in ("cp","cheap","fifo") for s in (25,50,75,100)}
output=StringIO()
writer=csv.writer(output,lineterminator="\n")
writer.writerow(("case","profiles_per_run","runs","budget_vnd_per_run","method","support_pct","eligible_total","selected_total"))
for row in rows:
    writer.writerow(("joint",500,30,200000000,*row))
target=Path("frontend/public/support-groups.csv")
data=output.getvalue().encode("utf8")
if target.exists():
    assert target.read_bytes()==data
else:
    target.write_bytes(data)
print(output.getvalue())
'@ | .venv\Scripts\python.exe -X utf8 -
```

## Đề xuất thí điểm

[Dự toán gốc](../v5/REAL_WORLD_DEPLOYMENT.md) giả định một điểm trong sáu tuần, có sẵn máy tính, phòng và Internet. Lao động kỹ thuật 6 × 4 × 100.000 đồng, kiểm chứng và hỗ trợ 6 × 5 × 70.000, đi lại 6 × 100.000, in ấn 60 × 5.000. Tổng 5.400.000 đồng cộng 10% dự phòng thành 5.940.000 đồng. Đây là giả định để thử khả năng bố trí nguồn lực, chưa có báo giá, nguồn tài trợ hay ký kết. Không cộng vào quỹ học nghề, không gộp với bài toán chi phí 300 lượt.

Giữ các chức năng thiết yếu miễn phí cho người dân theo phương án đề xuất. Cần thống nhất người quản trị, xác nhận tin, lịch học, lịch xe, điều kiện bảo vệ dữ liệu, quyền rút đồng ý và kinh phí trước khi mời. Đo thời gian hoàn tất và khả năng phát hiện rào cản, không hứa trước hiệu quả việc làm.

## Kiểm tra cục bộ

Ngày 01/01/2027 đã chạy trình đối chiếu độc lập đủ 1.530 dòng. Năm bài thử trong `tests/test_sources_v5.py` và `tests/test_shiftway_v9.py::test_19_infeasible_zero_candidates_and_exhaustive_cpsat_proof` đạt. Kiểm tra riêng tệp TypeScript bằng trình biên dịch, ESLint và Prettier. Kiểm tra toàn luồng, ảnh và bản phát hành do nhật ký tổng hợp ghi nhận.
