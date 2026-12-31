# Kiểm định Income Planner (10_INCOME_VALIDATION.md)

**Tệp mã nguồn:** [frontend/lib/shiftway.ts](file:///c:/SanBayLT/frontend/lib/shiftway.ts) và [frontend/components/planner.tsx](file:///c:/SanBayLT/frontend/components/planner.tsx).

## 1. Công thức không tính trùng và các biến đầu vào V9

- **Đầu vào cho phép điều chỉnh:** Thu nhập hiện tại (`current`), Thu nhập mới giả định (`expected`, cho phép để trống `null` — không ép bằng `0`), Giảm thu nhập lúc học (`lost`, chặn trần ở `current`), Học phí (`tuition`), **Chi phí chứng chỉ (`certCost` — mới ở V9)**, Phí khác (`other`), Vé xe trọn một lượt (`fare`), Số tuần học (`weeks`), **Tháng chờ có việc (`waitMonths` — mới ở V9)**, Hỗ trợ một lần (`grant`, chặn trần ở tổng chi phí `gross`), Sinh hoạt hàng tháng (`living`), Quỹ sẵn có (`reserve`).
- **Quy tắc chống tính trùng:**
  - `training = fare × 6 × weeks` (3 buổi/tuần × 2 lượt).
  - `upfront = tuition + certCost + other + training` (khi `weeks == 0` thì `tuition = 0` và `training = 0`).
  - `loss = round(min(current, lost) × weeks × 12 / 52)` và `waitLoss = round(min(current, lost) × waitMonths)`.
  - `gross = upfront + loss + waitLoss`; `cost = max(0, gross - grant)`.
  - **Chi phí sinh hoạt (`living`)** chỉ dùng để kiểm tra dòng tiền thiếu hụt (`gap`) trong thời gian học/chờ việc — tuyệt đối không cộng lần thứ hai vào `gross`.
  - `monthly = expected × pct/100 − 44 × fare − current` (với 22 ca/tháng × 2 lượt).
  - `payback = monthly > 0 ? ceil(cost / monthly) + waitMonths : null`.

## 2. Trường hợp biên đã kiểm thử tự động (`shiftway.spec.ts` & `v9-final.spec.ts`)

| Kịch bản kiểm thử | Kết quả kiểm chứng |
|---|---|
| Chuẩn V5/V6 (12 tuần, học phí 2,5tr, lương 6→9,5tr, vé 12k, `certCost=0`, `waitMonths=0`) | `gross = 7.517.846đ`, `monthly = 2.972.000đ`, `payback = 3 tháng`, `gap = 0` (khớp 100% V5/V6). |
| Bổ sung phí chứng chỉ `500.000đ` + chờ việc `1 tháng` | `gross` tăng đúng `+2.000.000đ` (`500k` chứng chỉ + `1,5tr` chờ việc), `payback` dịch thêm đúng 1 tháng chờ. |
| Thu nhập mới để trống (`expected = null`) | `salary = null`, `payback = null`, giao diện nhắc nhập số (không mặc định bằng 0). |
| Thu nhập mới thấp hơn hoặc bằng (`expected = 0` hoặc `6.528.000đ`) | `payback = null`, báo rõ **Không hoàn vốn** ở cả 3 kịch bản 90% / 100% / 110%. |
| Hỗ trợ vượt tổng chi phí (`grant = 9.000.000đ`) | `cost = 0`, phần dư không cộng ảo vào quỹ sẵn có. |
| Quỹ sẵn có = 0 (`reserve = 0`) | `gap = 3.364.000đ` (đúng khoản trả trước). |
| Biểu đồ 2 đường so sánh (`Giữ nghề cũ` vs `Chuyển nghề`) 12 và 24 tháng | Đánh dấu đúng điểm cắt hòa vốn và kèm bảng số liệu đầy đủ cho trợ năng. |
