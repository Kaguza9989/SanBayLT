# Thử nghiệm tại Đồng Nai · đề xuất để kiểm chứng

Chưa có hợp tác, cam kết tài chính, dữ liệu cá nhân được phép xử lý hoặc báo giá. Người phụ trách phần mềm duy nhất quản trị phiên bản, máy và kiểm thử. Đơn vị cung cấp thông tin phải xác nhận nghiệp vụ. Nếu thiếu bên chịu trách nhiệm, giữ chế độ trình diễn.

| Giai đoạn đề xuất | Điều kiện và cách làm | Kết quả cần thu, lý do dừng |
|---|---|---|
| Một điểm tại Lộc An – Bình Sơn | Tuần 1–2 dùng máy cục bộ, bản in chữ lớn và hướng dẫn trực tiếp. Mời tự nguyện 20 người lớn kiểm tình huống giả, thay đổi thứ tự tư vấn thường và công cụ giữa hai nhóm. Mỗi lượt 20 phút + 10 phút ghi nhận | Ghi số mời, đồng ý, hoàn tất, thời gian, lỗi đọc và khả năng nhắc lại rào cản. Ngừng ngay khi rút đồng ý hoặc có rủi ro lộ dữ liệu |
| Một cơ sở đào tạo | Tuần 3–4 đề nghị đầu mối trường xác nhận 2 lớp, giờ, đầu vào, học phí đầy đủ, sức chứa, ngày hiệu lực và thay đổi. Đối chiếu lịch trước khi in | Đếm trường dữ liệu khớp với xác nhận. Nếu thiếu xác nhận, gỡ khỏi tư vấn thực, giữ ví dụ có nhãn |
| Một doanh nghiệp | Tuần 5–6 đề nghị đầu mối tuyển xác minh tối thiểu một vị trí, thu nhập và 2 ca. Kiểm với đơn vị vận chuyển cả chiều về, chi phí dời chuyến và khả năng phục vụ cuối tuần | So giờ thực với dự báo cho từng chiều. Chặn lời khuyên nếu lệch hướng khả thi, hết hạn hoặc không có xe về. Không tự chuyển CV |
| Nhiều khu vực | Chỉ sau nghiệm thu, thử thêm một khu, giữ mã khu vực, số phiên bản và thời điểm chốt. Kiểm chéo trùng tuyến và ghế, nhu cầu theo vùng, tải đồng thời, phương án quay lui | So riêng từng điểm để tránh che nhóm yếu. Hoãn mở rộng nếu quy trình xác minh quá tải hoặc có nhóm luôn bị loại |

## Dự toán sáu tuần cho một điểm

Đơn giá dưới đây do người lập mô hình đặt để thử ngân sách, chưa khảo giá. Máy tính, phòng và Internet sẵn có là điều kiện giả định.

| Khoản | Phép tính đồng | Giá trị đồng |
|---|---|---:|
| Vận hành phần mềm, sửa lỗi, sao lưu | 6 tuần × 4 giờ × 100.000 | 2.400.000 |
| Kiểm chứng nguồn và hỗ trợ tại điểm | 6 × 5 giờ × 70.000, trong đó 10 giờ cho 20 lượt | 2.100.000 |
| Đi lại đối soát | 6 chuyến × 100.000 | 600.000 |
| Phiếu và in bản dự phòng | 60 bộ × 5.000 | 300.000 |
| Dự phòng | 10% × 5.400.000 | 540.000 |
| **Cộng quy đổi** | 54 giờ công + khoản trực tiếp và dự phòng | **5.940.000** |

Nếu đủ 20 lượt thì 297.000 đồng/lượt. Nếu chỉ 12 thì 495.000 đồng/lượt. Chưa gồm tiền trợ cấp, mua máy, giờ của đối tác, thuê xe, bản quyền dữ liệu, triển khai mạng, hỗ trợ pháp lý hay vận hành dài hạn. Đội cần thỏa thuận nguồn chi trước khi mời. Chỉ nhân phần chi theo điểm khi mở rộng. Ví dụ hai điểm dùng chung công kỹ thuật nếu đủ năng lực, (2,4 + 2 × 3) × 1,1 = 9,24 triệu, chưa tính tải tăng. Duy trì một điểm sau thử nghiệm theo giả định 4 tuần × (4 × 100.000 + 5 × 70.000) = 3 triệu tiền công, cộng chi trực tiếp thực tế.

## Cách vận hành và đánh giá

- Dùng [phiếu đồng ý và tệp trống](../../field/README.md). Không lấy số định danh, địa chỉ nhà, nội dung CV hay thông tin liên hệ vào bộ nghiên cứu. Trước khi xử lý người thật phải thống nhất quyền truy cập, thời hạn xóa, cơ chế rút lại và rà yêu cầu áp dụng với đơn vị chủ trì. Không đưa cụm demo có tài khoản mẫu lên Internet.
- Quy trình nguồn đề xuất gồm nhận văn bản → ghi URL, phạm vi, người xác nhận, đơn vị, ngày chốt → người thứ hai kiểm → thử trên QA → công bố phiên bản có thể quay lui. Soát lịch xe và chỗ trước mỗi buổi, rà tuyển dụng hằng tuần và khi hết hạn, cập nhật lớp khi trường thay đổi. Nếu bị rút xác nhận thì ẩn, không dùng lại bản cũ âm thầm.
- Một máy Windows đã chuẩn bị, PostgreSQL cục bộ và mô hình tải sẵn đủ cho diễn tập. [Staging](SECURITY_REVIEW.md) chỉ thử giao diện mẫu. Trước vận hành thực phải tách tài khoản demo, thử khôi phục từ bản sao vào môi trường riêng, HTTPS, nhật ký đã lọc, giám sát lỗi, phân quyền, tải và xử lý sự cố. Nếu hỏng, dừng tư vấn tự động và dùng phiếu giấy.
- Báo cáo số tuyệt đối và mẫu số. Tỷ lệ phát hiện rào cản đúng = số lượt khớp biên bản đã xác minh / số lượt có biên bản. Báo riêng lượt thiếu bằng chứng. Đo trung vị phút hoàn thành, tỷ lệ cần trợ giúp và số lần công cụ báo đi được nhưng thực tế không về được. Quy tắc dừng đề xuất là có một ca dương giả nguy hiểm hoặc một sự cố dữ liệu thì rà lại trước buổi mới.
- Nếu có đồng ý theo dõi riêng sau 30 và 90 ngày, tách đăng ký, đi học, hoàn tất, đi phỏng vấn, có việc và còn làm. Báo người mất liên lạc, nguồn xác nhận và sai lệch chọn mẫu. Không suy ra tác động nhân quả từ tự khai hoặc mẫu thuận tiện. Xem [gói hỗ trợ bị bỏ qua](SENSITIVITY_ANALYSIS.md) trước khi bàn tiêu chí phân bổ.
