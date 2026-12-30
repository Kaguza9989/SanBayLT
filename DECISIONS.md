# Nhật ký quyết định kỹ thuật

| Quyết định | Căn cứ và đánh đổi |
|---|---|
| Windows x64 chạy PostgreSQL 18.7 riêng trong .runtime | Máy cài Docker CLI nhưng daemon chưa chạy. Gói nhị phân khóa bằng scripts/package-lock.json, không tạo dịch vụ Windows toàn hệ thống. Bản phân phối npm có hậu tố beta. Cần kiểm tra nguồn và cập nhật bản vá trước sử dụng dài hạn. [Khởi tạo cụm PostgreSQL](https://www.postgresql.org/docs/current/app-initdb.html). |
| Next.js 16.5.3 App Router, React 19.3.1, TypeScript strict, Tailwind 4 | Cố định bằng npm lock. Thành phần Button theo mẫu shadcn/ui sử dụng Radix Slot, CVA và token riêng. Dùng Radix Dialog để giữ focus. [Cài đặt Next.js](https://nextjs.org/docs/app/getting-started/installation), [Tailwind](https://tailwindcss.com/docs/installation/framework-guides/nextjs), [shadcn/ui](https://ui.shadcn.com/docs/installation/next). |
| API cùng nguồn | Cookie cục bộ không cần lưu token bằng JavaScript. Next chuyển /api tới FastAPI. Không cần Redis cho mô hình một tiến trình. |
| Leaflet và đường OSM cục bộ | Không dùng dịch vụ bản đồ có tính phí hay tải ô bản đồ hàng loạt. Haversine đủ cho bán kính thử nghiệm nên chưa dùng PostGIS. Chưa có chỉ đường thực. |
| MiniLM trên ONNX Runtime và LSA dự phòng | Tránh gửi hồ sơ qua Internet. Chi phí là tải bộ trọng số khi cài và thời gian khởi động. Mô hình không xác nhận trình độ hay chứng chỉ. |
| Đồ thị NetworkX, tìm kiếm trạng thái cho lộ trình | Đường đơn trong đồ thị chưa thể hiện đầy đủ điều kiện đồng thời. Kết quả đường đi lấy từ tập kỹ năng tích lũy và khóa tiên quyết, sau đó mới trực quan hóa. |
| OR-Tools CP-SAT | Mô hình hóa sức chứa, lịch, học phí và chỉ tiêu đồng thời. Bộ giải có hạn thời gian, cần đọc trạng thái từng lần. Dữ liệu mô phỏng tách khỏi lộ trình cá nhân để không tạo phân bổ quyền lợi thật. |
| Chưa dự báo bằng XGBoost | Chưa có chuỗi lịch sử có nguồn được kiểm chứng. Biểu đồ tháng mô tả kịch bản. Không dùng làm dự báo kinh tế. |
| PWA có trang dự phòng | Có thể trình diễn khi máy cục bộ không có Internet. Không lưu kết quả API nhạy cảm để dùng khi máy chủ tắt. |
