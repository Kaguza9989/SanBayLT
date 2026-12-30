"""Short-lived, local document reader. No uploads are retained here."""

import io
import math
import sys
from pathlib import Path
from zipfile import ZipFile

from defusedxml.ElementTree import fromstring
from PIL import Image, ImageOps

Image.MAX_IMAGE_PIXELS = 12_000_000


def recognize(image: Image.Image) -> str:
    import tesserocr

    image = ImageOps.exif_transpose(image).convert("L")
    image.thumbnail((2800, 2800))
    with tesserocr.PyTessBaseAPI(
        path=str(Path(__file__).resolve().with_name("tessdata")),
        lang="vie+eng",
        psm=tesserocr.PSM.SINGLE_BLOCK,
    ) as api:
        api.SetImage(ImageOps.autocontrast(image))
        return api.GetUTF8Text()


def read_docx(data: bytes) -> str:
    with ZipFile(io.BytesIO(data)) as archive:
        entries = archive.infolist()
        if (
            len(entries) > 400
            or sum(e.file_size for e in entries) > 24_000_000
            or any(e.filename.casefold().endswith("vbaproject.bin") for e in entries)
            or archive.getinfo("word/document.xml").file_size > 3_000_000
            or "[Content_Types].xml" not in archive.namelist()
        ):
            raise ValueError
        root = fromstring(archive.read("word/document.xml"))
        ns = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
        return "\n".join(
            "".join(t.text or "" for t in p.iter(ns + "t")) for p in root.iter(ns + "p")
        )


def read_pdf(data: bytes) -> str:
    import pypdfium2 as pdfium

    pages = []
    with pdfium.PdfDocument(data) as doc:
        if not 1 <= len(doc) <= 8:
            raise ValueError
        for page in doc:
            textpage = page.get_textpage()
            if textpage.count_chars() > 100_000:
                raise ValueError
            text = textpage.get_text_bounded().strip()
            if not text:
                width, height = page.get_size()
                if not 0 < min(width, height) or not math.isfinite(max(width, height)):
                    raise ValueError
                scale = min(3.0, 2600 / max(width, height))
                bitmap = page.render(scale=scale)
                text = recognize(bitmap.to_pil())
                bitmap.close()
            pages.append(text)
            textpage.close()
            page.close()
    return "\n".join(pages)


def read(data: bytes, kind: str) -> str:
    if kind == "pdf" and data.startswith(b"%PDF-"):
        return read_pdf(data)
    if kind == "docx" and data.startswith(b"PK\x03\x04"):
        return read_docx(data)
    if kind in ("png", "jpg", "jpeg"):
        with Image.open(io.BytesIO(data), formats=["JPEG", "PNG"]) as image:
            if (
                image.format != ("PNG" if kind == "png" else "JPEG")
                or image.width * image.height > 12_000_000
            ):
                raise ValueError
            return recognize(image)
    raise ValueError


if __name__ == "__main__":
    text = read(sys.stdin.buffer.read(), sys.argv[1]).strip().replace("\x00", "")
    sys.stdout.buffer.write(text[:20000].encode("utf8"))
