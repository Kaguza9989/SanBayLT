"""Publish only aggregate experiment output to the static website."""

import csv
import json
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "frontend/lib/evidence.json"


def read(name):
    return json.loads((ROOT / "research" / (name + ".json")).read_text("utf8"))


def summary():
    policy = read("policy_v3")
    validation = read("validation_v3")
    before = read("baseline_v3")
    with (ROOT / "research/policy_v3.csv").open(encoding="utf-8-sig") as f:
        rows = list(csv.DictReader(f))
    return {
        "ranking": [
            dict(
                method=k, **{key: v for key, v in values.items() if key.endswith("@3")}
            )
            for k, values in validation["ranking"]["summary"].items()
        ],
        "profiles": validation["ranking"]["cases"],
        "before": before["holdout"]["passed"],
        "after": validation["holdout"]["passed"],
        "probes": validation["holdout"]["total"],
        "grid": policy["stats"],
        "replay": sum(
            not row["changed"] and row["delta_match"] for row in policy["replay"]
        ),
        "history": len(policy["replay"]),
        "statuses": dict(
            Counter(row["status"] for row in rows if row["id"] == "cp_sat")
        ),
        "base": [
            {
                "method": r["id"],
                "seats": int(r["trained"]),
                "cost": int(r["spent"]),
                "average": int(r["avg_cost"]),
                "fit": float(r["skill_fit_pct"]),
                "ms": float(r["elapsed_ms"]),
            }
            for r in rows
            if r["seed"] == "2026"
            and r["population"] == "1000"
            and r["scenario"] == "reference"
        ],
        "fit_lower": sum(
            row["vs_greedy"]["skill_fit_pct"] < 0 for row in policy["grid"]
        ),
        "cost_higher": sum(row["vs_greedy"]["spent"] > 0 for row in policy["grid"]),
    }


if __name__ == "__main__":
    OUT.write_text(json.dumps(summary(), ensure_ascii=False, indent=2) + "\n", "utf8")
