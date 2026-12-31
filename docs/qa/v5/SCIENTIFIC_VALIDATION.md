# TerraWing Đồng Nai V5 · kết luận kiểm định

**Có thể trình diễn nguyên mẫu trên máy đã chuẩn bị. Chưa đủ bằng chứng để dùng kết quả cấp tiền, giới thiệu tuyển dụng hoặc khẳng định tác động.** V5 là lượt đối soát kỹ thuật với AI coding agent trên mã có sẵn. Không có đánh giá độc lập từ hội đồng hoặc người tham gia thực địa.

## Từ giao diện tới phép tính

| Chức năng | Hoạt động và bằng chứng | Phần đặt sẵn, mô phỏng hoặc chưa làm |
|---|---|---|
| Tư vấn và đồ thị kỹ năng | [AI](AI_EVALUATION.md) đọc mô tả, nhận diện kỹ năng, xếp nghề và tính lại sau bổ sung | Từ điển và trọng số do lập trình quy định, ví dụ mẫu. Điểm không phải xác suất tuyển. Chưa có nhãn ngoài |
| Lớp, tài chính, Passport | [Tính chi phí](SHIFTWAY_VALIDATION.md), phân tách hỗ trợ, thu nhập giảm, chiều về, xuất qua hộp thoại in | Giá, 3 buổi/tuần, 22 ca/tháng, hệ số 90/100/110% là giả định. Không cấp chứng chỉ, vay hay thanh toán |
| ShiftWay | Tính giờ trong [Python](../../../backend/shiftway.py), đối chiếu bốn lịch, cho thay đầu vào và báo lỡ chuyến | Bảng phút, độ dài chặng và vùng đặt trước. Xe chạy trên sơ đồ SVG là minh họa. Không tìm đường theo GPS hay bán vé |
| Policy Lab | [Mô hình](OPTIMIZATION_MODEL.md) dùng 12 hồ sơ seed 45 với ràng buộc quỹ, vùng, chỗ và ghế. Chạy lại bộ giải mỗi yêu cầu | Trạng thái đủ đầu vào và mức gói mô phỏng. Không lấy danh sách thật hay tự xét thu nhập hộ. Thí nghiệm lớn chạy riêng |
| Mô phỏng nguồn lực | [Mã mô phỏng đa ngành](../../../backend/optimization.py), so với [kết quả](EXPERIMENT_RESULTS.md) | Không đồng nhất bài toán đa ngành với 12 người đi xe. Nhu cầu đầu vào là giả định |
| Trung tâm nguồn, trang chủ | [Kiểm kê](DATA_PROVENANCE.md), bảng thực nghiệm V4.5 lưu sẵn và [CSV](../../../frontend/public/paired45.csv). Thẻ số liệu trong [story](../../../frontend/components/story.tsx) là nội dung biên tập | Không cập nhật trực tiếp. Mục tiêu toàn tỉnh 4.800 không phải số việc mở. V5 lưu riêng, không gán số V5 cho bảng cũ |
| Demo, bản đồ, Shield | Sáu đoạn trình diễn điều khiển thời gian, trạng thái lấy từ API. [Shield](../../../backend/shield.py) đối chiếu tham chiếu cục bộ | Gia đình, kịch bản, đường vẽ, nhãn và mốc 15 giây là biên tập sẵn. Không có người thật, dò URL trực tiếp, xác nhận của nhà tuyển hay xe thời gian thực |
| Tài khoản và điều hành | [Kiểm thử](FINAL_TEST_REPORT.md) tạo phiên, lưu, phân quyền, quản lý tổ chức và xuất báo cáo trên QA | Thao tác ghi là thật trong DB thử. Không chứng minh có đối tác. Staging bỏ chức năng ghi và dùng LSA thay MiniLM |

## Nhật ký rủi ro theo tác động

| Mức | Phát hiện → xử lý | Bằng chứng / phần mở |
|---|---|---|
| P0 | weeks=0 vẫn chiếm ghế học, lương bỏ trống thành 0, nguy cơ trình bày sai. Đã tách bỏ học và thu nhập chưa biết. Không hiển thị lịch cũ khi yêu cầu mới lỗi | [Hồi quy lịch](../../../tests/test_shiftway_v5.py), [tiền và giao diện](../../../frontend/tests/validation-v5.spec.ts) |
| P0 hồ sơ | Chưa xác nhận mẫu, liên kết nộp, tư cách và quyền nội dung | [Đối chiếu thể lệ](COMPETITION_COMPLIANCE.md). Không tự đăng hay nộp |
| P1 | Nhận diện phủ định, bằng cấp, sở thích và tín hiệu yếu. Sửa xử lý, chạy đối chứng hạng | [AI](AI_EVALUATION.md). Hai cách xếp đầu trùng 7/13 hồ sơ có tín hiệu. Chưa biết độ chính xác |
| P1 | Thiếu ngày nghỉ, chuyển tuyến, trùng học. Thêm kiểm tra, cảnh báo và gợi ý. Sửa nhãn nguồn VIAGS, ACV, diễn giải nhu cầu địa phương | [Hành trình](SHIFTWAY_VALIDATION.md) và [nguồn](DATA_PROVENANCE.md). Cần lịch thật |
| P1 | Lưu toàn bộ hồ sơ trong bộ nhớ phiên trình duyệt, thiếu header ở lỗi staging. Đã sửa và thử lại | [Bảo mật](SECURITY_REVIEW.md). Một cảnh báo thư viện còn mở |
| P1 | Trong 510 cặp, tối ưu hòa ưu tiên rẻ về số suất. Nhiều hồ sơ giả định cần hỗ trợ cao không được chọn. Thêm cảnh báo trên giao diện | [Độ nhạy](SENSITIVITY_ANALYSIS.md). Không đổi mục tiêu chính sách khi chưa có quyết định nghiệp vụ |
| P2 | Giờ xe chưa phù hợp từng bị mô tả như đã lỡ chuyến cuối. Đã hiển thị khoảng chấp nhận. Chưa thử máy chiếu và điện thoại vật lý | [Ảnh](visual) |
| P3 | Thử thêm nhiều tuyến, chi phí dời lịch, định mức theo nhu cầu thực, kiểm chứng khả năng mở rộng | [Thí điểm đề xuất](REAL_WORLD_DEPLOYMENT.md) |

## Điều có thể kết luận

[Thực nghiệm](EXPERIMENT_RESULTS.md) trên 500 người mô phỏng mỗi seed cho thấy lịch phối hợp tạo thêm trung bình 41,33 suất so với gốc. Đó là so hai lịch trong cùng CP-SAT. Không thể gán 41,33 cho việc đổi thuật toán. Trần chung và chi phí dời lịch 0 ảnh hưởng mạnh. [Kiểm độc lập theo cấu trúc](logs/policy-review.txt) tái dựng được số và chi phí bằng sắp xếp trên các bộ này.

[So sánh giải pháp](COMPETITOR_RESEARCH.md) xác định đóng góp tích hợp. Trước bảo vệ nên thử phản ví dụ bằng ngày nghỉ, ghế bằng 0, đổi xe trên 5 phút, hoặc lương chưa biết. [56 câu phản biện](JURY_REVIEW.md) · [Bàn giao](HANDOFF.md).
