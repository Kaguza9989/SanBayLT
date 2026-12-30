"""Build the Vietnamese, pre-template jury brief from the local competition evidence.

Run from the project root on Windows after the QA visual-states pass.
No participant details are collected. The generated file is a draft.
"""

import csv
import json
from pathlib import Path

from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import simpleSplit
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas

ROOT = Path(__file__).resolve().parents[1]
RESEARCH = ROOT / "research"
OUT = ROOT / "docs" / "HO_SO_NHAP.pdf"
SHOT = ROOT / ".runtime/competition-qa/screens/graph-390-light.png"
W, H = A4
X, RIGHT = 42, W - 42
WIDTH = RIGHT - X
INK = "#102c48"
TEXT = "#253f59"
MUTED = "#455f73"
BLUE = "#0957c7"
GREEN = "#006b5c"
PAPER = "#f0f5fb"
MINT = "#e6f6f1"
LINE = "#d6e2ee"
WHITE = "#ffffff"
RULES = "https://drive.google.com/file/d/1fCugWOi2jqw5GgoNaG4IJDy_9pGXrUBA/view"
POLICY = "https://dongnai.gov.vn/vi/news/San-bay-Long-Thanh/ho-tro-dao-tao-viec-lam-phuc-vu-san-bay-long-thanh-51051.html"
MODEL = (
    "https://huggingface.co/sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2"
)


def number(n):
    return f"{int(n):,}".replace(",", ".")


def decimal(n):
    return str(n).replace(".", ",")


def build():
    with (RESEARCH / "competition_results.csv").open(encoding="utf-8-sig") as f:
        rows = list(csv.DictReader(f))
    result = json.loads(
        (RESEARCH / "competition_results.json").read_text(encoding="utf8")
    )
    matching = json.loads(
        (RESEARCH / "competition_matching.json").read_text(encoding="utf8")
    )
    base = {r["id"]: r for r in rows if r["case"] == "base" and r["seed"] == "2026"}
    g, c = base["greedy"], base["cp_sat"]
    delta = int(c["trained"]) - int(g["trained"])
    assert len(rows) == 136 and (g["trained"], c["trained"], c["expected"]) == (
        "516",
        "524",
        "445",
    )
    assert result["base_status"] == {"OPTIMAL": 30}
    assert [(r["id"], r["score"]) for r in matching["top3"][:2]] == [
        ("J06", 53.4),
        ("J01", 53.2),
    ]
    assert SHOT.exists(), "Run visual-states.mjs in QA mode first"
    for alias, filename in [("R", "arial.ttf"), ("B", "arialbd.ttf")]:
        pdfmetrics.registerFont(TTFont(alias, str(Path("C:/Windows/Fonts") / filename)))
    pdf = Canvas(str(OUT), pagesize=A4, pageCompression=1, lang="vi")
    pdf.setTitle("AeroLink Đồng Nai | Thuyết minh sáng kiến | Bản thảo")
    pdf.setAuthor("AeroLink Đồng Nai")

    def box(x, y, w, h, fill):
        pdf.setFillColor(HexColor(fill))
        pdf.rect(x, H - y - h, w, h, stroke=0, fill=1)

    def line(x, y, end, color=LINE):
        pdf.setLineWidth(0.75)
        pdf.setStrokeColor(HexColor(color))
        pdf.line(x, H - y, end, H - y)

    def label(x, y, txt, size=11, color=TEXT, font="R", right=False):
        length = pdfmetrics.stringWidth(txt, font, size)
        start = x - length if right else x
        if start < 0 or start + length > W - 14:
            raise ValueError((txt, length, x))
        pdf.setFont(font, size)
        pdf.setFillColor(HexColor(color))
        pdf.drawString(start, H - y, txt)

    def para(y, txt, x=X, width=WIDTH, size=11.4, leading=16.8, color=TEXT, font="R"):
        for chunk in simpleSplit(txt, font, size, width):
            label(x, y, chunk, size, color, font)
            y += leading
        return y

    def header(i, name):
        box(X, 28, 15, 4, BLUE)
        box(X + 17, 28, 6, 4, GREEN)
        label(X + 30, 34, "AeroLink Đồng Nai", 11, INK, "B")
        label(RIGHT, 34, name.upper(), 9, MUTED, "B", True)
        line(X, 47, RIGHT)
        line(X, H - 47, RIGHT)
        label(
            X,
            H - 29,
            "BẢN THẢO    /    30.12.2026     •     Cần chuyển sang mẫu của Ban Tổ chức",
            9,
            MUTED,
        )
        label(RIGHT, H - 29, f"0{i}   /   07", 9, BLUE, "B", True)

    def section(y, title):
        label(X, y, title, 15, INK, "B")

    def note(top, h, headline, txt):
        box(X, top, WIDTH, h, MINT)
        box(X, top, 3, h, GREEN)
        label(X + 14, top + 21, headline, 11.5, GREEN, "B")
        end = para(top + 40, txt, X + 14, WIDTH - 29, 10.7, 15.5, INK)
        assert end - 10 <= top + h, (headline, end, top + h)

    def link(y, title, url):
        label(X, y, title, 11.2, BLUE, "B")
        pdf.linkURL(
            url,
            (X, H - y - 3, X + pdfmetrics.stringWidth(title, "B", 11.2), H - y + 11),
            relative=0,
        )

    header(1, "Student Initiatives for Dong Nai")
    pdf.drawImage(
        str(ROOT / "frontend/public/terminal.png"), 0, H - 276, width=W, height=229
    )
    label(X, 102, "AeroLink", 36, INK, "B")
    label(X, 140, "Đồng Nai", 36, BLUE, "B")
    para(
        176,
        "Chuyển nghề và lập kế hoạch\nđào tạo quanh sân bay Long Thành",
        X,
        263,
        14.2,
        19,
        INK,
        "B",
    )
    label(
        X,
        292,
        "DNTU AIRSHIFT (dự kiến)  •  Đại học Công nghệ Đồng Nai  •  Nhà ga minh họa bằng AI",
        9.4,
        MUTED,
    )
    section(329, "Từ kinh nghiệm làm nông đến một lựa chọn nghề")
    para(
        353,
        "Một người ở khu tái định cư Lộc An – Bình Sơn từng quản lý vật tư và vận hành máy nông nghiệp. Khi đọc tin tuyển người vận hành xe nâng, họ cần biết kinh nghiệm nào dùng lại được, còn thiếu điều kiện gì và học ở đâu cho vừa ca làm. Đây là tình huống minh họa để thiết kế sản phẩm, chưa phải kết quả phỏng vấn.",
    )
    section(451, "Vì sao chọn Long Thành?")
    para(
        475,
        "Cổng thông tin Đồng Nai giới thiệu đề án hỗ trợ đào tạo và tìm việc cho khoảng 4.800 người đến năm 2030, bao gồm nhu cầu dịch vụ và logistics ngoài sân bay [1]. Chỉ tiêu này định hướng lựa chọn vấn đề. Dữ liệu chạy thử được xây dựng riêng.",
    )
    section(561, "Hai quyết định có thể kiểm tra")
    for i, (name, txt) in enumerate(
        [
            (
                "Người dân",
                "Xác nhận kỹ năng, so sánh hai nghề và xem thứ tự học, tổng học phí, thời lượng, chứng chỉ còn thiếu.",
            ),
            (
                "Đơn vị lập kế hoạch",
                "Giữ cùng hồ sơ, lịch lớp và trần chi. So sánh ưu tiên học phí thấp với phương án xét đồng thời mọi lựa chọn.",
            ),
        ]
    ):
        x = X + i * 262
        line(x, 579, x + 247, BLUE)
        label(x, 600, name, 12, BLUE, "B")
        para(620, txt, x, 238, 10.9, 15.4)
    note(
        696,
        80,
        f"Thêm {delta} suất học trong một tình huống có trần chi 1 tỷ đồng",
        "Với 1.000 hồ sơ giả lập, kết quả chuyển từ 516 lên 524 suất. Đây là số chỗ có thể bố trí theo mô hình. Chưa có người được xác nhận việc làm qua AeroLink.",
    )
    pdf.showPage()

    header(2, "Giải pháp  /  Người dân")
    label(X, 88, "Tại sao gợi ý nghề xe nâng?", 24, INK, "B")
    para(
        116,
        "Tình huống thử tại Lộc An – Bình Sơn. Học vấn THPT, học buổi tối, ngân sách 3,5 triệu đồng, quan tâm kho vận. Không yêu cầu CV để bắt đầu.",
    )
    box(X, 167, 192, 416, PAPER)
    pdf.saveState()
    window = pdf.beginPath()
    window.rect(X, H - 569, 192, 385)
    pdf.clipPath(window, stroke=0)
    scale = 192 / 350
    pdf.drawImage(
        str(SHOT),
        X - 20 * scale,
        H - 184 - (844 - 50) * scale,
        width=390 * scale,
        height=844 * scale,
    )
    pdf.restoreState()
    label(X, 599, "Đồ thị chụp từ bản demo trên Chromium.", 9, MUTED)

    def right_block(y, title, content):
        label(254, y, title, 12, BLUE, "B")
        return para(y + 21, content, 254, RIGHT - 254, 10.9, 15.3)

    right_block(
        180,
        "01    Xác nhận trước khi tính",
        "Từ điển và mô hình ngôn ngữ MiniLM gợi ý kỹ năng. Người dùng xác nhận hai mục đã làm là vận hành thiết bị và quản lý vật tư. Gợi ý chưa xác nhận không được tính vào số yêu cầu bắt buộc đã có.",
    )
    right_block(
        304,
        "02    Đọc cả hai lựa chọn",
        "Xe nâng đạt 53,4/100. Kho vận đạt 53,2/100. Mức chênh 0,2 điểm rất nhỏ. Cần so sánh học phí và lịch, tránh diễn giải điểm thành xác suất được tuyển.",
    )
    right_block(
        411,
        "03    Kiểm tra các điều kiện",
        "Hồ sơ đáp ứng 1/3 kỹ năng bắt buộc của nghề xe nâng. Quản lý vật tư là lợi thế bổ sung. Còn thiếu an toàn lao động và vận hành xe nâng. Chứng chỉ vẫn cần xác minh.",
    )
    right_block(
        521,
        "04    Chọn lộ trình có thể giải thích",
        "Học an toàn trước, sau đó mới học vận hành xe nâng. Hai khóa buổi tối lần lượt 3 và 4 tuần. Chi phí 650.000 + 1.950.000 = 2.600.000 đồng.",
    )
    section(636, "Điểm mới đề xuất")
    para(
        660,
        "Nối câu kể đời thường với yêu cầu của từng nghề, cho phép sửa giả định và xem điều kiện của từng khóa. Ở cấp quản lý, cùng câu hỏi về kỹ năng thiếu được chuyển thành bài toán sức chứa và ngân sách trên nhóm giả lập riêng. Cần thử với quy trình tư vấn hiện hành để đo giá trị tăng thêm.",
    )
    line(X, 738, RIGHT)
    para(
        756,
        "Nguồn [2]  •  Hồ sơ minh họa dùng MiniLM, danh mục 40 nghề và 31 khóa. Học phí, lịch và chứng chỉ đều là dữ liệu thử. Mô hình dự phòng có thể xếp thứ tự khác.",
        X,
        WIDTH,
        9.6,
        13.6,
        MUTED,
    )
    pdf.showPage()

    header(3, "Thực nghiệm  /  Quản lý đào tạo")
    label(X, 88, "Một ngân sách, hai cách phân bổ", 23, INK, "B")
    para(
        116,
        "Cấu hình gốc gồm 1.000 người, 20 lớp, 10 ngành, 1.195 vị trí và trần chi 1 tỷ đồng. Mọi phương án xét ca, lịch, điều kiện tiên quyết, sức chứa, thời hạn và nhu cầu. Mỗi người chỉ được cấp một lộ trình dù phải học nhiều lớp.",
    )
    box(X, 182, WIDTH, 32, INK)
    columns = [X + 10, 326, 438, RIGHT - 10]

    def row(y, data, head=False):
        for j, item in enumerate(data):
            label(
                columns[j],
                y,
                item,
                10.6,
                WHITE if head else (GREEN if j == 3 else INK),
                "B" if head or j == 3 else "R",
                j > 0,
            )

    row(202, ["Chỉ số", "Tham lam", "CP-SAT", "Chênh lệch"], True)
    table = [
        ("Suất học", "trained", "+8"),
        ("Vị trí dự kiến đáp ứng", "expected", "+6"),
        ("Kỹ năng đã có trước học", "skill_fit_pct", "+1,81 đpt"),
        ("Chi phí / người (đồng)", "avg_cost", "−31.951"),
        ("Tổng chi (đồng)", "spent", "−1.250.000"),
    ]
    for i, (title, key, diff) in enumerate(table):
        if not i % 2:
            box(X, 214 + i * 28, WIDTH, 28, PAPER)

        def show(r, key=key):
            return decimal(r[key]) + "%" if key == "skill_fit_pct" else number(r[key])

        row(232 + i * 28, [title, show(g), show(c), diff])
    line(X, 354, RIGHT)
    para(
        372,
        "Hạt giống 2026 [3]. Chênh lệch lấy CP-SAT trừ tham lam. Đpt là điểm phần trăm. Kỹ năng đã có là trung bình tỷ lệ yêu cầu đã đáp ứng trước khi học của những người được chọn.",
        X,
        WIDTH,
        9.6,
        13.5,
        MUTED,
    )
    section(426, "Đối chứng được chọn ra sao?")
    para(
        449,
        "Tham lam xét lộ trình rẻ trước, nếu bằng phí thì chọn ít tuần. CP-SAT chọn đồng thời các lộ trình để tối đa số người, rồi giảm chi và tổng tuần học. Cả hai dùng cùng một tập lựa chọn hợp lệ. Mục tiêu số người không tự bảo đảm cơ hội ngang nhau cho những người cần học lâu hơn.",
    )
    section(546, "Nếu thay bộ hồ sơ thì sao?")
    para(
        569,
        "Với 30 hạt giống liên tiếp từ 2026 đến 2055, CP-SAT đạt trạng thái tối ưu trong mô hình ở cả 30 lượt. So với tham lam, số suất tăng từ 2 đến 9, trung vị 6. Chi bình quân giảm ở 30 lượt, nhưng tổng chi tăng ở 13 lượt và giảm ở 17 lượt. Không thể hứa luôn tiết kiệm tổng ngân sách.",
    )
    note(
        668,
        104,
        "445 nghĩa là gì?",
        "Lấy 524 suất nhân tỷ lệ hoàn thành giả định 85% rồi làm tròn được 445 vị trí có thể đáp ứng về kỹ năng. Nếu tỷ lệ hoàn thành là 0%, chỉ số trở về 0. Việc được tuyển còn phụ thuộc nhiều điều kiện ngoài mô hình, cần theo dõi thực tế sau đào tạo.",
    )
    pdf.showPage()

    header(4, "Thí điểm  /  Lộc An – Bình Sơn")
    label(X, 88, "Đo ích lợi trước khi mở rộng", 24, INK, "B")
    para(
        116,
        "Đề xuất 12 tuần, có người hỗ trợ sử dụng tại chỗ, không bắt buộc CV. Chưa có thỏa thuận hợp tác, số người tham gia hoặc nguồn tài trợ được xác nhận.",
    )
    for i, (week, heading, body) in enumerate(
        [
            (
                "Tuần 1–2",
                "Kiểm tra nhu cầu",
                "Mời người tự nguyện mô tả rào cản về ca học, chi phí và đi lại. Chốt đầu mối dữ liệu, quyền rút tham gia và kênh phản hồi.",
            ),
            (
                "Tuần 3–4",
                "Xác minh một đường chuyển nghề",
                "Đề nghị cơ sở đào tạo và bên tuyển kiểm tra đầu vào, lịch, phí, đầu ra và hạn của từng tin. Ghi nguồn, ngày và người phụ trách.",
            ),
            (
                "Tuần 5–6",
                "Thử quy trình bằng hồ sơ giả",
                "Kiểm tra phân quyền, sao lưu, khôi phục, hỗ trợ chữ lớn và kết quả theo nhóm. Chưa đủ điều kiện thì giữ chế độ giả lập.",
            ),
            (
                "Tuần 7–10",
                "Tư vấn có người hỗ trợ",
                "Đảo thứ tự khi so sánh đọc tin gốc và dùng AeroLink. Người chấm độc lập xem người dùng có xác định đúng bước học kế tiếp không.",
            ),
            (
                "Tuần 11–12",
                "Đánh giá và quyết định tiếp tục",
                "Báo số hoàn tất đúng trên tổng số thử, thời gian, trường hợp bỏ dở và sai lệch giữa nhóm. Dừng nếu nguồn sai hoặc không thể rút hồ sơ.",
            ),
        ]
    ):
        y = 172 + i * 74
        line(X, y, RIGHT)
        label(X, y + 21, week, 11.1, GREEN, "B")
        label(145, y + 21, heading, 11.7, INK, "B")
        end = para(y + 39, body, 145, RIGHT - 145, 10.4, 14)
        assert end - 12 < y + 74, heading
    section(567, "Nguồn lực dự kiến trong một tháng")
    para(
        590,
        "Minh họa chi phí vận hành [4] gồm hạ tầng 1.000.000 đồng, sao lưu và theo dõi 300.000 đồng, kiểm duyệt 40 giờ × 80.000 đồng, kỹ thuật 12 giờ × 150.000 đồng. Tổng giả định 6.300.000 đồng/tháng. Đây là dự toán ban đầu, tách khỏi ngân sách học phí mô phỏng và chưa có báo giá.",
    )
    note(
        680,
        95,
        "Từ suất học đến sinh kế",
        "Đề nghị theo dõi tự nguyện sau 3 và 6 tháng. Tách số nhập học, tốt nghiệp, đạt chuẩn và việc làm có xác nhận. Báo cả số mất liên lạc. Chỉ mở rộng khi mỗi nơi có đơn vị xác nhận dữ liệu và người chịu trách nhiệm hỗ trợ.",
    )
    pdf.showPage()

    local = ROOT / "frontend" / "lib"
    refs = {
        item["id"]: item
        for item in json.loads((local / "dongnai.json").read_text("utf8"))
    }
    evidence = json.loads((local / "evidence.json").read_text("utf8"))
    header(5, "Đối chiếu nguồn  /  Đồng Nai")
    label(X, 88, "Một nghề, những điều kiện khác nhau", 23, INK, "B")
    para(
        122,
        "Người trong ví dụ đã quản lý vật tư và vận hành máy nông nghiệp. Trước khi chi tiền học, họ cần đối chiếu ba câu hỏi. Các liên kết màu xanh dẫn tới trang gốc đã đọc ngày 30/12/2026.",
    )
    section(205, "01   Ở gần có từng tuyển công việc này không?")
    para(
        232,
        "Bản tin cập nhật ngày 26/11 ghi nhận vị trí kho – xe nâng của Optima Power Tools Vietnam tại KCN Lộc An – Bình Sơn, Long Thành. Tin nêu một người, tuổi 18–40. Không thấy hạn nộp, mức lương hoặc quy định về chứng chỉ. Cần hỏi lại trước khi ứng tuyển.",
    )
    link(
        320,
        "DN01   /   Trung tâm Dịch vụ việc làm Đồng Nai · tìm Optima",
        refs["DN01"]["url"],
    )
    section(369, "02   Cần hỏi gì khi chọn lớp?")
    para(
        397,
        "D-TEC tại LILAMA 2 giới thiệu nội dung kiểm tra xe, lái an toàn, lấy và xếp hàng. Cần hỏi lịch thực hành, phí trọn gói, đầu vào, bài thi và giấy tờ được cấp. Chưa xác nhận lớp đang mở. Học phí minh họa trong demo không phải báo giá của trường.",
    )
    link(482, "DT01   /   LILAMA 2 · Vận hành xe nâng", refs["DT01"]["url"])
    section(529, "03   Học xong đã đủ điều kiện chưa?")
    para(
        555,
        "Một tin khác của Yong Miao có địa chỉ liên hệ ở Nhơn Trạch yêu cầu chứng chỉ lái xe nâng, ít nhất một năm kinh nghiệm và tiếng Trung cơ bản. Tin hết hạn ngày 25/07/2026. Không chuyển những điều kiện này sang tin Optima.",
    )
    link(
        636,
        "DN05   /   Trung tâm Dịch vụ việc làm Đồng Nai · NTD16417",
        refs["DN05"]["url"],
    )
    note(
        674,
        100,
        "Phạm vi kiểm chứng",
        "Sáu tin lịch sử và hai chương trình có nguồn được lưu riêng. Một thông báo ACV chưa kiểm tra được toàn văn. Các nguồn này không tham gia xếp hạng hay mô phỏng và không xác lập quan hệ hợp tác.",
    )
    pdf.showPage()

    header(6, "Nghiên cứu  /  Kiểm định mở rộng")
    label(X, 88, "Khi nào công cụ chưa tốt hơn?", 23, INK, "B")
    section(133, "Đối chứng trên hồ sơ giả lập giữ riêng")
    para(
        159,
        f"Với {evidence['profiles']} lời kể kèm kỹ năng giả định đã xác nhận, mỗi cách trả ba nghề. P đo phần gợi ý đúng, R đo phần nhãn tìm lại, NDCG ưu tiên đúng ở đầu danh sách. Nhãn nội bộ có thể thiếu. Không có người chấm độc lập.",
    )
    for i, values in enumerate(
        [["Phương pháp", "P@3", "R@3", "NDCG@3"]]
        + [
            [name] + [decimal(row[k]) for k in ("precision@3", "recall@3", "ndcg@3")]
            for name, row in zip(
                ["Từ khóa", "TF-IDF", "MiniLM", "Kết hợp"],
                evidence["ranking"],
                strict=True,
            )
        ]
    ):
        y = 213 + i * 26
        box(X, y, WIDTH, 25, INK if not i else PAPER if i % 2 else MINT)
        for j, (x, txt) in enumerate(
            zip([X + 12, 303, 424, RIGHT - 12], values, strict=True)
        ):
            label(
                x,
                y + 17,
                txt,
                10.8,
                WHITE if not i else INK,
                "B" if not i or i == 4 else "R",
                j > 0,
            )
    para(
        370,
        "Kết hợp và TF-IDF tìm lại cùng tỷ lệ nhãn. Ca bốc vác ở bến bỏ sót kho vận khi dùng kết hợp. Thử riêng nhận diện cách nói cho thấy số câu đạt điều kiện tăng từ "
        + str(evidence["before"])
        + " lên "
        + str(evidence["after"])
        + " trên "
        + str(evidence["probes"])
        + ". Vẫn bỏ sót cách nói đếm số thùng và lỗi gõ ecxel.",
    )
    section(456, "So sánh suất học với tham lam")
    wins = sum(r["wins"] for r in evidence["grid"])
    ties = sum(r["ties"] for r in evidence["grid"])
    para(
        481,
        f"Ba hạt giống, năm quy mô từ 100 đến 10.000 người, 11 cấu hình mỗi quy mô. Thay đổi lần lượt ngân sách, học phí, nhu cầu, thời lượng, số lớp tối và sức chứa. CP-SAT tăng suất ở {wins} lượt, hòa {ties} lượt. Tổng chi tăng ở {evidence['cost_higher']} lượt.",
    )
    for i, r in enumerate(evidence["grid"]):
        y = 552 + i * 18
        label(X, y, number(r["population"]) + " người", 10, INK)
        box(145, y - 9, 285, 10, LINE)
        count = r["wins"] + r["ties"] + r["losses"]
        box(145, y - 9, 285 * r["wins"] / count, 10, GREEN)
        label(RIGHT, y, f"{r['wins']}/{count} lượt tăng", 10, INK, "B", True)
    label(
        X,
        655,
        "Nguồn nội bộ  •  research/validation_v3.json, policy_v3.csv và policy_v3.json",
        9.8,
        MUTED,
    )
    note(
        677,
        96,
        "Giới hạn và bước xác minh",
        "Chưa có người dân tham gia. Đề xuất đối chiếu tin gốc và AeroLink, đổi thứ tự thử, đo tỷ lệ đúng, thời gian và nhu cầu trợ giúp. Báo cả lượt bỏ dở. Việc làm cần theo dõi riêng.",
    )
    pdf.showPage()
    header(7, "Minh chứng  /  Trách nhiệm của đội")
    label(X, 88, "Điều đã và chưa kiểm chứng", 24, INK, "B")
    section(131, "Bằng chứng kỹ thuật")
    para(
        155,
        "Ứng dụng chạy cục bộ, đã kiểm tra năm vai trò. Bản trình diễn dùng danh mục riêng và bỏ cookie khi gọi API. Bộ kiểm định V3 có 76 ca Python và 30 bài Playwright, cùng 276 ảnh giao diện sáng và tối [5]. Đây là thử nghiệm phần mềm trên một máy, chưa có đánh giá của người sử dụng thực địa.",
    )
    para(
        238,
        "Trong 16 hồ sơ do người xây dựng gán nhãn, tỷ lệ nghề kỳ vọng tìm lại được trong ba gợi ý đầu là 0,96875 khi kết hợp và 0,93750 khi dò từ khóa. Phương án kết hợp với LSA cho cùng tỷ lệ. Chưa đủ bằng chứng để quy phần tăng cho MiniLM. AeroShield chỉ gắn cờ rủi ro và sai khác với nguồn hữu hạn.",
    )
    section(337, "Phạm vi sử dụng AI")
    para(
        360,
        "Sản phẩm dùng MiniLM huấn luyện sẵn [6] hoặc LSA để so nghĩa. Các luật, quan hệ tiên quyết và thuật toán tối ưu được mô tả riêng. Trong quá trình phát triển, OpenAI Codex hỗ trợ trực tiếp viết và sửa mã, kiểm thử, chạy thực nghiệm, đối chiếu thể lệ và soạn thảo. Ảnh nhà ga là minh họa do ImageGen hỗ trợ.",
    )
    section(459, "Nguồn và tệp kiểm tra")
    link(
        485,
        "[1]  Cổng thông tin Đồng Nai  •  Đào tạo và việc làm phục vụ sân bay Long Thành",
        POLICY,
    )
    label(
        X, 505, "[2]  backend/catalog.json và research/competition_matching.json", 10.5
    )
    label(
        X,
        525,
        "[3]  research/competition_results.csv và competition_results.json, bộ giải OR-Tools",
        10.5,
    )
    label(
        X,
        545,
        "[4]  docs/THI_DIEM_DONG_NAI.md và docs/CHI_PHI.md, giả định kế hoạch",
        10.5,
    )
    label(
        X,
        565,
        "[5]  docs/qa/v3/README.md, results.json và states.json",
        10.5,
    )
    link(
        585,
        "[6]  Sentence Transformers  •  paraphrase-multilingual-MiniLM-L12-v2",
        MODEL,
    )
    link(609, "Thể lệ cuộc thi  •  Kế hoạch 774-KH/HSV-ĐTN, ngày 23/12/2026", RULES)
    note(
        654,
        116,
        "Cần hoàn thiện trước khi nộp",
        "DNTU AIRSHIFT dự kiến gồm bốn sinh viên năm hai, một học AI và ba học CNTT, trong đó một bạn theo an ninh mạng. Cần xác nhận tên, đội trưởng, đóng góp, lịch sử nguyên mẫu và quyền công bố. Chuyển sang mẫu Ban Tổ chức, kiểm tra số liệu và minh chứng. Bản này chưa được nộp.",
    )
    pdf.showPage()
    pdf.save()
    print(OUT, OUT.stat().st_size)


if __name__ == "__main__":
    build()
