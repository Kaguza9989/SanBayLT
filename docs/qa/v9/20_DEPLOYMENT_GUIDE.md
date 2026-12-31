# So sánh Local vs Public & Hướng dẫn Deploy / Rollback An toàn (20_DEPLOYMENT_GUIDE.md)

**Ghi nhận trung thực (31/12/2026):** Mọi nâng cấp **V9** hiện nằm trên **máy cục bộ (`C:\SanBayLT`)** và **CHƯA push lên GitHub, CHƯA deploy lên Vercel production**. Phiên bản công khai đang chạy là **V6** (`web: a236825`, `api: 9e09c55`, handoff `033c554`).

## 1. Xác minh địa chỉ thực tế (kiểm tra chỉ-đọc ngày 31/12/2026)

- Website công khai hiện hành (V6): `https://aerolink-dntu.vercel.app/` (`HTTP 200`)
- Trang demo công khai hiện hành (V6): `https://aerolink-dntu.vercel.app/demo` (`HTTP 200`)
- API công khai hiện hành (V6): `https://aerolink-dntu-api.vercel.app/api/health` (`HTTP 200`)
- Kho mã GitHub hiện hành (V6): `https://github.com/Kaguza9989/SanBayLT.git` (nhánh `main` tại `033c554`)

## 2. Bảng đối chiếu 3 trạng thái: Local V9 · Production V6 · Bản V9 chưa deploy

| Hạng mục | Local Windows (V9 đang chạy trên máy) | Production Public hiện tại (V6 trên Vercel) | Thay đổi của V9 khi quyết định deploy |
|---|---|---|---|
| **AI Model** | `MiniLM đa ngôn ngữ · ONNX` (384d, SHA-256) + LSA dự phòng; mở rộng tiếng Việt đời thường & phủ định | `LSA · TerraWing` (V6) | Nâng cấp từ điển/phủ định tiếng Việt đời thường trên cả LSA & MiniLM |
| **Database** | PostgreSQL cục bộ cổng `55432` (`.runtime/pgdata` bảo toàn) | Không có CSDL (chỉ đọc `catalog.json` mẫu) | Giữ nguyên: public không dùng DB, không mở đăng ký/tải tệp |
| **Điều hướng & Trang chủ** | 4 mục người dân + nút `Demo 90s` + Trang chủ 5 giây gọn | Menu 6 mục + 8 chương StoryArc V4.6/V6 | Cập nhật sang bản tinh gọn V9 |
| **Voice-to-Career** | Tích hợp trên `/career` & `/demo` (`vi-VN` + 2 mẫu + fallback) | Chưa có | Sẽ có ngay sau khi deploy V9 |
| **Opportunity Gap & What If** | Đủ 9 nhóm rào cản + gợi ý thay đổi nhỏ nhất + Undo/Reset | Dạng chuỗi phẳng & nút thử kỹ năng cơ bản | Nâng cấp hoàn chỉnh sau khi deploy V9 |
| **ShiftWay 24h & Bản đồ** | Đồng hồ `00:00→23:59`, `+5/+10/+15/+30p`, bật/tắt Leaflet ODbL | Sơ đồ 2D + slider V6 | Nâng cấp đầy đủ sau khi deploy V9 |
| **Income Planner** | Thêm `certCost`, `waitMonths`, 2 đường 12/24 tháng | Đường đơn 12 tháng V6 | Nâng cấp đầy đủ sau khi deploy V9 |
| **Passport & QR** | Lộ trình 30–60–90 ngày + QR SVG quét thật + phóng to QR | Bản in văn bản A4, chưa có QR | URL QR trỏ `/demo?ref=J01-D` (hoạt động ngay cả với V6 công khai hiện có!) |
| **Demo 90s / 30s** | Có nút chuyển 90 giây / Rút gọn 30 giây + Passport QR cuối | Chỉ bản 90 giây V6 | Nâng cấp đầy đủ sau khi deploy V9 |

## 3. Quy trình Deploy & Rollback an toàn (khi đội tự quyết định cập nhật sau)

Tuân thủ quy trình đã kiểm chứng tại [docs/qa/v6/DEPLOYMENT_GUIDE.md](file:///c:/SanBayLT/docs/qa/v6/DEPLOYMENT_GUIDE.md) và [docs/qa/v6/ROLLBACK_GUIDE.md](file:///c:/SanBayLT/docs/qa/v6/ROLLBACK_GUIDE.md):
1. Kiểm tra `git status -sb` (chú ý không đẩy `COMPETITION_FINAL/` chứa tài liệu phản biện nội bộ lên kho công khai trừ khi đội chủ động chọn).
2. Chạy `.\STOP.bat` rồi `.\VERIFY.bat` — chỉ tiến hành khi 100% xanh.
3. Tạo thư mục staging bằng `.venv\Scripts\python.exe scripts/prepare_stage.py --release release-v9`, liên kết tới đúng 2 project `aerolink-dntu-api` và `aerolink-dntu` trong scope `kaguza`.
4. Deploy **Preview** trước (API trước, Web sau), xác minh sống trên Preview rồi mới `--prod --skip-domain` và `vercel.cmd promote` API trước Web.
5. **Rollback tức thì (< 1 phút) nếu có lỗi:** Promote lại ID V6 đã kiểm chứng:
   - API V6: `dpl_7b2UV2PvPJCxo6X7YknwrcxxLCxC`
   - Web V6: `dpl_6PZHSvfcw92bShVB56XpwxctX68U`
