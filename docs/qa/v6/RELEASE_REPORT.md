# TerraWing Đồng Nai V6 · Báo cáo phát hành

**31/12/2026 · DNTU SKYROOTS · Trường Đại học Công nghệ Đồng Nai**

[Website](https://aerolink-dntu.vercel.app) · [Demo 90 giây](https://aerolink-dntu.vercel.app/demo) · [Trung tâm minh chứng](https://aerolink-dntu.vercel.app/sources#proof) · [GitHub](https://github.com/Kaguza9989/SanBayLT)

Đã mở website công khai bằng Chromium với phiên sạch. Người xem có thể dùng hồ sơ mẫu, thử hướng chuyển nghề, lịch xe và thu nhập, so sánh phương án, xuất Passport và xem nguồn mà không tạo tài khoản. Đây là bản phát hành cho trình diễn mô phỏng. Chưa phê duyệt vận hành với hồ sơ thật.

| Thành phần | Production hiện hành | Mã nguồn | Trạng thái |
|---|---|---|---|
| Next.js · aerolink-dntu | `dpl_6PZHSvfcw92bShVB56XpwxctX68U` | [a236825](https://github.com/Kaguza9989/SanBayLT/commit/a236825d770459b65b7fc89266a6a181a2756b0c) | READY |
| FastAPI · aerolink-dntu-api | `dpl_7b2UV2PvPJCxo6X7YknwrcxxLCxC` | [9e09c55](https://github.com/Kaguza9989/SanBayLT/commit/9e09c5509a5f739b4806ffd473ab735600d2d8c2) | READY · [health](https://aerolink-dntu-api.vercel.app/api/health) |

Bản web đầu `dpl_DUJaYooYE1zGZAZMr6xrVg9WY6P3` dùng cùng nguồn với API. Bản tiếp theo chỉ bổ sung robots.txt và bài kiểm tra web. Mã API không đổi. Commit sau cùng chứa tài liệu và minh chứng, không kích hoạt triển khai tự động.

## Quyết định phát hành

- Dùng lại cả hai project của nhóm `kaguza` và hai miền cũ. Mỗi bản được thử ở preview trước. Dựng production bằng `--prod --skip-domain` rồi promote riêng, API trước web. Không đổi thiết lập Git, quyền truy cập, gói Hobby hoặc miền. Đã thu hồi quyền tự động tạm thời của hai lượt kiểm tra.
- Giữ MiniLM và tài khoản ở máy riêng. Web công khai dùng LSA, CP-SAT và cùng mã tính toán với staging. Không bật API tài khoản, tải tệp hoặc DB. Đã thay mô-đun chứa thông tin đăng nhập mẫu trong gói public và sửa mô tả xử lý dữ liệu trên web.
- Không đưa lên kho dữ liệu runtime, mô hình đã tải, khóa, phản hồi khảo sát, tệp người dùng, video, bản sao hoặc thư mục ảnh QA lớn. Tài liệu của phiên cũ có thể dẫn đến tệp chỉ lưu tại máy. Các mẫu trống và kết quả tổng hợp mô phỏng được giữ để đối chiếu.
- Có thể đề nghị thêm `terrawing-dongnai.vercel.app` vào chính project web dưới dạng [alias Vercel](https://vercel.com/docs/cli/alias), nếu còn trống và được Vercel chấp nhận. Chưa xác nhận khả dụng hoặc gắn alias. Giữ miền gốc, cập nhật danh sách origin chính xác trên API, chọn URL chia sẻ và kiểm tra lại POST, OG, PWA. Nếu gán alias trực tiếp vào một deployment thì cần đảm bảo nó theo bản kế tiếp. Không mua miền hay nâng gói.

## Tình trạng sau phát hành

[Kiểm thử, tốc độ và ảnh](PRODUCTION_TESTS.md) · [Khác biệt local/public](LOCAL_VS_PUBLIC.md) · [Cập nhật lần tới](DEPLOYMENT_GUIDE.md) · [Quay lui](ROLLBACK_GUIDE.md) · [Nhật ký](PROGRESS.md) · [Bàn giao](HANDOFF.md).

Còn cảnh báo Pillow trong môi trường local. Chưa đo tải lớn hoặc xác nhận quyền dùng dữ liệu cho thí điểm. Trước khi trình bày, chuẩn bị [bản dự phòng](HANDOFF.md) và thử trên thiết bị thực. Không đăng bài hoặc nộp hồ sơ.
