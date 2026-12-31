"""Aggregate demand, simulated skill supply and program records. No account data."""

import csv
from collections import Counter
from datetime import date
from functools import lru_cache
from io import BytesIO, StringIO
from pathlib import Path
from random import Random
from textwrap import wrap
from threading import Lock
from typing import Annotated, Literal

from fastapi import APIRouter, Depends, HTTPException, Query, Response
from openpyxl import Workbook
from openpyxl.styles import Font
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas

from .auth import DB, Account, ensure
from .db import DEMO
from .listings import CATALOG, catalog

router = APIRouter(prefix="/dashboard")
PDF_LOCK = Lock()


@lru_cache(maxsize=1)
def simulated_workers() -> tuple:
    """Independent population, no holder of an account enters this dataset."""
    rng = Random(2026)
    rows = []
    for _ in range(1000):
        job = rng.choice(CATALOG["jobs"])
        required = job["required"]
        have = set(rng.sample(required, rng.randrange(len(required) + 1)))
        have.update(rng.sample(CATALOG["skills"], rng.randint(1, 4)))
        prior = rng.choice(CATALOG["sectors"])
        moved = (
            prior != job["sector"]
            and have.issuperset(required)
            and rng.choice([True, False])
        )
        rows.append(
            (
                job["id"],
                job["area"],
                frozenset(have),
                not have.issuperset(required),
                moved,
            )
        )
    return tuple(rows)


def dashboard(
    db: DB,
    user: Account,
    area: Annotated[str, Query(max_length=120)] = "",
    sector: Annotated[str, Query(max_length=120)] = "",
    education: Annotated[str, Query(max_length=120)] = "",
    title: Annotated[str, Query(max_length=120)] = "",
    start: Annotated[str, Query(max_length=10)] = "",
    end: Annotated[str, Query(max_length=10)] = "",
) -> dict:
    ensure(user, "admin", "employer", "school")
    try:
        for value in (start, end):
            if value and date.fromisoformat(value).isoformat() != value:
                raise ValueError
        if start and end and start > end:
            raise ValueError
    except ValueError:
        raise HTTPException(422, "Khoảng ngày không hợp lệ.") from None
    data = catalog(db)
    jobs = {}
    demand = Counter()
    sectors = Counter()
    areas = Counter()
    timeline = Counter()
    regional_demand = Counter()
    for i, job in enumerate(data["jobs"]):
        posted = job.get("created", f"2026-{1 + i % 12:02d}-01")
        if (
            area
            and area != job["area"]
            or sector
            and sector != job["sector"]
            or title
            and title.casefold() not in job["title"].casefold()
            or education
            and education != job["education"]
            or start
            and start > posted
            or end
            and end < posted
        ):
            continue
        jobs[job["id"]] = job
        need = job["demand"] - job.get("hired", 0)
        sectors[job["sector"]] += need
        timeline[posted[:7]] += need
        areas[job["area"]] += need
        for skill in set(job["required"]):
            demand[skill] += need
            regional_demand[(job["area"], skill)] += need
    supply = Counter()
    workers = Counter()
    training = Counter()
    regional_supply = Counter()
    moved = 0
    for target, location, known, missing, changed in (
        simulated_workers() if DEMO else ()
    ):
        if target not in jobs:
            continue
        workers[location] += 1
        training[location] += missing
        moved += changed
        supply.update(known)
        regional_supply.update((location, skill) for skill in known)
    skills = [
        {
            "name": s,
            "supply": supply[s],
            "demand": demand[s],
            "gap": max(0, demand[s] - supply[s]),
        }
        for s in sorted(supply.keys() | demand.keys())
    ]
    skills.sort(key=lambda r: (-r["gap"], -r["demand"], r["name"]))
    regions = []
    for place in data["areas"]:
        loc = place["name"]
        if area and area != loc:
            continue
        gap = sum(
            max(0, regional_demand[loc, s] - regional_supply[loc, s]) for s in demand
        )
        regions.append(
            {
                **place,
                "workers": workers[loc],
                "training": training[loc],
                "gap": gap,
                "demand": areas[loc],
            }
        )
    programs = []
    for course in data["courses"]:
        if area and course["area"] != area:
            continue
        overlap = set(course["skills"]).intersection(demand)
        if (sector or title or education or start or end) and not overlap:
            continue
        if "enrolled" in course:
            enrolled, graduates, employed = (
                course[k] for k in ("enrolled", "graduates", "employed")
            )
        else:
            rng = Random(course["id"])
            enrolled = rng.randint(1, course["capacity"])
            graduates = rng.randint(0, enrolled)
            employed = rng.randint(0, graduates)
        programs.append(
            {
                "name": course["title"],
                "capacity": course["capacity"],
                "enrolled": enrolled,
                "graduates": graduates,
                "employed": employed,
                "cost": enrolled * course["cost"],
                "coverage": round(
                    100 * len(overlap) / max(1, len(set(course["skills"]))), 1
                ),
            }
        )
    return {
        "simulated": DEMO,
        "workers": sum(workers.values()),
        "demand": sum(sectors.values()),
        "jobs": len(jobs),
        "courses": len(programs),
        "budget": sum(p["cost"] for p in programs),
        "graduates": sum(p["graduates"] for p in programs),
        "employed": sum(p["employed"] for p in programs),
        "transitions": moved,
        "sectors": [{"name": k, "demand": v} for k, v in sectors.most_common()],
        "areas": regions,
        "skills": skills,
        "timeline": [{"name": k, "demand": timeline[k]} for k in sorted(timeline)],
        "programs": programs,
        "filters": {
            "area": area,
            "sector": sector,
            "education": education,
            "title": title,
            "start": start,
            "end": end,
        },
    }


router.add_api_route("", dashboard, methods=["GET"])


def safe(value: str | float) -> str | int | float:
    if isinstance(value, str):
        cleaned = " ".join("".join(c if c.isprintable() else " " for c in value).split())
        return "'" + cleaned if cleaned.startswith(("=", "+", "-", "@")) else cleaned
    return value


def report_rows(data: dict) -> list[list]:
    rows = [
        ["TerraWing Đồng Nai", "Mô phỏng" if data["simulated"] else "Tổ chức tự khai"],
        ["Địa bàn", "Ngành", "Học vấn", "Tên nghề", "Từ ngày", "Đến ngày"],
        [safe(value) for value in data["filters"].values()],
        [
            "Lao động",
            "Vị trí cần tuyển",
            "Tin",
            "Khóa học",
            "Học phí (đ)",
            "Tốt nghiệp",
            "Có việc",
            "Đổi nghề",
        ],
        [
            data[key]
            for key in (
                "workers",
                "demand",
                "jobs",
                "courses",
                "budget",
                "graduates",
                "employed",
                "transitions",
            )
        ],
    ]
    for kind, labels, keys in (
        ("sectors", ["Nhóm nghề", "Chỗ trống"], ["name", "demand"]),
        ("timeline", ["Tháng đăng tin", "Chỗ trống"], ["name", "demand"]),
        (
            "areas",
            ["Địa phương", "Chỗ trống", "Lao động", "Thiếu kỹ năng (lượt)", "Cần học"],
            ["name", "demand", "workers", "gap", "training"],
        ),
        (
            "skills",
            ["Kỹ năng", "Cung", "Cầu", "Thiếu"],
            ["name", "supply", "demand", "gap"],
        ),
        (
            "programs",
            [
                "Khóa học",
                "Sức chứa",
                "Ghi danh",
                "Tốt nghiệp",
                "Có việc",
                "Chi phí (đ)",
                "Phù hợp (%)",
            ],
            [
                "name",
                "capacity",
                "enrolled",
                "graduates",
                "employed",
                "cost",
                "coverage",
            ],
        ),
    ):
        rows.extend([[], labels])
        rows.extend([[safe(r[key]) for key in keys] for r in data[kind]])
    return rows


def pdf(rows: list[list]) -> bytes:
    path = next(
        (
            p
            for p in (
                Path("C:/Windows/Fonts/arial.ttf"),
                Path("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"),
            )
            if p.is_file()
        ),
        None,
    )
    if path is None:
        raise HTTPException(503, "Cần cài phông chữ Arial hoặc DejaVu Sans.")
    with PDF_LOCK:
        if "Aero" not in pdfmetrics.getRegisteredFontNames():
            pdfmetrics.registerFont(TTFont("Aero", str(path)))
        output = BytesIO()
        doc = Canvas(output, pagesize=(842, 595))
        doc.setTitle("TerraWing Đồng Nai")
        y = 0
        heading = False
        for index, row in enumerate(rows):
            if not row:
                heading = True
                y -= 10
                continue
            small_first = index in (1, 2, 3, 4)
            widths = [96] * 8 if small_first else [285] + [80] * 6
            lines = [
                wrap(str(cell), width=max(5, int((width - 10) / 7))) or [""]
                for cell, width in zip(row, widths)
            ]
            height = 8 + max(map(len, lines)) * 12
            if y - height < 30:
                if y != 0:
                    doc.showPage()
                doc.setFillColorRGB(0.03, 0.13, 0.27)
                doc.rect(0, 545, 842, 50, stroke=0, fill=1)
                doc.setFillColorRGB(1, 1, 1)
                doc.setFont("Aero", 14)
                doc.drawString(38, 564, "TerraWing   /   Đồng Nai    •    " + rows[0][1])
                doc.drawRightString(804, 564, str(doc.getPageNumber()))
                y = 531
            if heading or index in (1, 3):
                doc.setFillColorRGB(0.88, 0.94, 0.99)
                doc.rect(32, y - height, 780, height, stroke=0, fill=1)
            doc.setFillColorRGB(0.03, 0.12, 0.26)
            doc.setFont("Aero", 9)
            x = 38
            for width, cell_lines in zip(widths, lines):
                for i, line in enumerate(cell_lines):
                    doc.drawString(x, y - 13 - i * 12, line)
                x += width
            y -= height
            heading = False
        doc.save()
        return output.getvalue()


@router.get("/export/{extension}")
def export(
    extension: Literal["csv", "xlsx", "pdf"], data: Annotated[dict, Depends(dashboard)]
) -> Response:
    rows = report_rows(data)
    if extension == "csv":
        stream = StringIO(newline="")
        csv.writer(stream).writerows(rows)
        content = stream.getvalue().encode("utf-8-sig")
        mime = "text/csv"
    elif extension == "xlsx":
        workbook = Workbook()
        sheet = workbook.active
        sheet.title = "Nguồn nhân lực"
        sheet.freeze_panes = "B2"
        for index, row in enumerate(rows, 1):
            sheet.append(row)
            if row and (index in (1, 2, 4) or not rows[index - 2]):
                for cell in sheet[index]:
                    cell.font = Font(bold=True, color="184BAD")
        for key in "ABCDEFGH":
            sheet.column_dimensions[key].width = 55 if key == "A" else 24
        output = BytesIO()
        workbook.save(output)
        content = output.getvalue()
        mime = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    else:
        content = pdf(rows)
        mime = "application/pdf"
    return Response(
        content,
        media_type=mime,
        headers={"Content-Disposition": f'attachment; filename="terrawing.{extension}"'},
    )
