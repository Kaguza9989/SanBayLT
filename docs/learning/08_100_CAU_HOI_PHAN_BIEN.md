# 08 · 100 câu phản biện và cách trả lời ngắn

Dùng trước buổi thi. Một người hỏi, một người trả lời trong 20 giây, người thứ ba kiểm chứng bằng [mã](../../backend/shiftway.py), [bảng ghép cặp](../../research/results45/paired.csv) hoặc [biên bản](../qa/v4.5/HANDOFF.md). Đổi vai và sửa câu trả lời theo minh chứng mới. Không mang AI vào phiên tranh biện.

## Mục tiêu và địa phương


1. **TerraWing giải quyết việc gì?** Giúp kiểm xem một nghề gần với kỹ năng có đi kèm cách học, dòng tiền và hành trình hai chiều phù hợp hay không.

2. **Vì sao chọn Long Thành?** Cổng Đồng Nai đã nêu bài toán việc làm khi tái định cư. Đội dùng bối cảnh ấy để thử chuyển nghề quanh sân bay.

3. **Ai hưởng lợi đầu tiên?** Người cân nhắc học nghề cần biết chi phí và xe về trước khi đăng ký. Cán bộ có thể so các phương án nhóm giả định.

4. **Tại sao không chỉ làm trang việc làm?** Tin tuyển trả lời nơi nào cần người. Một người có thể đến ca nhưng lỡ xe cuối nên cần thêm bước kiểm tra.

5. **Vì sao nhân vật làm nông?** Đây là tình huống minh họa kỹ năng quản lý vật tư và máy móc có thể chuyển sang kho vận. Chưa có bằng chứng về tỷ lệ phổ biến.

6. **Có bao nhiêu người dân thực sự dùng?** Chưa có số người dùng thực địa đã xác minh. 12 và 120 đều là kích thước nhóm mô phỏng.

7. **Đã có đơn vị tiếp nhận chưa?** Chưa xác nhận. Tin của trường hoặc doanh nghiệp là nguồn tham khảo, không tạo quan hệ hợp tác.

8. **Điểm mới có thể kiểm ngay?** Kéo giờ xe và xem cùng lúc lượt về, số lịch hợp lệ và phân bổ trong cùng quỹ.

9. **Tại sao không mở rộng sang dịch vụ sân bay khác?** Hồ sơ, học nghề và di chuyển đã tạo một giả thuyết có thể kiểm tra. Thêm miền khác sẽ đòi hỏi dữ liệu và thước đo riêng.

10. **Có thể tuyên bố đầu tiên tại Việt Nam không?** Chưa có rà soát đủ để khẳng định. Chỉ mô tả cách tích hợp và minh chứng đang chạy.


## Kỹ năng và học máy


11. **Kỹ năng chuyển đổi là gì?** Là năng lực dùng được ở nhiều nghề, ví dụ kiểm kê vật tư khi chuyển từ nông nghiệp sang kho.

12. **Ai xác nhận một gợi ý?** Người dùng đánh dấu hoặc từ chối. Gợi ý chưa được xác nhận không cấp chứng chỉ.

13. **Nếu người dùng phủ định kinh nghiệm?** Bộ quy tắc có xét phủ định trong ngữ cảnh ngắn. Câu phức vẫn có thể sai và phải cho sửa.

14. **Có cần CV không?** Không. Có thể kể công việc và chọn kỹ năng. CV chỉ là lựa chọn của bản cục bộ.

15. **MiniLM làm gì?** Biểu diễn nội dung thành vectơ đa ngôn ngữ để so sánh với mô tả nghề.

16. **Cosine bằng 1 nghĩa là gì?** Hai vectơ khác không cùng hướng. Điều đó chưa chứng minh đủ điều kiện tuyển.

17. **LSA hoạt động thế nào?** Từ ma trận trọng số từ và văn bản, SVD rút bớt chiều để giữ cấu trúc đồng xuất hiện trong danh mục.

18. **Vì sao điểm public có thể khác?** Staging ép dùng LSA, còn máy thử có MiniLM. Thành phần tương đồng thay đổi theo bộ mã hóa.

19. **Thiếu tệp mô hình thì sao?** Kiểm nhãn model. Khi mô hình cục bộ không sẵn sàng có nhánh LSA, không tự gọi API AI trả phí.

20. **AI có trực tiếp loại người không?** Không. Hệ thống xếp lựa chọn và giải thích, quyết định thuộc con người.


## Xếp hạng và đường học


21. **Điểm 51,9 có nghĩa là 51,9% đậu không?** Đó là điểm tổng hợp trên thang 100 với cấu hình mẫu MiniLM, chưa được hiệu chỉnh thành xác suất.

22. **Kỹ năng bắt buộc đóng góp mấy điểm?** Với trọng số mặc định 38 và khớp 1 trong 4, phần này đóng góp 9,5 điểm.

23. **Vì sao ưu tiên kỹ năng bắt buộc?** Đó là lựa chọn thiết kế có thể giải thích. Cần chuyên gia và phân tích độ nhạy trước khi dùng thật.

24. **Nếu không nhập lương kỳ vọng?** Thành phần lương dùng mức trung tính khi có tín hiệu khác, không suy đoán mức mong muốn cụ thể.

25. **Hồ sơ rỗng có được điểm cao không?** Khi không có tín hiệu, các thành phần điểm được đặt bằng 0.

26. **Đổi nghề mục tiêu làm gì?** Giữ hồ sơ, thay nghề đang xem, tính lại kế hoạch, sơ đồ kỹ năng và tham số mô phỏng.

27. **Tại sao thêm kỹ năng vẫn còn học phí?** Chứng chỉ hoặc điều kiện tiên quyết có thể còn thiếu dù đã khai kỹ năng.

28. **Làm sao tránh học trùng?** Bộ lập kế hoạch dùng tập đã biết và những khóa đã đánh dấu hoàn thành để xét phần còn thiếu.

29. **Nếu lộ trình bị giới hạn tìm kiếm?** Đọc cờ truncated và các phần chưa đáp ứng. Không kết luận không tồn tại lộ trình trong thực tế.

30. **Tại sao một người không nên chỉ nhìn hạng nhất?** Cần xem điều kiện, chi phí, lịch và lựa chọn chủ động. Có thể chọn nghề khác có xe về.


## ShiftWay và thời gian


31. **Ca qua đêm được biểu diễn ra sao?** Cộng 1.440 phút cho giờ kết thúc nếu nhỏ hơn giờ bắt đầu rồi mới so sánh.

32. **Giờ đầu bằng giờ cuối có phải ca 24 giờ?** Chưa đủ thông tin nên trả thiếu lịch.

33. **Vì sao chọn chuyến đi muộn nhất?** Giảm thời gian đến sớm trong số các chuyến đạt dự phòng.

34. **Vì sao chờ tối đa 90 phút?** Đây là giới hạn thử nghiệm để tránh coi đợi qua cả đêm là khả thi. Cần hỏi người đi thực.

35. **Lịch 14–22h vướng chỗ nào?** Ra trạm lúc 22:05, xe cuối gốc đi lúc 21:55.

36. **Dời 5 phút đã đủ chưa?** Chưa. Xe 22:00 vẫn đi trước lúc tới điểm đón 5 phút.

37. **Dời 30 phút thì mấy giờ về nhà?** Xe 22:25, đi 20 phút, nối 5 phút, đi thêm 10 phút, đi bộ 8 phút, về 23:08.

38. **Xe về ngày sau lúc 06:10 tính thế nào?** 1.440 + 370 = 1.810 phút tính từ đầu ngày ca bắt đầu.

39. **Lớp và ca có đồng thời không?** Đây là hai giai đoạn kế tiếp nhau. Chưa mô hình vừa học vừa làm trong một ngày.

40. **Đổi xe có chắc chắn không?** Giả định nối chuyến được bảo đảm sau 5 phút. Cần số liệu trễ xe trước khi áp dụng.


## Bản đồ và dữ liệu giao thông


41. **Bản đồ có dùng GPS của người xem không?** Không. Sơ đồ dùng tên vùng và vị trí vẽ minh họa.

42. **Vì sao dùng SVG thay vì 3D?** Các mốc đi và về ít, cần nhìn rõ trên máy chiếu, hoạt động khi thiếu WebGL và không tải nền mạng.

43. **Khoảng cách trên sơ đồ có đúng tỷ lệ?** Không. Đó là sơ đồ tuyến, chỉ đọc thứ tự các điểm và thời gian.

44. **Dữ liệu xe nào được xác minh?** Có nguồn về hoạt động vận tải địa phương, chưa có lịch xe phục vụ đúng hành lang và ca này.

45. **Màu đỏ biểu thị gì?** Lượt đang chọn không có chuyến đáp ứng hoặc thiếu lịch. Phải đọc thêm nguyên nhân bằng chữ.

46. **Nếu không có dữ liệu thì sao?** Tắt ô có dữ liệu lịch xe và quan sát trạng thái thiếu lịch. Chưa biết không đồng nghĩa chắc chắn không có dịch vụ.

47. **Có xem nhiều điểm cư trú không?** Nhóm tính hai vùng gần và xa với thời gian đi bộ khác nhau. Chưa khảo sát tọa độ từng hộ.

48. **Vì sao đổi thời gian đi bộ có thể không đổi số người?** Mô hình lùi giờ rời nhà theo thời gian đi bộ, chưa áp mốc sớm nhất được rời nhà.

49. **Khi nào cần thuật toán đường đi khác?** Khi có nhiều tuyến giao nhau, kết nối không bảo đảm hoặc tần suất theo ngày, cần tìm đường theo thời gian từng chặng.

50. **Kéo thanh nhanh có lẫn kết quả không?** Ứng dụng chờ ngắn, hủy yêu cầu cũ và đối chiếu đầu vào trước khi cho xuất Passport.


## Tài chính chuyển nghề


51. **Vé học được tính ra sao?** Ba buổi mỗi tuần, hai lượt, 12 tuần, mỗi lượt 12.000 đồng thành 864.000 đồng.

52. **Vé làm đã cộng vào chi phí ban đầu chưa?** Chưa. Đây là khoản định kỳ trừ trong thu nhập nghề mới.

53. **Tại sao 12 tuần không luôn bằng ba tháng?** Mô hình quy đổi theo 12 tháng trên 52 tuần, 12 tuần xấp xỉ 2,77 tháng.

54. **Thu nhập bị giảm là khoản gì?** Phần thu nhập mất trong thời gian học, tối đa bằng thu nhập hiện có theo giả định.

55. **Chi phí sinh hoạt có bị tính hai lần?** Chỉ dùng trong kiểm tra dòng tiền. Không cộng vào chi phí chuyển nghề lần nữa.

56. **Nếu hỗ trợ cao hơn chi phí?** Chi phí ròng chặn tại 0. Phần vượt giả định không được tính thành lợi nhuận.

57. **Khi nào không có thời gian hoàn vốn?** Khi chênh thu nhập ròng bằng hoặc nhỏ hơn 0.

58. **Tiền dự trữ cần bao nhiêu lúc bắt đầu?** Trong ví dụ chưa hỗ trợ cần trả trước 2.500.000 + 864.000 = 3.364.000 đồng.

59. **Ba kịch bản thay đổi yếu tố nào?** Thu nhập mới lấy 90%, 100% hoặc 110% mức nhập. Đây là độ nhạy giả định, không phải phân bố xác suất.

60. **Tại sao hoàn vốn thực tế có thể lâu hơn?** Có thể chờ việc, thiếu ca, trả lãi hoặc phát sinh phí chưa kê.


## Tối ưu và công bằng


61. **Biến quyết định là gì?** Một biến nhị phân cho từng hồ sơ có gói đủ điều kiện. 1 nghĩa là đưa vào phương án hỗ trợ.

62. **Ràng buộc ngân sách viết thế nào?** Tổng chi phí gói nhân biến chọn phải không vượt quỹ.

63. **Có thể cấp hai suất một người không?** Mỗi hồ sơ chỉ có một biến. Nếu mở rộng nhiều gói thì cần tổng biến của một người tối đa một.

64. **Ghế xe áp cho từng ngày hay toàn hệ thống?** Giới hạn theo giai đoạn, chiều và giờ xuất phát của chuyến lặp hằng ngày.

65. **Vì sao có tiền còn dư mà không cấp tiếp?** Một chuyến chung có thể hết ghế hoặc chạm trần vùng, hết suất hay hết người đủ điều kiện.

66. **Vì sao số đào tạo bằng số đủ cả?** Mô hình chỉ cấp khi đủ cả học và đi lại. Cột có xe đếm trước phân bổ.

67. **Quỹ bằng 0 có vô nghiệm không?** Có thể chọn tập rỗng. Gói miễn phí vẫn có thể được chọn nếu thỏa điều kiện khác.

68. **Tại sao ưu tiên số người trước chi phí?** Đó là bài toán nghiên cứu hiện tại. Hệ số B+1 bảo đảm một người thêm quan trọng hơn mọi chênh chi trong quỹ B.

69. **Trần vùng có phải công bằng tuyệt đối?** Không. Nó chỉ giới hạn tập trung. Cần xem nhu cầu thực và quyền đề nghị xem xét lại.

70. **Vì sao không chọn người có lương cao nhất?** Lương chưa được xác minh và mục tiêu đang đo số phương án đủ điều kiện, chưa đo lợi ích xã hội dài hạn.


## Kiểm định khoa học


71. **Tại sao cần so với hai cách đơn giản?** Để biết mô hình phức tạp có tạo thêm giá trị so với thứ tự và ưu tiên rẻ trong cùng điều kiện.

72. **Seed ghép cặp là gì?** Sinh một nhóm cho mỗi seed rồi đưa đúng nhóm đó qua các phương pháp và lịch.

73. **Có 360 mẫu độc lập không?** Có 360 dòng đo, chỉ có 30 nhóm seed trong thí nghiệm quy mô lớn.

74. **Tại sao chọn 12 người để minh họa?** Có thể liệt kê tối đa 4.096 tập và đối chiếu nghiệm tự động.

75. **Kết quả D tăng bao nhiêu so với A?** CP-SAT tăng trung bình 5,30 phương án trên 120 hồ sơ giả lập với cấu hình công bố.

76. **Có trường hợp không cải thiện không?** Hai seed không tăng từ A sang D. Mọi seed D đều ngang cách ưu tiên chi phí thấp về số người.

77. **Vì sao độ lệch chuẩn D bằng 0?** Tất cả 30 lượt CP-SAT D cùng chạm 36 trong cấu hình ghế đã chọn. Không có nghĩa ngoài đời chắc chắn như vậy.

78. **Precision@3 khác Recall@3 thế nào?** Một chỉ số chia số nghề đúng trong ba đầu cho ba, chỉ số kia chia cho toàn bộ nghề liên quan.

79. **Vì sao chưa công bố độ chính xác AI?** Chưa có bộ nhãn do người đánh giá độc lập tạo, tách biệt với hiệu chỉnh.

80. **Làm sao kiểm tác động tới người sử dụng?** Hoán đổi thứ tự tự tìm và dùng web, ghép theo mã, đo thời gian, tỷ lệ đúng và ghi phản hồi thật.


## Bảo mật và vận hành


81. **Ai nhìn thấy hồ sơ cá nhân?** Bản cục bộ kiểm phiên và chủ sở hữu. Quản lý xem báo cáo tổng hợp. Không dùng máy trình diễn cho dữ liệu riêng.

82. **Có lưu mật khẩu nguyên văn không?** Mật khẩu người dùng được băm bằng Argon2id. Tài khoản demo dùng thông tin mẫu và không được tái sử dụng ngoài demo.

83. **Nếu cookie bị mất thì sao?** Người dùng cần đăng nhập lại. Phiên có hạn và được thu hồi khi đăng xuất.

84. **CORS có thay thế phân quyền không?** Không. Quyền vẫn phải kiểm tại API cho mỗi hoạt động được bảo vệ.

85. **Public có nhận CV không?** Staging công khai tắt giao diện tải và không có endpoint xử lý CV.

86. **TerraWing Shield có bảo đảm tin thật không?** Chỉ chỉ ra dấu hiệu và đối chiếu trích đoạn. Phải kiểm nguồn độc lập.

87. **Có thể in Passport cho nhà tuyển dụng như giấy giới thiệu không?** Đây là hồ sơ tham khảo kèm giả định, không chứng nhận hay giới thiệu việc.

88. **Mất Internet còn demo được không?** Có nếu máy cục bộ đã cài và web cùng API còn hoạt động. Máy chủ dừng thì cần mở lại.

89. **Một người kiểm tra trước buổi thi thế nào?** Dừng đúng bản, chạy VERIFY.bat rồi START.bat. Thử hành trình và kiểm nhãn mô hình.

90. **Khi PostgreSQL gặp lỗi có nên tạo mới không?** Không. Giữ nguyên thư mục dữ liệu và khóa, xem pg.log rồi xác định đúng nguyên nhân trước khi phục hồi.


## Trách nhiệm và triển khai


91. **Ai phụ trách mã nguồn?** Theo đội cung cấp, một thành viên duy nhất phụ trách toàn bộ phần mềm với AI coding agent. Tên và việc cụ thể chờ xác nhận.

92. **AI coding agent đã hỗ trợ gì?** Phân tích, viết và sửa mã, tạo thí nghiệm, chạy công cụ, đọc kết quả và soạn tài liệu. Đội chịu trách nhiệm xác minh.

93. **Làm sao chứng minh làm chủ giải pháp?** Mỗi người giải thích một ví dụ, tự thay tham số, dự đoán rồi đối chiếu kết quả và chỉ ra hạn chế.

94. **Có được dùng AI khi tranh biện không?** Không dùng Internet, AI hay hỗ trợ bên ngoài trong thời gian chuẩn bị và thi tranh biện theo thể lệ.

95. **Cần bao nhiêu người tranh biện?** Ba thành viên chính thức, phân lượt trước và tập cả vai ủng hộ lẫn phản đối.

96. **Bằng chứng nào nhất thiết còn thiếu?** Lịch xe, học phí và yêu cầu còn hiệu lực, phản hồi tự nguyện, nhãn độc lập, đánh giá vận hành tại chỗ.

97. **Nếu thí điểm thất bại sẽ làm gì?** Báo cả ca thất bại, phân nguyên nhân, điều chỉnh giả định và thử lại trên nhóm riêng sau khi được phép.

98. **Có thể nhân rộng địa phương khác ngay không?** Có thể tái sử dụng mã, nhưng cần thay danh mục, giờ xe, cơ sở đào tạo và kiểm định lại với địa phương.

99. **Vì sao chưa cập nhật website công khai?** Phạm vi chỉ chuẩn bị staging cục bộ. Phát hành cần kiểm biến môi trường, tài nguyên và phê duyệt riêng.

100. **Câu kết có thể bảo vệ bằng dữ liệu là gì?** Trên mô hình công bố, dời lịch làm thay đổi số phương án khả thi. Chưa có bằng chứng tăng việc làm thực tế.
