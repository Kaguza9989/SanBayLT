# Tóm tắt Điều hành — TerraWing Đồng Nai V9 Final Competition Edition (01_EXECUTIVE_SUMMARY.md)

**Ngày hoàn tất:** 31/12/2026 · **Phạm vi:** `C:\SanBayLT` (cục bộ, chưa push GitHub, chưa deploy Vercel, chưa xóa/đổi CSDL).
**Đội thi:** DNTU SKYROOTS (4 sinh viên năm 2: 1 AI, 3 CNTT) — Trường Đại học Công nghệ Đồng Nai.
**Đề tài chính thức (giữ nguyên 100%):** *TerraWing Đồng Nai – Nền tảng ứng dụng trí tuệ nhân tạo và thuật toán tối ưu hóa hỗ trợ chuyển đổi nghề nghiệp, phát triển nguồn nhân lực và kiến tạo sinh kế bền vững cho người dân vùng đô thị sân bay Long Thành.*

## 1. Năm nâng cấp cốt lõi đã triển khai & kiểm chứng ở V9

1. **Tinh gọn toàn bộ trải nghiệm & Trang chủ 5 giây:** Rút thanh điều hướng chính còn đúng **4 mục dễ hiểu cho người dân** (`Chọn nghề`, `Việc làm`, `Khóa học`, `Ca làm & thu nhập`) + nút `Demo 90s` nổi bật và menu phụ `Khám phá` (giữ nguyên toàn bộ API và cổng tổ chức cục bộ). Trang chủ rút gọn với câu chuyện 7 bước tương tác, 2 CTA chính (`Tìm nghề phù hợp`, `Trải nghiệm 90 giây`) và khối Giả thuyết nghiên cứu dẫn thẳng tới ShiftWay, Policy Lab & Trung tâm minh chứng.
2. **AI tiếng Việt đời thường + Voice-to-Career (`vi-VN`):** Mở rộng nhận diện tiếng Việt không dấu/đời thường Đồng Nai (`làm vườn`, `trồng tiêu`, `đóng gói nông sản`, `chở hàng`, `chạy xe tải nhỏ`, phủ định `không có bằng lái`, `không làm ca đêm`) trong `backend/intelligence.py`, tuyệt đối **không tự khẳng định bằng lái** và tách riêng điểm AI với điều kiện tuyển dụng bắt buộc. Tích hợp nhập giọng nói 15 giây (`frontend/components/voice.tsx`, `voice-parser.ts`) ngay trong `/career` & `/demo` với 3 kiểu ràng buộc mốc 22h, 2 mẫu mô phỏng và fallback ngoại tuyến.
3. **Opportunity Gap 9 nhóm rào cản + What If tương tác:** Xây dựng ma trận 9 nhóm rào cản với 4 trạng thái kết hợp icon+chữ, chỉ rõ **rào cản quyết định** và nối 1 chạm sang `What If` (`frontend/components/what-if.tsx`) có so sánh song song Trước/Sau, gợi ý thay đổi nhỏ nhất trong tập kịch bản thử (ghi rõ không phải tối ưu toàn cục), Hoàn tác & Đặt lại.
4. **ShiftWay 24h + Bản đồ Long Thành ODbL + Income Planner 2 đường + Passport QR thật:**
   - Thanh đồng hồ `00:00→23:59` (hỗ trợ ca qua đêm `(+1)`), Phát/Dừng/Kéo/Đặt lại/Toàn màn hình, nút nhanh cho giám khảo (`+5p`, `+10p`, `+15p`, `+30p`) tính lại trực tiếp từ `/api/shiftway` (không hardcode số giả — `+5p` vẫn báo `Lỡ lượt về`, `+10p` mới đạt `Có cả lượt đi và về`), và chuyển đổi mượt giữa sơ đồ 2D ngoại tuyến với bản đồ Leaflet nền OpenStreetMap ODbL (`/roads.json`).
   - Income Planner bổ sung `Chi phí chứng chỉ`, `Tháng chờ có việc`, biểu đồ so sánh 2 đường (`Giữ nghề cũ` vs `Chuyển nghề` 90%/100%/110%) cho khung 12 & 24 tháng.
   - Passport nâng cấp lộ trình 30–60–90 ngày + mã QR SVG tạo 100% cục bộ (`frontend/lib/qr.ts`, không chứa PII, giải mã thật qua `zxingcpp` ra `https://aerolink-dntu.vercel.app/demo?ref=J01-D`) + nút phóng to QR trình chiếu.
5. **Dữ liệu Đồng Nai xác minh, bộ phiếu thực địa trống & đồng bộ `COMPETITION_FINAL`:** Bổ sung 2 nguồn Báo Đồng Nai xác minh trực tiếp (`HTTP 200`): Đề án >121 tỷ đồng (gồm 72 tỷ vốn vay HS-SV, 10/02/2025) và 16 tuyến xe buýt kết nối Sân bay Long Thành (15/10/2026); hoàn thiện bộ công cụ khảo sát & chấm mù AI trống tại `docs/field/`; xuất mới `TOM_TAT_SANG_KIEN_1_TRANG.pdf` (1/1 trang A4) và cập nhật `BAT_DAU_TU_DAY.pdf` (2/2 trang), `DANH_MUC_NGUON_VA_DU_LIEU.pdf` (2/2 trang) với 25/25 PDF sạch lỗi (`bad []`).

## 2. Tóm tắt bằng chứng kiểm chứng kỹ thuật

- **Kiểm định thể lệ BTC:** Đọc trực tiếp toàn bộ 10 trang scan `THE_LE.pdf` + 7 trang scan `KE_HOACH_774.pdf`, phát hiện 3 điểm mâu thuẫn/thiếu cần hỏi BTC ([16_COMPETITION_COMPLIANCE.md](file:///c:/SanBayLT/docs/qa/v9/16_COMPETITION_COMPLIANCE.md)).
- **Kiểm thử tự động:** `ruff check` sạch · `166/166 pytest` (gồm 19 biên ShiftWay + `Asia/Ho_Chi_Minh` + vét cạn 6 người chứng minh CP-SAT thắng Greedy 3 vs 2 + 12 tình huống người dùng & 1 từ chối thiếu dữ liệu) · `eslint .` 0 lỗi · `tsc --noEmit` 0 lỗi · `next build` 17/17 tuyến · `smoke.py` OK · `55/55 Playwright` vượt qua.
- **Trực quan, Tiếp cận & Hiệu năng:** 24 ảnh BEFORE + 24 ảnh AFTER + 5 ảnh chế độ tối/1920/máy chiếu (0 lỗi HTTP/console/tràn ngang); `24/24` lượt quét `axe-core` WCAG 2.2 AA = **0 lỗi**; `0` tràn ngang trên 12 độ rộng (`320–1920px`); QR Passport giải mã thật qua `zxingcpp`.

## 3. Những việc con người bắt buộc phải làm trước khi nộp (tuyệt đối không làm thay)

Xem đầy đủ tại [22_HUMAN_VALIDATION_CHECKLIST.md](file:///c:/SanBayLT/docs/qa/v9/22_HUMAN_VALIDATION_CHECKLIST.md): (1) Xin mẫu Word thuyết minh + URL nộp + hỏi BTC 2 mâu thuẫn Thể lệ; (2) Điền họ tên/MSSV/chữ ký thật & xác nhận lịch sử AeroLink; (3) Đăng công khai duy nhất Bản B Facebook lấy URL; (4) Khảo sát cư dân thật & chấm mù AI thực địa nếu có thời gian; (5) Tự quyết định và thực hiện quy trình Preview → Promote lên Vercel theo [20_DEPLOYMENT_GUIDE.md](file:///c:/SanBayLT/docs/qa/v9/20_DEPLOYMENT_GUIDE.md).
