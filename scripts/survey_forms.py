"""Printable field kit. No participant data."""

from pathlib import Path

from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import simpleSplit
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas

OUT = Path(__file__).resolve().parents[1] / "docs" / "PHIEU_KHAO_SAT.pdf"
FORMS = [
    (
        "LD",
        "Người lao động",
        [
            (
                "Điều gì gây khó nhất khi tìm lớp học?",
                [
                    "Chi phí",
                    "Lịch học",
                    "Đi lại",
                    "Thiếu thông tin",
                    "Điều khác",
                    "Không gặp khó",
                ],
            ),
            (
                "Anh/chị thường học được vào lúc nào?",
                ["Ban ngày", "Buổi tối", "Cuối tuần", "Linh hoạt", "Chưa rõ"],
            ),
            (
                "Khi xem một tin việc làm, anh/chị muốn biết gì trước?",
                [
                    "Việc phải làm",
                    "Điều kiện vào làm",
                    "Thu nhập",
                    "Địa điểm",
                    "Điều khác",
                ],
            ),
        ],
    ),
    (
        "DN",
        "Đơn vị tuyển dụng",
        [
            (
                "Với vị trí kho gần đây, điều gì được xem xét trước?",
                [
                    "Thao tác thực tế",
                    "Kinh nghiệm",
                    "Văn bằng hoặc chứng chỉ",
                    "Khả năng làm theo ca",
                    "Khác hoặc chưa rõ",
                ],
            ),
            (
                "Đơn vị thường kiểm tra kỹ năng bằng cách nào?",
                [
                    "Hỏi trong phỏng vấn",
                    "Cho làm thử",
                    "Xem giấy tờ",
                    "Khác hoặc chưa kiểm tra",
                ],
            ),
        ],
    ),
    (
        "DT",
        "Cơ sở đào tạo",
        [
            (
                "Khóa liên quan kho vận gần nhất có đầu ra nào?",
                [
                    "Giấy xác nhận tham dự",
                    "Chứng chỉ sau đánh giá",
                    "Kết quả thực hành",
                    "Không có giấy tờ",
                    "Khác hoặc chưa rõ",
                ],
            ),
            ("Hiện có lớp nhận đăng ký không?", ["Có", "Không", "Chưa xác định"]),
        ],
    ),
]


def build():
    for name, file in [("R", "arial.ttf"), ("B", "arialbd.ttf")]:
        pdfmetrics.registerFont(TTFont(name, "C:/Windows/Fonts/" + file))
    c = Canvas(str(OUT), pagesize=A4, lang="vi")
    c.setTitle("AeroLink Đồng Nai | Phiếu khảo sát tự nguyện")
    w, h = A4

    def text(y, value, size=12, bold=False, color="#173453", x=44):
        c.setFillColor(HexColor(color))
        font = "B" if bold else "R"
        c.setFont(font, size)
        for line in simpleSplit(value, font, size, w - 44 - x):
            c.drawString(x, h - y, line)
            y += size * 1.4
        return y

    def head(code, title):
        text(47, "AEROLINK ĐỒNG NAI     /     " + code, 11, True, "#006b5c")
        text(86, title, 23, True)
        text(
            117,
            "Mã phiếu   P _ _ _ _ _           Đồng ý tham gia     □ Có      □ Không",
            12,
            True,
        )
        text(
            148,
            "Nhóm sinh viên muốn hiểu cách tìm thông tin học nghề và việc làm. Tham gia tự nguyện, có thể bỏ câu hoặc dừng bất kỳ lúc nào. Không ảnh hưởng việc tuyển dụng. Không ghi tên, số điện thoại, CCCD hay thông tin tài khoản.",
            11,
        )
        text(
            213,
            "Chỉ dùng mã để tổng hợp. Nhóm giữ phiếu tối đa 30 ngày. Giữ lại mã để yêu cầu hủy với người điều phối trước khi tổng hợp. Nếu không đồng ý, dừng và không giữ phiếu.",
            11,
            False,
            "#006b5c",
        )
        text(
            797,
            "DNTU AIRSHIFT  •  Tên dự kiến     /     Dùng thử có người điều phối     /     30.12.2026",
            9,
        )
        c.setStrokeColor(HexColor("#b1c8d9"))
        c.line(44, h - 260, w - 44, h - 260)

    for code, title, items in FORMS:
        head(code, title)
        y = text(
            292, "Khoanh một lựa chọn gần nhất cho mỗi câu. Có thể để trống.", 12, True
        )
        for index, (question, options) in enumerate(items, 1):
            y = text(y + 21, str(index) + ". " + question, 13, True)
            for n, option in enumerate(options, 1):
                y = text(y + 3, f"{n}   {option}", 11, False, x=64)
        assert y < 777, y
        c.showPage()
    head("LD  /  THỬ TÁC VỤ", "Bảng thời gian và mức dễ sử dụng")
    text(
        290,
        "Cùng mã phiếu LD. Khoanh thứ tự     GW  Gốc trước     /     WG  Web trước",
        12,
        True,
    )
    text(
        324,
        "Tìm một nội dung học liên quan đến xe nâng. Chỉ ra một điều cần hỏi thêm trước khi đăng ký. Cho biết tin được giao còn nhận hồ sơ hay chưa và căn cứ của câu trả lời.",
        12,
    )
    for y, label in [(411, "G   /   Đọc nguồn gốc"), (566, "W   /   Dùng AeroLink")]:
        text(y, label, 14, True, "#006b5c")
        text(
            y + 28,
            "Thời gian  ______ giây      Đúng đủ   1 Có   0 Không      Cần giúp   1 Có   0 Không",
            11,
        )
        text(y + 56, "Anh/chị thấy việc vừa làm dễ hay khó?", 12, True)
        text(
            y + 82,
            "1  Rất khó       2  Khó       3  Bình thường       4  Dễ       5  Rất dễ",
            12,
        )
        c.line(44, h - y - 105, w - 44, h - y - 105)
    text(
        711,
        "Điều phối viên dừng mỗi lượt sau 180 giây. Nếu bỏ dở, ghi số giây thực và đánh dấu chưa đúng. Bỏ trống toàn bộ lần chưa bắt đầu. Xem đáp án và cách đổi bộ tin trong SURVEY_GUIDE.md.",
        11,
    )
    c.showPage()
    c.save()


if __name__ == "__main__":
    build()
