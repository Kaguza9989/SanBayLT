# Rà soát Bảo mật & Quyền riêng tư V9 (12_SECURITY_REVIEW.md)

**Phạm vi kiểm tra:** Mã nguồn, cấu hình và kiểm thử phòng thủ cục bộ trên môi trường cô lập (tuyệt đối không kiểm thử xâm nhập trên production hay hệ thống bên thứ ba). Kế thừa nền tảng kiểm tra tại [docs/qa/v5/SECURITY_REVIEW.md](file:///c:/SanBayLT/docs/qa/v5/SECURITY_REVIEW.md).

## 1. Bảng kiểm 19 hạng mục phòng thủ trong mã nguồn

| Hạng mục | Thực trạng kiểm chứng trong mã nguồn | Tệp căn cứ |
|---|---|---|
| **Xác thực & Mật khẩu** | Băm mật khẩu Argon2id; phiên ngẫu nhiên lưu bản băm trong PostgreSQL, hạn 8 giờ (`28.800s`), xóa phiên khi đăng xuất. | `backend/auth.py` |
| **Phân quyền & Tách dữ liệu** | Kiểm tra vai trò (`worker/student/school/employer/admin`), trạng thái `verified` và quyền sở hữu ở backend (không chỉ ẩn nút UI). | `backend/listings.py`, `backend/main.py` |
| **Cookie & CSRF / CORS** | Cookie `HttpOnly`, `SameSite=Strict`; middleware kiểm `Origin` cho thao tác ghi, chặn cross-site (`HTTP 403` đã khóa bằng test), không mở CORS `*`. | `backend/auth.py`, `backend/main.py`, `frontend/tests/shiftway.spec.ts` |
| **Kiểm tra đầu vào & CSDL** | Pydantic `extra="forbid", strict=True` trên `/api/shiftway` (trả `422`, không phản hồi lại chuỗi lạ); truy vấn SQLAlchemy tham số hóa. | `backend/shiftway.py`, `backend/contracts.py`, `backend/db.py` |
| **Chống XSS & CSV Injection** | React render chuỗi an toàn (không ghép HTML từ CV); `reports.safe()` vô hiệu hóa ô bắt đầu bằng `=`, `+`, `-`, `@` khi xuất CSV/XLSX. | `backend/reports.py` |
| **File Upload & Giới hạn** | Chỉ mở ở bản cục bộ, giới hạn `5 MiB`; bản công khai tắt hoàn toàn tài khoản, tải tệp và CSDL (`deploy/service/api/index.py`). | `backend/documents.py`, `deploy/service/api/index.py` |
| **Rate Limit & Payload** | Giới hạn kích thước JSON `262.144 byte` và tần suất `180 POST/phút` theo tiến trình; `43/43` phản hồi API kiểm ở V6 có tiêu đề chống cache. | `backend/main.py`, `docs/qa/v6/PRODUCTION_TESTS.md` |
| **TerraWing Shield** | Không bao giờ tự truy cập/fetch URL người dùng nhập (`outbound === []` đã khóa trong `platform.spec.ts`). | `backend/shield.py`, `frontend/tests/platform.spec.ts` |
| **Quyền Micro (Voice V9)** | Không tự kích hoạt micro; chỉ bật khi người dùng nhấn nút; không lưu tệp âm thanh mặc định; hiển thị rõ thông báo xử lý qua trình duyệt. | `frontend/components/voice.tsx` |
| **Chia sẻ Passport QR (V9)** | QR tạo 100% cục bộ bằng SVG thuần TS (`frontend/lib/qr.ts`); URL chỉ chứa mã mẫu `?ref=J01-D` — **tuyệt đối không chứa tên, SĐT, địa chỉ hay thu nhập**. | `frontend/lib/qr.ts`, `frontend/components/planner.tsx` |
| **Lưu trình duyệt & Log** | Trình duyệt chỉ lưu cài đặt hiển thị (`aero-display`); không ghi CV hay khóa bí mật vào log; luồng `/demo` và `/shiftway` không cần đăng nhập. | `frontend/components/shell.tsx`, `frontend/lib/active-plan.ts` |

## 2. Rủi ro bảo mật còn tồn tại (ghi nhận trung thực)

1. **Chưa có kiểm toán bảo mật độc lập:** Bản hiện tại chỉ phục vụ trình diễn mô phỏng; **chưa được phép tiếp nhận hồ sơ định danh, CCCD hay CV thật của cư dân trên bản công khai**.
2. **Giới hạn tần suất theo tiến trình:** `180 POST/phút` chưa dùng bộ đếm phân tán giữa các instance serverless.
3. **Theo dõi phụ thuộc định kỳ:** Môi trường `.venv` cục bộ hiện dùng `Python 3.12.10` và `Pillow 13.0.0` (đã ở nhánh mới, không dùng bản cũ có lỗ hổng lịch sử), nhưng cần duy trì rà soát `pip-audit`/`npm audit` định kỳ trước mọi lần mở tính năng nhận tệp thật.
