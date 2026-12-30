"""Replay the historical experiment then vary one lever at a time on paired cohorts."""

import csv
import json
from pathlib import Path
from statistics import median

from backend.optimization import SimulationRequest, simulate

ROOT = Path(__file__).resolve().parent
GRID = {
    "reference": {},
    "budget60": {"budget": 600_000_000},
    "budget180": {"budget": 1_800_000_000},
    "demand60": {"demand_pct": 60},
    "demand150": {"demand_pct": 150},
    "fees75": {"tuition_pct": 75},
    "fees150": {"tuition_pct": 150},
    "capacity50": {"capacity_pct": 50},
    "capacity150": {"capacity_pct": 150},
    "longer": {"duration_pct": 150},
    "without_last_four_evening": {"course_count": 16},
}


def run():
    old = json.loads((ROOT / "competition_results.json").read_text("utf8"))["pairs"]
    with (ROOT / "competition_results.csv").open(encoding="utf-8-sig") as f:
        original = list(csv.DictReader(f))
    replay, rows, detailed = [], [], []
    for pair in old:
        request = SimulationRequest(**pair["input"])
        result = simulate(request)
        previous = {
            r["id"]: r
            for r in original
            if r["case"] == pair["case"] and int(r["seed"]) == request.seed
        }
        changed = [
            f"{method['id']}.{key}"
            for method in result["methods"]
            for key, value in method.items()
            if key != "elapsed_ms"
            and previous[method["id"]][key] != ("" if value is None else str(value))
        ]
        replay.append(
            {
                "case": pair["case"],
                "seed": request.seed,
                "changed": changed,
                "delta_match": result["vs_greedy"] == pair["vs_greedy"],
                "methods": result["methods"],
            }
        )
    for population in (100, 500, 1000, 5000, 10000):
        for name, options in GRID.items():
            for seed in (2026, 2027, 2028):
                request = SimulationRequest(population=population, seed=seed, **options)
                result = simulate(request)
                delta = result["vs_greedy"]
                detailed.append(
                    {
                        "scenario": name,
                        "input": request.model_dump(),
                        "vs_greedy": delta,
                        "count_proven": result["count_proven"],
                        "elapsed_ms": result["elapsed_ms"],
                    }
                )
                for method in result["methods"]:
                    rows.append(
                        dict(
                            scenario=name,
                            seed=seed,
                            population=population,
                            synthetic=True,
                            **method,
                        )
                    )
    stats = []
    for size in sorted({r["population"] for r in rows}):
        section = [r for r in rows if r["population"] == size]
        values = [
            p["vs_greedy"]["trained"]
            for p in detailed
            if p["input"]["population"] == size
        ]
        stats.append(
            {
                "population": size,
                "wins": sum(v > 0 for v in values),
                "ties": values.count(0),
                "losses": sum(v < 0 for v in values),
                "median_ms": round(
                    median(r["elapsed_ms"] for r in section if r["id"] == "cp_sat"), 3
                ),
            }
        )
    with (ROOT / "policy_v3.csv").open("w", encoding="utf-8-sig", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)
    report = {"synthetic": True, "replay": replay, "grid": detailed, "stats": stats}
    (ROOT / "policy_v3.json").write_text(
        json.dumps(report, ensure_ascii=False, indent=2) + "\n", "utf8"
    )
    print(stats, [r["changed"] for r in replay if r["changed"]][:1])


if __name__ == "__main__":
    run()
