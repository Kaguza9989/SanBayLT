# Nhật ký 10.1

## 01/01/2027 · Tiếp quản

- 16:38–16:42 giờ Việt Nam. Nhánh main và origin/main cùng 04428a6, không diff hay tag lúc vào. Đã tạo và xác minh bundle đầy đủ, biệt lập trong .runtime/v10/checkpoint.
- Handoff gốc dừng ở V6. PROGRESS và QA V9 mô tả nâng cấp cục bộ. GitHub đã có V9. Không có V10 trong nhánh, tag, QA hay thư mục staging được tìm thấy.
- Hai phiên Chromium riêng chụp 16 ảnh web V6 và QA V9 tại 1440 và 390, trên bốn trang /, /demo, /shiftway và /sources. Giữ lại profile V6 để kiểm tra khi nâng phiên bản. QA PostgreSQL 55433 đã dừng bằng STOP.bat. Không khởi động DB 55432.
- Hai ID, metadata Vercel và văn bản thực tế xác nhận public là V6. Chi tiết trong [bàn giao](HANDOFF.md).

## 01/01 · 16:43–17:00 ICT · Kiểm tra các luồng chính

- Kiểm lại trường hợp trợ cấp vượt trần, tiền chờ theo tháng, nghề kho bị kích hoạt bởi từ “khoảng”, phủ định, yêu cầu chứng chỉ và chọn nhầm A sau khi chỉnh kịch bản. Tách kịch bản đang thử khỏi mốc ban đầu, cho hoàn tác, bổ sung số đủ điều kiện, chi và nhóm mất suất. Xem [kiểm định](ALGORITHMS.md).
- Giữ ảnh nền, biểu mẫu nghề, bản đồ và bộ tính sẵn có. Thêm trải nghiệm năm hồ sơ dùng kết quả ghép thật trên dữ liệu mẫu, thanh điều hướng năm mục, lời mời khảo sát đúng URL và so lịch nhóm. Các ca mới có kiểm tra thất bại trước khi sửa. Đã chạy lại 7 ca quyết định và 4 ca trang chủ trên dev QA.
- Demo 7 cảnh, dừng khi người dùng tương tác và khi tab bị ẩn. [Biên bản riêng](DEMO.md). Đã chuẩn bị dữ liệu minh chứng và phân loại [nguồn](SOURCES.md). Chưa coi kết quả dev là nghiệm thu production.
- Xem 18 ảnh ở ba cỡ, hai màu của bản đang phát triển. Ghi nhận thông báo hủy tải phiên khi React kiểm tra hiệu ứng lần hai. Cần xác nhận tiếp trên build cuối.

## 01/01 · 17:12–17:25 ICT · Tiếp quản sau hạn mức & Hoàn tất VERIFY cục bộ

- Tạo bản sao lưu 75 tệp đang chỉnh tại `.runtime/v10/checkpoint/codex-midstream-backup.zip`, đối chiếu lại hai ID production Vercel hiện hành (`aerolink-dntu`: `dpl_6PZHSvfcw92bShVB56XpwxctX68U`, `aerolink-dntu-api`: `dpl_7b2UV2PvPJCxo6X7YknwrcxxLCxC`).
- `pip check` đạt (`No broken requirements found`), `npm audit --omit=dev` đạt (`0 vulnerabilities`).
- Cập nhật 2 dòng selector menu `"Thêm"` trong `frontend/tests/controls.spec.ts` khớp thanh điều hướng 5 mục của V10.1 (không giảm bất kỳ điều kiện kiểm thử nào).
- Chạy trọn bộ `scripts/verify.ps1` trên PostgreSQL QA cô lập `55433` kết thúc mã `0` (`3m46s`): `ruff check` sạch, **`203/203 pytest`** (`20,99s`), `eslint .` 0 lỗi, `next build` `17/17` tuyến, `tsc --noEmit` 0 lỗi, `smoke.py` OK và **`77/77 Playwright`** vượt qua (`2,7m`).

## 01/01 · 17:26–17:34 ICT · Hoàn tất kiểm định Staging cô lập, Ảnh & Lighthouse (Chặng 4)

- Phát hiện tab `"Trước và sau"` (`frontend/components/what-if.tsx`) chỉ hiện `{result.model}` sau khi bấm thử bổ sung kỹ năng; đã bổ sung hiển thị mô hình ngay ở dòng mô tả đầu tab để minh bạch `LSA · TerraWing` / `MiniLM` ngay khi mở.
- Dựng gói staging sạch `.runtime/tw10-stage-172940`, mã phiên bản tất định **`tw10.1-dc6cecf4e775a55e`**. Quét toàn bộ tệp gói xác nhận `0` mật khẩu tài khoản mẫu hay khóa bí mật.
- `node frontend/stage-check.mjs` đạt (`404` cho mọi endpoint tài khoản/upload, `422` dữ liệu lạ, `403` khác Origin, `LSA` `49,1 → 80/100`, `OPTIMAL`, demo 7 cảnh, không gọi mạng ngoài).
- `TW_RELEASE=tw10.1-dc6cecf4e775a55e node frontend/release-check.mjs http://localhost:3100 local-stage` đạt **PASS** ở cả `1366 × 850` sáng và `390 × 844` tối + giảm chuyển động (`892` phản hồi HTTP 200, `54` lượt API `no-store`, `0` lỗi, kiểm trực quan đủ ảnh sáng/tối và PDF Passport A4 1 trang, kiểm offline Service Worker).
- Đo **Lighthouse 13.9.1** di động 15 lượt (5 trang × 3 lần trên build staging): Trợ năng, Thực hành tốt và SEO đạt **100/100/100 ở cả 15/15 lượt**; Hiệu năng trung vị đạt **100** tại `/career` (LCP `1.205 ms`, CLS `0,0001`), `/shiftway` (LCP `1.204 ms`, CLS `0,007`), `/sources` (LCP `1.354 ms`, CLS `0,0222`), **91** tại `/` (LCP `3.529 ms`, **CLS giảm còn `0,0007`**) và **92** tại `/demo` (LCP `3.379 ms`, **CLS `0`**). Đã tắt staging sạch bằng `STOP.bat`.

## 01/01 · 17:35–17:50 ICT · Preview, Đẩy mã GitHub & Phát hành Production V10.1 (Chặng 5)

- Dựng gói phát hành sạch `.runtime/release-v101` (cùng mã tất định **`tw10.1-dc6cecf4e775a55e`**), xóa `.env.local` tạm sau khi `vercel link`.
- Triển khai **Preview API** `dpl_AoX8Kdbf1S64Ru8Aqoj9uaBCPHHc` (`https://aerolink-dntu-1tenelepk-kaguza.vercel.app`) và **Preview Web** `dpl_9oWEvbNzP1KexjFnuGHPvZsqw1mg` (`https://aerolink-dntu-r19dxwsfy-kaguza.vercel.app`). Căn chỉnh phép kiểm `og:image` trong `frontend/release-check.mjs` chấp nhận origin của Preview khi ở chế độ preview (vẫn khóa cứng `https://aerolink-dntu.vercel.app` trên production).
- Chạy nghiệm thu trình duyệt thực trên Vercel Preview đạt **PASS** (`698` HTTP 200, `23` HTTP 204 toolbar đã chặn, `50` API `no-store`, `0` lỗi). Thu hồi toàn bộ khóa bypass tạm thời trên cả hai dự án (`Bypass secrets remaining - API: 0, Web: 0`).
- Kiểm tra `git diff --check`, quét khóa bí mật (`0` khớp), commit và đẩy **`ec3b59349cc8237e6154e957bc8d18d9c4689798`** lên `origin/main`. Xác nhận `vercel.json` gốc kho chặn đúng tự động deploy toàn kho.
- Dựng cặp production chờ chuyển miền (`--prod --skip-domain --meta aeroSource=ec3b593...`): **API `dpl_BiAbf5XW7FNMDm8MYdFgyazVt7tF`** và **Web `dpl_GZYfFb65P4fHfkgQGCdApRPtvNEj`**. Promote **API trước** (kiểm `/api/health` trả `200`, `ok=true`, `X-TerraWing-Release: tw10.1-dc6cecf4e775a55e`), sau đó promote **Web**.
- Nghiệm thu trực tiếp trên `https://aerolink-dntu.vercel.app` đạt **PASS** cho cả phiên ẩn danh mới (`838` HTTP 200, `52` API `no-store`, `0` lỗi, ảnh sáng/tối + PDF Passport A4 1 trang + Service Worker offline) và **phiên người dùng V6 cũ** (`.runtime/v10/profile-v6`: tự xóa cache `terrawing-v6`, chuyển sang `terrawing-tw10.1-dc6cecf4e775a55e`, hiện đủ 5 mục menu và không còn cảnh báo bỏ việc cũ).
- Đo **Lighthouse 13.9.1** di động trực tiếp trên `https://aerolink-dntu.vercel.app` (3 lượt × `/` và `/demo`): Trợ năng, Thực hành tốt, SEO đạt **100/100/100 ở cả 6/6 lượt**; Hiệu năng trung vị đạt **99** tại `/` (LCP `1.887 ms`, CLS `0,0007`, TBT `38 ms`) và **100** tại `/demo` (LCP `1.810 ms`, CLS `0`, TBT `19 ms`).

## 01/01 · 17:51–17:58 ICT · Đồng bộ Hồ sơ Sơ khảo, Hướng dẫn Quay lui, Bản sao sạch & Tag (Chặng 6)

- Đồng bộ nội dung V10.1 vào `THUYET_MINH_TERRAWING` (`8/8` tr.), `THUYET_TRINH_5_PHUT` (`4/4` tr. khớp 7 bước `/demo`), `TOM_TAT_SANG_KIEN_1_TRANG` (`1/1` tr.), `BAT_DAU_TU_DAY` (`2/2` tr.), `DANH_MUC_NGUON_VA_DU_LIEU` (`2/2` tr.); `check.py` xác nhận **`25/25 PDF` sạch lỗi (`bad []`)** và `zxingcpp` giải mã đúng `4/4` mã QR poster/chia sẻ. Giữ trống bảng chữ ký mục 12 và đánh dấu rõ việc chờ mẫu DOCX gốc từ BTC.
- Tạo mới `RELEASE_REPORT.md`, `ROLLBACK_GUIDE.md` (thứ tự quay lui an toàn **Web trước → API sau**), cập nhật `ACCEPTANCE.md`, `ISSUES.md`, `HANDOFF.md` và tài liệu gốc `README.md`, `PROGRESS.md`, `HANDOFF.md`.
- Xuất bản sao Git bundle sạch `.runtime/v10/clean-v10.1.bundle` + `manifest-v10.1.json`, đẩy commit tài liệu cuối cùng và gắn tag đã xác minh `v10.1-preliminary`.
