# Mô hình Khả thi, Vận hành & Nhân rộng (17_IMPLEMENTATION_MODEL.md)

Đã đồng bộ và hiển thị công khai ngay trên trang `/sources#feasibility` để hội đồng kiểm tra trực tiếp. Kế thừa dự toán chi tiết tại [docs/qa/v5/REAL_WORLD_DEPLOYMENT.md](file:///c:/SanBayLT/docs/qa/v5/REAL_WORLD_DEPLOYMENT.md).

## 1. Năm nhóm đối tượng và cơ chế quản trị dữ liệu

| Nhóm liên quan | Vai trò sử dụng | Ai cập nhật & xác minh? | Xử lý dữ liệu hết hạn |
|---|---|---|---|
| **Người dân vùng sân bay** | Nhập bằng giọng nói/gõ phím, xem rào cản, dòng tiền, ShiftWay 24h và in Passport A4. | Tự xác nhận kỹ năng; không thu dữ liệu định danh trên bản công khai. | Không lưu hồ sơ cá nhân trên môi trường công khai. |
| **Cơ sở đào tạo (LILAMA 2, CĐ KT-CN...)** | Giới thiệu đúng khóa nghề ngắn hạn & lịch học khớp ca. | Cán bộ đào tạo xác nhận học phí, phí chứng chỉ, số chỗ, lịch buổi học & ngày hiệu lực bằng `employer_school_forms.csv`. | Quá ngày hiệu lực tự động ẩn khỏi luồng tư vấn thật. |
| **Doanh nghiệp / Tuyển dụng** | Giảm bỏ việc sớm do lệch giờ ca & tuyến xe. | Bộ phận nhân sự xác nhận chức danh đang tuyển, yêu cầu bắt buộc, khung ca và hạn nộp. | Quá hạn chuyển sang trạng thái lịch sử (`expired`). |
| **Đơn vị vận chuyển & Trung tâm DVVL** | Nhận diện khung giờ tan ca thiếu xe và nhu cầu hỗ trợ. | Xác minh điểm đón công cộng, chuyến đầu/cuối hai chiều, số ghế và giá vé thực tế. | Nếu chưa xác minh lịch mới, bắt buộc giữ nhãn **Mô phỏng**. |
| **Cơ quan quản lý địa phương** | Đánh giá phân bổ quỹ đào tạo & tiêu chí công bằng. | Phê duyệt quy tắc ưu tiên nhóm yếu thế (mức sàn hỗ trợ 75%–100%), giám sát quyền riêng tư. | Rà soát định kỳ mỗi quý; dừng thí điểm ngay nếu có sự cố dữ liệu hoặc lịch sai gây rủi ro. |

## 2. Lộ trình 3 giai đoạn & Ước tính chi phí theo khoảng (chưa có đối tác ký kết)

- **Giai đoạn 1 — Thí điểm nhỏ 6 tuần tại 1 điểm Lộc An – Bình Sơn:**
  - Phạm vi: 1 khu dân cư, nhóm nghề Kho vận, 20 người lớn tự nguyện (chọn qua quy trình đồng ý có mã ẩn danh tại `docs/field/`).
  - Dự toán ước tính theo khoảng: **5,40 – 5,94 triệu đồng** (dự toán cơ sở 5,4 triệu + 10% dự phòng; giả định đã có sẵn máy tính, phòng, Internet; chưa gồm trợ cấp học viên hay thuê xe; quy đổi ~297.000 đ/lượt nếu đạt 20 lượt, ~495.000 đ/lượt nếu 12 lượt).
- **Giai đoạn 2 — Phối hợp đơn vị địa phương (3–6 tháng):**
  - Xin xác nhận chính thức ít nhất 2 khóa học, 1 vị trí tuyển dụng, 2 khung ca và tuyến xe hai chiều thật; tổ chức chấm mù AI bởi ≥ 2 chuyên gia độc lập; hoàn tất kiểm toán bảo mật độc lập trước khi tiếp nhận dữ liệu cư dân.
  - Chi phí duy trì dự kiến mỗi điểm/tháng khi vận hành nhẹ: **~2,5 – 3,5 triệu đồng/tháng** (ước tính nhân công đối soát dữ liệu bán thời gian + in ấn; hạ tầng web serverless miễn phí/thấp ở quy mô nhỏ, chưa có báo giá thương mại).
- **Giai đoạn 3 — Nhân rộng theo dữ liệu đã xác minh:**
  - Mở rộng sang các xã/phường vùng phụ cận và các nhóm ngành dịch vụ mặt đất, kỹ thuật khi mỗi nguồn dữ liệu đều có đầu mối cập nhật định kỳ chịu trách nhiệm.
- **Tuyên bố trung thực:** Hiện chưa có hợp đồng, biên bản ghi nhớ hay cam kết tài trợ từ bất kỳ doanh nghiệp, nhà xe hay cơ sở đào tạo nào.
