# TerraWing Đồng Nai • V7 • 31/12/2026

## 01 • Tiếp quản và đối chiếu

Đã đối chiếu hai mã SHA-256 Google Drive với PDF trong 01 (`THE_LE.pdf` 10 trang, `KE_HOACH_774.pdf` 7 trang). Không tìm được mẫu thuyết minh DOCX hoặc URL biểu mẫu nộp trực tuyến xác nhận qua nguồn công khai đã tra. Không chạy lại QA toàn web và không sửa mã nguồn hay cơ sở dữ liệu.

## 02 • Số liệu và hồ sơ chính

Đã kiểm 1.530 dòng phân bổ (`11_NGUON_THAM_KHAO/policy.csv`), 510 cặp hòa về số suất và chi phí giữa CP-SAT và ưu tiên gói rẻ (`review.txt`), hiệu ghép cặp theo 30 seed ở cỡ 100/500/1.000 (`contrasts.csv`, `summary.csv`), 7/13 trùng hạng đầu MiniLM–LSA (`rankings.csv`) và ví dụ tài chính 7.517.846đ / 2.972.000đ / 3 tháng. Đã xuất thuyết minh 8 trang A4 và ba phiên bản bài Facebook (Bản B: 212 từ, đủ 3 hashtag, chưa tự đăng).

## 03 • Kiểm định sơ khảo

Word COM đã xuất và `check.py` đã kiểm tra: 8 trang thuyết minh (`02`), 9 trang phụ lục minh chứng kèm bảng 6 tầng tuyên bố (`03`), 3 bản bài Facebook (`06`), 4 trang đối chiếu thể lệ và 10 rủi ro (`01`), 1 trang checklist (`00`). Ảnh trong thuyết minh và phụ lục đạt tối thiểu 200 ppi ở kích thước hiển thị.

## 04 • Slide, Kịch bản, Poster, Video và Huấn luyện

- **04_POWERPOINT:** Xuất và kiểm tra `TERRAWING_CHUNG_KET.pptx` (20 slide 16:9 gồm 10 chính + 10 phản biện, 20 speaker notes, nhúng font Be Vietnam Pro, không lộ đường dẫn máy cục bộ hay tên người dùng, mã QR trang 10 giải mã đúng `https://aerolink-dntu.vercel.app/demo`) và bản `TERRAWING_CHUNG_KET.pdf`.
- **05_KICH_BAN_THUYET_TRINH:** Hoàn thiện và kiểm tra trực quan `THUYET_TRINH_5_PHUT.docx/.pdf` (4 trang A4), khớp nút giao diện V6, có đủ 6 phiên bản (1 người, phối hợp, 30s, 60s, mất mạng từ đầu, lỗi web giữa chừng).
- **06_FACEBOOK_VA_POSTER:** Kiểm tra trực quan và giải mã QR cho toàn bộ `POSTER_FACEBOOK_1080x1350.png`, `ANH_CHIA_SE_1200x630.png`, `POSTER_A3.pdf`, `QR_WEBSITE.png` và `QR_DEMO.png` — toàn bộ trỏ đúng URL sản phẩm sống (`HTTP 200`), không chứa localhost hay preview URL.
- **07_VIDEO_DEMO:** Kiểm chứng `TERRAWING_DEMO_90S.mp4` (`ffprobe`: 1920×1080, 30 fps, 2.700 khung hình, đúng 90,0s, có luồng âm thanh), `TERRAWING_DEMO_90S.srt` (18 khối phụ đề 00:00–01:30). Đã phát hiện và sửa lỗi chữ tràn chân trang ở trang 2 `KICH_BAN_QUAY.pdf`, xuất lại và kiểm tra trực quan sạch 3/3 trang.
- **08 & 09:** Kiểm chứng `100_CAU_HOI_PHAN_BIEN.md/.pdf` (100 câu riêng biệt, 20 câu rủi ro cao nhất, 10 câu trọng yếu, 35 trang) và `TRANH_BIEN.md/.pdf` (15 đề Đề 01–Đề 15, phân vai 3 người, khung 12 phút, 19 trang).

## 05 • Học cấp tốc, Nguồn, Minh bạch AI và Gói dự kiến nộp thi (Hoàn tất V7)

- **10_HOC_SAN_PHAM_CAP_TOC:** Xuất và kiểm trực quan `HIEU_TERRAWING_TRONG_2_GIO.docx/.pdf` (6/6 trang A4, đủ 12 chủ đề × 5 mục bắt buộc cho sinh viên CNTT năm 2 theo An ninh mạng) và `TOM_TAT_ON_TAP_2_TRANG.docx/.pdf` (đúng 2/2 trang A4).
- **11_NGUON_THAM_KHAO:** Bổ sung `DANH_MUC_NGUON_VA_DU_LIEU.docx/.pdf` (3/3 trang A4) đối chiếu toàn bộ nguồn công khai, giới hạn 0/9 tin còn mở và giải thích 5 tệp CSV/TXT V5 đi kèm.
- **12_MINH_BACH_SU_DUNG_AI:** Xuất `MINH_BACH_SU_DUNG_AI_VA_DONG_GOP.docx/.pdf` (3/3 trang A4) tách 2 vai trò AI, lịch sử AeroLink → TerraWing và để trống hoàn toàn bảng họ tên/MSSV/chữ ký cho 4 thành viên tự điền.
- **00_BAT_DAU_TU_DAY & 13_GOI_DU_KIEN_NOP_THI:** Xuất `BAT_DAU_TU_DAY.docx/.pdf` (2/2 trang A4), `00_HUONG_DAN_NOP_HO_SO.docx/.pdf` (1/1 trang A4) và tập kết đầy đủ bản sạch vào thư mục 13.
- **Trạng thái cuối (V7):** Toàn bộ 14/14 thư mục đều có tệp thực tế đã kiểm chứng.

## 06 • Đồng bộ V9 Final Competition Edition (31/12/2026)

- **Bổ sung & cập nhật trực tiếp bằng Word COM + `check.py` (25/25 PDF sạch `bad []`):**
  - Tạo mới `02_THUYET_MINH/TOM_TAT_SANG_KIEN_1_TRANG.docx/.pdf` (đúng **1/1 trang A4**, đã kiểm tra trực quan) và chép bản sạch `13_GOI_DU_KIEN_NOP_THI/01b_TOM_TAT_SANG_KIEN_1_TRANG.pdf`.
  - Cập nhật `00_BAT_DAU_TU_DAY/BAT_DAU_TU_DAY.docx/.pdf` (**2/2 trang A4**, trả lời đủ 16 câu hỏi vận hành, nâng cấp V9, phân loại số liệu thật/mô phỏng và 4 việc bắt buộc của đội).
  - Cập nhật `11_NGUON_THAM_KHAO/DANH_MUC_NGUON_VA_DU_LIEU.docx/.pdf` (**2/2 trang A4**, bổ sung 2 nguồn Báo Đồng Nai xác minh `HTTP 200`: `E07` đề án >121 tỷ đồng & `E08` 16 tuyến xe buýt kết nối sân bay Long Thành, cùng kết quả kiểm thử V9).
- **Trạng thái cuối (V9):** Sản phẩm cục bộ V9 đã vượt qua toàn bộ kiểm định (`166/166 pytest`, `55/55 Playwright`, `0` lỗi WCAG 2.2 AA). Chưa push GitHub, chưa deploy Vercel, chưa đăng Facebook, chưa gửi hồ sơ và chưa tự ký tên.

## 07 • Đồng bộ V10.1 Official Preliminary Release (01/01/2027)

- Cập nhật và xuất lại bằng Word COM + `check.py` (`25/25 PDF` sạch lỗi `bad []`, `4/4 QR` sống):
  - `02_THUYET_MINH/THUYET_MINH_TERRAWING.docx/.pdf` (`8/8` trang A4) & bản sao ở thư mục `13`: cập nhật mốc kiểm định V10.1 (`203 pytest`, `77 Playwright`, kiểm chứng nâng cấp từ phiên cũ).
  - `05_KICH_BAN_THUYET_TRINH/THUYET_TRINH_5_PHUT.docx/.pdf` (`4/4` trang A4): khớp dải **7 bước `/demo`** (`1 · Hồ sơ` → `7 · Kết thúc`, `5 · Ca làm` với `Ca chiều · Giờ gốc` và `Ca chiều · Dời +30p`).
  - `02_THUYET_MINH/TOM_TAT_SANG_KIEN_1_TRANG.docx/.pdf` (`1/1` trang A4), `00_BAT_DAU_TU_DAY/BAT_DAU_TU_DAY.docx/.pdf` (`2/2` trang A4), `11_NGUON_THAM_KHAO/DANH_MUC_NGUON_VA_DU_LIEU.docx/.pdf` (`2/2` trang A4): đồng bộ 5 mục menu chính, 5 hồ sơ mẫu trang chủ, khảo sát tự nguyện Google Forms, `paired-policy.csv`, `support-groups.csv` và mã phát hành `tw10.1-dc6cecf4e775a55e`.
- **Trạng thái cuối (V10.1):** Website công khai V10.1 đã hoạt động ổn định tại `https://aerolink-dntu.vercel.app`. Chưa đăng Facebook, chưa gửi hồ sơ và chưa tự ký tên.
