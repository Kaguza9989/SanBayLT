# TerraWing Đồng Nai V11 · Báo cáo phát hành Production

**02/01/2027 · DNTU SKYROOTS · Trường Đại học Công nghệ Đồng Nai**

[Website chính thức](https://aerolink-dntu.vercel.app) · [Demo 7 cảnh](https://aerolink-dntu.vercel.app/demo) · [Tư vấn nghề](https://aerolink-dntu.vercel.app/career) · [Lộ trình chuyển nghề](https://aerolink-dntu.vercel.app/shiftway) · [Trung tâm minh chứng](https://aerolink-dntu.vercel.app/sources#proof) · [GitHub](https://github.com/Kaguza9989/SanBayLT)

## 1. Định danh phiên bản & Môi trường Production (`kaguza`)

| Thành phần | Production V11 đang phục vụ | Mã gói tất định | Nguồn Git | Mốc V10.1 quay lui |
|---|---|---|---|---|
| **Web (`aerolink-dntu`)** | `dpl_Fd92S3wKFsauBAAhg7dthuqcwiXf` | `tw10.1-c320a1bcddc2a952` (`/version.json`) | `d54bb5f` | `dpl_GZYfFb65P4fHfkgQGCdApRPtvNEj` |
| **API (`aerolink-dntu-api`)** | `dpl_J6qUi8tHrpMXitX1ZknikSic48Hy` | `tw10.1-c320a1bcddc2a952` (`X-TerraWing-Release`) | `d54bb5f` | `dpl_BiAbf5XW7FNMDm8MYdFgyazVt7tF` |

- Cặp Preview đã kiểm chứng trước khi chuyển miền: API `dpl_2BGXyyYy7GjPEXwvJhjXA9kR3gp7` và Web `dpl_37bdmscWucKGNWEdpdYAVmM7CHie`. Toàn bộ khóa `protection-bypass` tạm thời dùng cho lượt kiểm Preview đã được thu hồi (`Bypass secrets remaining - API: 0, Web: 0`).
- Gói phát hành dựng sạch tại `.runtime/release-v11` (`BUNDLE_HYGIENE=CLEAN`, `0` thông tin đăng nhập mẫu hay khóa bí mật). Promote tuần tự **API trước → Web sau**.

## 2. Kết quả kiểm định đa tầng

| Tầng kiểm định | Phạm vi & Phép đo | Kết quả thực tế |
|---|---|---|
| **Cục bộ (`scripts/verify.ps1`, QA 55433)** | Ruff, ESLint, TypeScript, `next build` `17/17`, `smoke.py`, Pytest, Playwright | **`203/203 pytest`**, **`91/91 Playwright`** (`3,0 phút`), hoạt ảnh máy bay khớp `42/42` ma trận `.jet` (`0` sửa đổi `airport.tsx`/`globals.css`/`motion.css`). |
| **Vercel Preview (`tw10.1-c320a1bcddc2a952`)** | `release-check.mjs` (`1366` sáng, `390` tối + giảm chuyển động + PDF Passport) | **PASS** · **`702` HTTP 200**, `23` HTTP 204 toolbar đã chặn, `44` API `no-store`, `0` lỗi; `0/0` khóa bypass còn sót. |
| **Production ẩn danh mới** | `release-check.mjs https://aerolink-dntu.vercel.app v11-production` | **PASS** · **`861` HTTP 200**, `44` API `no-store`, `0` lỗi, khớp mã `tw10.1-c320a1bcddc2a952`, `og:image` đúng miền chính, in PDF Passport A4 & Service Worker offline đạt. |
| **Production nâng cấp từ người dùng V10.1 cũ** | Mở lại bằng profile Chromium `.runtime/v11/profile-v101` chứa cache `terrawing-tw10.1-dc6cecf4e775a55e` | Tự động xóa cache V10.1 cũ, kích hoạt `terrawing-tw10.1-c320a1bcddc2a952`, hiển thị đủ 5 bước `#story`, `Thử trước khi đổi nghề` và Policy Lab đánh đổi `2.523.000 ₫` trên `/shiftway#policy`, `0` lỗi console. |

## 3. Số đo Hiệu năng Phòng thử trực tiếp trên Production (Lighthouse 13.9.1 Di động — 3 lượt lặp)

> **Phân biệt rõ:** Đây là số đo phòng thử (lab data) bằng Lighthouse 13.9.1 giả lập di động qua Chromium tới `https://aerolink-dntu.vercel.app`; không thay thế đo thực địa trên điện thoại thật tại Long Thành.

| Đường dẫn Production | Hiệu năng (trung vị / 3 lượt) | Trợ năng | Thực hành tốt | SEO | LCP trung vị | CLS trung vị | TBT trung vị |
|---|---:|---:|---:|---:|---:|---:|---:|
| `/` | **97** *(100, 97, 95)* | **100** | **100** | **100** | `2.667 ms` | **`0,0007`** | `10 ms` |
| `/demo` | **99** *(99, 100, 95)* | **100** | **100** | **100** | `2.100 ms` | **`0,0000`** | `10 ms` |

## 4. Giới hạn trung thực giữ nguyên

- Danh mục 40 nghề, 31 khóa học, lịch xe và phân bổ 12 / 120 / 500 / 1.000 hồ sơ vẫn là dữ liệu mô phỏng.
- Chưa có khảo sát cư dân đã xác minh để công bố, nhãn chấm mù từ chuyên gia độc lập, cam kết đối tác hay kiểm thử trên Safari/Firefox và thiết bị di động vật lý.
