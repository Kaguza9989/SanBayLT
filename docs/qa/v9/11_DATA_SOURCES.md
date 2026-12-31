# Kiểm chứng Nguồn Dữ liệu Thực tế Long Thành (11_DATA_SOURCES.md)

**Ngày kiểm tra trực tiếp:** 31/12/2026. Kế thừa sổ 28 nguồn V5 ([docs/qa/v5/DATA_PROVENANCE.md](file:///c:/SanBayLT/docs/qa/v5/DATA_PROVENANCE.md)) và bổ sung **2 nguồn chính thức mới đã xác minh HTTP 200** theo mục 19 Prompt 8+9 (nâng tổng sổ lên **30 URL** đồng bộ giữa `frontend/lib/{sources,dongnai,evidence45}.json` và `research/v5_sources/urls.csv`, đã qua `tests/test_sources_v5.py`).

## 1. Hai nguồn chính thức Đồng Nai mới xác minh ở V9

| Mã | Tên nguồn & Đơn vị công bố | URL đã kiểm (HTTP 200) | Công bố / Kiểm tra | Thông tin trích xuất hợp lệ & Đơn vị | Giới hạn sử dụng bắt buộc |
|---|---|---|---|---|---|
| **E07** | **Báo Đồng Nai** — *Hơn 121 tỷ đồng đào tạo, hỗ trợ tìm việc làm tại Sân bay Long Thành cho 4,8 ngàn lao động Đồng Nai* | `https://baodongnai.com.vn/hon-121-ty-dong-dao-tao-ho-tro-tim-viec-lam-tai-san-bay-long-thanh-cho-4-8-ngan-lao-dong-dong-nai-36328.html` | 10/02/2025 · Kiểm 31/12/2026 | Tổng kinh phí Đề án >121 tỷ đồng, trong đó **72 tỷ đồng** vốn vay học sinh, sinh viên giai đoạn 2024–2030; mục tiêu ~4.800 lao động (1.600 giai đoạn 2024–2026 + 3.200 giai đoạn 2027–2030). | **Mục tiêu & dự toán cấp tỉnh**, KHÔNG phải ngân sách đã cấp cho TerraWing hay số người đã có việc làm. |
| **E08** | **Báo Đồng Nai (dẫn Sở Xây dựng / TT QLĐH vận tải HKCC)** — *Infographic chi tiết mạng lưới xe buýt tại Đồng Nai, bổ sung các tuyến xe buýt kết nối Sân bay Long Thành* | `https://baodongnai.com.vn/infographic-chi-tiet-mang-luoi-xe-buyt-tai-dong-nai-bo-sung-cac-tuyen-xe-buyt-ket-noi-san-bay-long-t-152381.html` | 15/10/2026 · Kiểm 31/12/2026 | Điều chỉnh, bổ sung danh mục mạng lưới tuyến xe buýt nội thành và liên tỉnh, trong đó có **16 tuyến kết nối Sân bay Long Thành**. | **Danh mục tuyến quy hoạch/bổ sung**, KHÔNG phải lịch giờ chạy thực tế theo ca hay bằng chứng người dân chắc chắn bị lỡ xe. |

## 2. Phân tách nghiêm ngặt 6 lớp dữ liệu trong toàn bộ hệ thống

1. **Dữ liệu thực tế / công khai đã xác minh:** 30 nguồn trong sổ (Cổng TTĐT Đồng Nai `51051`, Báo Đồng Nai `36328` & `152381`, ACV `11/2026` hạn `20/11/2026`, VIAGS, LILAMA 2, DNTU, CĐ KT-CN Đồng Nai, OpenStreetMap ODbL 5.926 đối tượng hình học). Ghi rõ `0/9` hồ sơ sổ Đồng Nai được xác nhận còn đang tuyển.
2. **Mục tiêu / kế hoạch cơ quan quản lý:** ~4.800 lao động đến 2030, kinh phí đề án >121 tỷ đồng (gồm 72 tỷ vốn vay SV), 16 tuyến xe buýt kết nối sân bay.
3. **Dữ liệu khảo sát thật của đội:** **Chưa có** (0 phản hồi; đã tạo đủ bộ biểu mẫu trống tại `docs/field/`).
4. **Dữ liệu mô phỏng:** 40 nghề, 31 khóa, 100 kỹ năng (`backend/catalog.json`, toàn bộ `simulated=true, verified=false`), lịch xe ShiftWay, 12 tình huống chuẩn hóa và 2 mẫu giọng nói mô phỏng.
5. **Giả định người dùng nhập:** Thu nhập, quỹ đệm, phí chứng chỉ, tháng chờ việc, độ dời giờ học/xe, ngân sách và sức chứa trên giao diện.
6. **Kết quả thuật toán:** Tách rạch ròi 4 quy mô: ví dụ 12 hồ sơ trên màn hình (`3 → 5 suất`), thí nghiệm 120 hồ sơ V4.5 (`30,70 → 36,00 suất`), thực nghiệm 100/500/1.000 hồ sơ V5 (`+41,33 suất` ở `n=500`, `0` lượt nhóm 75%–100%), và mô phỏng đa ngành 1.000 hồ sơ trên `/simulation`.
