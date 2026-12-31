# Hướng dẫn Phân tích Sau Khảo sát & Đánh giá AI Độc lập (Chưa có dữ liệu thật)

**Trạng thái ngày 31/12/2026:** Toàn bộ tệp CSV trong `docs/field/` (`survey.csv`, `usability.csv`, `ratings.csv`, `employer_school_forms.csv`) đều là **biểu mẫu trống chỉ có dòng tiêu đề**. Không có người tham gia thật hay nhãn chuyên gia thật nào được tạo sẵn.

## 1. Quy trình chuẩn bị trước khi phân tích dữ liệu khảo sát (15–20 người dự kiến)

1. **Tách biệt lưu trữ:** Sao chép các tệp CSV ra ngoài kho Git (`C:\SanBayLT`) trước khi nhập liệu. Không nhập họ tên, SĐT, CCCD, địa chỉ nhà.
2. **Kiểm tra đồng ý & làm sạch:**
   - Loại bỏ bản ghi thiếu xác nhận đủ 18 tuổi hoặc chưa có đồng ý tự nguyện.
   - Kiểm tra trùng lặp theo `participant_id` và mốc thời gian.
   - Phân biệt rạch ròi ô trống (`NA` = thiếu dữ liệu) với giá trị `0` (số thật).
   - Giữ lại toàn bộ lượt thất bại hoặc hết giờ (`timeout = 300s`) trong `usability.csv` để tránh thiên lệch sống sót.
3. **Thống kê mô tả tối thiểu (báo cáo kèm cỡ mẫu `n` và giới hạn mẫu thuận tiện):**
   - Tỷ lệ nhóm rào cản chính mà cư dân nêu (học phí, giảm thu nhập, chứng chỉ, giờ ca, xe về, chăm sóc gia đình).
   - Phân bố mức chi trả một lần (0 / <1tr / 1–3tr / >3tr / từ chối trả lời) và khung giờ phải có mặt tại nhà.
   - Thử nghiệm đối chứng (Tự tìm vs TerraWing): tỷ lệ hoàn thành đúng toàn bộ, trung vị thời gian & IQR (tứ phân vị), số người cần trợ giúp, và điểm hữu ích (1–5) tách riêng với độ chính xác.

## 2. Công thức đánh giá AI độc lập bởi ≥ 2 người chấm mù (`ratings.csv`)

- **Thiết kế chấm mù:** Chọn bộ hồ sơ ẩn danh hoặc giả lập đã khóa phiên bản danh mục; che toàn bộ điểm AI và tên mô hình (`MiniLM` / `LSA` / đối chứng từ khóa đơn giản). Hai người chấm độc lập đánh giá từng cặp `(profile_id, job_id)` theo thang:
  - `0`: Không phù hợp hoặc vi phạm điều kiện bắt buộc không thể bù.
  - `1`: Phù hợp có điều kiện (cần bổ sung khóa học/chứng chỉ khả thi).
  - `2`: Phù hợp ngay theo bằng chứng kỹ năng hiện có.
  - Trống: Không đủ dữ liệu để kết luận (ghi rõ lý do).
- **Mức đồng thuận giữa hai người chấm (Inter-rater Agreement):**
  - Đồng thuận thô `P_o = số cặp hai người chấm giống nhau / tổng số cặp cả hai cùng chấm`.
  - Hệ số **Cohen's Kappa**: `κ = (P_o − P_e) / (1 − P_e)` với `P_e = Σ_c p_{1c} · p_{2c}` (c ∈ {0, 1, 2}). Mức mục tiêu tham chiếu `κ ≥ 0,60` trước khi chốt nhãn đồng thuận qua người chấm thứ ba.
- **Chỉ số xếp hạng tại K = 3 (so sánh song song MiniLM vs LSA vs đối chứng khớp từ khóa đơn giản):**
  - **Top-K Accuracy (Hit@K):** Tỷ lệ hồ sơ có ít nhất 1 nghề đạt nhãn ≥ 1 trong top K.
  - **Precision@K:** `(Số nghề nhãn ≥ 1 trong top K) / K`.
  - **Recall@K:** `(Số nghề nhãn ≥ 1 trong top K) / (Tổng số nghề nhãn ≥ 1 của hồ sơ)` (báo riêng các hồ sơ mẫu số = 0).
  - **nDCG@K:** `DCG@K / IDCG@K` với `DCG@K = Σ_{i=1..K} (2^{rel_i} − 1) / log2(i + 1)`.
- **Phân tích lỗi bắt buộc:** Liệt kê ít nhất 5 trường hợp AI xếp hạng cao nhưng người chấm đánh giá `0` (ví dụ: bỏ sót điều kiện bằng lái, phủ định phức tạp, hoặc học vấn chưa đạt) để tinh chỉnh quy tắc lọc điều kiện bắt buộc.

## 3. Mẫu phiếu khảo sát cơ sở đào tạo & doanh nghiệp (`employer_school_forms.csv`)

Sử dụng khi phỏng vấn trực tiếp trung tâm đào tạo nghề (ví dụ LILAMA 2, CĐ KT-CN Đồng Nai) hoặc doanh nghiệp tại KCN Lộc An – Bình Sơn / Cảng HKQT Long Thành:
- **Với cơ sở đào tạo:** Ghi mã khóa, điều kiện đầu vào, học phí trọn gói + phí thi chứng chỉ, thời lượng (tuần), lịch học từng buổi, sức chứa, khả năng dời giờ lớp sang buổi tối, ngày hiệu lực và đầu mối xác nhận.
- **Với doanh nghiệp / nhà xe:** Ghi chức danh, học vấn/chứng chỉ bắt buộc, khung ca (gồm ca đêm), điểm đón xe, giờ chuyến đầu/chuyến cuối hai chiều, giá vé/ghế xe và phạm vi cho phép trích dẫn công khai.
