"""Paired policy comparisons, reproducible locally via python -m research.competition."""

import csv
import json
import platform
import statistics
from collections import Counter
from pathlib import Path

import ortools

from backend.optimization import SECTORS, SimulationRequest, simulate

HERE = Path(__file__).parent
MEASURES = ("trained", "expected", "spent", "avg_cost", "skill_fit_pct")


def main() -> None:
    rows = []
    pairs = []
    # Fixed before evaluating. Vary only synthetic data, never select the best seed.
    inputs = [SimulationRequest(seed=seed) for seed in range(2026, 2056)]
    checks = {
        "limited": {"budget": 500_000_000},
        "demo": {"budget": 1_200_000_000, "demand_pct": 120},
        "no_completion": {"completion_pct": 0},
        "no_demand": {"sector_demand": {s.id: 0 for s in SECTORS}},
    }
    cases = [("base", setting) for setting in inputs]
    cases.extend((name, SimulationRequest(**values)) for name, values in checks.items())
    for name, request in cases:
        result = simulate(request)
        # compare() has already passed every allocation through validate_allocation.
        for row in result["methods"]:
            rows.append(
                {
                    "case": name,
                    "synthetic": True,
                    "seed": request.seed,
                    "population": result["population"],
                    "budget": result["budget"],
                    "demand": result["demand"],
                    "completion_pct": request.completion_pct,
                    **row,
                }
            )
        pairs.append(
            {
                "case": name,
                "input": request.model_dump(),
                "status": result["status"],
                "count_proven": result["count_proven"],
                "vs_greedy": result["vs_greedy"],
            }
        )
    base = [p for p in pairs if p["case"] == "base"]
    summary = {}
    for key in MEASURES:
        values = [row["vs_greedy"][key] for row in base]
        summary[key] = {
            "min": min(values),
            "max": max(values),
            "mean": round(statistics.fmean(values), 3),
            "median": statistics.median(values),
            "ties": values.count(0),
            "positive": sum(x > 0 for x in values),
            "negative": sum(x < 0 for x in values),
        }
    report = {
        "synthetic": True,
        "python": platform.python_version(),
        "ortools": ortools.__version__,
        "base_status": dict(Counter(row["status"] for row in base)),
        "base_vs_greedy": summary,
        "pairs": pairs,
    }
    with (HERE / "competition_results.csv").open(
        "w", encoding="utf-8-sig", newline=""
    ) as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)
    (HERE / "competition_results.json").write_text(
        json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf8"
    )
    print(len(rows), report["base_status"], summary)


if __name__ == "__main__":
    main()
