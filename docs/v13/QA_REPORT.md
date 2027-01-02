# Báo cáo Kiểm thử & Nghiệm thu — TerraWing Đồng Nai V13

Ngày kiểm chứng gần nhất: **02/01/2027**

## 1. Kết quả các cổng kiểm chứng tự động (`scripts/verify.ps1` trên QA PostgreSQL `55433`)

| Hạng mục kiểm chứng | Kết quả thực tế | Ghi chú |
| --- | --- | --- |
| Ruff (`backend`, `tests`, `research`, `scripts`, `deploy`) | **PASS (0 lỗi)** | Đã rà sạch toàn bộ tệp Python V13 (`backend/v13.py`, `0002_v13_workspace.py`, `0003_v13_enrollments.py`, `research/v13_validation.py`, `tests/test_v13_api.py`). |
| Pytest (`tests/`) | **207/207 PASS** | Gồm 203 bài gốc + 4 bài V13: cô lập phiên demo, chống ghi trùng (`idempotency_key`), RBAC phía server (`401`/`403`), chặn tin lừa đảo `422`, ẩn PII & kiểm duyệt báo cáo cộng đồng, và đồng bộ đăng ký khóa học (`v13_course_enrollments`) + tổng hợp kỹ năng thiếu / lượt quan tâm nghề. |
| ESLint (`frontend`) | **PASS (0 lỗi, 0 cảnh báo)** | Kiểm tra sạch toàn bộ 18 tuyến và bộ máy client. |
| TypeScript (`tsc --noEmit`) | **PASS (0 lỗi)** | Khớp kiểu đầy đủ giữa store hai chế độ, bộ tạo QR SVG thuần TS và API `/api/v13/*`. |
| Next.js `16.5.3` Production Build | **PASS (18/18 route tĩnh)** | Biên dịch Turbopack sạch không lỗi hydration/SSR. |
| Smoke Test (`scripts/smoke.py`) | **PASS (12/12 trang + API)** | Xác nhận `200 OK` cho đủ 12 trang, `/api/health`, `/api/v13/governance/summary`, `/api/demo/match` (`MiniLM đa ngôn ngữ · ONNX`), `/api/simulate` (`OPTIMAL`). |
| Playwright E2E (`v13-competition.spec.ts`) | **4/4 nhóm PASS (`33,2s`)** | Kiểm thử đồng bộ 2 browser context độc lập (Điện thoại A `390×844` ↔ Máy tính B `1366×768` qua PostgreSQL), mã QR SVG, đăng ký khóa học đồng bộ sang `/partner` & `/governance`, đăng nhập RBAC chế độ vận hành, kéo-thả + bàn phím trên `/practice`, đồng bộ tài chính cả sau khi chỉnh giả định, giữ trạng thái qua `reload()`, in PDF A4 (`media: 'print'`), chế độ mất mạng (`setOffline`), tile bản đồ Esri World Topo HTTP `200` dung lượng thật `> 8 KB`, `0` liên kết nội bộ hỏng, hoạt ảnh máy bay `.jet`, và `0` tràn ngang trên 7 cỡ màn hình (`360–1920px`). |
| Kiểm thử Trợ năng `axe-core` WCAG 2.1 AA | **PASS (0 lỗi Critical/Serious trên 10/10 trang)** | Quét bằng `@axe-core/playwright` (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`) trên `/`, `/career`, `/practice`, `/finance`, `/jobs`, `/shield`, `/profile`, `/governance`, `/sources`, `/demo`; đã phát hiện & sửa triệt để lỗi WCAG 2.5.3 `label-content-name-mismatch` trên nút đổi ngôn ngữ & trợ lý, và bổ sung `role="progressbar"` trên `/profile`. |
| Bảo toàn Hero & Database | **PASS** | `0` dòng thay đổi trên `airport.tsx`, `motion.css`, `lib/motion.ts`, `globals.css`; `.runtime/pgdata` nguyên vẹn; sao lưu trước sửa an toàn tại `.runtime/v13-backup/v12-working-tree.zip` (`1.966` tệp) và `working-20270102-1724.zip`. |

## 2. Kiểm tra trực quan ảnh chụp Trước & Sau (Light & Dark, Desktop & Mobile)
- Ảnh gốc trước đợt rà soát bổ sung lưu tại `docs/v13/screenshots/before/` (28 ảnh); ảnh mới nhất sau hoàn thiện lưu tại `docs/v13/screenshots/after/` và `docs/v13/screenshots/`.
- Đã mở kiểm tra trực tiếp bằng công cụ đọc ảnh: `home-1366-light.png`, `home-1366-dark.png`, `home-390-dark.png`, `demo-1366-light.png`, `governance-1366-light.png`, `partner-1366-light.png`, `map-1366-light.png`.
- Ghi nhận thực tế: hiệu ứng máy bay giữ nguyên 100%, bản đồ Esri World Topo Long Thành sắc nét (đã loại bỏ hoàn toàn lỗi `403 Access blocked` từ OSM và `API KEY REQUIRED` từ CARTO), số liệu 3 lớp trên `/governance` & bảng theo dõi đăng ký khóa học trên `/partner` rõ ràng, không tràn ngang ở 7 cỡ màn hình (`360×800`, `390×844`, `430×932`, `768×1024`, `1366×768`, `1440×900`, `1920×1080`).

## 3. Hạn chế trung thực chưa kiểm chứng trong môi trường cục bộ
- Chưa thử nghiệm trên điện thoại vật lý thực địa (chỉ mô phỏng viewport Chromium `360–430px`).
- Chưa cài đặt Lighthouse CLI riêng trong máy để chạy chấm điểm Lighthouse 13 cho riêng bản V13 (không tự suy diễn hay tuyên bố điểm Lighthouse chưa đo thực tế; đã thay bằng kiểm chứng `axe-core` WCAG 2.1 AA đầy đủ trên 10 trang).
- Chưa có dữ liệu khảo sát cư dân thực địa đã xác minh trong kho mã nguồn (`0` phản hồi) và chưa có tập nhãn độc lập của chuyên gia để đo Accuracy/Precision/Recall/F1.
- Chưa đẩy GitHub và chưa triển khai Vercel (theo đúng ràng buộc chờ duyệt).
