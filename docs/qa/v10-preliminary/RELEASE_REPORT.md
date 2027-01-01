# TerraWing Đồng Nai V10.1 · Báo cáo phát hành sơ khảo chính thức

**01/01/2027 · DNTU SKYROOTS · Trường Đại học Công nghệ Đồng Nai**

[Website chính thức](https://aerolink-dntu.vercel.app) · [Demo 90 giây (7 cảnh)](https://aerolink-dntu.vercel.app/demo) · [Tư vấn nghề](https://aerolink-dntu.vercel.app/career) · [Lộ trình chuyển nghề](https://aerolink-dntu.vercel.app/shiftway) · [Trung tâm minh chứng](https://aerolink-dntu.vercel.app/sources#proof) · [GitHub](https://github.com/Kaguza9989/SanBayLT)

## 1. Định danh phiên bản & Môi trường Production

| Thành phần | Production đang phục vụ | Mã gói tất định | Nguồn Git | Mốc V6 quay lui |
|---|---|---|---|---|
| **Web (`aerolink-dntu`)** | `dpl_GZYfFb65P4fHfkgQGCdApRPtvNEj` | `tw10.1-dc6cecf4e775a55e` (`/version.json`) | `ec3b593` | `dpl_6PZHSvfcw92bShVB56XpwxctX68U` |
| **API (`aerolink-dntu-api`)** | `dpl_BiAbf5XW7FNMDm8MYdFgyazVt7tF` | `tw10.1-dc6cecf4e775a55e` (`X-TerraWing-Release`) | `ec3b593` | `dpl_7b2UV2PvPJCxo6X7YknwrcxxLCxC` |

- Cấu hình gốc kho `vercel.json` (`{"git": {"deploymentEnabled": false}}`) đã được kiểm chứng thực tế sau `git push`: chặn hoàn toàn tự động deploy toàn kho, đảm bảo mọi bản phát hành đều đi qua hai gói cô lập do `scripts/prepare_stage.py` tạo.
- Cặp Preview đã kiểm trước khi promote: API `dpl_AoX8Kdbf1S64Ru8Aqoj9uaBCPHHc`, Web `dpl_9oWEvbNzP1KexjFnuGHPvZsqw1mg`. Toàn bộ khóa `protection-bypass` tạm thời dùng trong đợt kiểm Preview đã được thu hồi (`0` khóa còn lại trên cả hai dự án).

## 2. Kết quả kiểm định đa tầng

| Tầng kiểm định | Phạm vi & Phép đo | Kết quả thực tế |
|---|---|---|
| **Cục bộ (`scripts/verify.ps1`, QA 55433)** | Ruff, `pip check`, `npm audit --omit=dev`, ESLint, TypeScript, `next build` `17/17`, `smoke.py`, Pytest, Playwright | **`203/203 pytest`** (`20,99s`), **`77/77 Playwright`** (`2,7m`), `0` lỗ hổng `npm audit`, mã thoát `0`. |
| **Staging cô lập (`localhost:3100/8110`)** | `stage-check.mjs` + `release-check.mjs` (`1366` sáng, `390` tối + giảm chuyển động) + quét rò rỉ gói | `BUNDLE_HYGIENE=CLEAN` (`0` thông tin tài khoản mẫu/khóa), **`892` HTTP 200**, `54` API `no-store`, `0` lỗi, PDF Passport A4 1 trang, offline SW đạt. |
| **Preview Vercel (2 dự án)** | `release-check.mjs` với header kiểm thử tạm thời, không can thiệp phản hồi ứng dụng | **`698` HTTP 200**, `23` HTTP 204 toolbar đã chặn, `50` API `no-store`, `0` lỗi. |
| **Production phiên ẩn danh mới** | `release-check.mjs https://aerolink-dntu.vercel.app production` (`1366` sáng & `390` tối) | **`838` HTTP 200**, `52` API `no-store`, `0` lỗi, khớp mã `tw10.1-dc6cecf4e775a55e`, `og:image` đúng miền chính, in PDF Passport & offline SW đạt. |
| **Production phiên người dùng V6 cũ** | Mở lại bằng profile Chromium `.runtime/v10/profile-v6` từng lưu cache `terrawing-v6` | Tự động xóa `terrawing-v6`, kích hoạt `terrawing-tw10.1-dc6cecf4e775a55e`, hiển thị đủ 5 mục menu V10.1, không còn cảnh báo bỏ việc cũ, `0` lỗi console. |

## 3. Số đo Hiệu năng Phòng thử (Lighthouse 13.9.1 Di động — 3 lượt lặp)

> **Phân biệt rõ:** Đây là số đo phòng thử (lab data) bằng Lighthouse 13.9.1 giả lập di động qua Chromium; **không phải** số liệu người dùng thực địa (CrUX / thiết bị di động thật trên mạng di động Đồng Nai).

| Môi trường & Đường dẫn | Hiệu năng (trung vị) | Trợ năng | Thực hành tốt | SEO | LCP trung vị | CLS trung vị | TBT trung vị |
|---|---:|---:|---:|---:|---:|---:|---:|
| **Production** `/` | **99** *(95, 99, 100)* | **100** | **100** | **100** | `1.887 ms` | **`0,0007`** | `38 ms` |
| **Production** `/demo` | **100** *(100, 100, 98)* | **100** | **100** | **100** | `1.810 ms` | **`0,0000`** | `19 ms` |
| **Staging** `/` | **91** *(91, 92, 91)* | **100** | **100** | **100** | `3.529 ms` | `0,0007` | `5 ms` |
| **Staging** `/demo` | **92** *(92, 92, 92)* | **100** | **100** | **100** | `3.379 ms` | `0,0000` | `4 ms` |
| **Staging** `/career` | **100** *(100, 100, 100)* | **100** | **100** | **100** | `1.205 ms` | `0,0001` | `0 ms` |
| **Staging** `/shiftway` | **100** *(100, 100, 100)* | **100** | **100** | **100** | `1.204 ms` | `0,0070` | `3 ms` |
| **Staging** `/sources` | **100** *(100, 100, 100)* | **100** | **100** | **100** | `1.354 ms` | `0,0222` | `15 ms` |

## 4. Rà soát Bảo mật & Giới hạn Trung thực

- **Phòng thủ bản công khai:** Tắt toàn bộ endpoint tài khoản, phiên đăng nhập, CSDL và tải tệp (`404`); kiểm `Origin` chặt theo môi trường (`403` khi ghi chéo nguồn); Pydantic `extra="forbid", strict=True` (`422` không phản chiếu chuỗi lạ); CSP `frame-ancestors 'none'; connect-src 'self'`; `Permissions-Policy: geolocation=(), camera=(), microphone=(self)` (chỉ bật nhận dạng giọng nói sau thao tác bấm nút của người dùng); liên kết Google Forms `https://forms.gle/Kmvwy9Giiq8DvqGb9` mở tab mới `noopener noreferrer` và không tự gửi bất kỳ dữ liệu hồ sơ nào; mã QR Passport tạo cục bộ không chứa PII.
- **Giới hạn chưa xác nhận:** Toàn bộ danh mục 40 nghề, 31 khóa, lịch xe và 1.530 dòng thực nghiệm là dữ liệu mô phỏng. Nhóm chưa có kết quả khảo sát cư dân đã xác minh để công bố, chưa có nhãn chấm mù từ chuyên gia độc lập, chưa có cam kết đối tác, còn một cảnh báo phụ thuộc Pillow ở môi trường Windows cục bộ (không nằm trong gói Python public), và chưa kiểm toán bảo mật độc lập cho hồ sơ định danh thật.
