# 100 câu hỏi phản biện · TerraWing Đồng Nai

DNTU SKYROOTS · Trường Đại học Công nghệ Đồng Nai  
Dùng trước cuộc thi · Tập nói trong 15–30 giây, rồi mở minh chứng nếu được hỏi sâu. Các ví dụ đều là mô phỏng. Đề xuất triển khai chưa có cam kết.

Kế thừa và cập nhật câu 01–56 từ [JURY_REVIEW.md](../../docs/qa/v5/JURY_REVIEW.md) của V5. Câu 57–100 bổ sung cho bản công khai V6 và phần bảo vệ. Các đường dẫn bắt đầu từ thư mục gốc dự án.

## 20 câu rủi ro cao nhất

### Mười câu phải hiểu kỹ

- [50 · Nhóm đã khảo sát bao nhiêu người dân thật?](#q50)
- [23 · TerraWing khác các nền tảng tuyển dụng ở đâu?](#q23)
- [02 · Vì sao cần AI khi có thể dùng từ khóa?](#q2)
- [57 · Nếu bỏ AI, TerraWing còn giá trị gì?](#q57)
- [15 · Giờ xe qua Lộc An – Bình Sơn lấy từ đâu? Tuyến đã chạy chưa?](#q15)
- [13 · Thuật toán có thật sự tối ưu không? Nếu hết giờ thì sao?](#q13)
- [27 · TerraWing đã tạo ra bao nhiêu việc làm thực tế?](#q27)
- [58 · Ai sẽ duy trì nền tảng sau cuộc thi?](#q58)
- [43 · Doanh nghiệp nào đã cam kết hợp tác?](#q43)
- [59 · Nếu AI viết phần lớn mã, đóng góp trí tuệ của đội ở đâu?](#q59)

### Mười câu rủi ro còn lại

- [03 · Tại sao cùng hồ sơ lại thấy nghề đầu khác nhau?](#q3)
- [04 · Điểm 69,1 có nghĩa khả năng trúng tuyển 69,1%?](#q4)
- [07 · Độ chính xác do chuyên gia chấm là bao nhiêu?](#q7)
- [09 · Mức tăng 41,33 suất có phải công của CP-SAT?](#q9)
- [10 · Ưu tiên gói rẻ có thua CP-SAT không?](#q10)
- [29 · Tối đa số suất có bỏ rơi người cần hỗ trợ nhiều?](#q29)
- [33 · 99,77 và 150 suất có mâu thuẫn không?](#q33)
- [36 · Bản công khai có đủ chức năng như bản cục bộ không?](#q36)
- [39 · Kiểm thử đã chứng minh hệ thống an toàn tuyệt đối chưa?](#q39)
- [47 · Quỹ 200 triệu đã gồm chi phí xe chạy muộn chưa?](#q47)

## Bộ câu hỏi

<a id="q1"></a>

### 01 · AI nằm ở đâu nếu phần lớn là luật?

*AI và dữ liệu*

**Nói trong 15–30 giây**  
MiniLM hoặc LSA mã hóa mô tả nghề và truy vấn. Độ tương đồng cosin đóng góp tối đa 20/100 điểm mặc định. MiniLM còn có thể gợi ý kỹ năng từ cụm gần nghĩa. Kỹ năng do mô hình suy ra vẫn cần người dùng xác nhận.

**Khi hỏi sâu** · Ở bản công khai, LSA đối chiếu mô tả nghề với kỹ năng đã chuẩn hóa. Phần kiểm chứng chỉ và điều kiện học dùng quy tắc riêng.

**Mở** · [docs/qa/v5/AI_EVALUATION.md](../../docs/qa/v5/AI_EVALUATION.md) · §2 · Xếp hạng

**Tránh** · Gọi cả chín thành phần điểm là dự đoán của AI.

<a id="q2"></a>

### 02 · Vì sao cần AI khi có thể dùng từ khóa?

*AI và dữ liệu · Phải hiểu kỹ*

**Nói trong 15–30 giây**  
AI giúp đối chiếu cách gọi khác nhau. Chẳng hạn MiniLM trên máy có thể gợi ý “sửa chữa máy tính” từ “computer repair”. Từ khóa vẫn hữu ích. Nhóm chưa chứng minh mô hình phức tạp tư vấn tốt hơn.

**Khi hỏi sâu** · Ở D07, TF-IDF vẫn cho điểm dương với cụm bị phủ định. Luật lọc xử lý được ca này. Cần giữ nguyên luật khi đo lợi ích riêng của mô hình.

**Mở** · [docs/qa/v5/AI_EVALUATION.md](../../docs/qa/v5/AI_EVALUATION.md) · §4 · D07, D17

**Tránh** · Gán công xử lý phủ định cho MiniLM.

<a id="q3"></a>

### 03 · Tại sao cùng hồ sơ lại thấy nghề đầu khác nhau?

*AI và dữ liệu · Rủi ro cao*

**Nói trong 15–30 giây**  
Trong phép thử V5, máy cục bộ chạy MiniLM, máy chủ thử nghiệm chạy LSA. Hai cách chỉ trùng nghề đứng đầu ở 7 trong 13 hồ sơ có điểm dương. Bản công khai V6 dùng LSA.

**Khi hỏi sâu** · So cùng hồ sơ, danh mục và trường model. Máy cục bộ cũng có thể chuyển về LSA khi thiếu tệp mô hình.

**Mở** · [docs/qa/v5/AI_EVALUATION.md](../../docs/qa/v5/AI_EVALUATION.md) · §1 và §4 · 7/13

**Tránh** · Dùng tỷ lệ trùng làm độ chính xác.

<a id="q4"></a>

### 04 · Điểm 69,1 có nghĩa khả năng trúng tuyển 69,1%?

*AI và dữ liệu · Rủi ro cao*

**Nói trong 15–30 giây**  
Đây là tổng có trọng số. D12 đạt 69,1 cho J01 dù thiếu chứng chỉ kho. Chưa có dữ liệu tuyển để hiệu chỉnh xác suất. Phải đọc tiếp mục điều kiện tuyển trước khi nộp hồ sơ.

**Khi hỏi sâu** · Thêm chứng chỉ ở D13 làm thay đổi nhu cầu học. Điểm J01 trên máy vẫn là 69,1. Hai kết quả trả lời hai câu hỏi khác nhau.

**Mở** · [docs/qa/v5/AI_EVALUATION.md](../../docs/qa/v5/AI_EVALUATION.md) · §3 · D12 và D13

**Tránh** · Gắn dấu phần trăm sau điểm phù hợp.

<a id="q5"></a>

### 05 · Ai chọn trọng số 38 cho kỹ năng bắt buộc?

*AI và dữ liệu*

**Nói trong 15–30 giây**  
Đó là tham số thiết kế trong mã. Chưa có minh chứng rằng 38 là tốt nhất. Cần tập hiệu chỉnh và tập kiểm tra tách theo người. Nếu chỉ đạt một trong bốn yêu cầu, phần này góp 9,5 điểm.

**Khi hỏi sâu** · Chín trọng số mặc định cộng thành 100. Khi thử bộ khác, giữ nguyên tập đánh giá và báo thay đổi ở ba nghề đầu.

**Mở** · [docs/qa/v5/AI_EVALUATION.md](../../docs/qa/v5/AI_EVALUATION.md) · §2 · Tính bằng tay

**Tránh** · Nói chuyên gia hoặc doanh nghiệp đã duyệt trọng số.

<a id="q6"></a>

### 06 · Trống kỹ năng mà vẫn thấy J01, có phải gợi ý ngầm?

*AI và dữ liệu*

**Nói trong 15–30 giây**  
Ở D01, cả 40 nghề đều có điểm bằng 0. J01 đứng trước theo mã để duyệt danh mục. Cần chỉ cho người dùng cảnh báo thiếu dữ liệu. Đừng chọn nghề chỉ vì nó xuất hiện đầu trang.

**Khi hỏi sâu** · D02 thêm khu vực, ngân sách và lương vẫn không có tín hiệu nghề. Hãy thử nhập một kỹ năng rồi so lại.

**Mở** · [docs/qa/v5/AI_EVALUATION.md](../../docs/qa/v5/AI_EVALUATION.md) · §2–3 · D01, D02

**Tránh** · Đánh đồng mục đang xem với khuyến nghị.

<a id="q7"></a>

### 07 · Độ chính xác do chuyên gia chấm là bao nhiêu?

*AI và dữ liệu · Rủi ro cao*

**Nói trong 15–30 giây**  
Chưa có. Đã chuẩn bị hai phiếu độc lập, mỗi phiếu 8 hồ sơ giả định × 40 nghề. Phải che thứ hạng, phân xử bất đồng và công bố số hồ sơ đủ nhãn. Hiện chưa có cặp nào đủ hai nhãn.

**Khi hỏi sâu** · Mỗi phiếu có 320 cặp giả định. Tách người chấm khỏi kết quả máy, giữ điểm trống khi thiếu căn cứ và báo rõ mẫu số.

**Mở** · [docs/qa/v5/AI_EVALUATION.md](../../docs/qa/v5/AI_EVALUATION.md) · §5 · Hai phiếu chấm

**Tránh** · Dùng ca kiểm thử tự đặt làm nhãn chuyên gia.

<a id="q8"></a>

### 08 · Bộ giải thực sự chọn gì?

*Tối ưu hóa*

**Nói trong 15–30 giây**  
Mỗi hồ sơ có một biến nhận hoặc không nhận gói. Tối đa số suất rồi giảm tổng chi, xét quỹ, lớp, ghế và vùng. Lịch là đầu vào. Người thử chọn lịch rồi so kết quả giữa các lần chạy.

**Khi hỏi sâu** · Ở bài theo ca, loại hồ sơ thiếu điều kiện trước. Người đủ lịch vẫn có thể không được phân bổ nếu chuyến chung đã kín.

**Mở** · [docs/qa/v5/OPTIMIZATION_MODEL.md](../../docs/qa/v5/OPTIMIZATION_MODEL.md) · §1 · Hàm mục tiêu

**Tránh** · Nói máy tự thiết kế toàn bộ mạng xe.

<a id="q9"></a>

### 09 · Mức tăng 41,33 suất có phải công của CP-SAT?

*Tối ưu hóa · Rủi ro cao*

**Nói trong 15–30 giây**  
Không. Cùng dùng CP-SAT, 500 hồ sơ mô phỏng mỗi lượt và quỹ 200 triệu đồng, khi dời lớp và xe về cùng 30 phút thì số suất trung bình tăng từ 108,67 lên 150 qua 30 lượt.

**Khi hỏi sâu** · Ghép cặp từng bộ dữ liệu đầu vào trước khi lấy trung bình. Chênh 41,33 đo thay đổi lịch trong cấu hình này.

**Mở** · [docs/qa/v5/EXPERIMENT_RESULTS.md](../../docs/qa/v5/EXPERIMENT_RESULTS.md) · 500 hồ sơ · original và joint

**Tránh** · Gọi 41,33 là số việc làm hoặc phần tăng nhờ AI.

<a id="q10"></a>

### 10 · Ưu tiên gói rẻ có thua CP-SAT không?

*Tối ưu hóa · Rủi ro cao*

**Nói trong 15–30 giây**  
Cả 510 cặp so sánh của bài theo ca đều bằng nhau về số suất và tổng chi. CP-SAT có ích để kiểm tra tối ưu theo mô hình nhưng tốn thời gian hơn. Hòa về hai chỉ số chưa chắc cùng danh sách người được chọn.

**Khi hỏi sâu** · Trong cấu hình chính, chuyến về chung giới hạn số chỗ. Khi người dùng tranh nhiều chuyến khác nhau, cách chọn rẻ trước có thể khóa hai chỗ cần thiết.

**Mở** · [docs/qa/v5/EXPERIMENT_RESULTS.md](../../docs/qa/v5/EXPERIMENT_RESULTS.md) · Kiểm tra độc lập

**Tránh** · Kết luận hai thuật toán tương đương trong mọi bài.

<a id="q11"></a>

### 11 · Vậy con số hơn tham lam 5,37 suất đến từ đâu?

*Tối ưu hóa*

**Nói trong 15–30 giây**  
Ở bài nhiều ngành, mức nhu cầu giả định 100%, mỗi lượt có 1.000 hồ sơ và quỹ một tỷ đồng. Trung bình 30 lượt, CP-SAT đạt 523,37 suất, cách tham lam đạt 518. Chênh lệch là 5,37 suất.

**Khi hỏi sâu** · Nhiều phương án học cùng tranh chỗ và chỉ tiêu ngành. Bài theo ca dùng cấu trúc và giới hạn khác.

**Mở** · [docs/qa/v5/SENSITIVITY_ANALYSIS.md](../../docs/qa/v5/SENSITIVITY_ANALYSIS.md) · §2 · Mức 100%

**Tránh** · Ghép số này với hiệu ứng dời xe.

<a id="q12"></a>

### 12 · Làm sao phát hiện ràng buộc bị viết sai?

*Tối ưu hóa*

**Nói trong 15–30 giây**  
Thử mọi cách chọn trên một tập nhỏ và tính lại chi phí, số ghế, số suất từ mã được chọn. Thống nhất với bài nhỏ chưa chứng minh mô hình phản ánh đúng đời sống. Cần thêm đối chiếu với người phụ trách lịch và chỗ thật.

**Khi hỏi sâu** · Mở review.py để thấy cách tính lại từ mã hồ sơ, không gọi bộ phân bổ. Đây vẫn là phép kiểm trong dự án.

**Mở** · [docs/qa/v5/EXPERIMENT_RESULTS.md](../../docs/qa/v5/EXPERIMENT_RESULTS.md) · Kiểm tra độc lập

**Tránh** · Nói đã có kiểm toán viên độc lập.

<a id="q13"></a>

### 13 · Thuật toán có thật sự tối ưu không? Nếu hết giờ thì sao?

*Tối ưu hóa · Phải hiểu kỹ*

**Nói trong 15–30 giây**  
Có trong phạm vi mô hình đã thử. Cả 510 lần giải theo ca ở V5 đều báo OPTIMAL. Nếu hết giờ và chỉ có FEASIBLE, nhóm chỉ được nói đã tìm được phương án thỏa điều kiện.

**Khi hỏi sâu** · Đối chiếu giá trị mục tiêu với cận của bộ giải. Nếu còn khoảng cách thì công bố khoảng đó. Tối ưu theo giả định chưa bảo đảm lịch tốt nhất ngoài thực tế.

**Mở** · [docs/qa/v5/EXPERIMENT_RESULTS.md](../../docs/qa/v5/EXPERIMENT_RESULTS.md) · 510 lần CP-SAT

**Tránh** · Gọi phương án chưa chứng minh là tối ưu toàn cục.

<a id="q14"></a>

### 14 · Tại sao lịch phối hợp luôn đúng 150 suất, có gán sẵn không?

*Tối ưu hóa*

**Nói trong 15–30 giây**  
Cấu hình chính giới hạn 150 ghế trên một chuyến chung. Đổi sức chứa hoặc quỹ và chạy lại. Độ lệch chuẩn 0 ở trần chưa cho biết kết quả ở nơi khác. Khi giảm chỗ học xuống 125, kết quả còn 125.

**Khi hỏi sâu** · Thêm tiền lên 260 triệu vẫn là 150 suất. Để kiểm tra riêng vai trò chuyến chung, thay số ghế và giữ nguyên các đầu vào khác.

**Mở** · [docs/qa/v5/SENSITIVITY_ANALYSIS.md](../../docs/qa/v5/SENSITIVITY_ANALYSIS.md) · §1 · Sức chứa

**Tránh** · Biến 150 thành chỉ tiêu tiếp nhận của địa phương.

<a id="q15"></a>

### 15 · Giờ xe qua Lộc An – Bình Sơn lấy từ đâu? Tuyến đã chạy chưa?

*Đi học và đi làm · Phải hiểu kỹ*

**Nói trong 15–30 giây**  
Giờ xe trong ShiftWay là giả định để thử tình huống. Lộc An – Bình Sơn là địa danh có nguồn, còn tuyến và điểm đón chỉ minh họa. Chưa có đơn vị xác nhận lịch này đang chạy.

**Khi hỏi sâu** · Mở mô hình lịch trong backend/shiftway.py. Muốn dùng thực cần kiểm chiều về, ngày phục vụ, sức chứa, giá vé và ngày hiệu lực.

**Mở** · [docs/competition/NGUON.md](../../docs/competition/NGUON.md) · Kiểm soát địa lý

**Tránh** · Dùng tin tăng chuyến của tuyến khác để xác nhận xe sân bay.

<a id="q16"></a>

### 16 · Tan ca 22 giờ, xe 21 giờ 55, thiếu mấy phút?

*Đi học và đi làm*

**Nói trong 15–30 giây**  
Cộng năm phút đi bộ thì sớm nhất đến điểm đón lúc 22 giờ 05. Xe chạy trước 10 phút. Dời xe 30 phút thì phải chờ 20 phút. Chuyến mới xuất phát lúc 22 giờ 25.

**Khi hỏi sâu** · Dời 9 phút vẫn lỡ một phút, dời 10 phút vừa kịp trong mô hình. Thực địa cần thêm thời gian dự phòng.

**Mở** · [docs/qa/v5/SHIFTWAY_VALIDATION.md](../../docs/qa/v5/SHIFTWAY_VALIDATION.md) · §1 · Tan 22 giờ

**Tránh** · Chỉ trừ hai giờ rồi nói thiếu năm phút.

<a id="q17"></a>

### 17 · Ca 22–06 giờ có lấy nhầm chuyến sáng hôm trước?

*Đi học và đi làm*

**Nói trong 15–30 giây**  
Giờ kết thúc được cộng 1.440 phút khi qua đêm. So trên trục phút liên tục trước khi đổi sang giờ đồng hồ. Ở ca này, 6 giờ sáng hôm sau là phút 1.800 tính từ đầu ngày vào ca.

**Khi hỏi sâu** · Chuyến về thử ở phút 1.810. Kết quả về nhà là phút 1.853, tức 6 giờ 53 hôm sau. Cần kiểm ngày có phục vụ.

**Mở** · [docs/qa/v5/SHIFTWAY_VALIDATION.md](../../docs/qa/v5/SHIFTWAY_VALIDATION.md) · §1 · Ca đêm

**Tránh** · Lấy giờ hiển thị để suy ra thứ tự ngày.

<a id="q18"></a>

### 18 · Người cần sáu phút chuyển tuyến có thể đi không?

*Đi học và đi làm*

**Nói trong 15–30 giây**  
Kịch bản chỉ cho năm phút đổi xe. Hệ thống báo không đủ thời gian. Cần đổi kết nối hoặc kiểm chứng thời gian đi bộ tại điểm chuyển. Nếu cả hai chiều có cùng khoảng nối thì cả hai đều trượt.

**Khi hỏi sâu** · Thử chuyển ngưỡng từ 5 lên 6 phút, giữ nguyên giờ xe. Không nên hạ nhu cầu của người đi để làm đẹp kết quả.

**Mở** · [docs/qa/v5/SHIFTWAY_VALIDATION.md](../../docs/qa/v5/SHIFTWAY_VALIDATION.md) · §1 · Đổi tuyến

**Tránh** · Khẳng định năm phút phù hợp với mọi người.

<a id="q19"></a>

### 19 · Lớp 18 giờ trùng ca 14–22 giờ thì xử lý thế nào?

*Đi học và đi làm*

**Nói trong 15–30 giây**  
Kịch bản học trước rồi đi làm. Cờ trùng lịch kiểm tra một lớp khác 18 giờ đến 18 giờ 30. Chưa mô hình hóa đầy đủ vừa làm vừa học. Hai lịch thuộc hai giai đoạn riêng trong ví dụ này.

**Khi hỏi sâu** · Xung đột được kiểm cả khoảng từ lúc rời nhà tới lúc về. Muốn vừa học vừa làm cần lịch ngày cụ thể và thời gian nghỉ giữa hai việc.

**Mở** · [docs/qa/v5/SHIFTWAY_VALIDATION.md](../../docs/qa/v5/SHIFTWAY_VALIDATION.md) · §1 · Bận lớp

**Tránh** · Khẳng định có thể dự lớp lúc đang trong ca.

<a id="q20"></a>

### 20 · Xe được chọn hết chỗ thì tìm chuyến khác không?

*Đi học và đi làm*

**Nói trong 15–30 giây**  
Chưa. Chọn lượt đi muộn nhất và lượt về sớm nhất hợp lệ trước phân bổ. Cần thử nhiều hành trình mỗi người để đo số cơ hội bỏ sót. Kết quả hiện chỉ đúng trên tập hành trình đã chọn.

**Khi hỏi sâu** · Một chuyến về chậm hơn có thể còn ghế. Thử thêm biến chọn chuyến rồi so số người được cấp và thời gian chờ.

**Mở** · [docs/qa/v5/OPTIMIZATION_MODEL.md](../../docs/qa/v5/OPTIMIZATION_MODEL.md) · §1 · Đầu vào

**Tránh** · Cho rằng tối ưu phân bổ đã tìm mọi đường đi.

<a id="q21"></a>

### 21 · Xe ngày nghỉ, kẹt đường và lỡ nối chuyến được tính thế nào?

*Đi học và đi làm*

**Nói trong 15–30 giây**  
Có cờ nghỉ không xe, khoảng dự phòng và giới hạn chờ. Chưa có phân phối trễ thực. Phải đo cả giờ cao điểm trước thí điểm. Với ngày nghỉ cần hỏi lại đơn vị vận chuyển trước khi đi.

**Khi hỏi sâu** · Thiếu giờ, không phục vụ và không đủ ghế dẫn đến các cách xử lý khác nhau. Ghi rõ từng nguyên nhân trên phiếu đối soát.

**Mở** · [docs/qa/v5/SHIFTWAY_VALIDATION.md](../../docs/qa/v5/SHIFTWAY_VALIDATION.md) · §1 · Ngày nghỉ

**Tránh** · Báo xác suất trễ khi chưa có dữ liệu.

<a id="q22"></a>

### 22 · Có căn cứ nào cho thấy cần nền tảng này?

*Giá trị sử dụng*

**Nói trong 15–30 giây**  
Đồng Nai từng nêu nhu cầu kết nối đào tạo với việc làm cho người chuyển nơi ở vùng dự án. TerraWing thử kiểm thêm một câu thực tế. Sau khi học đủ kỹ năng, người lao động còn xe về sau ca không?

**Khi hỏi sâu** · Nguồn địa phương năm 2020 cho bối cảnh lịch sử. Cần đo tại điểm tư vấn xem trở ngại này phổ biến đến đâu và công cụ giúp được gì.

**Mở** · [docs/competition/NGUON.md](../../docs/competition/NGUON.md) · Nguồn 1 · Đồng Nai, 27/09/2020

**Tránh** · Nói đa số cư dân đang lỡ chuyến.

<a id="q23"></a>

### 23 · TerraWing khác các nền tảng tuyển dụng ở đâu?

*Giá trị sử dụng · Phải hiểu kỹ*

**Nói trong 15–30 giây**  
Có thể chọn một nghề, xem khóa còn thiếu, tính chi phí, kiểm cả hai chiều theo ca và so phân bổ. Chưa chứng minh là sản phẩm đầu tiên hay tốt nhất. Người dùng thấy bước nào đang cản mình đi làm.

**Khi hỏi sâu** · Lấy cùng một nghề và cùng kỹ năng, thay giờ xe về. Kết quả tiếp cận có thể đổi dù tin tuyển không đổi. So sánh theo chức năng đã quan sát.

**Mở** · [docs/qa/v5/COMPETITOR_RESEARCH.md](../../docs/qa/v5/COMPETITOR_RESEARCH.md) · Đóng góp có thể bảo vệ

**Tránh** · Nói mọi nền tảng khác đều thiếu tính năng này.

<a id="q24"></a>

### 24 · Số nghề và mức lương lấy từ đâu?

*Giá trị sử dụng*

**Nói trong 15–30 giây**  
Danh mục 40 nghề là mô phỏng. Các tin có nguồn được tách để tham khảo. Muốn báo giá thị trường cần mẫu có ngày, địa bàn, vị trí và đơn vị lương. Có thể mở danh mục mẫu để kiểm từng giá trị.

**Khi hỏi sâu** · Phân biệt lương niêm yết, số nhận sau vé và số còn lại sau sinh hoạt. Lương ghi trong tin còn phụ thuộc điều kiện tuyển.

**Mở** · [docs/competition/NGUON.md](../../docs/competition/NGUON.md) · Tách năm lớp

**Tránh** · Trích lương mẫu làm báo giá doanh nghiệp.

<a id="q25"></a>

### 25 · Một thông báo tuyển dụng nói được gì về toàn tỉnh?

*Giá trị sử dụng*

**Nói trong 15–30 giây**  
Chỉ phản ánh đợt tuyển cụ thể. Cần nhiều kỳ, loại tin trùng, tách chỉ tiêu đăng với số thực tuyển và kiểm hạn. Ví dụ, thông báo ACV tháng 11 có hạn nhận hồ sơ ngày 20 tháng 11 năm 2026.

**Khi hỏi sâu** · Phụ lục có ba chức danh kỹ thuật nhưng chưa cho số chỗ. Một chức danh có thể có nhiều vị trí hoặc đã tuyển đủ.

**Mở** · [docs/competition/NGUON.md](../../docs/competition/NGUON.md) · Thông báo ACV tháng 11/2026

**Tránh** · Đếm ba chức danh thành ba chỗ còn trống.

<a id="q26"></a>

### 26 · Thiếu bằng vẫn được gợi ý có gây hại?

*Giá trị sử dụng*

**Nói trong 15–30 giây**  
D20 đứng đầu ở J35 dù trình độ THCS chưa đạt yêu cầu. Phải chỉ rõ điều kiện còn thiếu và xác nhận với nơi tuyển trước khi khuyên đóng học phí. Điểm chỉ giúp chọn nghề để tìm hiểu sâu hơn.

**Khi hỏi sâu** · D20 đạt 60,8 ở bản cục bộ và 55,0 ở bản thử. Cờ học vấn vẫn chưa đạt ở cả hai bản.

**Mở** · [docs/qa/v5/AI_EVALUATION.md](../../docs/qa/v5/AI_EVALUATION.md) · §3 · D20, nghề J35

**Tránh** · Khuyên người dùng bỏ qua tiêu chuẩn tuyển.

<a id="q27"></a>

### 27 · TerraWing đã tạo ra bao nhiêu việc làm thực tế?

*Giá trị sử dụng · Phải hiểu kỹ*

**Nói trong 15–30 giây**  
Chưa có trường hợp được xác minh. Cần theo dõi từ giới thiệu đến nhận việc và duy trì việc làm, ghi cả bỏ cuộc và lý do. Suất trong thí nghiệm chỉ là chỗ hỗ trợ theo giả định.

**Khi hỏi sâu** · Xin đồng ý theo dõi riêng, ghi nguồn xác nhận và số mất liên lạc. Có việc sau tư vấn cũng chưa đủ để quy toàn bộ tác động cho công cụ.

**Mở** · [docs/qa/v5/REAL_WORLD_DEPLOYMENT.md](../../docs/qa/v5/REAL_WORLD_DEPLOYMENT.md) · Theo dõi 30 và 90 ngày

**Tránh** · Đưa số suất đào tạo vào cột việc làm.

<a id="q28"></a>

### 28 · Có bằng chứng người dùng quyết định nhanh hơn không?

*Giá trị sử dụng*

**Nói trong 15–30 giây**  
Chưa. Giao thức đề xuất đổi thứ tự tự tìm và dùng web, đo thời gian cùng tỷ lệ trả lời đúng, tính cả lượt hết giờ. Làm nhanh mà nhầm chuyến về vẫn là kết quả kém.

**Khi hỏi sâu** · Dùng hai nhiệm vụ tương đương, chia bốn thứ tự và giữ chung thiết bị. So cặp trên cùng người rồi xem ảnh hưởng do làm quen.

**Mở** · [docs/field/protocol.md](../../docs/field/protocol.md) · Tự tìm và TerraWing

**Tránh** · So tốc độ thao tác của lập trình viên với người mới.

<a id="q29"></a>

### 29 · Tối đa số suất có bỏ rơi người cần hỗ trợ nhiều?

*Công bằng · Rủi ro cao*

**Nói trong 15–30 giây**  
Có. Với lịch phối hợp, 500 hồ sơ mỗi lượt, qua 30 lượt mô phỏng, cả CP-SAT và cách rẻ trước đều không chọn gói 75% hay 100%. Giảm chi khi số chỗ đã đầy có thể gạt gói lớn ra.

**Khi hỏi sâu** · Cách xét theo thứ tự chọn 712 và 697 lượt ở hai nhóm. Cần thảo luận mức bảo vệ và đo số suất phải đánh đổi.

**Mở** · [docs/qa/v5/SENSITIVITY_ANALYSIS.md](../../docs/qa/v5/SENSITIVITY_ANALYSIS.md) · §4 · Mức gói 75% và 100%

**Tránh** · Đề xuất dùng ngay kết quả để cấp tiền thật.

<a id="q30"></a>

### 30 · Có thể kết luận thuật toán kỳ thị người nghèo không?

*Công bằng*

**Nói trong 15–30 giây**  
Chưa thể. Mức hỗ trợ được sinh ngẫu nhiên nên không cho biết thu nhập. Hai nhóm gói 75% và 100% có 2.631 và 2.630 lượt đủ điều kiện. Việc cả hai bị loại là dấu hiệu cần kiểm tra.

**Khi hỏi sâu** · Phải thống nhất cách nhận diện nhu cầu, thu thập tối thiểu và so tỷ lệ được cấp trong từng nhóm đủ điều kiện. Không chỉ báo tổng số suất.

**Mở** · [docs/qa/v5/SENSITIVITY_ANALYSIS.md](../../docs/qa/v5/SENSITIVITY_ANALYSIS.md) · §4 · Mẫu số

**Tránh** · Suy ra hoàn cảnh hộ từ mã gói.

<a id="q31"></a>

### 31 · Đặt trần mỗi vùng đã bảo đảm công bằng chưa?

*Công bằng*

**Nói trong 15–30 giây**  
Trần hạn chế tập trung nhưng không bảo đảm mức tối thiểu. Nên thử ràng buộc bảo vệ nhóm cần hỗ trợ cao và công bố số suất đánh đổi. Một vùng vẫn có thể không có ai được chọn.

**Khi hỏi sâu** · Ví dụ một vùng chỉ có gói lớn. Giới hạn các vùng khác không nhất thiết dành chỗ cho vùng đó nếu còn đủ gói rẻ ở nơi khác.

**Mở** · [docs/qa/v5/SENSITIVITY_ANALYSIS.md](../../docs/qa/v5/SENSITIVITY_ANALYSIS.md) · §4 · Trần vùng

**Tránh** · Dùng từ công bằng mà không nêu tiêu chí.

<a id="q32"></a>

### 32 · Tại sao thêm điều kiện lại còn ít người hơn?

*Công bằng*

**Nói trong 15–30 giây**  
Trong bài lọc bổ sung, trung bình 374,30 hồ sơ qua kỹ năng. Sau khi kiểm đầu vào, tài chính và lịch còn 164,73. Sau khi chia quỹ, lớp và ghế còn 99,77 suất. Mỗi bước phát hiện thêm trở ngại.

**Khi hỏi sâu** · Hai người có thể cùng đi được nếu xét riêng nhưng cùng cần ghế cuối. Thứ tự lọc quyết định bước nào ghi nhận người trượt nhiều điều kiện.

**Mở** · [docs/qa/v5/SENSITIVITY_ANALYSIS.md](../../docs/qa/v5/SENSITIVITY_ANALYSIS.md) · §3 · Các bước A–E

**Tránh** · Coi số giảm là số người mất việc.

<a id="q33"></a>

### 33 · 99,77 và 150 suất có mâu thuẫn không?

*Công bằng · Rủi ro cao*

**Nói trong 15–30 giây**  
Hai con số dùng điều kiện khác nhau. Bài 99,77 thêm lọc kỹ năng và dự phòng tự chi. Bài 150 chưa kiểm ngân quỹ riêng của từng hộ. Không thể trừ hai kết quả rồi gọi đó là thiệt hại thực tế.

**Khi hỏi sâu** · Lọc thêm chỉ kiểm phần học phí và vé học còn thiếu. Chưa tính toàn bộ chi tiêu và thu nhập bị mất của hộ.

**Mở** · [docs/qa/v5/SENSITIVITY_ANALYSIS.md](../../docs/qa/v5/SENSITIVITY_ANALYSIS.md) · §3 · Lọc bổ sung

**Tránh** · Đổi tên hai cấu hình cho giống nhau.

<a id="q34"></a>

### 34 · Dời lịch luôn có lợi?

*Công bằng*

**Nói trong 15–30 giây**  
Không. Với cách đến trước xét trước, trung bình ở quy mô 100 hồ sơ giảm từ 19,67 xuống 19,00. Thay lịch có thể khiến hồ sơ tốn quỹ hơn được xét sớm. Cần xem cả người được và mất chỗ.

**Khi hỏi sâu** · Hai phương án dùng cùng thứ tự và quỹ trong mỗi cặp thử. So từng mã hồ sơ để tìm ai đổi trạng thái và vì sao.

**Mở** · [docs/qa/v5/EXPERIMENT_RESULTS.md](../../docs/qa/v5/EXPERIMENT_RESULTS.md) · Chênh lệch ghép cặp

**Tránh** · Hứa dời lịch giúp tất cả mọi người.

<a id="q35"></a>

### 35 · Ai xử lý khiếu nại bị từ chối?

*Công bằng*

**Nói trong 15–30 giây**  
Chưa có cơ quan nhận trách nhiệm. Trước thí điểm cần chỉ định người xét lại, lưu lý do, cho sửa dữ liệu và thống nhất cách xử lý hòa điểm. Đây là điều kiện đề xuất trước khi cấp nguồn lực thực.

**Khi hỏi sâu** · Tách lỗi nhập sai có thể sửa ngay khỏi bất đồng về chính sách. Lưu phiên bản đã xét để giải thích được quyết định cũ.

**Mở** · [docs/qa/v5/SENSITIVITY_ANALYSIS.md](../../docs/qa/v5/SENSITIVITY_ANALYSIS.md) · §4 · Xét lại

**Tránh** · Tự nhận quyền xét duyệt thay cơ quan có thẩm quyền.

<a id="q36"></a>

### 36 · Bản công khai có đủ chức năng như bản cục bộ không?

*Triển khai · Rủi ro cao*

**Nói trong 15–30 giây**  
Bản công khai cho thử ghép nghề bằng LSA, lịch, chi phí và phân bổ trên dữ liệu mẫu. Đăng nhập, phân quyền, đọc CV, lưu hồ sơ và xuất báo cáo tổ chức thuộc bản cục bộ.

**Khi hỏi sâu** · Máy cục bộ có thể chạy MiniLM nếu đủ tệp. Trước khi minh họa hãy nêu đúng phiên bản và chỉ dùng dữ liệu giả.

**Mở** · [docs/qa/v6/LOCAL_VS_PUBLIC.md](../../docs/qa/v6/LOCAL_VS_PUBLIC.md) · Bảng đối chiếu Windows và Vercel

**Tránh** · Mời ban giám khảo tải CV lên bản công khai.

<a id="q37"></a>

### 37 · Mất Internet có còn trình diễn được không?

*Triển khai*

**Nói trong 15–30 giây**  
Bản Windows đã chuẩn bị có thể chạy cục bộ khi ba dịch vụ còn hoạt động. Bản web công khai cần mạng để tính lại. Nếu máy chủ dừng, nhóm chuyển sang ảnh và bản in đã kiểm.

**Khi hỏi sâu** · Thử ngắt mạng trên máy diễn tập trước buổi thi. Nói rõ thời điểm chuyển từ kết quả trực tiếp sang kết quả đã lưu.

**Mở** · [docs/qa/v6/LOCAL_VS_PUBLIC.md](../../docs/qa/v6/LOCAL_VS_PUBLIC.md) · Khi mất Internet

**Tránh** · Hứa trang ngoại tuyến có thể tính phương án mới.

<a id="q38"></a>

### 38 · Nói không lưu CV có nghĩa không có dữ liệu cá nhân?

*Triển khai*

**Nói trong 15–30 giây**  
Không. Văn bản trích xuất có thể chứa thông tin nhạy cảm, hồ sơ có thể được lưu theo thao tác. Chỉ dùng dữ liệu mẫu khi trình diễn. Bản công khai không có chức năng tải CV.

**Khi hỏi sâu** · Không yêu cầu nhập tên, địa chỉ hay số điện thoại vào ô mô tả. Máy chủ và hạ tầng có thể xử lý nội dung yêu cầu.

**Mở** · [docs/qa/v6/LOCAL_VS_PUBLIC.md](../../docs/qa/v6/LOCAL_VS_PUBLIC.md) · Phạm vi sử dụng

**Tránh** · Hứa không có dấu vết trên mọi lớp hạ tầng.

<a id="q39"></a>

### 39 · Kiểm thử đã chứng minh hệ thống an toàn tuyệt đối chưa?

*Triển khai · Rủi ro cao*

**Nói trong 15–30 giây**  
Chưa. Kiểm tra cục bộ chỉ bao phủ cấu hình và ca đã chạy. Trước triển khai cần rà quyền, nhật ký, giới hạn tần suất và quy trình sự cố thực tế. Đánh giá lại mỗi khi thay phiên bản hoặc môi trường.

**Khi hỏi sâu** · Phạm vi kiểm phụ thuộc của API mẫu khác bản Windows. Đọc cả cảnh báo và phần chưa kiểm trước khi nói về mức an toàn.

**Mở** · [docs/qa/v6/PRODUCTION_TESTS.md](../../docs/qa/v6/PRODUCTION_TESTS.md) · Thời gian và giới hạn

**Tránh** · Suy từ số bài kiểm đạt ra chứng nhận bảo mật.

<a id="q40"></a>

### 40 · Bốn sinh viên đã tự viết những gì?

*Sinh viên và AI*

**Nói trong 15–30 giây**  
Một thành viên phụ trách toàn bộ phần mềm với AI coding agent. Chưa đủ bằng chứng để gán công việc cụ thể cho ba bạn khác. Mỗi người cần tự xác nhận phần đã làm kèm sản phẩm hoặc biên bản.

**Khi hỏi sâu** · Đội có bốn sinh viên năm hai, một học AI và ba học CNTT. Phân công dự kiến cần tách khỏi công việc đã hoàn tất.

**Mở** · [docs/competition/DOI_VA_AI.md](../../docs/competition/DOI_VA_AI.md) · Thành viên và phạm vi công việc

**Tránh** · Tự gán ai là trưởng nhóm hoặc đồng tác giả mã.

<a id="q41"></a>

### 41 · AI coding agent làm những gì?

*Sinh viên và AI*

**Nói trong 15–30 giây**  
Công cụ hỗ trợ đọc mã, lập trình, sửa lỗi, thiết kế và chạy kiểm thử, phân tích mô phỏng, soạn tài liệu. Đội cần tự kiểm lại và giải thích quyết định trước hội đồng. Không có cơ sở để nêu tỷ lệ dòng mã do AI viết.

**Khi hỏi sâu** · Tách AI hỗ trợ phát triển khỏi MiniLM hoặc LSA trong sản phẩm. Chỉ rõ tệp, phần đã tự đọc, điều đã sửa và phần chưa kiểm.

**Mở** · [docs/competition/DOI_VA_AI.md](../../docs/competition/DOI_VA_AI.md) · Tuyên bố AI

**Tránh** · Gọi AI chỉ là công cụ sửa chính tả.

<a id="q42"></a>

### 42 · Làm sao biết người phụ trách hiểu mã?

*Sinh viên và AI*

**Nói trong 15–30 giây**  
Yêu cầu tự dự đoán một ca, đổi đầu vào, chỉ hàm tính rồi đối chiếu sai lệch. Đây là bài kiểm tra đề xuất, chưa có biên bản thành viên thực hiện. Có thể bắt đầu bằng bài dời xe thêm chín phút.

**Khi hỏi sâu** · Dự đoán 21 giờ 55 cộng chín phút vẫn sớm hơn lúc đến trạm một phút. Sau đó đổi sang mười phút và nhận xét biên vừa kịp.

**Mở** · [docs/competition/DOI_VA_AI.md](../../docs/competition/DOI_VA_AI.md) · Phân công đề xuất

**Tránh** · Nói đã tự chạy khi mới xem ảnh.

<a id="q43"></a>

### 43 · Doanh nghiệp nào đã cam kết hợp tác?

*Vận hành · Phải hiểu kỹ*

**Nói trong 15–30 giây**  
Chưa có doanh nghiệp nào được xác nhận cam kết với TerraWing. Thông báo tuyển chỉ cung cấp bối cảnh. Nhóm đề xuất xin xác minh một vị trí, hai ca và cả chiều về trước khi thử.

**Khi hỏi sâu** · Xác nhận thông tin một tin tuyển khác với cam kết nhận người, chia sẻ dữ liệu hoặc chi trả chi phí xe. Cần ghi riêng từng phạm vi.

**Mở** · [docs/qa/v5/REAL_WORLD_DEPLOYMENT.md](../../docs/qa/v5/REAL_WORLD_DEPLOYMENT.md) · Một doanh nghiệp · tuần 5–6

**Tránh** · Đặt tên đơn vị đăng tin vào danh sách đối tác.

<a id="q44"></a>

### 44 · Ai cập nhật khi hết chỉ tiêu?

*Vận hành*

**Nói trong 15–30 giây**  
Đề xuất doanh nghiệp chịu trách nhiệm tin tuyển, trường xác nhận khóa, nhà xe xác nhận lịch. Người vận hành đối chiếu ngày hiệu lực và ẩn nội dung chưa được xác nhận lại. Mỗi thay đổi cần lưu ngày và phiên bản.

**Khi hỏi sâu** · Đối chiếu chỗ và lịch trước buổi tư vấn. Tin tuyển cần rà khi hết hạn và khi có thông báo rút. Chưa xác nhận thì tạm ẩn.

**Mở** · [docs/qa/v5/REAL_WORLD_DEPLOYMENT.md](../../docs/qa/v5/REAL_WORLD_DEPLOYMENT.md) · Quy trình nguồn

**Tránh** · Giả định hệ thống tự đồng bộ chỗ trống.

<a id="q45"></a>

### 45 · Duyệt tài khoản có xác thực mọi tin không?

*Vận hành*

**Nói trong 15–30 giây**  
Chưa. Mã tách trạng thái tổ chức và tin tự khai. Cần đối chiếu từng tin với đầu mối chính thức, đặc biệt mọi khoản thu. Duyệt đầu mối không bảo đảm từng nội dung còn đúng hạn.

**Khi hỏi sâu** · Kiểm người nhận hồ sơ, hạn, điều kiện và đầu mối xác nhận. Nếu có yêu cầu chuyển tiền, tạm ngừng giới thiệu để xác minh.

**Mở** · [backend/listings.py](../../backend/listings.py) · serialize · verified và organization_verified

**Tránh** · Gọi mọi tin trong tài khoản đã duyệt là chính thức.

<a id="q46"></a>

### 46 · Ai trả chi phí duy trì?

*Vận hành*

**Nói trong 15–30 giây**  
Chưa có cam kết tài trợ. Dự toán dùng giả định. Phải thống nhất đơn vị chi cho hạ tầng, nhân công kiểm tin, hỗ trợ và xử lý sự cố trước khi mở rộng. Duy trì lâu dài cần thỏa thuận khác với chi phí làm bản mẫu.

**Khi hỏi sâu** · Tách công sức đóng góp của sinh viên khỏi hóa đơn tiền mặt. Cả hai đều liên quan khi bàn về thay người vận hành.

**Mở** · [docs/qa/v5/REAL_WORLD_DEPLOYMENT.md](../../docs/qa/v5/REAL_WORLD_DEPLOYMENT.md) · Dự toán sáu tuần

**Tránh** · Gọi dịch vụ đang dùng thử là miễn phí vĩnh viễn.

<a id="q47"></a>

### 47 · Quỹ 200 triệu đã gồm chi phí xe chạy muộn chưa?

*Vận hành · Rủi ro cao*

**Nói trong 15–30 giây**  
Chưa. Thí nghiệm giả định dời lịch không tăng chi phí. Cần báo giá tài xế, nhiên liệu và chuyến nối trước khi kết luận tiết kiệm. Quỹ này chỉ chi phần hỗ trợ học phí và vé học.

**Khi hỏi sâu** · Nếu phải chạy thêm một xe, so tổng chi phí mới trên số suất tăng thêm. Ghi cả người bị ảnh hưởng ở giờ cũ.

**Mở** · [docs/qa/v5/OPTIMIZATION_MODEL.md](../../docs/qa/v5/OPTIMIZATION_MODEL.md) · §1 · Chi phí gói

**Tránh** · Gọi 200 triệu đồng là toàn bộ kinh phí dự án.

<a id="q48"></a>

### 48 · Một người phát triển có đủ phục vụ toàn tỉnh?

*Vận hành*

**Nói trong 15–30 giây**  
Chưa có bằng chứng. Nên thử một khu vực, đo số yêu cầu hỗ trợ, thời gian cập nhật và chi phí trên mỗi hồ sơ trước khi tăng địa bàn. Cần có người thay thế và kịch bản bàn giao.

**Khi hỏi sâu** · Ước lượng giờ kiểm chứng từng nguồn và số yêu cầu tồn. Trì hoãn thêm địa bàn nếu khâu cập nhật đang quá tải.

**Mở** · [docs/qa/v5/REAL_WORLD_DEPLOYMENT.md](../../docs/qa/v5/REAL_WORLD_DEPLOYMENT.md) · Nhiều khu vực

**Tránh** · Dùng khả năng mở trang web để suy ra năng lực phục vụ.

<a id="q49"></a>

### 49 · Chỉ số nào quyết định tiếp tục?

*Vận hành*

**Nói trong 15–30 giây**  
Chốt trước tỷ lệ tin còn hiệu lực, dự phỏng vấn, nhận việc, duy trì việc và chi phí. Theo dõi sai lệch theo nhóm, dừng khi dữ liệu sai gây rủi ro. Đội chưa có kết quả thực địa để quyết định mở rộng.

**Khi hỏi sâu** · Một trường hợp báo đi được nhưng thực tế không có xe về là lý do đề xuất tạm dừng và rà trước buổi mới.

**Mở** · [docs/qa/v5/REAL_WORLD_DEPLOYMENT.md](../../docs/qa/v5/REAL_WORLD_DEPLOYMENT.md) · Cách vận hành và đánh giá

**Tránh** · Đặt ngưỡng sau khi xem kết quả.

<a id="q50"></a>

### 50 · Nhóm đã khảo sát bao nhiêu người dân thật?

*Góc nhìn cư dân · Phải hiểu kỹ*

**Nói trong 15–30 giây**  
Hiện chưa có phiếu cư dân nào được xác minh, nên số có thể báo là 0. Phiếu trắng chỉ là công cụ. Cần xin đồng ý, ghi cách tuyển và báo cả ý kiến bất lợi. Con số 20 người mới là quy mô đề xuất.

**Khi hỏi sâu** · Báo riêng số được mời, số đồng ý và số hoàn tất đủ hai lượt. Hồ sơ D, H và dữ liệu phân bổ đều là giả định.

**Mở** · [docs/field/README.md](../../docs/field/README.md) · Biểu mẫu và trạng thái thu thập

**Tránh** · Cộng hồ sơ mô phỏng vào số người đã hỏi.

<a id="q51"></a>

### 51 · Tôi lớn tuổi, không có CV, dùng thế nào?

*Góc nhìn cư dân*

**Nói trong 15–30 giây**  
Có thể nhập nghề bằng lời, xác nhận kỹ năng và bật chữ lớn. Đề xuất hỗ trợ trực tiếp. Chưa đo khả năng tự hoàn thành của người lớn tuổi. Nếu cần, có thể dùng bản in có người hướng dẫn.

**Khi hỏi sâu** · Khi thử nên ghi người dùng đọc đúng giờ về hay không, có cần ai chỉ bước và có tự tìm lại nguồn được không.

**Mở** · [docs/qa/v5/REAL_WORLD_DEPLOYMENT.md](../../docs/qa/v5/REAL_WORLD_DEPLOYMENT.md) · Một điểm · tuần 1–2

**Tránh** · Khẳng định mọi nhóm tuổi đều đã dùng thành công.

<a id="q52"></a>

### 52 · Tôi không hề biết kỹ năng được gợi ý thì sao?

*Góc nhìn cư dân*

**Nói trong 15–30 giây**  
Chọn từ chối để bỏ gợi ý trong lượt tính. Để trống vẫn có thể ảnh hưởng điểm chuyển đổi. Đổi mô tả cần xem lại. Nếu có nghi ngờ, hãy kiểm từng kỹ năng trước khi tính.

**Khi hỏi sâu** · Gợi ý theo luật còn giữ có thể ảnh hưởng thứ hạng. Gợi ý chỉ từ MiniLM cần xác nhận trước. Hãy thử từ chối rồi đối chiếu.

**Mở** · [docs/qa/v5/AI_EVALUATION.md](../../docs/qa/v5/AI_EVALUATION.md) · §2 · Luồng gợi ý

**Tránh** · Đồng nhất suy luận nghề với bằng cấp đã xác minh.

<a id="q53"></a>

### 53 · Lương mới cao hơn thì chắc có lợi?

*Góc nhìn cư dân*

**Nói trong 15–30 giây**  
Với vé 12.000 đồng và 44 lượt mỗi tháng, chi đi làm là 528.000 đồng. Tăng lương 500.000 đồng vẫn giảm 28.000 đồng so với mức cũ đã trừ đi lại. Cần kiểm thêm tiền sinh hoạt và khoản mất khi học.

**Khi hỏi sâu** · Công thức dùng 22 ca, mỗi ca hai lượt. Mức cũ phải là số sau chi phí đi làm cũ để phép so sánh nhất quán.

**Mở** · [docs/qa/v5/SHIFTWAY_VALIDATION.md](../../docs/qa/v5/SHIFTWAY_VALIDATION.md) · §2 · Chênh lệch tháng

**Tránh** · Trừ vé cũ hai lần hoặc quên chiều về.

<a id="q54"></a>

### 54 · Chưa biết lương, sao tính được tháng hoàn vốn?

*Góc nhìn cư dân*

**Nói trong 15–30 giây**  
Chưa thể tính. Khi có số liệu, chia chi phí chuyển nghề còn lại cho chênh lệch dương hằng tháng, làm tròn lên. Chênh lệch không dương thì không có dòng tăng để bù. Hãy để trống mức mới thay vì nhập số không.

**Khi hỏi sâu** · Tháng hoàn vốn tính từ sau học khi có dòng thu nhập tăng. Chi phí cần bù gồm cả khoản giảm thu nhập trong kỳ học.

**Mở** · [docs/qa/v5/SHIFTWAY_VALIDATION.md](../../docs/qa/v5/SHIFTWAY_VALIDATION.md) · §2 · Hoàn vốn

**Tránh** · Hứa ngày lấy lại tiền khi chưa có mức lương.

<a id="q55"></a>

### 55 · Tiền hỗ trợ dư có dùng trả tiền nhà được không?

*Góc nhìn cư dân*

**Nói trong 15–30 giây**  
Mô hình chặn hỗ trợ ở tổng chi phí chuyển nghề. Quy định chi thực tế phải hỏi nơi cấp. Cần kiểm cả thiếu hụt tiền trước và trong khi học. Ví dụ nếu tổng chi thấp hơn hỗ trợ thì chỉ tính phần cần bù.

**Khi hỏi sâu** · Trong ví dụ 13 tuần, hỗ trợ khai 9 triệu nhưng chi phí chỉ 7.936.000 đồng. Phần dư không được tính là thu nhập.

**Mở** · [docs/qa/v5/SHIFTWAY_VALIDATION.md](../../docs/qa/v5/SHIFTWAY_VALIDATION.md) · §2 · Hỗ trợ 9 triệu

**Tránh** · Giải thích công thức như quy định của nhà tài trợ.

<a id="q56"></a>

### 56 · Có Passport thì được lên xe hay đi làm ngay?

*Góc nhìn cư dân*

**Nói trong 15–30 giây**  
Đây là bản kế hoạch tham khảo. Cần xác nhận chỗ học, vé xe, điều kiện tuyển và khoản hỗ trợ với từng đơn vị trước khi nghỉ việc hoặc đóng tiền. Bản in giúp mang các câu hỏi đó đến đúng nơi.

**Khi hỏi sâu** · Trước khi in, rà lại giả định về giờ và thu nhập. Khi lịch thay đổi, tính lại và ghi ngày để phân biệt hai bản.

**Mở** · [docs/qa/v6/LOCAL_VS_PUBLIC.md](../../docs/qa/v6/LOCAL_VS_PUBLIC.md) · ShiftWay, thu nhập, Passport

**Tránh** · Gọi bản kế hoạch là vé, giấy giới thiệu hay chứng chỉ.

<a id="q57"></a>

### 57 · Nếu bỏ AI, TerraWing còn giá trị gì?

*Đóng góp và cấp thiết · Phải hiểu kỹ*

**Nói trong 15–30 giây**  
Vẫn có thể chọn nghề bằng tay, đối chiếu yêu cầu, tính chi phí chuyển nghề, kiểm giờ đi về và phân bổ nguồn lực theo lịch. Phần bị mất là hỗ trợ tìm nghề qua ngữ nghĩa, nhất là khi người dùng diễn đạt khác danh mục.

**Khi hỏi sâu** · Tự chọn J01 rồi đổi giờ xe về. Phép kiểm thời gian dựa trên lịch và số phút đi bộ, độc lập với điểm ngữ nghĩa.

**Mở** · [docs/qa/v6/LOCAL_VS_PUBLIC.md](../../docs/qa/v6/LOCAL_VS_PUBLIC.md) · Bảng chức năng

**Tránh** · Nói đã đo kết quả tốt ngang nhau khi tắt AI.

<a id="q58"></a>

### 58 · Ai sẽ duy trì nền tảng sau cuộc thi?

*Đóng góp và cấp thiết · Phải hiểu kỹ*

**Nói trong 15–30 giây**  
Hiện một thành viên phụ trách phần mềm. Chưa có đơn vị cam kết vận hành lâu dài. Nhóm đề xuất một đầu mối kỹ thuật và đầu mối nghiệp vụ tại mỗi nơi xác nhận tin, lớp và lịch. Chưa có người nhận trách nhiệm thì giữ bản trình diễn.

**Khi hỏi sâu** · Cần bàn giao cấu hình, lịch sao lưu, quyền cập nhật và cách tạm dừng khi nguồn mất hiệu lực. Cùng chốt nguồn chi trước khi mở điểm.

**Mở** · [docs/qa/v5/REAL_WORLD_DEPLOYMENT.md](../../docs/qa/v5/REAL_WORLD_DEPLOYMENT.md) · Mở đầu và cách vận hành

**Tránh** · Hứa trường sẽ nhận vận hành khi chưa có văn bản.

<a id="q59"></a>

### 59 · Nếu AI viết phần lớn mã, đóng góp trí tuệ của đội ở đâu?

*Đóng góp và cấp thiết · Phải hiểu kỹ*

**Nói trong 15–30 giây**  
Một thành viên phụ trách phần mềm với AI hỗ trợ sâu. Điều nhóm có thể bảo vệ là cách nối kỹ năng, tiền và chuyến về sau ca trong một bài toán. Muốn nhận công cho từng quyết định, chúng em phải chỉ được phần mình làm và tự kiểm.

**Khi hỏi sâu** · Ví dụ, giải thích vì sao phải kiểm cả chiều về và tự tính ca lỡ xe. Hiện chưa đủ xác nhận phần việc từng người hoặc tỷ lệ mã do AI viết.

**Mở** · [docs/competition/DOI_VA_AI.md](../../docs/competition/DOI_VA_AI.md) · Tuyên bố AI và biểu ghi xác nhận

**Tránh** · Tự nhận mọi ý tưởng, gán tỷ lệ mã hoặc che giấu AI.

<a id="q60"></a>

### 60 · Sáng tạo kỹ thuật nằm ở đâu nếu thuật toán đã có sẵn?

*Đóng góp và cấp thiết*

**Nói trong 15–30 giây**  
Điểm nhóm muốn kiểm chứng là nối một nghề cụ thể với lớp bù, dòng tiền, giờ xe hai chiều và việc chia chỗ hữu hạn. Có thể thay đúng một giả định rồi nhìn thay đổi ở cá nhân và ở nhóm.

**Khi hỏi sâu** · So người đủ kỹ năng nhưng thiếu chiều về với người đi được nhưng hết ghế. Hai rào cản đòi hỏi hai quyết định khác nhau.

**Mở** · [docs/qa/v5/COMPETITOR_RESEARCH.md](../../docs/qa/v5/COMPETITOR_RESEARCH.md) · Đóng góp có thể bảo vệ

**Tránh** · Nhận đã phát minh MiniLM hay bộ giải CP-SAT.

<a id="q61"></a>

### 61 · Vì sao chọn Lộc An – Bình Sơn để đề xuất thử trước?

*Đóng góp và cấp thiết*

**Nói trong 15–30 giây**  
Nguồn địa phương đã nêu vấn đề việc làm khi người dân chuyển nơi ở. Một điểm thử giúp đối soát từng tuyến, từng lớp và cách dùng với chi phí có thể theo dõi. Đây là đề xuất cần xin phép và xác minh nhu cầu hiện tại.

**Khi hỏi sâu** · Hỏi cả trường hợp không muốn đổi nghề hoặc tự đi được. Nếu không có nhu cầu thì phải xem lại địa điểm thí điểm.

**Mở** · [docs/competition/NGUON.md](../../docs/competition/NGUON.md) · Nguồn 1 và kiểm soát địa lý

**Tránh** · Nói khu này có tỷ lệ thất nghiệp cao nhất.

<a id="q62"></a>

### 62 · Nếu nghề cách nhà 15 km, điểm khoảng cách là bao nhiêu?

*Kiểm chứng AI*

**Nói trong 15–30 giây**  
Với trọng số mặc định, phần khoảng cách là 6 chia cho một cộng số kilômét chia 15. Ở 15 km, kết quả là 3 điểm. Đây là khoảng cách tính từ hai mốc mẫu, chưa trả lời câu hỏi có xe hay không.

**Khi hỏi sâu** · Khi thiếu khu vực, mô hình cũng dùng nửa trọng số. Cùng ba điểm có thể xuất phát từ hai lý do rất khác nhau.

**Mở** · [docs/qa/v5/AI_EVALUATION.md](../../docs/qa/v5/AI_EVALUATION.md) · §2 · Bảng trọng số

**Tránh** · Đổi thẳng khoảng cách thành phút chạy xe.

<a id="q63"></a>

### 63 · Có thể tính lại một điểm ghép nghề bằng tay không?

*Kiểm chứng AI*

**Nói trong 15–30 giây**  
Có. D10 trên máy khớp một phần tư yêu cầu bắt buộc và ưu tiên, được 9,5 và 2 điểm. Ngữ nghĩa góp gần 14,38 điểm, năm mục cuối góp 13, chuyển đổi bằng 0. Cộng lại rồi làm tròn được 38,9.

**Khi hỏi sâu** · Cosin của lần đo MiniLM là 0,71894. Với LSA ở lần thử V5, cùng nghề J01 đạt 36,2. Đây là nghề được chọn để xem.

**Mở** · [docs/qa/v5/AI_EVALUATION.md](../../docs/qa/v5/AI_EVALUATION.md) · §2 · D10 và J01

**Tránh** · Làm tròn từng mục quá sớm hoặc gọi J01 là hạng nhất.

<a id="q64"></a>

### 64 · Gõ sai tên kỹ năng có được nhận ra không?

*Kiểm chứng AI*

**Nói trong 15–30 giây**  
Từ điển có thể nhận bí danh đã biết như “Exel” cho Excel. Với “Exxcell” ở D05, cả hai bản thử không có điểm dương. Nên hiển thị lại kỹ năng đã nhận và để người dùng chủ động sửa hoặc chọn từ danh mục.

**Khi hỏi sâu** · So D03 và D04 để kiểm tên chuẩn với bí danh rồi thử D05 ngoài từ điển. Giữ các trường còn lại cố định khi làm ví dụ mới.

**Mở** · [docs/qa/v5/AI_EVALUATION.md](../../docs/qa/v5/AI_EVALUATION.md) · §3 · D03 đến D05

**Tránh** · Hứa mô hình tự hiểu mọi lỗi gõ và tiếng địa phương.

<a id="q65"></a>

### 65 · Vì sao cụm gần nghĩa chưa chắc được đề xuất?

*Kiểm chứng AI*

**Nói trong 15–30 giây**  
Trên máy có MiniLM, gợi ý cần độ tương đồng cao nhất ít nhất 0,76 và cách lựa chọn thứ hai ít nhất 0,08. Nếu hai nghĩa quá sát nhau, hệ thống có thể bỏ qua để người dùng xác nhận bằng cách khác.

**Khi hỏi sâu** · Ví dụ 0,82 và 0,80 chỉ lệch 0,02. Đây là ví dụ tính ngưỡng, chưa có hiệu chỉnh từ người thật.

**Mở** · [docs/qa/v5/AI_EVALUATION.md](../../docs/qa/v5/AI_EVALUATION.md) · §2 · Ngưỡng gợi ý

**Tránh** · Đọc 0,76 thành xác suất đúng 76%.

<a id="q66"></a>

### 66 · Lộ trình đề xuất có luôn là cách học rẻ nhất?

*Kiểm chứng AI*

**Nói trong 15–30 giây**  
Không. Người dùng có thể chọn mục tiêu khác như ưu tiên thời gian. Hệ thống còn xét điều kiện trước, chứng chỉ và lớp còn chỗ. Nếu dừng khi vẫn còn nhánh tìm kiếm, chưa đủ căn cứ gọi lộ trình rẻ nhất.

**Khi hỏi sâu** · Sau 3.000 tập khóa đã xét, kiểm cờ truncated. Một lộ trình phủ đủ kỹ năng vẫn cần kiểm khả năng đóng tiền và giờ xe.

**Mở** · [docs/qa/v5/AI_EVALUATION.md](../../docs/qa/v5/AI_EVALUATION.md) · §2 · Đường học

**Tránh** · Dùng trạng thái tối ưu của chia suất để bảo chứng đường học.

<a id="q67"></a>

### 67 · Hai nghề đúng trong ba đề xuất đầu được tính thế nào?

*Kiểm chứng AI*

**Nói trong 15–30 giây**  
Giả sử chuyên gia đã xác định năm nghề liên quan, hai trong ba nghề đầu là phù hợp. Độ chính xác trong ba hạng đầu là hai phần ba. Độ bao phủ trong ba hạng đầu là hai phần năm. Đây chỉ là ví dụ cách tính.

**Khi hỏi sâu** · Chốt tiêu chí liên quan trước khi xem kết quả. Nếu không có nghề liên quan, mẫu số của độ bao phủ bằng không, phải báo số hồ sơ dùng được.

**Mở** · [docs/qa/v5/AI_EVALUATION.md](../../docs/qa/v5/AI_EVALUATION.md) · §5 · Precision@3 và Recall@3

**Tránh** · Gán hai tỷ lệ minh họa cho kết quả của đội.

<a id="q68"></a>

### 68 · Từ 49 lên 79,9 điểm chứng minh người dùng đã giỏi hơn chưa?

*Kiểm chứng AI*

**Nói trong 15–30 giây**  
Chưa. Trong bản trình diễn dùng LSA, thử bổ sung kỹ năng làm điểm của nghề J01 tăng từ 49 lên 79,9. Đây là phản ứng khi thay đầu vào. Muốn xác nhận năng lực cần bằng chứng thực hành hoặc chứng chỉ phù hợp.

**Khi hỏi sâu** · Giữ nguyên nghề đang xem, mở phần khớp và thiếu trước, sau đó thay kỹ năng rồi so. Nói rõ đây là hai trạng thái của hồ sơ mẫu.

**Mở** · [docs/qa/v6/PRODUCTION_TESTS.md](../../docs/qa/v6/PRODUCTION_TESTS.md) · Trình duyệt sạch · J01

**Tránh** · Đọc hiệu điểm là mức tiến bộ sau đào tạo.

<a id="q69"></a>

### 69 · Tại sao thêm một suất luôn được ưu tiên hơn tiết kiệm chi phí?

*Đọc thí nghiệm*

**Nói trong 15–30 giây**  
Gọi B là quỹ tính bằng đồng. Mỗi suất tăng phần thưởng thêm B cộng một, trong khi chênh lệch tổng chi giữa hai phương án khả thi không vượt B. Vì thế thêm một suất vẫn cải thiện mục tiêu ít nhất một đơn vị.

**Khi hỏi sâu** · Khi số người bằng nhau, phương án ít tốn hơn thắng. Đây là lựa chọn chính sách có thể tranh luận, nhất là với các gói lớn.

**Mở** · [docs/qa/v5/OPTIMIZATION_MODEL.md](../../docs/qa/v5/OPTIMIZATION_MODEL.md) · §1 · Hệ số B + 1

**Tránh** · Nói bộ giải tự phát hiện ưu tiên đạo đức.

<a id="q70"></a>

### 70 · Cho ví dụ cụ thể khi chọn gói rẻ trước bị thiệt?

*Đọc thí nghiệm*

**Nói trong 15–30 giây**  
Giả sử hai chuyến đều có một ghế. Hồ sơ rẻ nhất dùng cả hai. Hai hồ sơ còn lại mỗi người chỉ cần một chuyến trong hai chuyến đó và quỹ đủ cấp cả hai. Chọn rẻ trước lấy một suất, chọn cặp kia được hai.

**Khi hỏi sâu** · Vẽ hai cột ghế dùng chung, đánh dấu từng hồ sơ. Các chặng còn lại dùng xe riêng. Bài dựng dùng để thử logic phân bổ.

**Mở** · [docs/qa/v5/OPTIMIZATION_MODEL.md](../../docs/qa/v5/OPTIMIZATION_MODEL.md) · §1 · Tự kiểm phản ví dụ

**Tránh** · Trình bày phản ví dụ dựng tay như kết quả của 510 cặp.

<a id="q71"></a>

### 71 · Tại sao chạy 30 lượt thay vì chọn một lần đẹp nhất?

*Đọc thí nghiệm*

**Nói trong 15–30 giây**  
Mỗi số khởi tạo sinh một bộ hồ sơ giả định. Dùng liên tiếp 30 số và cùng đầu vào cho các cách so giúp thấy độ dao động và tránh chỉ chọn lần thuận lợi. Ba mươi lượt vẫn chỉ phản ánh mô hình sinh đó.

**Khi hỏi sâu** · Ba quy mô dùng phần đầu của cùng danh sách. Không gộp thành 90 mẫu độc lập để làm khoảng ước lượng hẹp hơn.

**Mở** · [docs/qa/v5/EXPERIMENT_RESULTS.md](../../docs/qa/v5/EXPERIMENT_RESULTS.md) · Thiết kế · 5001–5030

**Tránh** · Gọi 30 lượt là 30 điểm khảo sát.

<a id="q72"></a>

### 72 · Khoảng 95% trong bảng có áp dụng cho cư dân Đồng Nai không?

*Đọc thí nghiệm*

**Nói trong 15–30 giây**  
Không. Nhóm lấy hiệu hai lịch trong từng bộ dữ liệu, tính trung bình và độ dao động của 30 hiệu đó. Khoảng ước lượng mô tả độ dao động do sinh mẫu trong mô hình, chưa bao gồm sai lệch của giả định ngoài đời.

**Khi hỏi sâu** · Sai số chuẩn được ước lượng bằng độ lệch chuẩn mẫu của hiệu chia căn 30. Nếu giả định xe sai, tăng số lượt vẫn không sửa được lỗi đó.

**Mở** · [docs/qa/v5/EXPERIMENT_RESULTS.md](../../docs/qa/v5/EXPERIMENT_RESULTS.md) · Chênh lệch ghép cặp

**Tránh** · Khẳng định 95% người dân sẽ nhận kết quả trong khoảng.

<a id="q73"></a>

### 73 · Vì sao trên web là 524 suất còn bảng nghiên cứu là 523,37?

*Đọc thí nghiệm*

**Nói trong 15–30 giây**  
Lượt kiểm V6 trên 1.000 hồ sơ mô phỏng đa ngành ghi 524 suất và chi 998 triệu đồng. Số 523,37 là trung bình 30 lượt nghiên cứu V5 ở mức nhu cầu gốc. Phải đọc kèm cấu hình và số lần chạy.

**Khi hỏi sâu** · Đối chiếu mục 2 trong SENSITIVITY_ANALYSIS.md. Không mặc định lượt web chính là một trong các lượt nghiên cứu nếu chưa khớp đầu vào.

**Mở** · [docs/qa/v6/PRODUCTION_TESTS.md](../../docs/qa/v6/PRODUCTION_TESTS.md) · Trình duyệt sạch · Mô phỏng đa ngành

**Tránh** · Làm tròn 523,37 thành 524 để giải thích.

<a id="q74"></a>

### 74 · Tăng ngân sách thêm 30% có đáng làm ngay không?

*Đọc thí nghiệm*

**Nói trong 15–30 giây**  
Trong lịch phối hợp, tăng quỹ từ 200 lên 260 triệu đồng vẫn chỉ đạt 150 suất vì đã kín chuyến về chung. Giảm quỹ còn 140 triệu thì trung bình còn 126,27 suất. Nên xác định giới hạn nào đang thực sự cản trước khi chi.

**Khi hỏi sâu** · Giữ giờ lớp, xe và số ghế không đổi khi so quỹ. Nếu tăng cả số ghế, cần một thí nghiệm khác để đánh giá tác động kết hợp.

**Mở** · [docs/qa/v5/SENSITIVITY_ANALYSIS.md](../../docs/qa/v5/SENSITIVITY_ANALYSIS.md) · §1 · Quỹ 140 và 260 triệu

**Tránh** · Nội suy số suất theo tỷ lệ tăng tiền.

<a id="q75"></a>

### 75 · Nhiều người có lịch phù hợp hơn sao số suất không tăng?

*Đọc thí nghiệm*

**Nói trong 15–30 giây**  
Khi xe về dời 60 phút thay vì 30, lớp vẫn dời 30 phút, số đạt đầu vào và có lịch tăng từ 351,70 lên 401,80 trung bình. Cuối cùng cả hai cấu hình vẫn tranh cùng 150 ghế trên chuyến về.

**Khi hỏi sâu** · Tách số hồ sơ qua điều kiện cá nhân khỏi số nhận đủ nguồn lực. Dù tổng không đổi, vẫn nên kiểm danh sách ai được chọn.

**Mở** · [docs/qa/v5/SENSITIVITY_ANALYSIS.md](../../docs/qa/v5/SENSITIVITY_ANALYSIS.md) · §1 · Dời xe 60 phút

**Tránh** · Nói 50,1 người được cấp thêm suất.

<a id="q76"></a>

### 76 · Ở bài nhiều ngành, lớp rẻ nhưng dài có được ưu tiên không?

*Đọc thí nghiệm*

**Nói trong 15–30 giây**  
Sau khi chứng minh số suất tối đa, mô hình cố định số đó, ưu tiên giảm tổng học phí trước rồi mới giảm số tuần học cộng dồn. Một lộ trình dài hơn vẫn có thể được chọn nếu giúp tiết kiệm học phí.

**Khi hỏi sâu** · Học phí tính theo đơn vị 10.000 đồng. Hai lớp có thể diễn ra song song, nên cộng số tuần từng lớp có thể khác số tuần trên lịch.

**Mở** · [docs/qa/v5/OPTIMIZATION_MODEL.md](../../docs/qa/v5/OPTIMIZATION_MODEL.md) · §2 · Hai pha

**Tránh** · Gọi kết quả là thời gian ngắn nhất để đi làm.

<a id="q77"></a>

### 77 · Có xe muộn hơn thì chắc chắn về được chứ?

*Giao thông*

**Nói trong 15–30 giây**  
Chưa chắc. Tan ca lúc 22 giờ, đi bộ năm phút, mô hình cho chờ tối đa 90 phút. Xe 23 giờ 35 vừa đạt. Xe 23 giờ 36 vượt một phút nên bị loại, dù vẫn có chuyến chạy.

**Khi hỏi sâu** · Thử hai thời điểm sát biên để kiểm đơn vị phút. Đây là ngưỡng của mô hình, cần hỏi nhu cầu chờ tối đa của từng người.

**Mở** · [docs/qa/v5/SHIFTWAY_VALIDATION.md](../../docs/qa/v5/SHIFTWAY_VALIDATION.md) · §1 · Biên chờ

**Tránh** · Nói xe bị loại tức là nhà xe đã hủy chuyến.

<a id="q78"></a>

### 78 · Đã đủ kỹ năng thì vì sao vẫn cần kiểm xe?

*Giao thông*

**Nói trong 15–30 giây**  
Khi đặt số tuần học bằng không, mô hình bỏ lượt xe đi học, ghế học và học phí. Ca làm vẫn cần cả chiều đi lẫn chiều về. Một người có thể đi làm với quỹ học bằng không nhưng vẫn lỡ chuyến cuối.

**Khi hỏi sâu** · Xác nhận cả chứng chỉ và điều kiện đầu vào trước khi bỏ học. Kiểm từng chuyến đi làm khi đặt số tuần về không.

**Mở** · [docs/qa/v5/SHIFTWAY_VALIDATION.md](../../docs/qa/v5/SHIFTWAY_VALIDATION.md) · §1 · Không học

**Tránh** · Coi không học là đương nhiên được nhận việc.

<a id="q79"></a>

### 79 · Có thể dùng sơ đồ để chỉ đường đến điểm đón không?

*Giao thông*

**Nói trong 15–30 giây**  
Không. ShiftWay vẽ sơ đồ minh họa bằng tọa độ đồ họa. Bản đồ khu vực có các mốc giả định riêng. Giờ xe đến từ lịch thử. Muốn hướng dẫn thật cần điểm công cộng và lối đi đã được nhà vận hành xác nhận.

**Khi hỏi sâu** · Kiểm nguồn, ngày và sai số của từng điểm. Đối soát lối vào nơi làm vì cổng thực tế có thể xa tâm khu vực.

**Mở** · [docs/competition/NGUON.md](../../docs/competition/NGUON.md) · Kiểm soát địa lý

**Tránh** · Dùng tọa độ mẫu như địa chỉ nhà hoặc vị trí GPS chính xác.

<a id="q80"></a>

### 80 · Cuối khóa còn tiền mà ban đầu vẫn không học được là sao?

*Tài chính hộ*

**Nói trong 15–30 giây**  
Ví dụ 13 tuần cần trả đầu kỳ 3.436.000 đồng trong khi dự phòng là 3 triệu. Thiếu ngay 436.000 đồng dù dự kiến cuối kỳ còn 1.064.000 đồng. Phải kiểm thời điểm cần trả trước khi kết luận hộ đủ tiền.

**Khi hỏi sâu** · Đầu kỳ gồm học phí 2,5 triệu và 78 lượt vé học giá 12.000 đồng. Mô hình giả định hỗ trợ nhận trước. Hỗ trợ về muộn cần lịch tiền riêng.

**Mở** · [docs/qa/v5/SHIFTWAY_VALIDATION.md](../../docs/qa/v5/SHIFTWAY_VALIDATION.md) · §2 · Ví dụ 13 tuần

**Tránh** · Dùng số dư cuối kỳ để bỏ qua thiếu hụt đầu kỳ.

<a id="q81"></a>

### 81 · Miễn học phí đã đủ gỡ trở ngại sinh kế chưa?

*Tài chính hộ*

**Nói trong 15–30 giây**  
Trong ví dụ 13 tuần, dù học phí bằng không vẫn có 936.000 đồng tiền xe và 4,5 triệu thu nhập bị giảm. Tổng chi phí chuyển nghề còn 5.436.000 đồng. Cần hỏi người học có giữ được việc cũ hay không.

**Khi hỏi sâu** · Tách chi phí nộp trực tiếp khỏi thu nhập mất đi. Đổi lịch học có thể giảm khoản thứ hai nhưng cần biết ca cũ của từng người.

**Mở** · [docs/qa/v5/SHIFTWAY_VALIDATION.md](../../docs/qa/v5/SHIFTWAY_VALIDATION.md) · §2 · Học miễn phí

**Tránh** · Nói gia đình phải nộp toàn bộ 5.436.000 đồng cho trường.

<a id="q82"></a>

### 82 · 3,06 triệu đồng mỗi tháng có phải số tiền để dành?

*Tài chính hộ*

**Nói trong 15–30 giây**  
Chưa phải. Ví dụ lương mới 9,5 triệu, trừ 44 lượt vé giá 10.000 đồng và thu nhập cũ đã trừ đi lại là 6 triệu, chênh lệch còn 3,06 triệu. Muốn tính phần để dành phải biết thêm chi phí sinh hoạt.

**Khi hỏi sâu** · Còn lại sau vé là 9,06 triệu. Đây là mức trước sinh hoạt. Đừng trộn với ví dụ dùng vé 12.000 đồng ở bài nghiên cứu.

**Mở** · [docs/qa/v6/LOCAL_VS_PUBLIC.md](../../docs/qa/v6/LOCAL_VS_PUBLIC.md) · Ví dụ vé 10.000 đồng

**Tránh** · Gọi mức tăng giả định là tiết kiệm được bảo đảm.

<a id="q83"></a>

### 83 · Hai mươi người có đủ để đại diện toàn tỉnh không?

*Khảo sát*

**Nói trong 15–30 giây**  
Không. Hai mươi người lớn tự nguyện tại một điểm là quy mô thử đề xuất để phát hiện lỗi sử dụng và cách hiểu sai. Mở rộng kết luận cần thiết kế lấy mẫu riêng theo địa bàn, điều kiện đi lại và nhóm nghề.

**Khi hỏi sâu** · Ghi cách mời và nhóm nào khó tiếp cận. Nếu chỉ mời người quen dùng điện thoại, kết quả dễ bỏ sót khó khăn của người cần hỗ trợ.

**Mở** · [docs/qa/v5/REAL_WORLD_DEPLOYMENT.md](../../docs/qa/v5/REAL_WORLD_DEPLOYMENT.md) · Một điểm · 20 người đề xuất

**Tránh** · Viết tỷ lệ của nhóm thuận tiện thành tỷ lệ dân số.

<a id="q84"></a>

### 84 · Người dân có sợ bị mất quyền lợi nếu từ chối không?

*Khảo sát*

**Nói trong 15–30 giây**  
Để giảm áp lực, kế hoạch tránh để người xét quyền lợi trực tiếp mời. Người tham gia được đọc hoặc nghe giải thích, bỏ câu, dừng hay yêu cầu hủy theo mã trước khi tổng hợp. Việc từ chối không ảnh hưởng cơ hội học hoặc việc làm.

**Khi hỏi sâu** · Tách đồng ý khảo sát khỏi thử phần mềm và theo dõi sau buổi. Nếu chưa có nơi cho phép và người phụ trách dữ liệu thì chưa thu phiếu.

**Mở** · [docs/field/README.md](../../docs/field/README.md) · Đồng ý tham gia

**Tránh** · Lấy im lặng làm đồng ý hoặc hứa có việc để đổi lấy câu trả lời.

<a id="q85"></a>

### 85 · Nếu người thử bỏ cuộc giữa hai lượt thì báo thế nào?

*Khảo sát*

**Nói trong 15–30 giây**  
Ghi nhận lượt thiếu, lý do nếu họ muốn cho biết và số cặp hoàn chỉnh. So thời gian theo cặp chỉ dùng người có đủ hai lượt. Báo riêng lượt hết giờ để khó khăn của người dùng không biến mất khỏi kết quả.

**Khi hỏi sâu** · Đối chiếu số bỏ cuộc theo thứ tự làm nhiệm vụ. Nếu nhiều người dừng ở cùng một bước, cần kiểm hướng dẫn và độ khó của bước đó.

**Mở** · [docs/field/protocol.md](../../docs/field/protocol.md) · Phân tích và mẫu biên bản

**Tránh** · Tự điền kết quả còn thiếu hoặc chỉ báo người làm tốt.

<a id="q86"></a>

### 86 · Làm sao hẹn kiểm lại sau 90 ngày nếu không lấy liên hệ?

*Khảo sát*

**Nói trong 15–30 giây**  
Phiếu khảo sát ngắn hiện không thu liên hệ. Theo dõi sau 30 hay 90 ngày là đề xuất riêng, cần xin đồng ý và thống nhất cách liên lạc, thời hạn giữ dữ liệu, người được truy cập. Chưa có quy trình đó thì không hẹn theo dõi.

**Khi hỏi sâu** · Kế hoạch phiếu ngắn nêu xóa bản gốc sau tối đa 30 ngày. Không tự kéo dài thời hạn hoặc ghép thông tin nhận diện từ nguồn khác.

**Mở** · [docs/field/README.md](../../docs/field/README.md) · Đồng ý và lưu dữ liệu

**Tránh** · Dùng dữ liệu liên hệ của trường để tìm lại người đã tham gia.

<a id="q87"></a>

### 87 · Đổi máy hoặc tải lại trang có lấy lại kế hoạch đang xem được không?

*Dữ liệu và hạ tầng*

**Nói trong 15–30 giây**  
Lựa chọn tạm được giữ trong bộ nhớ của trang. Khi tải lại, người dùng mất lựa chọn đó. Nếu muốn giữ kế hoạch minh họa, có thể in trước. Hồ sơ lưu có chủ đích ở bản cục bộ là luồng riêng.

**Khi hỏi sâu** · Trên máy dùng chung cần bỏ hồ sơ tạm, đăng xuất và nhận lại bản in. Không đồng nhất tùy chọn hiển thị đã lưu với hồ sơ nghề nghiệp.

**Mở** · [docs/qa/v5/SECURITY_REVIEW.md](../../docs/qa/v5/SECURITY_REVIEW.md) · Riêng tư P1

**Tránh** · Hứa đồng bộ tự động giữa các máy.

<a id="q88"></a>

### 88 · Doanh nghiệp có sửa được tin của đơn vị khác không?

*Dữ liệu và hạ tầng*

**Nói trong 15–30 giây**  
Bản cục bộ có kiểm vai trò và quyền sở hữu khi sửa tin. Nhóm có bài kiểm API trên dữ liệu thử. Bản công khai không mở tài khoản tổ chức. Trước vận hành vẫn cần rà quyền với từng vai trò thực.

**Khi hỏi sâu** · Đối chiếu hàm owned trong backend/listings.py và ca kiểm phân quyền. Tách quyền sửa nội dung khỏi quyền xác nhận độ tin cậy của tin.

**Mở** · [docs/qa/v5/SECURITY_REVIEW.md](../../docs/qa/v5/SECURITY_REVIEW.md) · Phân quyền và phiên

**Tránh** · Chỉ dựa vào việc giao diện ẩn nút sửa để kết luận an toàn.

<a id="q89"></a>

### 89 · Giới hạn 180 yêu cầu mỗi phút có cho biết phục vụ được bao nhiêu người không?

*Dữ liệu và hạ tầng*

**Nói trong 15–30 giây**  
Không. Đây là mức giới hạn yêu cầu POST theo tiến trình ở bản công khai. Một người có thể gửi nhiều yêu cầu và hệ thống có thể có nhiều tiến trình. Cần kiểm thử đồng thời trong môi trường riêng với hành vi sử dụng cụ thể.

**Khi hỏi sâu** · Đo thời gian phản hồi, tỷ lệ lỗi, hàng đợi và bộ nhớ theo loại thao tác. Không suy từ cấu hình giới hạn ra công suất thật.

**Mở** · [docs/qa/v6/LOCAL_VS_PUBLIC.md](../../docs/qa/v6/LOCAL_VS_PUBLIC.md) · Phạm vi sử dụng · Giới hạn

**Tránh** · Quảng bá sức chứa 180 người mỗi phút.

<a id="q90"></a>

### 90 · Có bảo đảm demo phản hồi dưới một giây không?

*Dữ liệu và hạ tầng*

**Nói trong 15–30 giây**  
Không. Trong 43 mẫu V6, trung vị phản hồi là 372 mili giây nhưng từng có lần kiểm tra sức khỏe dịch vụ mất hơn 20 giây. Cần thử máy và mạng trước giờ trình bày, chuẩn bị bản cục bộ và ảnh đã kiểm.

**Khi hỏi sâu** · Thời gian đo ở máy khách gồm cả chờ và mạng. Chưa tách riêng độ trễ khởi động dịch vụ. Chủ động đặt mốc chuyển sang bản dự phòng khi tập.

**Mở** · [docs/qa/v6/PRODUCTION_TESTS.md](../../docs/qa/v6/PRODUCTION_TESTS.md) · Thời gian và giới hạn

**Tránh** · Lấy trung vị làm thời gian chậm nhất hoặc hứa chắc mạng hội trường.

<a id="q91"></a>

### 91 · Nếu còn cảnh báo thư viện, sao vẫn cho xem bản web?

*Dữ liệu và hạ tầng*

**Nói trong 15–30 giây**  
Báo cáo V6 ghi một cảnh báo Pillow trên máy Windows. Thư viện này không nằm trong sáu gói trực tiếp đã kiểm của API mẫu. Bản công khai không nhận tệp. Phạm vi kiểm còn hạn chế nên chỉ trình diễn bằng dữ liệu giả.

**Khi hỏi sâu** · Cần rà lại phiên bản, cả phụ thuộc gián tiếp và quy trình xử lý tệp trước khi cân nhắc nhận tài liệu thật.

**Mở** · [docs/qa/v6/PRODUCTION_TESTS.md](../../docs/qa/v6/PRODUCTION_TESTS.md) · Thời gian và giới hạn · Thư viện

**Tránh** · Nói không có cảnh báo trực tiếp tức là mọi phụ thuộc đều an toàn.

<a id="q92"></a>

### 92 · Chi phí cho một điểm thử sáu tuần được tính thế nào?

*Chi phí thực hiện*

**Nói trong 15–30 giây**  
Dự toán quy đổi gồm 2,4 triệu đồng công kỹ thuật, 2,1 triệu kiểm nguồn và hỗ trợ, 600 nghìn đi lại, 300 nghìn in. Cộng dự phòng 10% trên 5,4 triệu thì tổng là 5,94 triệu đồng. Chưa có báo giá.

**Khi hỏi sâu** · Giả định đã có máy, phòng và mạng. Chưa tính tiền xe thuê, trợ cấp, chi phí đối tác, vận hành dài hạn hay hỗ trợ pháp lý.

**Mở** · [docs/qa/v5/REAL_WORLD_DEPLOYMENT.md](../../docs/qa/v5/REAL_WORLD_DEPLOYMENT.md) · Dự toán sáu tuần

**Tránh** · Nói đã được cấp hoặc đã chi 5,94 triệu đồng.

<a id="q93"></a>

### 93 · Nếu chỉ có 12 lượt tham gia thì chi phí mỗi lượt thế nào?

*Chi phí thực hiện*

**Nói trong 15–30 giây**  
Giữ nguyên tổng giả định 5,94 triệu đồng, chia 20 lượt được 297 nghìn đồng mỗi lượt. Chia 12 lượt thành 495 nghìn đồng. Với ít người, chi phí cố định được phân bổ trên mẫu số nhỏ hơn.

**Khi hỏi sâu** · Khi biết chi phí thực, tách khoản đổi theo lượt khỏi công chuẩn bị và tính lại trên số hoàn tất. Báo cả chi phí cho lượt dừng giữa chừng.

**Mở** · [docs/qa/v5/REAL_WORLD_DEPLOYMENT.md](../../docs/qa/v5/REAL_WORLD_DEPLOYMENT.md) · Dự toán · 20 và 12 lượt

**Tránh** · Gọi đây là chi phí tạo một việc làm.

<a id="q94"></a>

### 94 · Sau sáu tuần, tiền công duy trì một điểm mỗi tháng là bao nhiêu?

*Chi phí thực hiện*

**Nói trong 15–30 giây**  
Theo giả định bốn tuần, mỗi tuần bốn giờ kỹ thuật giá 100 nghìn đồng một giờ và năm giờ hỗ trợ giá 70 nghìn đồng một giờ. Tổng là 3 triệu đồng tiền công, còn phải cộng chi trực tiếp thực tế.

**Khi hỏi sâu** · Cần đo giờ xử lý khi có sự cố, tần suất nguồn thay đổi và chi phí hạ tầng trước khi ký dự toán dài hạn.

**Mở** · [docs/qa/v5/REAL_WORLD_DEPLOYMENT.md](../../docs/qa/v5/REAL_WORLD_DEPLOYMENT.md) · Dự toán · Sau thử nghiệm

**Tránh** · Đồng nhất chu kỳ bốn tuần với mọi tháng hoặc coi đây là giá trọn gói.

<a id="q95"></a>

### 95 · Mở thêm một điểm có phải nhân đôi toàn bộ chi phí?

*Chi phí thực hiện*

**Nói trong 15–30 giây**  
Nếu hai điểm dùng chung phần kỹ thuật 2,4 triệu đồng, mỗi điểm thêm 3 triệu đồng chi riêng, rồi cộng 10% dự phòng thì tổng sáu tuần là 9,24 triệu đồng. Ví dụ này chỉ đúng nếu năng lực kỹ thuật dùng chung còn đủ.

**Khi hỏi sâu** · Kiểm số buổi trùng giờ, số yêu cầu hỗ trợ và thời gian di chuyển. Nếu cần thêm người trực, phải thay giả định ban đầu.

**Mở** · [docs/qa/v5/REAL_WORLD_DEPLOYMENT.md](../../docs/qa/v5/REAL_WORLD_DEPLOYMENT.md) · Dự toán · Hai điểm

**Tránh** · Hứa mọi điểm tiếp theo có cùng chi phí biên.

<a id="q96"></a>

### 96 · Đưa TerraWing sang một đô thị sân bay khác cần đổi gì?

*Nhân rộng*

**Nói trong 15–30 giây**  
Có thể giữ cách kiểm kỹ năng, tiền, lịch và phân bổ. Cần làm lại danh mục nghề, điều kiện học, ca làm, tuyến, giá và thẩm quyền xác minh tại nơi mới. Đánh giá từng khu riêng rồi mới cân nhắc dùng chung nguồn lực.

**Khi hỏi sâu** · Giữ mã địa bàn và thời điểm chốt. Kiểm trùng mã lớp, chuyến và ghế trước khi gộp để tránh cấp cùng một chỗ hai lần.

**Mở** · [docs/qa/v5/REAL_WORLD_DEPLOYMENT.md](../../docs/qa/v5/REAL_WORLD_DEPLOYMENT.md) · Nhiều khu vực

**Tránh** · Thay tên địa danh rồi dùng lại số liệu Đồng Nai.

<a id="q97"></a>

### 97 · Nếu nhà xe rút xác nhận sau khi đã in kế hoạch thì sao?

*Nhân rộng*

**Nói trong 15–30 giây**  
Đề xuất ngừng dùng lịch đó để tư vấn, đánh dấu phiên bản bị ảnh hưởng, đối soát lại với nhà xe và thông báo qua đầu mối được phép. Người cầm bản in cần kiểm hiệu lực trước khi đi. Chưa có cơ chế cập nhật giấy tự động.

**Khi hỏi sâu** · Ghi ngày chốt và kênh tra cứu ở điểm tư vấn. Nếu lịch cũ có thể khiến người dùng không về được, tạm dừng buổi kế tiếp để rà.

**Mở** · [docs/qa/v5/REAL_WORLD_DEPLOYMENT.md](../../docs/qa/v5/REAL_WORLD_DEPLOYMENT.md) · Quy trình nguồn và sự cố

**Tránh** · Âm thầm quay về lịch cũ chưa xác nhận.

<a id="q98"></a>

### 98 · Vì sao kiểm lớp trước khi mở kết nối tới doanh nghiệp?

*Nhân rộng*

**Nói trong 15–30 giây**  
Kế hoạch sáu tuần dành hai tuần đầu cho thử cách dùng, hai tuần tiếp kiểm hai lớp, sau đó xác minh ít nhất một vị trí với hai ca. Cách chia này giúp tìm sai sót từng bước trước khi ghép toàn bộ lộ trình.

**Khi hỏi sâu** · Đây là trình tự kiểm nguyên mẫu. Trước mở lớp thật vẫn cần xác nhận nhu cầu doanh nghiệp, đầu vào, học phí và đường về. Không có xác nhận thì giữ ví dụ.

**Mở** · [docs/qa/v5/REAL_WORLD_DEPLOYMENT.md](../../docs/qa/v5/REAL_WORLD_DEPLOYMENT.md) · Một cơ sở và một doanh nghiệp

**Tránh** · Báo kế hoạch sáu tuần như tiến độ đã hoàn thành.

#### Diễn tập xử lý lịch đã hết hiệu lực

Chọn một bản in giả định còn ghi chuyến 22 giờ 25. Một bạn đóng vai nhà xe báo đổi giờ, một bạn kiểm người bị ảnh hưởng, một bạn giải thích lại cho cư dân trong 30 giây. Đổi vai rồi thử với trường hợp chưa có lịch mới.

Điểm còn phải kiểm ____________________ · Người kiểm và thời hạn ____________

<a id="q99"></a>

### 99 · Nếu người viết phần mềm vắng mặt, ba bạn còn lại bảo vệ thế nào?

*Trách nhiệm đội*

**Nói trong 15–30 giây**  
Đề xuất cả đội tập giải thích cùng một hồ sơ trên bản in. Một người nêu nguồn và giới hạn, một người tính giờ xe, một người kiểm chi phí và kết luận. Chưa có căn cứ nói ba bạn đã tự vận hành hệ thống.

**Khi hỏi sâu** · Từng người cần tự làm lại một phép tính, chỉ ra một sai số có thể gặp và nói rõ phần nào phải chuyển người phụ trách kỹ thuật xác nhận.

**Mở** · [docs/competition/DOI_VA_AI.md](../../docs/competition/DOI_VA_AI.md) · Phân công đề xuất

**Tránh** · Phân vai giả để tạo cảm giác mọi thành viên đều lập trình.

<a id="q100"></a>

### 100 · AI vừa viết mã vừa viết bài kiểm, làm sao tránh cùng một lỗi?

*Trách nhiệm đội*

**Nói trong 15–30 giây**  
Có phép đối soát riêng đọc đầu vào và mã hồ sơ được chọn để tính lại nguồn lực. Tuy vậy, AI cũng hỗ trợ phần kiểm. Đội cần tự tính ví dụ nhỏ, đối chiếu nguồn và nhờ người độc lập thử lại trước khi tuyên bố được xác nhận.

**Khi hỏi sâu** · Bắt đầu từ phản ví dụ ba hồ sơ, tính tay số ghế và chi phí mọi phương án. Ghi người kiểm, phiên bản, dự đoán, kết quả và điểm bất đồng.

**Mở** · [docs/qa/v5/EXPERIMENT_RESULTS.md](../../docs/qa/v5/EXPERIMENT_RESULTS.md) · Kiểm tra độc lập với bộ giải

**Tránh** · Gọi hai chương trình do cùng quy trình tạo là hai đơn vị kiểm toán.

#### Tự kiểm phần việc của từng người

Khép tài liệu, tự trình bày một quyết định mình đã làm và một giới hạn còn tồn tại. Người nghe hỏi lại căn cứ. Nếu chưa có bằng chứng, chuyển nội dung sang danh sách cần xác nhận trước khi nộp.

Điểm còn phải kiểm ____________________ · Người kiểm và thời hạn ____________
