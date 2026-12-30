"""Reproduce experiment 2 from the project root with python -m research.optimization."""

from __future__ import annotations

import csv
import json
import platform
from pathlib import Path
from typing import Any, get_args

import ortools

from backend.optimization import (
    REGIONS,
    SECTOR_BY_ID,
    SKILLS,
    Scenario,
    SimulationRequest,
    generate_population,
    simulate,
)

ROOT = Path(__file__).resolve().parent
SEEDS = (2026, 2027, 2028)
REPEATS = 3


def save_csv(name: str, rows: list[dict[str, Any]]) -> None:
    with (ROOT / name).open("w", encoding="utf-8-sig", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=rows[0].keys())
        writer.writeheader()
        writer.writerows(rows)


def export_population() -> None:
    records = []
    for index, (worker, area) in enumerate(
        generate_population(1000, SEEDS[0]), start=1
    ):
        records.append(
            {
                "synthetic_id": f"SIM-{index:04d}",
                "region": REGIONS[area][0],
                "known_skills": " | ".join(SKILLS[k] for k in sorted(worker.known)),
                "interests": " | ".join(SECTOR_BY_ID[k].name for k in worker.targets),
                "shifts": {1: "Ngày", 2: "Tối", 3: "Ngày và tối"}[worker.shifts],
                "weeks_available": worker.deadline,
            }
        )
    save_csv("optimization_population.csv", records)


def cases() -> list[SimulationRequest]:
    scaling = [
        SimulationRequest(population=n, budget=n * 1_000_000, seed=seed)
        for n in (100, 500, 1000, 5000, 10000)
        for seed in SEEDS
    ]
    shocks = [SimulationRequest(scenario=s) for s in get_args(Scenario) if s != "base"]
    return scaling + shocks


def main() -> None:
    export_population()
    runs, table = [], []
    for request in cases():
        for repeat in range(1, REPEATS + 1):
            result = simulate(request)
            runs.append(
                {"input": request.model_dump(), "repeat": repeat, "result": result}
            )
            for method in result["methods"]:
                table.append(
                    {
                        "synthetic": True,
                        "seed": request.seed,
                        "repeat": repeat,
                        "scenario": request.scenario,
                        "population": result["population"],
                        "budget": result["budget"],
                        "demand": result["demand"],
                        "completion_pct": request.completion_pct,
                        "count_proven": result["count_proven"],
                        "simulation_ms": result["elapsed_ms"],
                        **method,
                    }
                )
    save_csv("optimization_results.csv", table)
    document = {
        "synthetic": True,
        "python": platform.python_version(),
        "platform": platform.system(),
        "ortools": ortools.__version__,
        "runs": runs,
    }
    (ROOT / "optimization_results.json").write_text(
        json.dumps(document, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )
    print(f"Saved {len(runs)} simulated runs, {len(table)} method comparisons.")


if __name__ == "__main__":
    main()
