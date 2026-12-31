# Kiểm định ghép nghề TerraWing V5

Ngày 31/12/2026 · DNTU SKYROOTS · [Mã xếp hạng](../../../backend/intelligence.py) · [Kiểm thử](../../../tests/test_ai_v5.py) · [Đầu vào](../../../research/v5_ai/cases.json) · [Tất cả thứ hạng](../../../research/v5_ai/results/rankings.csv) · [Kết quả và cấu hình](../../../research/v5_ai/results/audit.json).

**Chưa có nhãn độc lập hoặc kết quả việc làm thực tế.** Có thể kiểm tra công thức, điều kiện loại trừ, phản ứng với các hồ sơ đối chứng và khác biệt giữa các cách xếp hạng. Chưa có cơ sở công bố độ chính xác, mức cải thiện do AI hay xác suất được tuyển. Các nhãn kỳ vọng trong [bộ cũ](../../../research/matching_cases.json) do người xây dựng tình huống đặt ra, không dùng để chấm V5.

## 1. Đã chạy chương trình nào?

[Tập lệnh](../../../research/v5_ai/evaluate.py) gọi trực tiếp hàm phân tích và xếp hạng của [bản cục bộ với danh mục demo](../../../backend/main.py) và [bản staging](../../../deploy/service/api/index.py) trong hai tiến trình Python mới, dùng cùng [40 nghề, 31 khóa và 100 kỹ năng mô phỏng](../../../backend/catalog.json). Không mở cổng, không khởi tạo vòng đời FastAPI hay truy vấn CSDL. Đây là đối chiếu mã xử lý, chưa xác minh hạ tầng đám mây. API cục bộ ngoài demo còn có thể lấy tin từ [tổ chức được duyệt](../../../backend/listings.py) chưa hết hạn và còn chỉ tiêu.

| Mục | Cục bộ trong lượt đo | Staging trong lượt đo |
|---|---|---|
| Phản hồi `model` | MiniLM đa ngôn ngữ · ONNX | LSA · TerraWing |
| Biểu diễn | [paraphrase-multilingual-MiniLM-L12-v2](../../../backend/fetch_model.py), bản ONNX lượng tử, CPU | TF-IDF từ đơn và cặp từ sau bỏ dấu, SVD 40 chiều, `random_state=42` |
| Xây dựng vectơ | Tối đa 2.048 ký tự đầu, tokenizer đi cùng mô hình cắt ở 128 token, trung bình trạng thái ẩn theo mặt nạ rồi chuẩn hóa L2 | Học trên mô tả nghề, khóa, bí danh và cầu nối nghề trong danh mục tĩnh, chuẩn hóa L2 |
| Phân tích riêng ở `/infer` | Có thể gợi ý thêm từ cụm gần nghĩa | Từ điển và luật, không có phần gợi ý MiniLM |
| Dự phòng | Có thể về LSA nếu thiếu tệp đúng mã kiểm tra hoặc khởi tạo thất bại thuộc nhóm lỗi đã xử lý | Ép `AEROLINK_LSA=1`, danh mục mẫu, không tải CV |

Thông số thực chạy trong `audit.json` gồm phiên bản Python và thư viện, mã kiểm tra SHA-256 của các tệp chính, phiên bản mô hình, trọng số, từng điểm và lý do cấu thành điểm của nghề đang xem. Mã của tệp có thể khác nếu Git đổi kiểu xuống dòng. Kiểm tra `model` trong phản hồi trước khi diễn giải bản chạy khác.

## 2. Từ lời kể đến bảng xếp hạng

```text
Nghề và kinh nghiệm → nhận diện cụm từ, kiểm tra phủ định, suy luận từ nhóm nghề
                      ├─ gợi ý quy tắc được giữ → có thể ảnh hưởng ngữ nghĩa và chuyển đổi
                      ├─ gợi ý chỉ từ MiniLM → chờ xác nhận
                      └─ từ chối → bỏ gợi ý đó trong lượt này
Kỹ năng đã chọn + đầu ra khóa tự khai đã học → đối chiếu yêu cầu, tính đường học
Tên nghề/ngành quan tâm + kỹ năng đã chuẩn hóa + gợi ý theo luật còn lại
                      → vectơ → cosin → cộng 9 thành phần → xếp nghề
```

- [Chuẩn hóa và suy luận](../../../backend/intelligence.py#L169) dùng casefold, đổi đ thành d, tách dấu NFD, giữ cụm chữ Latin và số. Ưu tiên cụm dài. “Exel” được thêm vào bí danh Excel, “Tra cứu đơn hàng” là “Theo dõi đơn hàng”. Không tự ép mọi lỗi chính tả sang từ gần nhất.
- Quy tắc phủ định xét ngữ cảnh gần, danh sách liên tiếp và mệnh đề đối lập. Nếu một kỹ năng vừa được nhắc vừa bị phủ định thì yêu cầu xác nhận thủ công. Tám nhóm nghề tạo giả thuyết chuyển đổi. [Gợi ý ngữ nghĩa](../../../backend/intelligence.py#L333) xét tối đa tám cụm ngắn 2–18 từ, tối đa 160 ký tự, bỏ một số dấu hiệu nhạy cảm, phủ định và từ khóa đã biết. Cosin cao nhất phải đạt 0,76 và hơn vị trí kế ít nhất 0,08. Hai ngưỡng này chưa hiệu chỉnh trên tập người thật.
- [Xếp hạng](../../../backend/intelligence.py#L724) chỉ mã hóa kỹ năng thuộc từ điển, sở thích nhận diện được và gợi ý quy tắc. Không mã hóa nguyên văn CV trong bước xếp hạng. Mô tả nghề gồm chức danh, ngành, yêu cầu và kỹ năng ưu tiên. Kỹ năng tự khai ngoài từ điển vẫn có thể khớp trực tiếp yêu cầu cùng tên.
- [Đường học](../../../backend/intelligence.py#L373) xét đồng thời tiên quyết, chứng chỉ và kỹ năng, bỏ lớp đầy, ưu tiên học phí, thời gian hoặc mức tận dụng tùy lựa chọn. Sau 3.000 tập khóa đã xét, nếu còn nhánh thì `truncated` cảnh báo chưa chứng minh tối ưu. `feasible` của đường học chỉ nói về khả năng phủ mục tiêu trong mô hình. Phải đối chiếu ngân sách, lịch, học vấn và điều kiện tuyển riêng.
- [Giải thích trên web](../../../frontend/components/career.tsx) cho xem kỹ năng đã khớp, còn thiếu, thành phần và trọng số, chứng chỉ cần xác minh, xung đột, chi phí và lộ trình. Các nghề được sắp theo điểm làm tròn giảm dần, hòa thì mã nghề tăng dần. Chọn nghề mục tiêu chỉ đổi nghề đang xem. Trường `target` có thể là J01 ngay cả khi tất cả điểm bằng 0 vì API vẫn cho duyệt danh mục.

### Tính bằng tay

Với [trọng số mặc định](../../../backend/intelligence.py#L31), lấy tổng từng trọng số trong bảng nhân mức đáp ứng rồi làm tròn một chữ số thập phân. Nếu tùy biến `AEROLINK_WEIGHTS`, hệ thống chia lại theo tổng trọng số và trả `weights` đã chuẩn hóa. Các thành phần trong phản hồi làm tròn 5 số lẻ sau khi tính tổng.

| Tiêu chí | Điểm tối đa | Mức đáp ứng trước nhân |
|---|---:|---|
| Bắt buộc | 38 | Tỷ lệ yêu cầu đã khai báo, kỹ năng trùng chỉ tính một lần |
| Ưu tiên | 8 | Tỷ lệ khớp sau khi bỏ trùng với bắt buộc. Không có ưu tiên dùng 0,5 |
| Ngữ nghĩa | 20 | Cosin giữa hai vectơ chuẩn hóa, chặn về [0, 1] |
| Chuyển đổi | 8 | Số gợi ý chưa xác nhận liên quan chia số kỹ năng bắt buộc và ưu tiên |
| Khoảng cách | 6 | 1 / (1 + km / 15), Haversine giữa hai điểm mẫu, thiếu vùng dùng 0,5 |
| Ngân sách | 6 | Tối đa 1, lấy ngân sách chia max(1, học phí đường học), chưa nhập dùng 0,5 |
| Lịch | 4 | 1 − số khóa xung đột / max(1, số khóa), chưa nhập dùng 0,5 |
| Sở thích | 6 | Tên ngành hoặc chức danh khớp thì 1, khác thì 0, chưa nhận diện dùng 0,5 |
| Lương | 4 | Tối đa 1, lương của nghề chia mức kỳ vọng, chưa nhập dùng 0,5 |

Ngân sách và kỳ vọng bằng 0 được coi là chưa nhập ở bước xếp hạng. Nếu không phủ được đường học thì thành phần ngân sách và lịch bằng 0. Không có tín hiệu nghề nghiệp thì toàn bộ thành phần bằng 0. Cần phân biệt với khả năng chi trả và lịch di chuyển chi tiết ở bước tiếp theo.

**D10, nghề được chọn J01.** Khớp 1/4 kỹ năng bắt buộc và 1/4 ưu tiên, không có gợi ý chuyển đổi. Năm thành phần cuối đều 0,5. Tại máy này, 38 × 0,25 + 8 × 0,25 + 20 × 0,71894 + 8 × 0 + 26 × 0,5 = 38,8788, hiển thị **38,9**. Staging dùng cosin 0,58301, được **36,2**. Cả hai đều ghi thiếu chứng chỉ kho và chưa xác nhận học vấn. Nghề đứng đầu lần lượt là J06 và J02, khác với nghề J01 người dùng muốn xem.

## 3. Lỗi phát hiện và kiểm lại

| Mức | Tình huống quan sát trước sửa | Xử lý và kết quả |
|---|---|---|
| P1 | Chỉ khai khu vực Lộc An – Bình Sơn vẫn có điểm đầu 15,7. Chỉ khai lương 5 triệu có 15,0 | Chỉ xếp theo điểm khi có tín hiệu nghề. Trường hợp D02 cùng khai khu vực, ngân sách và lương giữ 40 điểm bằng 0 |
| P1 | “Không muốn làm Logistics” từng cộng toàn bộ điểm sở thích cho Logistics. Tên buổi nằm trong câu phủ định vẫn khớp | Kiểm tra mệnh đề khẳng định và cụm trọn vẹn. D14 về 0, D15 chỉ giữ Kho vận, D19 không tính buổi tối là giờ rảnh |
| P1 | Từ khóa cũ còn tồn tại dù bị phủ định ở câu sau. Danh sách phủ định sau dấu phẩy mất phạm vi | Loại từ khóa mâu thuẫn và tiếp tục phủ định khi liệt kê. D07 giữ 0, D09 không gợi ý quản lý vật tư |
| P1 | Bộ đọc CV dùng chuỗi con, có thể nhận MOS từ COSMOS hoặc chứng chỉ và bằng cấp chưa có | [Lọc CV](../../../backend/documents.py#L60) kiểm tra ranh giới từ, bỏ mệnh đề có dấu hiệu phủ định, đang học, chờ cấp, hết hạn. Có bài thử khẳng định lẫn phủ định. Vẫn cần người dùng kiểm lại |

Kết quả kiểm thử logic riêng đạt 30/30, gồm 15 trường hợp V5 và 15 trường hợp hồi quy. Các ca mô phỏng không độc lập thống kê. Ví dụ D03 và D04 chỉ khác cách viết, D10 và D11 chỉ khác học vấn.

| Đối chứng | Điều quan sát được trong lần chạy |
|---|---|
| D01, D02, D05, D06, D07, D14, D17 | Hai bản TerraWing không có điểm dương. D05 viết “Exxcell” ngoài từ điển. D06 khai làm gốm và chơi violon |
| D03, D04 | Hai tên chuẩn và hai bí danh cho cùng thứ tự và điểm trong mỗi bản. J09 đạt 39,1 local và 43,5 staging |
| D08 | Hai kỹ năng chung cho nhiều nghề. Cả hai bản đưa J33 lên đầu, J12 và J24 đổi chỗ |
| D10, D11 | Thay học vấn trống bằng THPT đổi cờ học vấn, điểm J01 không đổi |
| D12, D13 | Đủ kỹ năng J01 vẫn thiếu chứng chỉ nếu không khai. Có chứng chỉ thì đường học trống, điểm local vẫn 69,1 |
| D16, D18 | Hỗn hợp nghề tự do và kỹ năng giao hàng đưa J22 lên đầu cả hai. Công nhân đóng gói cho J04 và J15 khác nhau |
| D17 | “Computer repair” gợi ý sửa chữa máy tính ở local, staging không gợi ý. Chưa xác nhận nên điểm đều 0 |
| D20 | J35 đứng đầu dù học vấn THCS chưa đạt. Điểm 60,8 cục bộ và 55,0 staging không bảo đảm đủ điều kiện |

## 4. So với TF-IDF

Đường cơ sở học TF-IDF 1–2 từ chỉ trên 40 mô tả nghề. Truy vấn dùng nghề, kinh nghiệm, kỹ năng và sở thích gốc sau bỏ dấu. Không có luật phủ định, trọng số hay ánh xạ bí danh. Đây là đối chiếu hai cách triển khai trọn vẹn, chưa tách được tác dụng riêng của từng thành phần. Không so trực tiếp trị số cosin của TF-IDF với thang 100.

Trên 20 hồ sơ D, TF-IDF có điểm dương ở 16, gồm cả D07 và D14 có phủ định. TerraWing có điểm dương ở 13 hồ sơ cho cả hai cấu hình. Chỉ đếm trùng hạng trên 13 hồ sơ mà cả ba cùng có tín hiệu. Dùng thứ tự mã khi hòa. Mỗi cặp có tối đa 13 × 3 = 39 nghề trùng trong ba hạng đầu, tính theo giao hai tập của từng hồ sơ.

| Cặp | Trùng vị trí đầu | Giao hai tập ba nghề đầu |
|---|---:|---:|
| Local và staging | 7/13 | 33/39 |
| Local và TF-IDF | 5/13 | 26/39 |
| Staging và TF-IDF | 10/13 | 26/39 |

**Đồng thuận không đo chất lượng.** Các phương pháp có thể cùng sai. Nếu hỏi vì sao cần AI, có thể trình diễn D17 và hai cách mã hóa ngữ nghĩa. Chưa thể kết luận mô hình phức tạp hơn cho tư vấn tốt hơn. Cần chấm độc lập trước khi đổi trọng số dựa trên kết quả.

## 5. Quy trình chấm độc lập

Bộ H là 8 hồ sơ hư cấu riêng, không gán sẵn đáp án. [Bộ phiếu mù](../../../research/v5_ai/results/blind) có 40 nghề mỗi hồ sơ, tổng 320 cặp cho mỗi người chấm. Mỗi người nhận cùng [mô tả hồ sơ](../../../research/v5_ai/results/blind/profiles.csv), [mô tả nghề](../../../research/v5_ai/results/blind/jobs.csv) và đúng một phiếu [A](../../../research/v5_ai/results/blind/A.csv) hoặc [B](../../../research/v5_ai/results/blind/B.csv). Người điều phối giữ [phiếu phân xử](../../../research/v5_ai/results/blind/final.csv), thứ hạng và kết quả máy. Không gửi thư mục cha cho giám khảo.

1. Đóng băng phiên bản và K=3. Chọn hai người am hiểu yêu cầu nghề, chưa xem đầu ra, chấm độc lập. Thống nhất tiêu chuẩn bằng ví dụ ngoài bộ H. Chỉ chấm mức phù hợp nghề theo hồ sơ và yêu cầu được cấp, không chấm việc làm thực, chất lượng giao thông hoặc thu nhập.
2. Chấm đủ các cặp theo thứ tự phiếu đã xáo với seed 51005 và 51006. Ghi ở cột `grade` và dẫn chứng ngắn tại `reason`. Mức 2 là đáp ứng rõ kỹ năng, học vấn và chứng chỉ bắt buộc. Mức 1 có kỹ năng liên quan và thiếu hụt có cơ sở để học thêm. Mức 0 không phù hợp theo bằng chứng. Thiếu dữ liệu để phán xét thì để trống điểm, ghi lý do. Dùng hồ sơ không ghi chứng chỉ như chưa xác nhận, không giả định chứng chỉ đang có hiệu lực.
3. Giữ bản gốc. Người thứ ba xử lý riêng cặp bất đồng, ghi điểm và lý do vào `final.csv`. Không dùng dự đoán để phân xử. Nếu một trong hai người bỏ trống hoặc chưa phân xử xong thì hồ sơ đó bị loại khỏi phép đo cả ba phương pháp. Công bố số cặp đủ hai nhãn, số bất đồng chưa xử lý và danh sách hồ sơ bị loại.
4. [Mã tính](../../../research/v5_ai/score.py) tính đồng thuận thô trên cặp có hai nhãn. Nhãn 1–2 là liên quan. Precision@3 = số liên quan trong ba đầu / 3. Recall@3 chia số đó cho tổng nghề liên quan. DCG@3 cộng (2^nhãn − 1) / log₂(hạng + 1) với hạng từ 1 đến 3. NDCG@3 chia DCG cho DCG lý tưởng. Không có nghề liên quan thì bỏ riêng mẫu số 0 của Recall và NDCG, công bố n thực cho từng trung bình. Bảng điểm toàn 0 được coi là không đề xuất. Không tự thay dữ liệu thiếu bằng 0.
5. Dù chấm đủ, đây chỉ là mức khớp với hai người chấm trên hồ sơ giả định. Để đánh giá sử dụng thực, cần đồng ý tham gia, dữ liệu tối thiểu, chia tập theo người trước hiệu chỉnh và kiểm trên tập giữ lại. Theo [giao thức thực địa](../../field/protocol.md). Chú ý thiên lệch do chọn hồ sơ, môi trường địa phương và cỡ mẫu nhỏ.

## 6. Lặp lại trên máy đã cài

Tại thư mục gốc, chạy các lệnh sau trong PowerShell. Tập lệnh từ chối ghi đè thư mục kết quả. Đổi tên đích mỗi lượt. Bản lưu V5 đã có đủ 28 × 40 × 3 = 3.360 dòng thứ hạng. Chạy lại sang `.runtime/v5/ai-replay` trên cùng máy cho mã kiểm tra SHA-256 trùng ở cả 7 tệp kết quả, gồm bảng thứ hạng, báo cáo JSON và 5 tệp chấm mù. Đây là phép kiểm tái lập trên cùng mã nguồn. Dùng bản sao riêng để chấm và giữ nguyên phiếu trắng trong dự án.

```powershell
.venv\Scripts\python.exe -m pytest -q tests/test_ai_v5.py tests/test_intelligence.py tests/test_v3.py::test_rejected_bridge tests/test_v3.py::test_development_prompts
.venv\Scripts\python.exe -m research.v5_ai.evaluate --out .runtime/v5/ai-run-02
.venv\Scripts\python.exe -m research.v5_ai.score --audit .runtime/v5/ai-run-02/audit.json --ratings .runtime/v5/ai-run-02/blind
```

Kiểm tra với phiếu trắng cho 0/320 cặp đã được hai người chấm, đồng thuận chưa xác định, loại cả 8 hồ sơ. Sau khi thu phiếu có đánh giá thực, sử dụng thư mục bản sao riêng chứa A.csv, B.csv và final.csv khớp đúng phiên bản. Công cụ kiểm tra cấu trúc, không xác thực danh tính hay tính độc lập của người chấm.

### Giới hạn còn lại

Từ điển có thể bỏ sót phương ngữ, câu nhiều vế và phạm vi phủ định phức tạp. Ghép nhãn “Cả ngày” với giờ học ban ngày không kiểm chứng giờ cụ thể. Khoảng cách và ngân sách có thể làm thay đổi thứ hạng theo điều kiện kinh tế hoặc khu vực. Chưa định lượng công bằng giữa các nhóm, chưa đo tác động với người cao tuổi và chưa kiểm chứng hiệu quả tuyển dụng. Không dùng điểm này làm tiêu chí loại ứng viên.
