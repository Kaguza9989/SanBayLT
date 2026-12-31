# Kiểm thử phát hành V6 · 31/12/2026

[Website](https://aerolink-dntu.vercel.app) · [Demo](https://aerolink-dntu.vercel.app/demo) · [Ảnh trang chủ tối](visual/home-390.jpg) · [Demo sáng](visual/demo-1366.jpg) · [ShiftWay](visual/shiftway-1366.jpg) · [Policy Lab](visual/policy-390.jpg)

## Cục bộ

[Trích log VERIFY](verify.txt) của lượt cuối trên Windows. `VERIFY.bat` kết thúc mã 0. Không dùng dữ liệu vận hành để kiểm thử ghi.

| Phép kiểm | Kết quả |
|---|---|
| Ruff, ESLint, TypeScript | Đạt. `pip check` không phát hiện phụ thuộc hỏng |
| pytest | 146/146 trong 19,12 giây. Gồm hợp đồng ASGI, phân quyền, kiểm tra chế độ mẫu, AI, trích kỹ năng, ShiftWay, chính sách, nguồn và ràng buộc |
| Next.js 16.5.3 | Build production 17/17, gồm robots.txt. Bản staging cũng 17/17 |
| API smoke | MiniLM ONNX, 3 phương án, 40 nghề, 31 khóa, 10 ngành, 100 kỹ năng. Kiểm tra ngân sách, đồ thị và lịch |
| Playwright | 49/49 trong 2,0 phút. QA dùng web 3000, API 8100, PostgreSQL 55433. Có kiểm tra lưu, vai trò, CV, OCR, xuất, chuyển động, thao tác bàn phím, giảm chuyển động, ngoại tuyến và axe trên phạm vi test |
| Staging | [stage-check](../../../frontend/stage-check.mjs) đạt. LSA, lịch, tiền, CP-SAT và demo. API tài khoản, hồ sơ và tải tệp trả 404 như dự kiến. Dữ liệu không hợp lệ trả 422, ghi khác nguồn trả 403. Không có chuỗi đăng nhập mẫu trong JS build |
| Máy dự phòng | Sau khi dừng QA và staging, START.bat chạy lại. Bảy GET gồm /, /demo, /career, /shiftway, /sources, /api/health và /robots.txt đều 200. Chỉ nghe loopback trên 3000, 8100, 55432 |

## Trình duyệt sạch

[Chương trình kiểm tra](../../../frontend/release-check.mjs) · [Số đo và kết quả](browser.json) · [HTTP và Open Graph](http.json). Hai phiên mới mỗi môi trường, Chromium 1366 × 850 sáng và 390 × 844 tối với giảm chuyển động. Không nhập tài khoản hay dữ liệu thật.

| Môi trường | Số phản hồi trình duyệt | API | Kết quả |
|---|---|---|---|
| Staging tại máy | 827 HTTP 200 | 48 | Đạt |
| Preview cuối | 679 HTTP 200, 23 HTTP 204 của thanh công cụ Vercel đã tắt trong test | 44 | Đạt. Chỉ dùng quyền kiểm thử tạm thời, service worker tắt tại preview |
| Production cuối | 814 HTTP 200 | 43 | Đạt. Không có quyền đặc biệt, không thay phản hồi. Đã thử service worker |

- Trang chủ, phát và dừng demo, lỡ xe và đổi lịch, chọn nghề, kiểm tra kết quả AI, chuyển hồ sơ sang ShiftWay, refresh và xóa trạng thái tạm, bản đồ lọc kho vận, thu nhập, Policy Lab, Passport, mô phỏng, minh chứng, danh mục, Shield, mở demo ở tab mới. Không phát hiện lỗi console, script, CORS, mixed content, gọi localhost, ảnh hỏng hoặc tràn ngang trong các bước kiểm. Khi cố ý ngắt mạng, trang hướng dẫn và biểu tượng 192 px vẫn hiện, cache không chứa /api. Số phản hồi khác số lần tải thực do service worker.
- Hồ sơ mẫu J01 trong demo đạt 49 điểm LSA, thử bổ sung kỹ năng lên 79,9. Luồng chọn kỹ năng nông nghiệp riêng đạt 50,3. Ba môi trường dùng LSA trùng các giá trị này. API ShiftWay có bốn lịch, A thiếu chiều về, D về nhà lúc 23:08. Đã kiểm số người theo ID, điều kiện đủ, chi phí trung bình, quỹ và sức chứa. Mô phỏng đa ngành cho 524 suất trên 1.000 hồ sơ giả định, chi 998.000.000 đồng, khớp smoke local. Không phải số việc làm.
- Mức lương trống khác 0. Thu nhập 9,5 triệu, lương cũ 6 triệu, giá vé 10.000 đồng cho kết quả 440.000 đồng tiền xe và chênh 3.060.000 đồng/tháng. Bài kiểm tra giữ lại nội dung in bằng cách chặn window.print rồi xuất bằng Chromium. Đọc lại PDF bằng PDFium ở hai kích thước, mỗi tệp một trang và đúng cả hai số. Không kiểm thử máy in vật lý.
- Đọc trực tiếp HTML 10 đường dẫn và tải 25 tệp JS khởi tạo riêng biệt, tổng 1.115.320 byte đọc được, không phải dung lượng truyền đã nén. Không thấy thông tin tài khoản demo cục bộ. HTTP có DENY, nosniff, CSP connect-src self. JS có immutable, SW yêu cầu xác thực lại, cả 43 phản hồi API đều no-store. Ảnh OG 1200 × 630, 82.530 byte khớp tệp gốc, tiêu đề TerraWing Đồng Nai. Không thử đăng chia sẻ thật.

## Thời gian và giới hạn

- Production, 43 mẫu Playwright tính đến khi nhận xong phản hồi. Trung vị 372 ms. ShiftWay 354 ms trên 11 mẫu, demo/match 598 ms trên 8 mẫu. Hai lần simulate 481 và 638 ms. Từng có health 20.095 ms, catalog 8.109 ms. Preview cũng từng có health 20.025 ms. [Đo riêng](isolated.json) 3 lần sau đó, health 331–345 ms, catalog 341–441 ms, robots.txt 86–414 ms, tất cả 200. Đây là thời gian phía máy khách, có thể bao gồm hàng đợi. Lần health đầu trên URL staging production của API là 4.958 ms. Chưa tách được cold start khỏi mạng, chưa có số đo RAM đỉnh hoặc tải đồng thời. Client chờ tối đa 35 giây.
- Build API dùng Python 3.12, iad1, 2.048 MB, timeout 60 giây. Log báo tối ưu phụ thuộc ở 350,65 MB. Kết quả Builds API báo `output.size` 66.633.671 byte cho fastapi. Hai số khác giai đoạn, không suy ra RAM hoặc kích thước giải nén cuối. Web dùng Node 26.x. [Giới hạn Vercel](https://vercel.com/docs/functions/limitations) và [runtime Python](https://vercel.com/docs/functions/runtimes/python) nêu mức chuẩn Python 500 MB giải nén. Không nâng cấp gói.
- [Lighthouse 13.9.1](lighthouse.json) di động giả lập, 3 lượt mỗi trang sau cập nhật. Trung vị hiệu năng, trợ năng, thực hành tốt và SEO đều 100/100 ở / và /demo. LCP trung vị tương ứng 1.181 và 1.389 ms, CLS 0, TBT 50 và 3 ms. Một lượt trang chủ còn SEO 91 vì timeout khi đọc robots.txt dù tệp đã có. Hai lượt timeout ở đợt đầu khi tệp chưa tồn tại. Điểm lab không thay thế số liệu thực địa.
- npm audit báo 0 cảnh báo. pip-audit kiểm 6 gói trực tiếp trong API mẫu, không cảnh báo. Bản Windows có một cảnh báo [Pillow 13.0.0](../v5/SECURITY_REVIEW.md) trên 71 phiên bản, chưa có bản sửa trong dữ liệu audit, không có trong danh sách gói trực tiếp public. Không nhận tệp người dùng thật. Chưa audit toàn bộ phụ thuộc bắc cầu do Vercel giải, lịch sử Git hoặc log hạ tầng. Chưa kiểm Safari, Firefox, điện thoại, mạng hội trường và máy chiếu thực.
