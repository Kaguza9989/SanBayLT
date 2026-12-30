# Hướng dẫn thuyết trình AeroLink trong năm phút

Xem [kịch bản thao tác 90 giây](DEMO_SCRIPT.md) và [thể lệ](COMPETITION_REVIEW.md). Phân vai bên dưới chỉ là gợi ý tập luyện, điều chỉnh theo việc mỗi người thực sự làm.

## Chuẩn bị trước khi trình chiếu

- Chạy `START.bat`, mở [trang trình diễn](http://localhost:3000/demo) trên chính máy chiếu. Bấm **Đặt lại demo**. Dùng nút toàn màn hình hoặc phím F11.
- Thử phân tích hồ sơ một lần để mô hình được nạp. Nếu tên mô hình hiện LSA, nói rõ đang dùng cấu hình dự phòng. Không công bố bảng kết quả MiniLM như kết quả trực tiếp của LSA.
- Để sẵn [biên bản thử nghiệm](EXPERIMENT_RESULTS.md), [sổ nguồn](../DATA_SOURCES.md) và [bộ câu hỏi](CAU_HOI_PHAN_BIEN.md) ở các thẻ khác. Nếu thiếu mạng, tránh mở liên kết bên ngoài.
- Một thành viên giữ chuột xuyên suốt. Người nói chỉ đổi khi chuyển câu hỏi. Chuyển kịch bản làm mới đầu vào. Tập trước với đúng tỷ lệ hiển thị của máy chiếu.

## Phân vai và lời dẫn đề xuất

| Thời gian | Người nói | Thao tác và thông điệp |
|---|---|---|
| 0:00–0:45 | Thành viên CNTT phụ trách trải nghiệm | Nêu bài toán của người cần đổi nghề khi chưa có CV. Chỉ nhãn dữ liệu giả lập ngay trên màn hình. |
| 0:45–1:38 | Thành viên AI | Chạy tình huống A. Cho thấy sự khác nhau giữa kỹ năng suy luận, kỹ năng xác nhận và chứng chỉ cần kiểm tra. |
| 1:38–2:15 | Thành viên CNTT phụ trách hệ thống | Chạy tình huống B. Tăng ngân sách và nhu cầu, so với tham lam trên cùng đầu vào. |
| 2:15–3:30 | Thành viên an ninh mạng | Giải thích 30 cặp kết quả, trường hợp tổng chi cao hơn và nguy cơ thiên lệch. Dành C và D cho phần hỏi đáp. |
| 3:30–4:30 | Thành viên CNTT phụ trách hệ thống | Nêu kế hoạch thí điểm 12 tuần và cách theo dõi việc làm sau học. |
| 4:30–5:00 | Thành viên CNTT phụ trách trải nghiệm | Nêu giới hạn dữ liệu và đề nghị một thử nghiệm nhỏ có đánh giá độc lập. |

## A. Từ làm nông đến kho vận

**Mở đầu gợi ý**

> Một người đã làm nông mười năm có thể quen vận hành máy móc và quản lý vật tư. Khi đọc tin tuyển nhân viên kho, làm sao họ biết kinh nghiệm nào dùng lại được và mình phải học thêm gì?

1. Chọn **Lao động nông nghiệp**, bấm **Phân tích kỹ năng**. Đọc đúng hai gợi ý về vận hành thiết bị và quản lý vật tư.
2. Chỉ đánh dấu hai kỹ năng đó, bấm **Xem nghề và lộ trình**. Đọc đúng xếp hạng trên máy. Để xem ví dụ tiếp theo, chủ động chọn nhân viên kho vận J01. Chỉ vào kỹ năng bắt buộc chưa có và chứng chỉ cần xác minh.
3. Chọn nút “Quản lý hàng hóa” trên đồ thị. Nêu rõ hai đầu vào quản lý vật tư và kiểm kê hàng hóa. Mở **Toàn mạng** nếu có thời gian.
4. Chuyển giữa **Ít học phí nhất** và **Nhanh nhất**. Trên danh mục demo, phương án đầu là 2,5 triệu đồng trong 12 tuần. Phương án nhanh là 2,9 triệu đồng trong 4 tuần. Mời giám khảo cân nhắc 400.000 đồng chênh lệch để giảm 8 tuần.
5. Nhắc rằng lịch lớp cần kiểm tra lại. Nếu chọn thêm kỹ năng, số liệu có thể đổi. Không đọc theo kịch bản khi màn hình đã khác.

## B. Một tỷ đồng đào tạo được bao nhiêu người?

Chọn **B · Ngân sách** và giữ bộ đầu vào 1.000 người, 1 tỷ đồng, giả định hoàn thành 85%. Mở **Phương án**. Đọc hai cột “bố trí” và “dự kiến” riêng. Trong lượt lưu hạt giống 2026, CP-SAT bố trí 524 người, còn tham lam bố trí 516 người. Con số 445 dự kiến đạt thêm tiêu chí đến từ phép nhân 524 với 85% rồi làm tròn.

Đổi mức ngân sách hoặc chọn **Giảm ngân sách 30%**. Nếu đã kéo thanh ngân sách, bấm **Đặt lại** trước khi so với trạng thái cơ sở. Đọc trạng thái bộ giải. Chỉ gọi là nghiệm tối ưu khi có chứng minh. Chưa có dữ liệu việc làm sau đào tạo để khẳng định số người có việc.

## C. Tin bị chỉnh sửa

Chọn **C · AeroShield**. Mẫu AL-027 đã được sửa sẵn. Bấm **Kiểm tra tin**, chỉ vào khoản đặt cọc, mức lương, liên hệ, học vấn hoặc hạn nộp bị đổi. Bấm **Mẫu gốc** và kiểm tra lần nữa. Tên miền `.test` chỉ phục vụ minh họa.

> Chúng em chỉ ra chi tiết cần kiểm tra. Hệ thống đã nhận ra câu “khoản bảo đảm 500k” sau khi chỉnh luật, và đã sửa ca từng bỏ sót về mua dụng cụ qua người môi giới. Cả hai là mẫu đã dùng để phát triển quy tắc. Người lao động vẫn cần liên hệ trực tiếp nguồn chính thức.

## D. Khi logistics tăng gấp đôi nhu cầu

Chọn **D · Đô thị**, kiểm tra kịch bản **Logistics tăng gấp đôi**. Mở **Bản đồ**, chọn một vùng rồi mở **Ngành nghề** và **Lớp học**. Chỉ tiêu logistics trong bộ giả lập tăng từ 80 lên 160. Số chỗ đào tạo logistics trong lượt lưu tăng từ 80 lên 133. Nêu cả chi phí cơ hội ở vận tải và kho vận. Đề xuất kiểm tra khả năng mở thêm lớp điều phối vận tải trước khi đổi cơ cấu đào tạo.

## Câu kết đề xuất

> Từ nhường đất đến cơ hội việc làm bắt đầu bằng một việc cụ thể. Người dân có thể đối chiếu điều kiện của nghề và biết mình cần bổ sung gì. Bước tiếp theo chúng em đề xuất là cùng người lao động, trường và doanh nghiệp kiểm tra các gợi ý trên dữ liệu có sự đồng ý, rồi theo dõi kết quả sau đào tạo.

## Khi còn ba phút hoặc máy chiếu gặp sự cố

Giữ A và B làm trọng tâm. Dành C và D cho phần hỏi đáp. Nếu máy chủ chưa sẵn sàng, dùng bảng trong biên bản thí nghiệm và nói rõ đây là lượt đã lưu. Sau phần hỏi đáp, thoát toàn màn hình và bấm **Đặt lại demo**.
