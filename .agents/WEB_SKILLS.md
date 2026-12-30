# Bộ kỹ năng web của AeroLink

Có 36 kỹ năng cho Codex trong `.agents/skills`. Mỗi thư mục có một `SKILL.md`. Có thể gọi theo tên ở lượt trao đổi tiếp theo. Web vẫn dùng CSS và Framer Motion đã có. Tài liệu GSAP và Lottie không cài thêm thư viện vào trình duyệt.

## Chọn theo nhu cầu

| Mục tiêu | Ví dụ yêu cầu |
| --- | --- |
| Nhấn mạnh thao tác trên bản đồ | Dùng $map-animation và $accessible-animation để làm nổi bật điểm đã chọn một lần, giữ bản đồ ngoại tuyến. |
| Thẻ nghề và danh sách | Dùng $framer-motion-layout và $micro-interaction để làm mượt lúc lọc thẻ, giữ thứ tự bàn phím và không làm mất tiêu điểm. |
| Kể chuyện bằng hình ảnh | Dùng $svg-animation và $framer-motion-scroll cho đường bay trên trang chủ. Không khóa cuộn hoặc ẩn nội dung khi tắt chuyển động. |
| Biểu đồ và số liệu | Dùng $chart-animation để nhấn mạnh thay đổi giữa hai kịch bản. Luôn giữ nhãn, nguồn và giá trị thật. |
| Kiểu chữ và bố cục | Dùng $frontend-design và $responsive-design để rà trang demo ở 390 và 1366 px với hai chế độ màu. |
| Hiệu năng | Dùng $vercel-react-best-practices và $core-web-vitals để tìm nguyên nhân giật khi tải trang. |

## Nguồn và phiên bản

Bảy skill có trước gồm `60fps-animation`, `accessible-animation`, `micro-interaction`, `page-transition-animation`, `svg-animation` từ iart-ai/web-animation-skills và `framer-motion-layout`, `framer-motion-react` từ C-Jeril/framer-motion-skills. Hai nguồn này có cùng phiên bản với bảng bên dưới.

| Kho GitHub | Commit | Giấy phép skill | 29 skill bổ sung |
| --- | --- | --- | --- |
| [iart-ai/web-animation-skills](https://github.com/iart-ai/web-animation-skills/tree/4aeef54b92e68befcc13c78474921daffb879e81/skills) | `4aeef54b9` | MIT | `glassmorphism`, `lottie-animation` |
| [C-Jeril/framer-motion-skills](https://github.com/C-Jeril/framer-motion-skills/tree/837d7268fc4a3cf5b1f8904616ec97c7485e3eda/skills) | `837d7268f` | MIT | `framer-motion-core`, `framer-motion-gestures`, `framer-motion-scroll`, `framer-motion-variants` |
| [iart-ai/data-animation-skills](https://github.com/iart-ai/data-animation-skills/tree/49b0d47ab08621292daaf61ef4074f8532b5535f/skills) | `49b0d47ab` | MIT | `chart-animation`, `animated-infographic` |
| [iart-ai/map-animation-skills](https://github.com/iart-ai/map-animation-skills/tree/b612231d0c3b084dca47cc244c6802728d68d4c1/skills) | `b612231d0` | MIT | `map-animation` |
| [wshobson/agents](https://github.com/wshobson/agents/tree/6bd882757248cbe78282d8625b61fec169bf3045/plugins/ui-design/skills) | `6bd882757` | MIT | `design-system-patterns`, `interaction-design`, `responsive-design`, `visual-design-foundations`, `web-component-design` |
| [anthropics/skills](https://github.com/anthropics/skills/tree/719bc4d770751e89b8937629f83a2f87bcdef070/skills) | `719bc4d77` | Apache-2.0 | `frontend-design` |
| [addyosmani/web-quality-skills](https://github.com/addyosmani/web-quality-skills/tree/afa8da942115f2961fdbfa80807ea0b232ff6c00/skills) | `afa8da942` | MIT | `accessibility`, `best-practices`, `core-web-vitals`, `performance`, `seo` |
| [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills/tree/18e8440f8e9eebe072fe1617bf19af957e942a97/skills) | `18e8440f8` | MIT | `vercel-react-best-practices`, `vercel-composition-patterns` |
| [greensock/gsap-skills](https://github.com/greensock/gsap-skills/tree/aed9cfd3277740755f6bfc1155c7aa645403b760/skills) | `aed9cfd32` | MIT | `gsap-core`, `gsap-performance`, `gsap-plugins`, `gsap-react`, `gsap-scrolltrigger`, `gsap-timeline`, `gsap-utils` |

Các liên kết trỏ tới commit đã kiểm tra. Với `framer-motion-core`, phần mô tả được đặt trong dấu nháy để YAML đọc đúng dấu hai chấm. Hai thư mục Vercel dùng tên khai báo trong SKILL.md, tương ứng với react-best-practices và composition-patterns ở kho nguồn. Kho này khai báo MIT trong README và SKILL.md, bản cục bộ đính kèm văn bản MIT với nguồn ghi rõ. Các giấy phép trong bảng áp dụng cho tài liệu skill.

Ưu tiên tài liệu Next.js đi kèm bản đang cài và quy ước của AeroLink. Các ví dụ dùng dịch vụ, tài nguyên từ xa hoặc dựng video chỉ để tham khảo. Không đưa dữ liệu người dùng ra ngoài khi thử hiệu ứng.
