# API mô hình mô phỏng số thử nghiệm

`POST /api/simulate` nhận JSON. Mô phỏng không ghi cơ sở dữ liệu. Mặc định gửi `{}` cho demo B. Gửi `{"scenario":"logistics_double"}` cho demo D. Tất cả các trường đều tùy chọn, dưới đây là giá trị mặc định.

```json
{
  "population":1000, "budget":1000000000, "tuition_pct":100,
  "demand_pct":100, "capacity_pct":100, "duration_pct":100, "completion_pct":85,
  "course_count":20, "sector_demand":{}, "scenario":"base", "seed":2026
}
```

- `population` ∈ [100,500,1000,5000,10000]. `budget` 100000000–10000000000 đồng.
- Học phí, nhu cầu, sức chứa, thời lượng theo phần trăm của mức cơ sở (50–200, số nguyên). `completion_pct` 0–100, tỷ lệ giả định hoàn thành toàn bộ lộ trình. `course_count` 10–20. `seed` 0–1000000.
- `sector_demand` ghi đè số vị trí cơ sở từng ngành (0–10000, ví dụ `{"logistics":500}`). Các mã ngành `it, security, logistics, engineering, ground, warehouse, transport, hospitality, tourism, services`. Sau đó mới áp dụng `demand_pct` và kịch bản.
- `scenario` ∈ `base` (cơ sở), `airport` (tăng nhu cầu hàng không), `budget_cut` (giảm 30%), `logistics_500` (+500), `closure` (ngừng một cơ sở), `tech_double`, `language_discount`, `surge` (tăng đăng ký), `logistics_double`. Chỉ áp dụng một kịch bản mỗi lần.

### So sánh trên cùng đầu vào

`methods[].skill_fit_pct` là trung bình tỷ lệ kỹ năng bắt buộc đã có trước học của người được bố trí theo từng phương pháp, nhận null nếu không có người. `vs_greedy` lấy kết quả cuối trừ tham lam cùng cấu hình. Chênh lệch tỷ lệ tính bằng điểm phần trăm. Chênh lệch mức phù hợp và chi bình quân là null khi một trong hai nhóm rỗng. Giá trị avg_cost gốc vẫn quy ước 0 cho nhóm rỗng để giữ tương thích. Giao diện dùng dấu gạch ngang. Phân biệt với `delta_expected` so kịch bản cơ sở. Xem [bảng chạy ghép cặp](docs/EXPERIMENT_RESULTS.md).

### Cấu trúc kết quả

Ví dụ cấu trúc, các số 0 dùng để mô tả kiểu dữ liệu. Giá trị thực do máy chủ tính. Mọi số tiền tính bằng đồng, các tỷ lệ tính trên thang 0–100.

```json
{
  "synthetic":true, "scenario":"base", "seed":2026, "completion_pct":85, "count_proven":true,
  "vs_greedy":{"trained":0,"expected":0,"spent":0,"avg_cost":null,"skill_fit_pct":null}, "population":1000, "budget":1000000000,
  "trained":0, "expected":0, "spent":0, "remaining":0, "avg_cost":0, "coverage_pct":0, "demand":0,
  "status":"OPTIMAL", "elapsed_ms":0, "delta_expected":0, "base_expected":0,
  "methods":[{"id":"cp_sat","name":"OR-Tools CP-SAT","skill_fit_pct":null,"status":"OPTIMAL","trained":0,"expected":0,"spent":0,"avg_cost":0,"elapsed_ms":0,"utilization_pct":0,"gap":0}],
  "sectors":[{"id":"logistics","name":"Logistics","skill":"Điều phối vận tải","base_demand":0,"demand":0,"trained":0,"expected":0,"shortage":0,"priority":"Điều phối vận tải"}],
  "regions":[{"name":"Long Thành","lat":0,"lng":0,"population":0,"demand":0,"trained":0,"expected":0,"access_pct":0}],
  "courses":[{"id":"logistics","name":"Điều phối vận tải","skill":"Điều phối vận tải","seats":0,"capacity":0,"cost":0,"weeks":0,"provider":"Cơ sở A"}]
}
```

- `trained` số người có thể được đào tạo, `expected` số dự kiến bổ sung được tiêu chí kỹ năng nếu hoàn thành theo tỷ lệ giả định, `coverage_pct` tỷ lệ đáp ứng nhu cầu theo tiêu chí kỹ năng mô phỏng. Không dự đoán trúng tuyển.
- `methods` gồm `equal, random, greedy, cp_sat`. `gap` số người được đào tạo chênh so với nghiệm tối ưu, null nếu chưa chứng minh. `status` OPTIMAL, FEASIBLE hoặc FALLBACK. `base_expected` là CP-SAT tại đầu vào mặc định cùng seed, `delta_expected = expected - base_expected`.
- `sectors` theo thứ tự mã trên. `base_demand` là số gốc khi chưa ghi đè, `shortage = demand - expected`. `priority` tên lớp nên cân nhắc khi còn thiếu. `regions` dùng để vẽ bản đồ nhu cầu giả lập, tọa độ minh họa. `courses` xếp theo số lượt học được đề xuất, `seats` có thể đếm nhiều lớp cho cùng người.
- Gợi ý chờ 250–350 ms sau thao tác thanh trượt và bỏ qua phản hồi cũ. Đặt nhãn **Mô hình mô phỏng số thử nghiệm · Dữ liệu giả lập** cạnh kết quả.

### Trường kiểm tra bổ sung

- `count_proven` cho biết đã chứng minh tối ưu số người hay chưa. FEASIBLE có thể đã tối ưu số người nhưng còn giới hạn khi giải mục tiêu phụ. FALLBACK sử dụng phương án tham lam và cần ghi rõ khi hiển thị.
- Mỗi ngành có `interested_profiles` (số người quan tâm) và `profile_gaps: [{skill:string,missing:number}]` (số người trong nhóm này thiếu từng kỹ năng **trước** đào tạo). Mỗi người có hai hướng nghề nên tránh cộng các nhóm này thành tổng dân số. Các trường này độc lập với số vị trí cần tuyển.
- Mỗi khóa có thêm `start_week` (tuần đầu là 1), `shift` và `prerequisites`. Mỗi phương pháp có thêm `status` và `weeks` (tổng số tuần học của toàn bộ lượt đăng ký).
- Xem [OPTIMIZATION.md](OPTIMIZATION.md) để đọc giả định, giới hạn và dữ liệu thực nghiệm.

## Dùng giao diện

1. Truy cập `/simulation`, chọn kịch bản và quy mô rồi kéo thanh ngân sách, học phí và nhu cầu. Trong **Tùy chỉnh đào tạo**, có thể đổi số lớp, sức chứa, thời lượng và tỷ lệ hoàn thành. Một kịch bản có thể thay đổi mức hiệu dụng so với thanh trượt, ví dụ giảm ngân sách 30%.
2. Trong **Chỉnh theo ngành**, nhập số chỗ trống từng nhóm. Với tài khoản quản lý đô thị, nút **Nạp từ báo cáo tổng hợp** chỉ lấy số vị trí còn trống theo ngành từ báo cáo hiện tại. Ngành vắng trong báo cáo nhận 0. Kiểm tra số liệu rồi bấm **Áp dụng**. Các lớp, học phí, hồ sơ và trọng số địa bàn vẫn là giả lập. Bộ dữ liệu của mô phỏng độc lập với hồ sơ của người dùng. Chế độ trình diễn không cung cấp thao tác nạp báo cáo.
3. Chuyển giữa các thẻ **Phương án**, **Bản đồ**, **Ngành nghề** và **Lớp học**. Chọn điểm trên bản đồ để xem thông tin vùng. Chọn ngành để xem kỹ năng còn thiếu. Mở tên lớp để xem tiền đề và lịch. Bảng nhiều cột cuộn ngang trên màn hình hẹp.
4. **Đặt lại** khôi phục tham số ban đầu của kịch bản trình diễn hoặc của màn hình mô phỏng. Các thay đổi chỉ tồn tại trong trang hiện hành.

Trên giao diện tiếng Anh, các tên ngành, nhóm kỹ năng, khóa học và địa danh giữ tiếng Việt để đối chiếu với danh mục. Tiền và số lượng dùng định dạng Việt Nam. Các số tổng hợp chỉ hỗ trợ phân tích kịch bản, chưa được hiệu chỉnh theo nhu cầu vận hành ngoài thực địa.

## TerraWing V4.5
Kịch bản 90 giây mới không thay đổi các mô phỏng ngành cũ. Xem [mô hình lịch](docs/learning/04_GIAI_THICH_SHIFTWAY.md) và [giải thích ngân sách](docs/learning/03_GIAI_THICH_THUAT_TOAN_TOI_UU.md).
