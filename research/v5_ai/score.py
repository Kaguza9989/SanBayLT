"""Score a frozen blind review only after receiving two distinct human rating sheets."""

import argparse
import csv
import json
import math
from pathlib import Path
from statistics import fmean


def read_ballot(path):
    grades = {}
    with path.open(encoding="utf-8-sig", newline="") as stream:
        for row in csv.DictReader(stream):
            key = row["profile"], row["job"]
            if key in grades or row["grade"] not in ("", "0", "1", "2"):
                raise ValueError(f"Cặp lặp hoặc nhãn sai ở {path.name} {key}")
            if row["grade"] and not row["reason"].strip():
                raise ValueError(f"Thiếu căn cứ ở {path.name} {key}")
            grades[key] = int(row["grade"]) if row["grade"] else None
    return grades


def metrics(grades, ranking):
    def dcg(values):
        return sum((2**v - 1) / math.log2(i + 2) for i, v in enumerate(values[:3]))

    top = [grades[job] for job in ranking[:3]]
    ideal = dcg(sorted(grades.values(), reverse=True))
    relevant = sum(v > 0 for v in grades.values())
    hits = sum(v > 0 for v in top)
    return {
        "precision@3": hits / 3,
        "recall@3": hits / relevant if relevant else None,
        "ndcg@3": dcg(top) / ideal if ideal else None,
    }


def score(audit, ratings):
    top = audit["top3"]
    frozen = audit["handlers"]["local"]["cases"]
    keys = {k for k in frozen if k.startswith("H")}
    pairs = {(k, j) for k in keys for j in frozen[k]["scores"]}
    a, b, final = [
        read_ballot(ratings / name) for name in ("A.csv", "B.csv", "final.csv")
    ]
    if not pairs or any(set(x) != pairs for x in (a, b, final)):
        raise ValueError("Cặp hồ sơ và nghề không khớp với bản đã khóa.")
    both = {p for p in pairs if a[p] is not None and b[p] is not None}
    same = {p for p in both if a[p] == b[p]}
    labels = {p: a[p] if p in same else final[p] for p in both}
    usable = {
        k: {j: labels[k, j] for j in frozen[k]["scores"]}
        for k in sorted(keys)
        if all(labels.get((k, j)) is not None for j in frozen[k]["scores"])
    }
    report = {
        "pairs": len(pairs),
        "both_graded": len(both),
        "agreement": len(same) / len(both) if both else None,
        "pending_disagreements": sum(labels[p] is None for p in both - same),
        "excluded_profiles": sorted(keys - usable.keys()),
        "no_relevant_jobs": [k for k, v in usable.items() if not any(v.values())],
        "status": "Có hồ sơ chấm đủ"
        if usable
        else "Chưa đủ nhãn. Không công bố độ chính xác.",
    }
    if usable:
        for method, table in top.items():
            rows = {k: metrics(v, table[k]) for k, v in usable.items()}
            mean = {}
            for metric in next(iter(rows.values())):
                xs = [r[metric] for r in rows.values() if r[metric] is not None]
                mean[metric] = {"n": len(xs), "mean": fmean(xs) if xs else None}
            report[method] = {"profiles": rows, "macro": mean}
    return report


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--audit", type=Path, required=True)
    parser.add_argument("--ratings", type=Path, required=True)
    args = parser.parse_args()
    report = score(json.loads(args.audit.read_text("utf-8")), args.ratings)
    print(json.dumps(report, ensure_ascii=False, indent=2))
