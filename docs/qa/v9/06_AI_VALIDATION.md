# Kiểm định AI Career Matching (06_AI_VALIDATION.md)

**Mốc xác minh:** 31/12/2026 trên `backend/intelligence.py`, `tests/test_intelligence.py`, `tests/test_ai_v5.py` và `tests/test_personas_v9.py`.

## 1. Kiến trúc mô hình thực tế trong mã nguồn

| Thành phần | Bản Windows cục bộ | Bản công khai Vercel | Tệp mã nguồn |
|---|---|---|---|
| Trích xuất gợi ý kỹ năng | Từ điển `ALIASES`, luật phủ định `NEGATIVE`, cầu nối nghề `BRIDGES` | Giống nhau (100% cục bộ không gọi LLM ngoài) | `backend/intelligence.py` |
| Mã hóa ngữ nghĩa | `paraphrase-multilingual-MiniLM-L12-v2` (ONNX INT8, 384 chiều, kiểm SHA-256) | `LSA` (`TfidfVectorizer(1,2)` + `TruncatedSVD(40)` trên danh mục mẫu) | `backend/intelligence.py`, `backend/fetch_model.py` |
| Lập kế hoạch khóa học | Hồi quy ngược điều kiện tiên quyết AND (`Planner`, 3 chế độ `cost`/`time`/`reuse`, trần 3.000 trạng thái có cờ `truncated`) | Giống nhau | `backend/intelligence.py` |
| Nguồn dữ liệu nghề | 40 nghề, 31 khóa, 100 kỹ năng, 10 ngành — toàn bộ gắn `simulated=true, verified=false` | Giống nhau | `backend/catalog.json` |

## 2. Nâng cấp tiếng Việt đời thường & bảo vệ phủ định ở V9

- Mở rộng `BRIDGES` và `ALIASES` cho ngữ cảnh cư dân Đồng Nai không có CV: `làm vườn`, `trồng tiêu`, `trồng điều`, `thu hoạch`, `chăn nuôi`, `đóng gói nông sản`, `phụ kho`, `bốc hàng`, `chở hàng`, `chạy xe tải nhỏ`, kèm lỗi chính tả/không dấu (`dong goi nong san`, `kiem hang`, `sap xep hang`, `ql vat tu`, `exel`).
- **Quy tắc an toàn bắt buộc:**
  1. Mọi suy đoán chỉ nằm ở mảng `inferred` và **không bao giờ** chuyển thành `skills` đã xác nhận trước khi người dùng tích chọn.
  2. Cụm `"chạy xe tải nhỏ"` gợi ý kỹ năng giao vận/bảo quản hàng hóa, **tuyệt đối không** tự cấp `"Vận hành xe nâng"` hay chứng chỉ lái xe.
  3. Cụm phủ định `"không có bằng lái"` / `"chưa có giấy phép lái xe"` tự động loại `"Vận hành xe nâng"` khỏi gợi ý.
  4. **Tách bạch điểm tương đồng & điều kiện bắt buộc:** Học vấn (`education_met`) và chứng chỉ (`missing_certificates`) được kiểm tra độc lập và hiển thị khung cảnh báo riêng trên giao diện `/career` — điểm AI cao không thể che lấp việc thiếu học vấn hay chứng chỉ.
  5. **Từ chối kết luận khi thiếu dữ liệu:** Khi hồ sơ rỗng hoặc không có tín hiệu kỹ năng/ngành (kịch bản `P13_REFUSE` và 7 ca V5 `D01/D02/D05/D06/D07/D14/D17`), mọi nghề đều trả **0 điểm** kèm thông báo `"Chưa đủ thông tin để phân hạng"`.

## 3. Giới hạn trung thực & Bộ chấm độc lập

- Đối chiếu nội bộ V5 trên 13 hồ sơ chuẩn cho thấy MiniLM và LSA trùng hạng đầu `7/13` trường hợp (xem `research/v5_ai/results/rankings.csv`).
- **Chưa có đánh giá độc lập từ chuyên gia thật:** Không công bố tỷ lệ % chính xác hay xác suất trúng tuyển. Quy trình chấm mù bởi ≥ 2 người chấm độc lập (Precision@3, Recall@3, nDCG@3, Cohen's Kappa, phân tích lỗi) đã chuẩn bị sẵn dạng biểu mẫu trống tại [docs/field/protocol.md](file:///c:/SanBayLT/docs/field/protocol.md), [ratings.csv](file:///c:/SanBayLT/docs/field/ratings.csv) và [analysis_guide.md](file:///c:/SanBayLT/docs/field/analysis_guide.md).
