"""Upload policy and CV suggestions awaiting user confirmation."""

import re
import subprocess
import sys
from pathlib import Path
from threading import BoundedSemaphore

from fastapi import APIRouter, HTTPException, UploadFile

from .db import BASE
from .intelligence import DENIAL, claim_parts, extract, fold
from .listings import CATALOG

router = APIRouter()
LIMIT = 5 * 1024 * 1024
WORKERS = BoundedSemaphore(2)


def decode(file: UploadFile, extensions: tuple[str, ...]) -> str:
    kind = Path(file.filename or "").suffix.lower().lstrip(".")
    if kind not in extensions:
        raise HTTPException(
            415, "Định dạng hỗ trợ gồm " + ", ".join(extensions).upper() + "."
        )
    data = file.file.read(LIMIT + 1)
    if not data or len(data) > LIMIT:
        raise HTTPException(413, "Tệp rỗng hoặc lớn hơn 5 MiB.")
    if not WORKERS.acquire(timeout=1):
        raise HTTPException(429, "Máy đọc tài liệu đang bận. Vui lòng thử lại.")
    try:
        result = subprocess.run(
            [sys.executable, "-I", str(BASE / "read_document.py"), kind],
            input=data,
            capture_output=True,
            timeout=25,
            check=False,
            creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0),
        )
    except subprocess.TimeoutExpired:
        raise HTTPException(
            422, "Đọc quá lâu. Hãy giảm số trang hoặc kích thước ảnh."
        ) from None
    finally:
        WORKERS.release()
    text = result.stdout.decode("utf-8", errors="replace").strip()
    if result.returncode or not text:
        raise HTTPException(
            422,
            "Không đọc được nội dung. Kiểm tra định dạng, mật khẩu, giới hạn PDF 8 trang hoặc ảnh 12 MP.",
        )
    return text


@router.post("/ocr")
def ocr(file: UploadFile) -> dict:
    return {"text": decode(file, ("png", "jpg", "jpeg", "pdf"))}


def _credentials(text: str) -> tuple[str, list[str]]:
    """Skip negative, future and incomplete claims, even for acronym matches."""
    uncertain = re.compile(
        rf"\b(?:{DENIAL}|dang hoc|dang thi|dang cho|(?:muon|dinh) (?:hoc|lay|thi|dat)|"
        r"du dinh|du kien|muc tieu|sap thi|on thi|het han|bo hoc|sinh vien)\b"
    )
    education_parts, lines = [], []
    for sentence in re.split(r"[.!?;\n]", text):
        claims = [
            part
            for _, part, denied in claim_parts(sentence, uncertain)
            if denied is None
        ]
        education_parts.extend(claims)
        # Retain the heading of a positive certificate list. A trailing
        # expiration statement can apply to the whole list, so skip it.
        if claims and not re.search(r"\bhet han\b", fold(sentence)):
            lines.append(" ".join(claims))
    education = next(
        (
            e
            for e in ["Sau đại học", "Đại học", "Cao đẳng", "Trung cấp", "THPT", "THCS"]
            if any(f" {fold(e)} " in f" {part} " for part in education_parts)
        ),
        "",
    )
    qualifications = CATALOG["certificates"] + ["TOEIC", "IELTS", "MOS", "ICDL"]
    certificates = [
        cert
        for cert in qualifications
        if any(
            f" {fold(cert)} " in f" {line} "
            and (
                "chung chi" in line
                or "giay phep" in line
                or cert in ("TOEIC", "IELTS", "MOS", "ICDL")
            )
            for line in lines
        )
    ]
    return education, certificates


@router.post("/cv")
def cv(file: UploadFile) -> dict:
    text = decode(file, ("docx", "pdf"))
    education, certificates = _credentials(text)
    sections = re.split(
        r"kinh nghiệm(?: làm việc)?[\s:]*", text, 1, flags=re.IGNORECASE
    )
    # No experience heading means no automatic import of the entire document.
    experience = sections[1] if len(sections) == 2 else ""
    experience = re.split(
        r"\n(?:học vấn|chứng chỉ|kỹ năng|mục tiêu)\b",
        experience,
        1,
        flags=re.IGNORECASE,
    )[0]
    return {
        "text": text,
        "skills": extract(text),
        "education": education,
        "certificates": certificates,
        "experience": "\n".join(
            line
            for line in experience.splitlines()
            if not re.search(
                r"@|(?:\d[ .-]*){9}|\b(?:cccd|cmnd|địa chỉ|điện thoại)\b",
                line,
                re.IGNORECASE,
            )
        ).strip()[:2000],
    }
