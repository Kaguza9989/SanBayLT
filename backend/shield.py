"""Local comparison of notices. Never fetch input or present a domain as a guarantee."""

import re
from datetime import date
from decimal import Decimal
from unicodedata import normalize
from urllib.parse import urlsplit

from fastapi import APIRouter, HTTPException
from fastapi.responses import PlainTextResponse

from .contracts import ShieldInput

router = APIRouter(prefix="/shield")
SAMPLE = {
    "title": "AL-027 · Kho vận Cánh Việt (mô phỏng)",
    "text": "AL-027 | Kho vận Cánh Việt tuyển nhân viên kho vận. Yêu cầu THPT. Lương 9 triệu đồng/tháng. Hạn nộp 20/03/2027. Liên hệ vieclam@canhviet.test. Không thu phí.",
    "url": "/api/shield/reference",
    "simulated": True,
    "deadline": "2027-03-20",
}
TAMPERED = (
    "AL-027 | Kho vận Cánh Việt tuyển nhân viên kho vận. Yêu cầu THCS. "
    "Lương 28 triệu đồng/tháng. Hạn nộp 30/03/2027. Liên hệ tuyendung@nhanhsu.test. "
    "Đặt cọc 500.000 đồng để giữ chỗ phỏng vấn."
)
HISTORIC = {
    "title": "VIAGS Nội Bài · Hành lý · Đã hết hạn, chỉ tham khảo nghiên cứu",
    "url": "https://www.viags.vn/tuyen-dung/nhan-vien-phuc-vu-hanh-ly-viags-noi-bai",
    "text": "VIAGS Nội Bài, nhân viên phục vụ hành lý. Từ THPT, đăng ký trực tuyến đến 30/12/2026. Liên hệ 0243 886 5002.",
    "simulated": False,
    "source": "VIAGS",
    "deadline": "2026-12-30",
    "retrieved": "2026-12-30",
    "updated": "2026-12-31",
    "verification": "Đã đọc mục yêu cầu và hạn đăng ký trên trang VIAGS ngày 31/12/2026. Đây là tóm tắt lịch sử. Chưa xác minh qua nhà tuyển dụng.",
}
MONEY = re.compile(
    r"\b(?:đặt cọc|cọc tiền|đóng cọc|nộp cọc|tiền cọc|đóng phí|phí giữ chỗ|thu phí|nộp phí|"
    r"phí hồ sơ|chuyển khoản|chuyển tiền|nạp tiền|ứng tiền|đóng tiền|mua đồng phục|"
    r"mua (?:trước )?(?:bộ )?(?:dụng cụ|thiết bị|đồ bảo hộ)(?=[^.!?\n]{0,70}\b(?:môi giới|nhận việc|xếp ca|đi làm|giữ chỗ)\b)|"
    r"dat coc|chuyen khoan|dong phi|chuyen tien|nop phi|đặt tiền|phí phỏng vấn|"
    r"thanh toán trước|tạm ứng phí|nộp lệ phí|gửi tiền trước|"
    r"(?:(?:nộp|đóng|chuyển|thu)\s+)?(?:khoản|tiền|phí)\s+(?:ký quỹ|bảo đảm|đảm bảo)|"
    r"(?:nộp|chuyển|gửi|đóng)(?=\s+\d[\d., ]{0,20}(?:đồng|k|nghìn|ngàn|triệu|đ|vnd)\b))\b"
    r"(?:\s+\d[\d., ]{0,20}(?:đồng|triệu|nghìn|ngàn|k|đ|vnd)?)?",
    re.IGNORECASE,
)
NEGATION = re.compile(
    r"(?:không|chẳng|khong|miễn|tuyệt đối không)(?:\s+(?:yêu cầu|phải|cần|được|nên|hề|bắt buộc|thực hiện|bao giờ)){0,3}\s*$",
    re.IGNORECASE,
)
PASSWORD = re.compile(
    r"(?:gửi|đọc|cung cấp|nhập|chụp|xác nhận)\s+(?:mã\s+)?(?:otp|mật khẩu|thẻ ngân hàng|mã pin)\b",
    re.IGNORECASE,
)
URL = re.compile(r"(?:https?://|www\.)[^\s<>]+", re.IGNORECASE)
EMAIL = re.compile(r"[\w.+-]{1,64}@[\w-]+(?:\.[\w-]+)+", re.IGNORECASE)
PAYROLL = re.compile(
    r"lương(?:\s+(?:trả|nhận|thanh toán))?\s+(?:được|qua|bằng|bằng hình thức)\s*$",
    re.IGNORECASE,
)
DEADLINE = re.compile(
    r"\b(\d{1,2})(?:[/-]|\s+tháng\s+)(\d{1,2})(?:[/-]|\s+năm\s+)(\d{4})\b",
    re.IGNORECASE,
)
DIGITS = {
    word: n
    for n, word in enumerate(
        ["không", "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín"]
    )
}
DIGITS.update({"mốt": 1, "tư": 4, "lăm": 5})
UNIT = "(?:" + "|".join(DIGITS) + ")"
NUMBER = rf"(?:\d[\d.,]{{0,19}}|(?:mười|{UNIT}\s+mươi)(?:\s+{UNIT})?|{UNIT})"
CURRENCY = r"(?:triệu|tr|vnd|đồng|đ)"
SALARY = re.compile(
    rf"\b(?:lương|thu nhập)(?:\s+(?:tháng|cơ bản|là|thỏa thuận)){{0,3}}"
    rf"(?:\s*[:\-])?\s*(?:từ |đến )?(?P<low>{NUMBER})(?:\s*(?P<unit>{CURRENCY}))?"
    rf"(?:\s*(?:đến|tới|[-–])\s*(?P<high>{NUMBER})(?:\s*(?P<endunit>{CURRENCY}))?)?\b",
    re.IGNORECASE,
)
EXPERIENCE = re.compile(
    rf"\b(?:kinh nghiệm(?:\s*[:\-])?\s*(?:(?:ít nhất|từ|tối thiểu)\s+)?{NUMBER}\s+(?:tháng|năm)"
    rf"|{NUMBER}\s+(?:tháng|năm)\s+kinh nghiệm)\b",
    re.IGNORECASE,
)
EDUCATION = re.compile(
    r"\b(?:thpt|thcs|đại học|cao đẳng|trung cấp|12/12|9/12)\b", re.IGNORECASE
)
PHONE = re.compile(r"(?<!\d)0(?:[ .-]?\d){9,10}(?!\d)")
LICENCE = re.compile(
    r"\b(?:yêu cầu|bắt buộc|phải)(?:\s+có)?\s+(?:bằng|giấy phép)\s+lái xe\b",
    re.IGNORECASE,
)


def salary_vnd(raw: str, unit: str) -> Decimal | None:
    """Read a numeric amount or Vietnamese integer up to 99. Skip ambiguous units."""
    millions = unit.casefold() in ("tr", "triệu")
    if raw[0].isdigit():
        value = raw.rstrip(".,")
        if millions and re.fullmatch(r"\d+(?:[.,]\d{1,2})?", value):
            return Decimal(value.replace(",", ".")) * 1_000_000
        if not millions and re.fullmatch(r"\d{1,3}(?:[.,]\d{3})+|\d{5,}", value):
            return Decimal(re.sub(r"\D", "", value))
        return None
    if not millions:
        return None
    words = raw.casefold().split()
    if words[0] == "mười":
        amount = 10 + (DIGITS[words[1]] if len(words) == 2 else 0)
    elif len(words) >= 2:
        amount = 10 * DIGITS[words[0]] + (DIGITS[words[2]] if len(words) == 3 else 0)
    else:
        amount = DIGITS[words[0]]
    return Decimal(amount * 1_000_000)


def check(text: str, url: str = "", *, sample_only: bool = False) -> dict:
    text = normalize("NFC", text.strip())
    url = url.strip()
    findings: list[dict] = []
    risk = False

    def issue(label: str, excerpt: str, expected: str) -> None:
        item = {"label": label, "excerpt": excerpt[:200], "expected": expected}
        if item not in findings and len(findings) < 20:
            findings.append(item)

    for pattern, description in [
        (MONEY, "Yêu cầu tài chính"),
        (PASSWORD, "Yêu cầu bí mật đăng nhập"),
    ]:
        for hit in pattern.finditer(text):
            if hit[0].casefold() == "phí hồ sơ" and re.search(
                r"\b(?:kiểm soát|quản lý|hạch toán|đối soát)\s+$",
                text[max(0, hit.start() - 35) : hit.start()],
                re.IGNORECASE,
            ):
                continue
            if hit[0].casefold().startswith("chuyển khoản") and PAYROLL.search(
                text[max(0, hit.start() - 60) : hit.start()]
            ):
                continue
            if not NEGATION.search(text[max(0, hit.start() - 55) : hit.start()]):
                issue(
                    description,
                    hit[0].strip(),
                    "Xác minh độc lập trước khi tiếp tục. Không gửi tiền hoặc mã OTP.",
                )
                risk = True

    links = [link.rstrip(".,)]") for link in URL.findall(text)] + ([url] if url else [])
    lower = text.casefold()
    reference = None
    if "al-027" in lower or "kho vận cánh việt" in lower or url == SAMPLE["url"]:
        reference = SAMPLE
    elif not sample_only and (
        ("viags" in lower and "hành lý" in lower and "nội bài" in lower)
        or HISTORIC["url"] in links
    ):
        reference = HISTORIC

    domain = (
        "canhviet.test"
        if reference is SAMPLE
        else "viags.vn"
        if not sample_only and (reference is HISTORIC or "viags" in lower)
        else None
    )
    for link in links:
        if link == SAMPLE["url"]:
            continue
        try:
            parts = urlsplit(link if "://" in link else "https://" + link)
            host = (parts.hostname or "").casefold().rstrip(".")
        except ValueError:
            issue("Không thể đọc địa chỉ", link, "Đối chiếu thủ công.")
            continue
        if (
            parts.scheme not in ("http", "https")
            or not host
            or parts.username
            or "\\" in link
        ):
            issue(
                "Cấu trúc liên kết bất thường",
                link,
                "Không mở liên kết này trước khi kiểm tra.",
            )
            risk = True
        elif domain and host not in (domain, "www." + domain):
            issue("Tên miền khác nguồn", link, domain)
    if domain:
        for email in EMAIL.findall(text):
            if email.casefold().split("@")[-1] != domain:
                issue("Tên miền email khác nguồn", email, domain)
            elif reference is SAMPLE and email.casefold() != "vieclam@canhviet.test":
                issue("Địa chỉ email khác nguồn", email, "vieclam@canhviet.test")
            elif reference is HISTORIC:
                issue(
                    "Email chưa được đối chiếu",
                    email,
                    "Nguồn tham khảo chỉ xác nhận số điện thoại.",
                )
    if reference:
        for licence in LICENCE.finditer(text):
            if not NEGATION.search(
                text[max(0, licence.start() - 55) : licence.start()]
            ):
                issue(
                    "Yêu cầu giấy phép cần xác minh",
                    licence[0],
                    "Bản tham chiếu không nêu điều kiện giấy phép lái xe.",
                )
        expected_date = date.fromisoformat(reference["deadline"]).strftime("%d/%m/%Y")
        for found in DEADLINE.finditer(text):
            if f"{int(found[1]):02}/{int(found[2]):02}/{found[3]}" != expected_date:
                issue("Ngày khác hạn đăng ký", found[0], expected_date)
        for condition in EXPERIENCE.finditer(text):
            if not NEGATION.search(
                text[max(0, condition.start() - 55) : condition.start()]
            ):
                issue(
                    "Điều kiện kinh nghiệm cần xác minh",
                    condition[0],
                    "Bản tham chiếu không nêu thời gian kinh nghiệm tối thiểu.",
                )
        for match in SALARY.finditer(text):
            first = salary_vnd(match["low"], match["unit"] or match["endunit"] or "")
            second = (
                salary_vnd(match["high"], match["endunit"] or match["unit"] or "")
                if match["high"]
                else None
            )
            amounts = {first, second} - {None}
            if not amounts:
                continue
            if reference is HISTORIC:
                issue(
                    "Chưa xác nhận mức lương",
                    match[0],
                    "Nguồn tham khảo không nêu mức cố định.",
                )
            elif amounts != {9_000_000}:
                issue("Mức lương khác nguồn", match[0], "9 triệu đồng/tháng")
        for value in EDUCATION.findall(text):
            if value.lower() not in ("thpt", "12/12"):
                issue("Trình độ khác nguồn", value, "THPT")
        for value in PHONE.findall(text):
            expected = (
                "0243 886 5002"
                if reference is HISTORIC
                else "Nguồn mẫu chỉ nhận email."
            )
            if re.sub(r"\D", "", value) != re.sub(r"\D", "", expected):
                issue("Liên hệ khác nguồn", value, expected)

    # A text match requires the whole normalized reference. A URL alone never authenticates unseen content.
    exact = bool(
        reference
        and " ".join(reference["text"].casefold().split()) == " ".join(lower.split())
    )
    status = (
        "risk"
        if risk
        else "mismatch"
        if findings and domain
        else "match"
        if exact
        else "unknown"
    )
    risk_labels = {
        "Yêu cầu tài chính",
        "Yêu cầu bí mật đăng nhập",
        "Cấu trúc liên kết bất thường",
    }
    severe = sum(1 for item in findings if item["label"] in risk_labels)
    diffs = len(findings) - severe
    risk_score = (
        0
        if status == "match"
        else min(100, severe * 45 + diffs * 15)
        if findings
        else 15
    )
    return {
        "status": status,
        "findings": findings,
        "reference": reference,
        "risk_score": risk_score,
        "score_rule": "Quy tắc cộng khai: +45/dấu hiệu tiền–OTP–liên kết bất thường, +15/sai lệch đối chiếu, 15 nếu chưa có nguồn kiểm chứng, 0 nếu khớp toàn văn. Chỉ báo hỗ trợ, không phải xác suất lừa đảo.",
    }


@router.get("/sample")
def sample() -> dict:
    return {"text": TAMPERED, "original": SAMPLE["text"], "url": SAMPLE["url"]}


@router.get("/reference", response_class=PlainTextResponse)
def reference() -> str:
    return f"{SAMPLE['title']}\n\n{SAMPLE['text']}\n\nTài liệu mô phỏng. Không phải tin tuyển dụng thực tế."


@router.post("")
def assess(form: ShieldInput, *, sample_only: bool = False) -> dict:
    if not (form.text.strip() or form.url.strip()):
        raise HTTPException(422, "Nhập nội dung hoặc đường dẫn cần kiểm tra.")
    return check(form.text, form.url, sample_only=sample_only)
