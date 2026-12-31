# Tài liệu thiết kế đã dùng

Đã kiểm tra 36 thư mục, 36 SKILL.md và giấy phép đi kèm. [Danh mục dự án](../../../.agents/WEB_SKILLS.md) liên kết chín kho và ghi phiên bản cố định. Đối chiếu với cây Git 909426a ở máy, không có thay đổi trong .agents. [SHA-256](skills.sha256) tính từ tệp cục bộ. Việc kiểm tra này dựa vào lịch sử xác minh nguồn của V3, không xác minh lại từng byte với GitHub.

Đã rà 209 tệp trong cây skill gồm 171 Markdown, 35 tệp không đuôi, một tệp văn bản và hai JSON. Các đoạn nhắc đến mật khẩu, biến môi trường và khóa API nằm trong ví dụ và hướng dẫn. Không chạy mã mẫu, cài plugin, cấp quyền truy cập tài khoản hoặc gửi dữ liệu dự án ra ngoài.

## Áp dụng trong V4

| Khu vực | Skill | Quyết định |
|---|---|---|
| Nhận diện | frontend-design, visual-design-foundations, design-system-patterns | Dùng ảnh và logo AeroLink tại máy, font Be Vietnam Pro, màu nội dung theo chủ đề, cyan cho đường nối, cam cho mốc. |
| Bố cục và thao tác | interaction-design, responsive-design, accessibility | Điều khiển gốc của trình duyệt, tiêu điểm rõ, hành trình dọc trên điện thoại, bảng số thu gọn. |
| Điều hướng và danh sách | framer-motion-core, framer-motion-layout, framer-motion-scroll, micro-interaction, page-transition-animation | Framer Motion quản lý vị trí và nhận diện vùng nhìn, CSS quản lý phản hồi ngắn. Không chặn thao tác chờ hiệu ứng. |
| Đường bay và đồ thị | svg-animation, accessible-animation, 60fps-animation | Clip SVG theo hình máy bay, nét vẽ một lần, dừng khi ra ngoài vùng nhìn, hỗ trợ giảm chuyển động. |
| Dữ liệu và vị trí | chart-animation, map-animation | Chuyển nguyên tắc tỷ lệ và thứ tự xuất hiện sang dữ liệu tương tác. Giữ Leaflet và dữ liệu đường tại máy. |
| Tải trang và đo lường | core-web-vitals, performance, vercel-react-best-practices | Ưu tiên ảnh chính, dành chỗ cho biểu mẫu, tách các phần tải muộn và so sánh số đo Chromium với Lighthouse. |

## Đã xem và không thêm vào triển khai

- framer-motion-gestures, framer-motion-variants, framer-motion-react. Nút HTML và CSS đáp ứng được thao tác, không thêm điều khiển vuốt thay thế hành vi cuộn.
- gsap-core, gsap-performance, gsap-scrolltrigger, gsap-timeline, gsap-plugins, gsap-react, gsap-utils. Không cần thêm bộ lập lịch chuyển động.
- glassmorphism, lottie-animation, animated-infographic. Dùng nền đặc và đồ thị tương tác.
- best-practices, seo, vercel-composition-patterns, web-component-design. Không đổi cấu trúc công khai hoặc API thành phần trên diện rộng.

Không thay đổi package.json hoặc lockfile của ứng dụng. Lighthouse nằm riêng trong .runtime/v4/lab. Đã xem hướng dẫn CSS, Server và Client Components, lazy loading và Image đi kèm Next.js 16.5.3.
