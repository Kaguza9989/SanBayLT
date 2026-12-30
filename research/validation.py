"""Recalculate the evidence without overwriting the original development runs."""

import json
import os
from pathlib import Path

from backend.intelligence import match
from research.matching import run
from research.shield import evaluate

HERE = Path(__file__).parent


def main() -> None:
    lsa_only = bool(os.getenv("AEROLINK_LSA"))
    if not lsa_only:
        evaluate("shield_cases.json", "competition_shield")
        evaluate("shield_variants.json", "competition_variants")
    cases = json.loads((HERE / "matching_cases.json").read_text(encoding="utf8"))
    rows, summary = run(cases, 3)
    profile = {
        "occupation": "Lao động nông nghiệp",
        "education": "THPT",
        "area": "Lộc An – Bình Sơn",
        "salary": 8_000_000,
        "budget": 3_500_000,
        "availability": "Buổi tối",
        "interests": "Kho vận",
        "experience": "Tôi làm nông nghiệp 10 năm, có kinh nghiệm vận hành máy móc, quản lý vật tư và muốn tìm công việc ổn định gần sân bay Long Thành.",
        "skills": ["Quản lý vật tư", "Vận hành thiết bị"],
    }
    result = match(profile)
    document = {
        "synthetic": True,
        "summary": summary,
        "profile": profile,
        "weights": result["weights"],
        "top3": result["matches"][:3],
        "runs": rows,
    }
    output = "competition_lsa.json" if lsa_only else "competition_matching.json"
    (HERE / output).write_text(
        json.dumps(document, ensure_ascii=False, indent=2) + "\n", encoding="utf8"
    )
    print(summary)
    for job in document["top3"]:
        print(
            job["id"],
            job["title"],
            job["score"],
            job["matched"],
            job["missing"],
            job["plan"]["cost"],
            job["plan"]["weeks"],
            job["reasons"],
        )


if __name__ == "__main__":
    main()
