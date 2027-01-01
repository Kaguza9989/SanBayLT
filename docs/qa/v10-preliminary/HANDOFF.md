# Bàn giao sơ khảo chính thức · TerraWing Đồng Nai V10.1

**DNTU SKYROOTS · 01/01/2027** · [Website](https://aerolink-dntu.vercel.app) · [Demo 7 cảnh](https://aerolink-dntu.vercel.app/demo) · [API Health](https://aerolink-dntu-api.vercel.app/api/health) · [GitHub](https://github.com/Kaguza9989/SanBayLT)

## 1. Trạng thái phát hành hiện tại

- **Mã gói đồng bộ Web & API:** **`tw10.1-dc6cecf4e775a55e`** (`/version.json` và header `X-TerraWing-Release`).
- **Vercel Production (`kaguza`):** Web `aerolink-dntu` = `dpl_GZYfFb65P4fHfkgQGCdApRPtvNEj` (`READY`) · API `aerolink-dntu-api` = `dpl_BiAbf5XW7FNMDm8MYdFgyazVt7tF` (`READY`). Toàn bộ khóa kiểm thử Preview tạm thời đã thu hồi (`0` khóa còn lại).
- **Mốc quay lui V6 giữ nguyên:** Web `dpl_6PZHSvfcw92bShVB56XpwxctX68U` · API `dpl_7b2UV2PvPJCxo6X7YknwrcxxLCxC` (xem thứ tự quay lui **Web trước → API sau** tại [ROLLBACK_GUIDE.md](ROLLBACK_GUIDE.md)).
- **Bản sao & bằng chứng cục bộ (không đưa vào Git):** `.runtime/v10/checkpoint/baseline.bundle` (mốc V9), `.runtime/v10/checkpoint/codex-midstream-backup.zip`, `.runtime/v10/clean-v10.1.bundle` + `manifest-v10.1.json`, ảnh và PDF nghiệm thu tại `.runtime/v10/local-stage`, `.runtime/v10/preview`, `.runtime/v10/production`. Cụm dữ liệu chính `.runtime/pgdata` (cổng `55432`) được giữ nguyên 100%.

## 2. Tài liệu kiểm định V10.1

- [Báo cáo phát hành & Lighthouse](RELEASE_REPORT.md) · [Hướng dẫn quay lui](ROLLBACK_GUIDE.md) · [Điều kiện nghiệm thu](ACCEPTANCE.md) · [Nhật ký tiến độ](PROGRESS.md) · [Rà lỗi](ISSUES.md).
- [Kiểm định thuật toán & phân bổ](ALGORITHMS.md) · [Trình diễn 7 cảnh](DEMO.md) · [Đối soát nguồn & CSV](SOURCES.md) · [Kế hoạch](MASTER_PLAN.md).
- Bộ hồ sơ dự thi đồng bộ V10.1: [COMPETITION_FINAL/HANDOFF.md](../../../COMPETITION_FINAL/HANDOFF.md) (`25/25 PDF` sạch lỗi `bad []`, `4/4 QR` giải mã sống).

## 3. Việc bắt buộc đội DNTU SKYROOTS tự hoàn tất trước khi nộp (hạn `04/01/2027`)

1. Liên hệ kênh chính thức của BTC lấy **mẫu thuyết minh DOCX gốc**, **URL biểu mẫu nộp** và xác nhận 2 điểm thể lệ (bình luận vs chia sẻ ở tr. 3; 10 phút vs 5+3 phút ở tr. 4).
2. Tự kiểm tư cách 4 thành viên, xác nhận lịch sử AeroLink → TerraWing, điền họ tên/MSSV và ký tay thật vào `COMPETITION_FINAL/12_MINH_BACH_SU_DUNG_AI/`.
3. Một thành viên đại diện tự đăng công khai duy nhất **Bản B** (`06_FACEBOOK_VA_POSTER/BAI_DANG_FACEBOOK.pdf`) kèm poster và đúng 3 hashtag (`#SangKienSinhVienViDongNai #SinhVienDongNai #TuoiTreDongNai`), kiểm URL ở trình duyệt ẩn danh rồi dán vào form nộp (không mua/chạy quảng cáo tương tác).
4. Thử mở `https://aerolink-dntu.vercel.app/demo` trên điện thoại thật và máy chiếu trước buổi bảo vệ; giữ sẵn laptop đã cài `C:\SanBayLT` (`START.bat` / `STOP.bat`) và video `07_VIDEO_DEMO/TERRAWING_DEMO_90S.mp4` làm phương án dự phòng mất mạng.
