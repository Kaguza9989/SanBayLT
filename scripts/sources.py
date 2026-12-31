"""Publish the reviewed references as an offline index. Does not visit any URL."""

import json
import re
from pathlib import Path

root = Path(__file__).resolve().parent.parent
text = (root / "DATA_SOURCES.md").read_text(encoding="utf-8")
rows = []
for line in text.splitlines():
    if not line.startswith("| ["):
        continue
    link, date, update, expiry, status = [
        cell.strip() for cell in line.strip("|").split("|")
    ]
    match = re.fullmatch(r"\[(.*?)\]\((https://[^)]+)\)", link)
    if not match:
        raise ValueError(link)
    rows.append(
        {
            "title": match[1],
            "url": match[2],
            "retrieved": date,
            "updated": update,
            "expiry": expiry,
            "status": status,
        }
    )
if not rows:
    raise ValueError("No source records")
(root / "frontend/lib/sources.json").write_text(
    json.dumps(rows, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n"
)
