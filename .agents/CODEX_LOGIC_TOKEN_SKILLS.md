# Bộ kỹ năng Tiết kiệm Token & Tư duy Logic cho Codex / ChatGPT 6.3

Bổ sung **13 kỹ năng chuẩn (`SKILL.md`)** đã kiểm tra mã nguồn, giấy phép và cấu trúc YAML vào `.agents/skills` (nâng tổng lên **49 kỹ năng** cùng 36 kỹ năng thiết kế web trong [WEB_SKILLS.md](WEB_SKILLS.md)).

Tất cả là tệp hướng dẫn Markdown + `agents/openai.yaml` thuần cục bộ, **không** cài kịch bản shell, **không** chạy tiến trình nền, **không** gửi dữ liệu ra API ngoài và **không** thay đổi mã nguồn hay cơ sở dữ liệu TerraWing.

## 1. Nhóm Tiết kiệm Token & Thao tác Chính xác (7 kỹ năng)

Giảm lãng phí token ở đầu vào (đọc tệp/tìm kiếm/diff), vòng lặp thử-sai và đầu ra dư thừa mà vẫn giữ 100% độ chính xác kỹ thuật và bằng chứng kiểm thử.

| Kỹ năng | Cách gọi | Tác dụng chính | Nguồn & Commit | Giấy phép |
|---|---|---|---|---|
| `token-efficiency` | `$token-efficiency` | Đọc chọn lọc theo khoảng dòng, dùng `git diff --stat`, tránh nạp nguyên tệp dài và tránh tìm kiếm lặp thừa. | [undefdev/token-efficiency](https://github.com/undefdev/token-efficiency) · `8dc98e1` | MIT |
| `caveman` | `$caveman` | Chế độ trả lời cô đọng tối đa (bỏ lời mở đầu/xã giao, giữ nguyên 100% mã, đường dẫn, lỗi, số liệu và phủ định). Tắt bằng `"normal mode"`. | [JuliusBrussee/caveman](https://github.com/JuliusBrussee/caveman) · `95227c7` | Apache-2.0 |
| `caveman-review` | `$caveman-review` | Rà soát mã/diff mỗi phát hiện 1 dòng chuẩn `tệp:dòng: lỗi → cách sửa`, giảm mạnh token review. | [JuliusBrussee/caveman](https://github.com/JuliusBrussee/caveman) · `95227c7` | Apache-2.0 |
| `surgical-patch` | `$surgical-patch` | Sửa lỗi đúng tầng hẹp nhất chịu trách nhiệm, không viết lại lan man gây tốn token và phát sinh lỗi dây chuyền (có `agents/openai.yaml` gốc cho Codex). | [JuliusBrussee/caveman](https://github.com/JuliusBrussee/caveman) · `95227c7` | Apache-2.0 |
| `investigate-first` | `$investigate-first` | Xếp hạng giả thuyết và kiểm chứng nguyên nhân trước khi sửa — chặn vòng lặp đoán-sửa đốt token (có `agents/openai.yaml`). | [JuliusBrussee/caveman](https://github.com/JuliusBrussee/caveman) · `95227c7` | Apache-2.0 |
| `safe-refactor` | `$safe-refactor` | Tái cấu trúc mã theo từng ranh giới sở hữu, kẹp kiểm thử trước và sau để bảo toàn hành vi (có `agents/openai.yaml`). | [JuliusBrussee/caveman](https://github.com/JuliusBrussee/caveman) · `95227c7` | Apache-2.0 |
| `verify-and-stop` | `$verify-and-stop` | Dùng tập bằng chứng nhỏ nhất đủ xác nhận điều kiện nghiệm thu rồi dừng đúng lúc, không mở rộng phạm vi thừa (có `agents/openai.yaml`). | [JuliusBrussee/caveman](https://github.com/JuliusBrussee/caveman) · `95227c7` | Apache-2.0 |

## 2. Nhóm Tư duy Logic, Phân tích Căn nguyên & Kiểm chứng (6 kỹ năng)

Tăng độ chặt chẽ logic, loại bỏ suy đoán cảm tính, ép kiểm chứng trước khi tuyên bố hoàn thành.

| Kỹ năng | Cách gọi | Tác dụng chính | Nguồn & Commit | Giấy phép |
|---|---|---|---|---|
| `systematic-debugging` | `$systematic-debugging` | Quy trình gỡ lỗi 4 pha theo nguyên nhân gốc rễ (kèm tài liệu `root-cause-tracing.md`, `defense-in-depth.md`, `condition-based-waiting.md`). | [obra/superpowers](https://github.com/obra/superpowers) · `522986d` | MIT |
| `writing-plans` | `$writing-plans` | Phân rã bài toán phức tạp thành từng bước rõ tệp, hợp đồng và lệnh kiểm thử trước khi sửa mã. | [obra/superpowers](https://github.com/obra/superpowers) · `522986d` | MIT |
| `verification-before-completion` | `$verification-before-completion` | Luật sắt *bằng chứng trước tuyên bố*: buộc chạy lệnh kiểm tra mới nhất và đọc đủ kết quả trước khi kết luận "đã xong/đã đạt". | [obra/superpowers](https://github.com/obra/superpowers) · `522986d` | MIT |
| `test-driven-development` | `$test-driven-development` | Chu trình logic Red–Green–Refactor (kèm `testing-anti-patterns.md`). | [obra/superpowers](https://github.com/obra/superpowers) · `522986d` | MIT |
| `first-principles` | `$first-principles` | Tư duy nguyên lý đầu tiên: đặt câu hỏi yêu cầu có thực sự cần không (Delete First), tách về sự thật nền tảng và dựng lại lời giải tối giản. | [danyuchn/first-principles-skill](https://github.com/danyuchn/first-principles-skill) · `d54f274` | MIT |
| `thinking-partner` | `$thinking-partner` | Hơn 150 mô hình tư duy logic (đảo ngược, hệ quả bậc hai, tư duy hệ thống, pre-mortem, kiểm định giả định — kèm thư mục `references/`). | [mattnowdev/thinking-partner](https://github.com/mattnowdev/thinking-partner) · `ce95b62` | MIT |

## 3. Các gói đã loại bỏ khi rà soát an toàn

- `lokikill123/codex-token-skills` (`memory` và `token-saver`): **không cài** vì chứa đường dẫn cứng của máy khác (`%USERPROFILE%\.codex\MEMORY.md`) và quy tắc cấm chạy kiểm thử/build, trái ngược với `AGENTS.md` và làm giảm chất lượng kết quả.
- `JuliusBrussee/caveman` (`caveman-compress` và `caveman-explore`): **không cài** vì `caveman-compress` kèm script Python gửi văn bản ra API ngoài, còn `caveman-explore` mang frontmatter riêng cho Claude (`model: haiku`).
- Script `.sh` (bash) trong `systematic-debugging`: **không sao chép** để tránh không tương thích Windows PowerShell 5.1; chỉ giữ toàn bộ tài liệu Markdown và `LICENSE.txt`.

## 4. Gợi ý công cụ cấp máy (tùy chọn cài ngoài thư mục dự án)

Theo quy tắc `AGENTS.md`, tác vụ trong kho này không can thiệp thư mục người dùng ngoài `C:\SanBayLT` (`~/.codex`). Nếu bạn muốn giảm thêm 60–90% token từ log terminal (`git`, `pytest`, `npm`) cho Codex CLI trên toàn máy, có thể tự cân nhắc cài thêm:

- **RTK (Rust Token Killer)** — [rtk-ai/rtk](https://github.com/rtk-ai/rtk) (Apache-2.0, bản `v1.4.0` có gói Windows `rtk-x86_64-pc-windows-msvc.zip`), hỗ trợ `rtk init -g --codex`.
- **Context Mode** — [mksglu/context-mode](https://github.com/mksglu/context-mode) (MCP cục bộ giữ đầu ra công cụ lớn ngoài ngữ cảnh chính).
