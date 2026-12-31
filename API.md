# API cục bộ AeroLink

V3 cho phép gửi rejected là mảng tên kỹ năng ở cấp ngoài profile cho POST /api/match và /api/demo/match. Trường này lọc gợi ý chưa xác nhận trong một lần gọi, không lưu vào hồ sơ và không xóa kỹ năng đã xác nhận.

Ứng dụng gọi cùng nguồn tại [http://localhost:3000/api/health](http://localhost:3000/api/health). Next.js chuyển tiếp đến FastAPI trên cổng 8100. Sơ đồ và ràng buộc đầu vào được sinh trực tiếp tại [OpenAPI JSON](http://localhost:3000/api/openapi.json). Bảng dưới bỏ tiền tố `/api`. Các lệnh dùng JSON UTF-8, ngoại trừ tải tệp và tải báo cáo. Số tiền luôn tính bằng đồng, ngày theo dạng `YYYY-MM-DD`.

### Tài khoản và hồ sơ

| Phương thức | Dữ liệu và kết quả |
|---|---|
| `GET /session-options` | Trả `sample_accounts` dạng boolean để xác định có hiển thị đăng nhập mẫu hay không. |
| `GET /health` | `{"ok":true}` khi kết nối SQL hoạt động. |
| `GET /me` | Tài khoản đang dùng gồm mã, tên, email, vai trò, trạng thái xác minh và hồ sơ. Trả `null` khi chưa đăng nhập. |
| `POST /register` | `email`, `password` từ 10 đến 128 ký tự, `name`, `role`. Chọn `worker`, `student`, `employer` hoặc `school`. Cấp cookie phiên mới. |
| `POST /login` | Gửi email và mật khẩu. Máy chủ trả thông tin tài khoản và đặt cookie `aerolink_session`. |
| `POST /logout` | Hủy phiên hiện tại. |
| `DELETE /me` | Xóa tài khoản, hồ sơ, phiên và bản ghi do tài khoản sở hữu. Không thể hoàn tác qua API. |
| `PUT /profile` | Người lao động hoặc sinh viên gửi trực tiếp các trường cần thay đổi. Các trường còn lại giữ nguyên. |

Hồ sơ gồm `education`, `occupation`, `experience`, `skills`, `certificates`, `salary`, `area`, `availability`, `budget`, `interests`, `completed` và `target`. Ba trường kỹ năng, chứng chỉ, mã khóa hoàn tất là mảng chuỗi. Mục tiêu là mã nghề. Xem [định dạng hồ sơ và kết quả](INTELLIGENCE.md).

### Khám phá nghề, OCR và mô phỏng

| Phương thức | Cách dùng |
|---|---|
| `GET /catalog`, `GET /jobs` | Danh mục tổng hợp hoặc riêng tin. Thêm `?demo=true` để dùng bộ tĩnh tách biệt. |
| `POST /infer` | `{"text":"Tôi làm nông nghiệp"}` trả kỹ năng nhận diện và giả thuyết cần xác nhận. |
| `POST /match` | `{"profile":{"skills":["Quản lý vật tư"]},"mode":"cost","target":"J01","demo":true}`. Các chế độ `cost`, `time`, `reuse`. Điểm phù hợp không phải xác suất trúng tuyển. |
| `POST /cv` | Tệp PDF hoặc DOCX trong trường `file` của `multipart/form-data`. Trả văn bản, kỹ năng, học vấn, chứng chỉ và kinh nghiệm đề xuất. Chỉ thao tác lưu hồ sơ mới ghi SQL. |
| `POST /ocr` | Trường `file` với ảnh JPEG, PNG hoặc PDF. Trả `text`. |
| `POST /shield` | Gửi `text` và/hoặc `url`. Trả `status`, `findings` và `reference`. Bốn trạng thái gồm `match`, `mismatch`, `risk`, `unknown`. Không truy cập URL đầu vào. |
| `GET /shield/sample`, `GET /shield/reference` | JSON chứa tin sai lệch, bản gốc và URL mẫu. Đường dẫn thứ hai trả văn bản tham chiếu mô phỏng. |
| `POST /demo/match` | Cùng cấu trúc đầu vào với /match. Chỉ ghép với danh mục mẫu kể cả khi gửi demo=false. Khi không đặt mục tiêu, chọn kết quả đầu theo điểm. Mỗi nghề có thêm `transfer_candidates` và `schedule_conflicts`. |
| `POST /demo/shield` | Nhận text và url như /shield, chỉ đối chiếu mẫu AL-027. |
| `POST /simulate` | Gửi `{}` để chạy kịch bản mặc định. Xem [tham số, trạng thái nghiệm và giới hạn](SIMULATION.md). |

Thử hai luồng không cần đăng nhập bằng PowerShell khi hệ thống đang chạy.

```powershell
$api = 'http://localhost:3000/api'
$sample = Invoke-RestMethod "$api/shield/sample"
$payload = @{text=$sample.text} | ConvertTo-Json
Invoke-RestMethod "$api/shield" -Method Post -ContentType 'application/json; charset=utf-8' -Body ([Text.Encoding]::UTF8.GetBytes($payload))
Invoke-RestMethod "$api/simulate" -Method Post -ContentType 'application/json' -Body '{"population":100,"scenario":"logistics_double"}'
```

### Tổ chức

| Phương thức | Vai trò và hành vi |
|---|---|
| `GET /workspace` | Tổ chức xem bản ghi của mình. Trường đã duyệt xem đơn đào tạo của doanh nghiệp. Quản lý xem danh sách tổ chức, thông tin phục vụ xác minh và đơn đặt hàng. |
| `PUT /organization` | Doanh nghiệp hoặc trường gửi `registration`, `area`, `domain` dạng tên miền thuần. Khi thay đổi, quyền xuất bản tạm bị thu hồi cho tới khi duyệt lại. |
| `PUT /organizations/{id}` | Chỉ quản lý gửi `{"verified":true}` để duyệt hoặc `false` để thu hồi. Không xác minh tự động. |
| `POST /jobs`, `PUT /jobs/{id}`, `DELETE /jobs/{id}` | Doanh nghiệp đã xác minh thêm, thay thế hoặc xóa tin của mình. Tin mới không được quá hạn. |
| `POST /courses`, `PUT /courses/{id}`, `DELETE /courses/{id}` | Trường đã xác minh quản lý khóa và kết quả tổng hợp của mình. |
| `POST /requests`, `PUT /requests/{id}`, `DELETE /requests/{id}` | Doanh nghiệp đã xác minh gửi, sửa, xóa đơn chưa được nhận. |
| `POST /requests/{id}/accept` | Trường đã xác minh nhận một đơn còn mở. Lần nhận thứ hai trả 409. |

Tin cần `title`, `sector`, `area`, `salary`, `education`, `required`, `demand` và `deadline`. Bổ sung `preferred`, `certificates`, `internship`, `hired` nếu có. Khóa cần `title`, `area`, `skills`, `cost`, `weeks`, `capacity`, `schedule`. Có thể cung cấp `major`, `prerequisites`, `certificates`, `enrolled`, `graduates`, `employed`. Đơn đào tạo cần `title`, `skills`, `demand`. Các giá trị danh mục lấy từ `GET /catalog`. Máy chủ tự gán tên đơn vị và tọa độ trung tâm khu vực. Khi sửa bản ghi, gửi đầy đủ các trường biểu mẫu cần giữ.

Đơn trả về trong workspace có `accepted_by_me` để xác định đúng trường đã nhận bằng mã tài khoản. Không suy quyền từ tên trường. Quản lý xác minh tổ chức mới cần hồ sơ đã gửi, thiếu hồ sơ trả 409. Đầu vào JSON cần đúng kiểu, không dùng chuỗi để thay giá trị đúng sai hay số nguyên.

### Báo cáo

`GET /dashboard` trả tổng hợp cho quản lý, doanh nghiệp hoặc trường đã duyệt. `GET /dashboard/export/csv`, `/dashboard/export/xlsx` và `/dashboard/export/pdf` dùng lại bộ lọc. Các tham số tùy chọn gồm `area`, `sector`, `education`, `title`, `start`, `end`. Ngày đầu và cuối đều được tính. Xem [định nghĩa các chỉ số](DATABASE.md).

### Xử lý lỗi

Lỗi nghiệp vụ trả `{"detail":"..." }`. Mã 401 yêu cầu đăng nhập lại, 403 thiếu quyền hoặc sai nguồn, 404 không có bản ghi được phép truy cập, 409 dữ liệu xung đột, 413 vượt kích thước, 415 sai loại tệp, 422 sai dữ liệu, 429 yêu cầu quá dày hoặc tài nguyên đang bận, 503 thiếu phông PDF. Trình duyệt cần dùng cùng tên địa chỉ xuyên suốt phiên, tránh đổi qua lại giữa `localhost` và `127.0.0.1`.


## TerraWing V4.5
Xem [hợp đồng](CONTRACT.md) cho POST /api/shiftway. Không dùng bảng hồ sơ cá nhân và không công bố microdata khảo sát.
