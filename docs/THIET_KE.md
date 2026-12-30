# Ngôn ngữ thiết kế AeroLink

## Nhận diện

Chữ A nối hai cạnh bằng vệt bay màu ngọc. Chấm cam gợi đầu người. Biểu trưng nằm trong frontend/app/icon.svg và thành phần Logo. Logo của trường, doanh nghiệp và đơn vị hàng không không được dùng. Minh họa sân bay là hình dựng phục vụ giao diện. [Câu lệnh tạo hình và tệp gốc](HINH_ANH.md).

| Vai trò | Sáng | Tối | Ứng dụng |
|---|---|---|---|
| Màu chữ chính | #0c2346 | #f0f6ff | Tiêu đề, nội dung cần đọc |
| Chữ phụ | #51647e | #b1c1d8 | Địa bàn, nguồn, giải thích |
| Xanh dương | #095cdb | #80b7ff | Điều hướng, lựa chọn, số liệu |
| Xanh ngọc | #007a68 | #67e3ca | Kỹ năng có sẵn, phương án được chọn |
| Cam | #9c470c | #ffb984 | Thiếu điều kiện hoặc cần xem lại |
| Nền ứng dụng | #f5f8fc | #091320 | Không gian làm việc |
| Bề mặt | #ffffff | #101f32 | Hộp thoại, biểu mẫu và nhóm số liệu |

## Nguyên tắc sử dụng

Chữ Be Vietnam Pro được đóng gói cục bộ. Tiêu đề dùng 700 hoặc 800. Nội dung dùng 400–500. Độ cao nút chính 44–54 px. Chế độ chữ lớn thay đổi kích thước gốc. Tiêu chí kiểm tra là dấu tiếng Việt không bị cắt, bảng rộng có vùng cuộn riêng, trạng thái có chữ đi kèm màu, tương tác bằng bàn phím có viền focus.

Trang chủ dành vùng trái cho tiêu đề và hai lựa chọn, vùng phải cho máy bay và nhà ga. Ở điện thoại, hình chuyển xuống dưới. Đồ thị có nút điều khiển thay cho thao tác kéo đơn thuần. Danh sách việc và bảng địa bàn bổ sung cách đọc ngoài bản đồ. Hộp thoại dùng Radix và nút theo cấu trúc shadcn/ui. Ảnh chụp xem ở [ma trận QA](qa/README.md).

## Tham chiếu thiết kế

- [Apple HIG về typography](https://developer.apple.com/design/human-interface-guidelines/typography) và [W3C về tương phản](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) là điểm tham khảo khi ưu tiên chữ rõ, chữ lớn và tương phản.
- [Linear](https://linear.app/) và [Vercel](https://vercel.com/) được khảo sát về thứ bậc điều hướng, cách đặt tác vụ và khoảng cách giữa nhóm thông tin.
- [Stripe](https://stripe.com/) gợi ý dùng màu để phân biệt số liệu. [Airbnb](https://www.airbnb.com/) là tham chiếu cho tìm kiếm theo địa bàn, bộ lọc và danh sách có thể khám phá trên màn hình hẹp.

Đây là lựa chọn mỹ thuật của nhóm. Chưa có đánh giá tính dễ dùng với cư dân hoặc chứng nhận tuân thủ khả năng tiếp cận.
