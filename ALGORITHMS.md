# Thuật toán đề xuất nghề và lộ trình học

Xem thêm [ví dụ tính lại điểm J06](docs/AI_EXPLANATION.md), [thuật toán phân bổ và chỉ số phù hợp](docs/ALGORITHM_EXPLANATION.md) và [lượt đánh giá mới](docs/EXPERIMENT_RESULTS.md). Số liệu kiểm thử bên dưới mô tả mốc phát triển ban đầu.

Mã xử lý nằm trong [backend/intelligence.py](backend/intelligence.py). Dữ liệu đầu vào được mô tả trong [DATA_SOURCES.md](DATA_SOURCES.md). Bài toán ngân sách tập thể có [đặc tả CP-SAT riêng](OPTIMIZATION.md). AeroShield có mã đối chiếu tại [backend/shield.py](backend/shield.py).

## Từ kinh nghiệm sang kỹ năng

1. Chuẩn hóa chữ hoa, dấu tiếng Việt, khoảng trắng. Tìm cụm từ dài nhất trong từ điển 100 kỹ năng cùng các cách gọi tương đương. Ví dụ “vận hành máy móc” được gộp vào “Vận hành thiết bị”.
2. Tách câu và kiểm tra các từ phủ định gần cụm từ. Với mô tả “làm nông, chưa vận hành máy móc”, kỹ năng vận hành sẽ bị loại khỏi danh sách suy luận từ nghề.
3. Áp dụng luật chuyển đổi cho sáu lĩnh vực. Chẳng hạn kinh nghiệm nông nghiệp có thể liên quan đến quản lý vật tư, kiểm soát chất lượng và bảo quản hàng hóa. Mỗi gợi ý là một câu hỏi cần người dùng xác nhận.
4. Khi người dùng bấm phân tích, MiniLM có thể đề nghị thêm kỹ năng từ tối đa tám cụm ngắn chưa có trong từ điển, kể cả phần kinh nghiệm trích từ CV. Mỗi cụm có từ 2 đến 18 từ. Bỏ qua một số mẫu phủ định, liên hệ và thuộc tính cá nhân. Chỉ đề xuất khi cosin cao nhất đạt 0,76 và cách điểm thứ hai ít nhất 0,08. Đây là ngưỡng thử nghiệm, không thể dùng để xác minh năng lực.
5. Chỉ kỹ năng tự khai hoặc đầu ra của khóa người dùng xác nhận đã hoàn thành được đưa vào tập kỹ năng hiện tại. Luật chuyển đổi có thể giúp khám phá nghề nhưng không được dùng để vượt điều kiện bắt buộc. Gợi ý mới từ cụm gần nghĩa hoàn toàn không tham gia xếp hạng nếu chưa được người dùng chọn. Cần kiểm chứng văn bằng ngoài hệ thống.

Cách này hạn chế việc coi suy luận thành sự thật nhưng vẫn có thể hiểu sai lời phủ định phức tạp, từ viết tắt hoặc bối cảnh nghề. Mô-đun đọc CV dùng trích xuất văn bản, OCR và quy tắc nhận dạng. Mô hình ngữ nghĩa tham gia khâu tìm nghề liên quan.

## Biểu diễn ngữ nghĩa tại máy

Khi đã tải mô hình, hệ thống dùng [paraphrase-multilingual-MiniLM-L12-v2](https://huggingface.co/sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2) của Sentence Transformers. Mô hình ONNX lượng tử hóa được chạy trên CPU, kết hợp bộ tách từ của cùng phiên bản. Tính trung bình các vector token có mặt trong mặt nạ chú ý, chuẩn hóa độ dài vector 384 chiều, sau đó tính tích vô hướng để lấy độ tương tự cosin. Cách triển khai dựa trên [tài liệu tối ưu suy luận](https://www.sbert.net/docs/sentence_transformer/usage/efficiency.html) và [ONNX Runtime](https://onnxruntime.ai/docs/get-started/with-python.html).

Cài đặt tùy chọn sau khi chuẩn bị môi trường Python, cần Internet cho lần tải khoảng 128 MB.

```powershell
.venv\Scripts\python -m backend.fetch_model
```

Tải vào `.models/minilm`, đối chiếu SHA-256 của hai tệp và khởi động lại API. Khi không có mô hình, mã băm không khớp hoặc bật biến môi trường `AEROLINK_LSA=1`, hệ thống dùng [phân tích ngữ nghĩa tiềm ẩn](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.TruncatedSVD.html) với TF-IDF đơn từ và cặp từ, SVD 40 chiều, hạt giống 42. Tập huấn luyện LSA chỉ gồm danh mục mẫu, khóa học, từ đồng nghĩa và luật chuyển đổi. Chất lượng của LSA phụ thuộc mạnh vào vốn từ này. API trả tên mô hình thực tế qua trường `model`.

Khi xếp hạng, cả hai phương án chỉ mã hóa tên nghề hoặc ngành quan tâm đã nhận diện, kỹ năng trong từ điển và gợi ý từ luật chuyển đổi. Hồ sơ tự do không được chuyển đến dịch vụ bên ngoài. Chỉ mục tạm thời lưu vector các mô tả tuyển dụng và kỹ năng mẫu, không lưu truy vấn cá nhân.

## Điểm khám phá nghề

Điểm bằng 100 lần tổng các thành phần sau khi nhân với trọng số đã chuẩn hóa. Làm tròn đến một chữ số thập phân khi sắp xếp. Nếu không có tín hiệu nào để tính, các thành phần được đặt bằng 0. Các trọng số là giả thuyết thiết kế có thể thay đổi, chưa được hiệu chỉnh bằng kết quả tuyển dụng thực địa.

| Thành phần | Trọng số mặc định | Ý nghĩa |
|---|---:|---|
| required | 38 | Tỷ lệ kỹ năng bắt buộc đã khai báo. Chiếm phần lớn nhất vì có thể giải thích và kiểm tra trực tiếp. |
| preferred | 8 | Tỷ lệ kỹ năng ưu tiên đã khai báo. Không thay thế bất kỳ điều kiện bắt buộc nào. |
| semantic | 20 | Độ tương tự cosin, chặn trong [0, 1]. Giúp phát hiện sự liên quan giữa các mô tả khác cách diễn đạt. |
| transfer | 8 | Số kỹ năng suy luận chưa xác nhận liên quan đến vị trí chia tổng số kỹ năng bắt buộc và ưu tiên. Trọng số nhỏ vì cần kiểm chứng. |
| distance | 6 | Hàm 1 / (1 + d / 15), d tính bằng km đường chim bay. Mốc 15 km chỉ để thử nghiệm độ nhạy. |
| budget | 6 | Ngân sách học chia học phí lộ trình, tối đa 1. Nếu thiếu phương án học đầy đủ, thành phần này bằng 0. |
| schedule | 4 | Tỷ lệ khóa có nhãn lịch phù hợp với thời gian khai báo. Nếu thiếu phương án học đầy đủ, thành phần này bằng 0. |
| interests | 6 | Bằng 1 khi ngành hoặc tên nghề trùng sở thích đã nhận diện, bằng 0 khi người dùng chọn ngành hoặc nghề khác. |
| salary | 4 | Mức lương của tin chia mức mong muốn, tối đa 1. Chỉ là giả định với tin mô phỏng. |

Nếu thiếu thông tin về ưu tiên, khoảng cách, ngân sách, lịch học, sở thích hoặc mức thu nhập, thành phần tương ứng lấy giá trị trung tính 0,5. Ngân sách và thu nhập khai báo bằng 0 được hiểu là chưa nhập. Chi phí một lượt dùng giả định khoảng cách Haversine nhân 1,3 để mô phỏng độ vòng đường, nhân 1.500 đồng/km. Người dùng cần kiểm tra tuyến và giá thực tế.

Đặt trọng số trước khi khởi động dịch vụ, chẳng hạn để thử bỏ ảnh hưởng của khoảng cách và lương.

```powershell
$env:AEROLINK_WEIGHTS='{"distance":0,"salary":0}'
```

Các khóa còn lại giữ giá trị mặc định, sau đó hệ thống chia lại cho tổng. Mỗi giá trị phải hữu hạn, không âm và tổng phải dương. API trả trọng số qua `weights`, thành phần qua `components` và lý do qua `reasons`. Học vấn và chứng chỉ có danh sách kiểm tra riêng. Điểm này **không phải xác suất trúng tuyển**. Hệ thống xếp các nghề cho người dùng tham khảo, không xếp hạng người lao động cho doanh nghiệp. Không đưa giới tính, hoàn cảnh gia đình hoặc tình trạng tái định cư vào công thức.

## Tìm đường qua nhiều điều kiện tiên quyết

Một khóa cần đồng thời kỹ năng A và B sẽ không thể bắt đầu khi chỉ có A. Đường ngắn nhất thông thường trên đồ thị từng cạnh có thể dẫn đến kết quả sai trong trường hợp này.

- Biểu diễn mục tiêu bằng tập kỹ năng bắt buộc và chứng chỉ. Tách không gian tên chứng chỉ khỏi kỹ năng. Loại các lớp đã đầy trước khi tìm kiếm.
- Bắt đầu từ năng lực người dùng, thêm đầu ra của các khóa có đủ mọi điều kiện tiên quyết. Lặp đến khi tập không tăng. Yêu cầu còn nằm ngoài tập được trả về trong `uncovered`.
- Với các yêu cầu khả thi, tìm ngược tập khóa. Chọn điều kiện thiếu có ít nơi dạy nhất, thử từng khóa cung cấp điều kiện đó rồi bổ sung điều kiện đầu vào. Dùng tập mã khóa đã thăm để tránh lặp. Khi có vòng phụ thuộc, chỉ cách học bổ sung từ bên ngoài vòng mới cho phép tiếp tục.
- Xây thứ tự học bằng cách liên tục lấy các lớp đã đủ đầu vào. Loại tập lớp thừa nếu bỏ đi một lớp vẫn đạt mục tiêu. Xét đồng thời ba cách so sánh và phá hòa bằng mã khóa để tái lập.
- Chế độ **học phí** tối thiểu hóa tổng phí rồi tổng tuần. Chế độ **thời gian** tối thiểu hóa tổng tuần rồi tổng phí. Chế độ **tận dụng** tối đa hóa số kỹ năng sẵn có phân biệt được dùng trong mục tiêu hoặc đầu vào, sau đó giảm học phí và thời gian. Hai chế độ có thể cùng chọn một phương án.
- Giới hạn 3.000 tập lớp cho mỗi vị trí để bảo vệ thời gian phản hồi. Nếu còn nhánh chưa xét, `truncated=true` và lý do nêu rõ chưa chứng minh tối ưu. Độ phức tạp xấu nhất tăng theo hàm mũ số khóa. Trường hợp thiếu điều kiện, hệ thống liệt kê phần chưa bao phủ thay vì xác nhận đạt chuẩn.

Số tuần là tổng thời gian khi học tuần tự. Cảnh báo ngân sách và lịch học được hiển thị riêng, chưa có kết nối lịch khai giảng thực. Không suy ra người học có thể nhận bằng, có suất học hoặc có việc. Bài toán phân bổ nhóm có mô hình giới hạn lịch riêng trong [OPTIMIZATION.md](OPTIMIZATION.md).

Đồ thị giải thích dùng [NetworkX DiGraph](https://networkx.org/documentation/stable/reference/classes/digraph.html) cho nghề hiện tại, nghề mục tiêu, kỹ năng, chứng chỉ, khóa, cơ sở đào tạo, doanh nghiệp và vị trí. Màn hình rút gọn ưu tiên đường học. Bật **Toàn mạng** để xem bên cung cấp, bên tuyển và kỹ năng ưu tiên còn thiếu. Chọn một nút để đọc ý nghĩa cạnh, dùng phím mũi tên khi nút có tiêu điểm để di chuyển.

## Kiểm chứng và giới hạn thực nghiệm

```powershell
.venv\Scripts\python -m pytest -q tests/test_intelligence.py
.venv\Scripts\python -m research.matching
```

Kiểm thử gồm bài có nghiệm biết trước, phụ thuộc vòng, kiểm tra đầu vào đồng thời, bất biến khi thay đổi một số thuộc tính nhạy cảm, LSA và đối chiếu vét cạn 40 trường hợp nhỏ. Trong bản mẫu J01, hồ sơ có kỹ năng quản lý vật tư và vận hành thiết bị cho lộ trình chi phí thấp 2.500.000 đồng trong 12 tuần, phương án nhanh 2.900.000 đồng trong 4 tuần. Đây là kết quả trên danh mục giả lập, không phải báo giá.

Thí nghiệm so sánh số từ chung, TF-IDF, mô hình ngữ nghĩa và giải pháp kết hợp trên cùng 40 nghề và 16 tình huống giả lập. Xáo trộn thứ tự từng lần bằng hạt giống 2026. Mặc định chạy ba lần sau bước khởi động. Thời gian phương pháp kết hợp gồm cả tính đường học và tạo đồ thị. Kết quả từ [CSV](research/matching_results.csv) và [JSON](research/matching_results.json) được tính lại khi chạy lệnh. Các ca thiếu trường `expected` được loại khỏi phép tính cần nhãn.

Các nhãn chỉ dùng để kiểm thử với kỳ vọng nội bộ. Ví dụ LOG01 có hai mục tiêu kỳ vọng J01 và J20, nhưng phương pháp kết hợp chỉ đưa J01 vào ba vị trí đầu trong lần chạy MiniLM. Những nghề gần về kỹ năng hoặc sở thích có thể lấn át lựa chọn khác ngành. Vì mỗi ca chỉ gắn một hoặc hai nhãn, Precision@3 có trần thấp ngay cả khi lấy đủ tất cả nhãn. Cần mẫu độc lập do chuyên gia gán nhãn, đối chiếu độ đồng thuận, tách tập điều chỉnh trọng số và tập đánh giá trước khi suy rộng hiệu quả.
