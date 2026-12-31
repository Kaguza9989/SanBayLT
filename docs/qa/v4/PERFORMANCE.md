# Hiệu năng V4 · 31/12/2026

Đo trên bản build production ở localhost với PostgreSQL QA riêng 55433. Không chạy công cụ đo trên Vercel. **Chưa có INP thực địa** hoặc số đo từ phần cứng di động.

## Lighthouse 13.9.1

Ba lần chạy riêng cho mỗi trang trên bản cuối bằng Chromium với cấu hình mô phỏng di động của Lighthouse. RTT 150 ms, băng thông 1.638,4 Kbps, hệ số CPU 4. Bảng dùng trung vị theo từng chỉ số, LCP tính bằng giây. Mỗi liên kết là JSON rút từ kết quả của một lần chạy.

| Trang | Performance | LCP | CLS | Lượt chạy |
|---|---:|---:|---:|---|
| Trang chủ | 100/100 | 1,655 | 0,00069 | [1](after/home-lighthouse.json) · [2](after/home-2-lighthouse.json) · [3](after/home-3-lighthouse.json) |
| Trình diễn | 100/100 | 1,655 | 0,00017 | [1](after/demo-lighthouse.json) · [2](after/demo-2-lighthouse.json) · [3](after/demo-3-lighthouse.json) |

Các lượt cuối đều vượt 90 điểm, LCP dưới 2,5 giây và CLS dưới 0,1 trong điều kiện thử. Đây là kết quả tải trang trong phòng thử. Chưa thể suy ra trải nghiệm ở phân vị 75 của người dùng thực hoặc thời gian hoàn thành tác vụ.

Ở vòng trung gian của V4, [trang chủ](review/home-lighthouse.json) đạt 91 điểm, LCP 3,456 s. [Demo](review/demo-lighthouse.json) đạt 89 điểm, LCP 3,233 s và CLS 0,11549. Khối điều hướng dưới biểu mẫu bị đẩy xuống sau khi tải dữ liệu. Đã dành chiều cao cho phần chờ, dùng getImageProps của Next để lấy ảnh 1200 px, ưu tiên tải và trì hoãn ảnh của dải tính năng. Màn hình trên 1200 px tải thêm ảnh gốc để giữ nét. Chi phí này có thể thấy ở số byte trên desktop.

## Phiên Chromium cục bộ

Đối chứng độc lập với Lighthouse, dùng Chromium 161.0.8219.4 qua Playwright. Mỗi ô là trung vị ba lượt, trừ cột sự kiện lấy giá trị lớn nhất. Cùng phương pháp cho [bản trước](before/perf.json) và [bản sau](after/perf.json). Tạo trang mới mỗi lượt, chặn service worker, dùng mạng loopback không giới hạn băng thông. Desktop 1366 × 768. Di động 390 × 844, mô phỏng cảm ứng và CPU chậm 4 lần.

| Màn hình | Trang | LCP trước → sau (ms) | CLS trước → sau | Nhịp rAF trước → sau (Hz) | Sự kiện lâu nhất sau (ms) |
|---|---|---:|---:|---:|---:|
| Desktop | / | 124 → 244 | 0,00556 → 0,00066 | 59,2 → 58,8 | 40 |
| Desktop | /demo | 68 → 72 | 0,02145 → 0,00018 | 59,6 → 59,6 | 24 |
| Di động | / | 272 → 292 | 0 → 0 | 53,0 → 47,1 | 56 |
| Di động | /demo | 260 → 208 | 0 → 0 | 51,5 → 50,6 | 56 |

- Quan sát Largest Contentful Paint và tổng dịch chuyển không liên quan thao tác qua PerformanceObserver. Tổng này dùng cho phiên ngắn, không gom cửa sổ phiên như thư viện đo thực địa. Chờ 2,65 giây trước khi nhấn mũi tên trên trang chủ hoặc phân tích, chọn một kỹ năng và xem kết quả demo. Thu thêm 600 ms sau thao tác cuối. Độ trễ sự kiện là duration của các mục Event Timing có interactionId và ngưỡng 16 ms. Không dùng độ trễ sự kiện hoặc TBT để kết luận INP.
- Nhịp rAF bằng 1.000 chia khoảng cách trung bình giữa hai callback requestAnimationFrame trong 2,6 giây đầu, bao gồm tải và hydration. Không đo khung hình xuất ra GPU. Trên desktop nhịp gần 60 Hz. Trên CPU giả lập chậm, nhịp giảm ở cả hai trang, nhất là hero. Chưa đạt 60 Hz ổn định với cấu hình đó. Video được ghi ở 25 fps độc lập với phép đo.
- Trung vị tổng transferSize của tài nguyên trên trang chủ tăng từ 785.127 lên 830.579 byte ở desktop, giảm từ 748.323 xuống 604.595 byte ở di động. Demo giảm từ 651.081 xuống 506.751 byte ở cả hai cỡ. Chỉ cộng mục resource, không gồm tài liệu HTML.
- Không so trực tiếp số LCP từ hai phương pháp. Một bên mô phỏng mạng di động, bên còn lại đọc mốc thời gian thực của trình duyệt khi truy cập máy cục bộ. Bản HTML Lighthouse đầy đủ, mã đo và log cục bộ nằm trong .runtime/v4, gồm lab/measure.mjs, perf.mjs, lh-final*.txt và perf-final.txt.
