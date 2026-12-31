# TerraWing V5 · 56 câu hỏi trước hội đồng giả lập

Tám góc nhìn dưới đây dùng để luyện tập. Chưa có giám khảo, doanh nghiệp hay cư dân nào xác nhận các nhận xét này. Khi trả lời, mở minh chứng của nhóm câu hỏi, nói rõ phạm vi đo và điều còn thiếu. Các đề xuất thí điểm đều chờ thỏa thuận.

## 1. Chuyên gia trí tuệ nhân tạo

Đối chiếu [bộ ghép nghề](../../../backend/intelligence.py), [kết quả theo ca thử](../../../research/v5_ai/results/audit.json), [đánh giá AI và phiếu chấm](AI_EVALUATION.md).

1. **AI nằm ở đâu nếu phần lớn là luật?** MiniLM hoặc LSA mã hóa mô tả nghề và truy vấn. Cosin đóng góp tối đa 20/100 điểm mặc định. MiniLM còn có thể gợi ý kỹ năng từ cụm gần nghĩa.
2. **Bỏ AI, dùng từ khóa có được không?** Có thể dùng TF-IDF làm mốc. Ở D07, từ khóa vẫn cho điểm dương với kỹ năng bị phủ định. Luật lọc của TerraWing xử lý ca này. Chưa tách được lợi ích riêng của MiniLM.
3. **Tại sao cùng hồ sơ lại thấy nghề đầu khác nhau?** Local dùng MiniLM, staging ép LSA. Trong 13 ca cả hai có điểm dương, chỉ 7 ca trùng hạng đầu. Cần báo phương pháp thực chạy.
4. **Điểm 69,1 có nghĩa khả năng trúng tuyển 69,1%?** Đây là tổng có trọng số. D12 đạt 69,1 cho J01 dù thiếu chứng chỉ kho. Chưa có dữ liệu tuyển để hiệu chỉnh xác suất.
5. **Ai chọn trọng số 38 cho kỹ năng bắt buộc?** Đó là tham số thiết kế trong mã. Chưa có minh chứng 38 là tốt nhất. Cần tập hiệu chỉnh và tập kiểm tra tách theo người.
6. **Trống kỹ năng mà vẫn thấy J01, có phải gợi ý ngầm?** Ở D01, cả 40 điểm bằng 0. J01 đứng trước theo mã để duyệt danh mục. Cần chỉ cho người dùng cảnh báo thiếu dữ liệu.
7. **Độ chính xác do chuyên gia chấm là bao nhiêu?** Chưa có. Đã chuẩn bị hai phiếu độc lập, mỗi phiếu 8 hồ sơ giả định × 40 nghề. Phải che thứ hạng, phân xử bất đồng và công bố số hồ sơ đủ nhãn.

## 2. Chuyên gia tối ưu hóa

Đối chiếu [mô hình](OPTIMIZATION_MODEL.md), [thực nghiệm](EXPERIMENT_RESULTS.md), [kết quả gốc](../../../research/v5_policy/results/policy.csv) và [kiểm tra vét cạn](../../../tests/test_policy_v5.py).

8. **Bộ giải thực sự chọn gì?** Mỗi hồ sơ có một biến nhận hoặc không nhận gói. Tối đa số suất rồi giảm tổng chi, xét quỹ, lớp, ghế và vùng. Lịch là đầu vào.
9. **Điểm tăng 41,33 có phải công của CP-SAT?** Giữ CP-SAT và quỹ 200 triệu đồng trên 500 hồ sơ, 30 seed, dời lớp và xe về 30 phút cho trung bình 150 thay vì 108,67 suất. Đây là so lịch.
10. **Cách rẻ trước có thua CP-SAT không?** Cả 510/510 cặp của bài theo ca đều bằng nhau về số suất và tổng chi. CP-SAT có ích để kiểm tra tối ưu theo mô hình nhưng tốn thời gian hơn.
11. **Vậy con số hơn tham lam 5,37 suất đến từ đâu?** Từ bài nhiều nghề, nhiều lộ trình ở mức nhu cầu 100% trong [phân tích độ nhạy](SENSITIVITY_ANALYSIS.md). Không dùng con số đó để quảng bá bài theo ca.
12. **Làm sao phát hiện ràng buộc bị viết sai?** Vét cạn tập con nhỏ và tính lại chi phí, số ghế, số suất từ mã được chọn. Thống nhất với bài nhỏ chưa chứng minh mô hình phản ánh đúng đời sống.
13. **Nếu hết thời gian mà vẫn có phương án?** Chỉ gọi tối ưu khi trạng thái là OPTIMAL. Với FEASIBLE phải trình bày nghiệm hiện có, cận và khoảng cách còn lại. Không suy ra vô nghiệm khi chưa biết.
14. **Tại sao lịch phối hợp luôn đúng 150 suất, có gán sẵn không?** Cấu hình chính giới hạn 150 ghế trên một chuyến chung. Đổi sức chứa hoặc quỹ và chạy lại. Độ lệch chuẩn 0 ở trần không chứng minh hiệu quả phổ quát.

## 3. Chuyên gia logistics và đô thị sân bay

Đối chiếu [hàm journey và evaluate](../../../backend/shiftway.py), [kiểm tra lịch](SHIFTWAY_VALIDATION.md) và [bài thử](../../../tests/test_shiftway.py).

15. **Tuyến qua Lộc An – Bình Sơn đã chạy chưa?** Chưa có xác nhận cho lịch dùng trong demo. Địa danh thật đi kèm tuyến minh họa. Cần đối soát điểm đón, lịch từng ngày và đơn vị vận hành.
16. **Tan ca 22 giờ, xe 21 giờ 55, thiếu mấy phút?** Cộng năm phút đi bộ thì sớm nhất đến điểm đón lúc 22 giờ 05. Xe chạy trước 10 phút. Dời xe 30 phút thì phải chờ 20 phút.
17. **Ca 22–06 giờ có lấy nhầm chuyến sáng hôm trước?** Giờ kết thúc được cộng 1.440 phút khi qua đêm. So trên trục phút liên tục trước khi đổi sang giờ đồng hồ.
18. **Người cần sáu phút chuyển tuyến có thể đi không?** Kịch bản chỉ cho năm phút đổi xe. Hệ thống báo không đủ thời gian. Cần đổi kết nối hoặc kiểm chứng thời gian đi bộ tại điểm chuyển.
19. **Trùng lớp 18 giờ với ca 14–22 giờ thì sao?** Kịch bản học trước rồi đi làm. Cờ trùng lịch kiểm tra một lớp khác 18 giờ đến 18 giờ 30. Chưa mô hình hóa đầy đủ vừa làm vừa học.
20. **Xe được chọn hết chỗ thì tìm chuyến khác không?** Chưa. Chọn lượt đi muộn nhất và lượt về sớm nhất hợp lệ trước phân bổ. Cần thử nhiều hành trình mỗi người để đo số cơ hội bỏ sót.
21. **Xe ngày nghỉ, kẹt đường và lỡ nối chuyến được tính thế nào?** Có cờ nghỉ không xe, khoảng dự phòng và giới hạn chờ. Chưa có phân phối trễ thực. Phải đo cả giờ cao điểm trước thí điểm.

## 4. Chuyên gia lao động và việc làm

Đối chiếu [sổ nguồn](DATA_PROVENANCE.md), [dữ liệu lịch sử](../../../frontend/lib/dongnai.json), [danh mục minh họa](../../../backend/catalog.json) và [quy trình thực địa](../../field/protocol.md).

22. **Có căn cứ nào cho thấy cần nền tảng này?** Nguồn công khai cho bối cảnh chuyển nghề. Mô phỏng minh họa người có kỹ năng vẫn lỡ xe. Cần đối chứng với tự tìm để đo giá trị sử dụng.
23. **Khác website tuyển dụng ở đâu?** Có thể chọn một nghề, xem khóa còn thiếu, thử chi phí, kiểm cả hai chiều theo ca và so phân bổ. Chưa chứng minh là sản phẩm đầu tiên hay tốt nhất.
24. **Số nghề và mức lương lấy từ đâu?** Danh mục 40 nghề là mô phỏng. Các tin có nguồn được tách để tham khảo. Muốn báo giá thị trường cần mẫu có ngày, địa bàn, vị trí và đơn vị lương.
25. **Một thông báo tuyển dụng nói được gì về toàn tỉnh?** Chỉ phản ánh đợt tuyển cụ thể. Cần nhiều kỳ, loại tin trùng, tách chỉ tiêu đăng với số thực tuyển và kiểm hạn.
26. **Thiếu bằng vẫn được gợi ý có gây hại?** D20 đứng đầu ở J35 dù THCS chưa đạt yêu cầu. Phải chỉ rõ điều kiện còn thiếu và xác nhận với nơi tuyển trước khi khuyên đóng học phí.
27. **Đã có bao nhiêu người tìm được việc nhờ TerraWing?** Chưa có trường hợp được xác minh. Cần theo dõi từ giới thiệu đến nhận việc và duy trì việc làm, ghi cả bỏ cuộc và lý do.
28. **Có bằng chứng người dùng quyết định nhanh hơn không?** Chưa. Giao thức đề xuất đổi thứ tự tự tìm và dùng web, đo thời gian cùng tỷ lệ trả lời đúng, tính cả lượt hết giờ.

## 5. Chuyên gia chính sách xã hội

Đối chiếu [độ nhạy, bộ lọc và gói hỗ trợ](SENSITIVITY_ANALYSIS.md), [đối soát từng mã](../../../research/v5_policy/results/review.txt) và [chương trình sinh mẫu](../../../research/v5_policy/run.py).

29. **Tối đa số suất có bỏ rơi người cần hỗ trợ nhiều?** Có rủi ro. Ở D phối hợp, 500 hồ sơ mỗi seed, CP-SAT và cách rẻ trước đều chọn 0 lượt gói 75% và 100% qua 30 seed.
30. **Có thể kết luận thuật toán kỳ thị người nghèo không?** Không. Mức gói là biến mô phỏng, không đo thu nhập. Hai nhóm trên có 2.631 và 2.630 lượt đủ điều kiện. Cần kiểm lại với tiêu chí nhu cầu thực.
31. **Đặt trần mỗi vùng đã bảo đảm công bằng chưa?** Trần hạn chế tập trung nhưng không bảo đảm mức tối thiểu. Nên thử ràng buộc bảo vệ nhóm cần hỗ trợ cao và công bố số suất đánh đổi.
32. **Tại sao thêm điều kiện lại còn ít người hơn?** Bộ lọc kỹ năng cho 374,30 hồ sơ trung bình, sau kiểm tài chính và di chuyển còn 164,73, phân bổ còn 99,77. Mỗi bước loại thêm xung đột theo giả định.
33. **99,77 và 150 có mâu thuẫn không?** Hai con số dùng điều kiện khác nhau. Bài 99,77 thêm lọc kỹ năng và dự phòng tự chi. Bài 150 chưa kiểm ngân quỹ riêng của từng hộ.
34. **Dời lịch luôn có lợi?** Không. Với cách đến trước xét trước, trung bình ở quy mô 100 giảm từ 19,67 xuống 19,00. Thay lịch có thể khiến hồ sơ tốn quỹ hơn được xét sớm.
35. **Ai xử lý khiếu nại bị từ chối?** Chưa có cơ quan nhận trách nhiệm. Trước thí điểm cần chỉ định người xét lại, lưu lý do, cho sửa dữ liệu và thống nhất cách xử lý hòa điểm.

## 6. Chuyên gia công nghệ thông tin

Đối chiếu [API cục bộ](../../../backend/main.py), [dịch vụ giới hạn](../../../deploy/service/api/index.py), [bảo mật](SECURITY_REVIEW.md) và [tuyên bố đóng góp](../../competition/DOI_VA_AI.md).

36. **Bản public có đủ chức năng bản máy không?** Staging dùng danh mục mẫu, LSA, không có luồng tài khoản, nhập CV hay dữ liệu vận hành. Cần kiểm riêng giới hạn hạ tầng trước phát hành.
37. **Mất Internet có còn trình diễn được không?** Máy đã chuẩn bị có thể chạy dịch vụ cục bộ. Nếu máy chủ dừng, không thể tính lại. Dùng [kịch bản phục hồi](../../learning/07_HUONG_DAN_DEMO.md) và PDF mẫu.
38. **Nói không lưu CV có nghĩa không có dữ liệu cá nhân?** Không. Văn bản trích xuất có thể chứa thông tin nhạy cảm, hồ sơ có thể được lưu theo thao tác. Chỉ dùng dữ liệu mẫu khi trình diễn.
39. **Kiểm thử đã chứng minh hệ thống an toàn tuyệt đối?** Chưa. Kiểm tra cục bộ chỉ bao phủ cấu hình và ca đã chạy. Trước triển khai cần rà quyền, nhật ký, giới hạn tần suất và quy trình sự cố thực tế.
40. **Bốn sinh viên đã tự viết những gì?** Theo khai báo, một thành viên phụ trách phần mềm với AI. Chưa đủ bằng chứng gán riêng việc cho ba người khác. Cần mỗi người xác nhận phần đã làm kèm hiện vật.
41. **AI coding agent làm những gì?** Agent hỗ trợ đọc mã, lập trình, sửa lỗi, thiết kế và chạy kiểm thử, phân tích mô phỏng, soạn tài liệu. Đội cần tự kiểm lại và giải thích quyết định trước hội đồng.
42. **Làm sao biết người phụ trách hiểu mã?** Yêu cầu tự dự đoán một ca, đổi đầu vào, chỉ hàm tính rồi đối chiếu sai lệch. Đây là bài kiểm tra đề xuất, chưa có biên bản thành viên thực hiện.

## 7. Đại diện doanh nghiệp

Đối chiếu [dữ liệu tổ chức](../../../backend/listings.py), [mô hình triển khai](REAL_WORLD_DEPLOYMENT.md), [công thức thu nhập](../../../frontend/lib/shiftway.ts) và [bộ khảo sát](../../field/README.md).

43. **Doanh nghiệp nào đã đồng ý tuyển hoặc đổi lịch?** Chưa có bằng chứng hợp tác. Cần xác nhận riêng người có thẩm quyền, phạm vi dữ liệu, lịch và trách nhiệm trước thử nghiệm.
44. **Ai cập nhật khi hết chỉ tiêu?** Đề xuất doanh nghiệp chịu trách nhiệm tin tuyển, trường xác nhận khóa, nhà xe xác nhận lịch. Người vận hành đối chiếu ngày hiệu lực và ẩn nội dung chưa được xác nhận lại.
45. **Duyệt tài khoản có xác thực mọi tin không?** Chưa. Mã tách trạng thái tổ chức và tin tự khai. Cần đối chiếu từng tin với đầu mối chính thức, đặc biệt mọi khoản thu.
46. **Ai trả chi phí duy trì?** Chưa có cam kết tài trợ. Dự toán dùng giả định. Phải thống nhất đơn vị chi cho hạ tầng, nhân công kiểm tin, hỗ trợ và xử lý sự cố trước khi mở rộng.
47. **Quỹ 200 triệu đã gồm chi phí xe chạy muộn chưa?** Chưa. Thí nghiệm giả định dời lịch không tăng chi phí. Cần báo giá tài xế, nhiên liệu và chuyến nối trước khi kết luận tiết kiệm.
48. **Một người phát triển có đủ phục vụ toàn tỉnh?** Chưa có bằng chứng. Nên thử một khu vực, đo số yêu cầu hỗ trợ, thời gian cập nhật và chi phí trên mỗi hồ sơ trước khi tăng địa bàn.
49. **Chỉ số nào quyết định tiếp tục?** Chốt trước tỷ lệ tin còn hiệu lực, dự phỏng vấn, nhận việc, duy trì việc và chi phí. Theo dõi sai lệch theo nhóm, dừng khi dữ liệu sai gây rủi ro.

## 8. Đại diện người dân

Đối chiếu [giao diện tư vấn](../../../frontend/components/career.tsx), [kế hoạch thu nhập và Passport](../../../frontend/components/planner.tsx), [công thức](../../../frontend/lib/shiftway.ts) và [phiếu thử sử dụng](../../field/usability.csv).

50. **Đã hỏi bao nhiêu cư dân thật?** Hồ sơ hiện có 0 phiếu cư dân đã xác minh. Phiếu trắng chỉ là công cụ. Cần xin đồng ý, ghi cách tuyển và báo cả ý kiến bất lợi.
51. **Tôi lớn tuổi, không có CV, dùng thế nào?** Có thể nhập nghề bằng lời, xác nhận kỹ năng và bật chữ lớn. Đề xuất hỗ trợ trực tiếp. Chưa đo khả năng tự hoàn thành của người lớn tuổi.
52. **Tôi không hề biết kỹ năng được gợi ý thì sao?** Chọn từ chối để bỏ gợi ý trong lượt tính. Để trống vẫn có thể ảnh hưởng điểm chuyển đổi. Đổi mô tả cần xem lại.
53. **Lương mới cao hơn thì chắc có lợi?** Với vé 12.000 đồng và 44 lượt mỗi tháng, chi đi làm là 528.000 đồng. Tăng lương 500.000 đồng vẫn giảm 28.000 đồng so với mức cũ đã trừ đi lại.
54. **Chưa biết lương, sao tính được tháng hoàn vốn?** Chưa thể tính. Khi có số liệu, chia chi phí chuyển nghề còn lại cho chênh lệch dương hằng tháng, làm tròn lên. Chênh lệch không dương thì không có dòng tăng để bù.
55. **Tiền hỗ trợ dư có dùng trả tiền nhà được không?** Mô hình chặn hỗ trợ ở tổng chi phí chuyển nghề. Quy định chi thực tế phải hỏi nơi cấp. Cần kiểm cả thiếu hụt tiền trước và trong khi học.
56. **Cầm Passport có được lên xe hay đi làm ngay?** Đây là bản kế hoạch tham khảo. Cần xác nhận chỗ học, vé xe, điều kiện tuyển và khoản hỗ trợ với từng đơn vị trước khi nghỉ việc hoặc đóng tiền.
