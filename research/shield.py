"""Run with python -m research.shield. Synthetic internal test, no live data or links."""

import csv
import json
from collections import Counter
from pathlib import Path
from random import Random
from time import perf_counter_ns

from backend.shield import check

ROOT = Path(__file__).parent
SEED = 2026
RUNS = 5
ALERTS = {"risk", "mismatch"}


def metrics(rows: list[dict]) -> dict:
    truth = [row["expected"] in ALERTS for row in rows]
    pred = [row["predicted"] in ALERTS for row in rows]
    counts = Counter(zip(truth, pred, strict=True))
    tp, fp = counts[True, True], counts[False, True]
    tn, fn = counts[False, False], counts[True, False]
    return {
        "tp": tp,
        "fp": fp,
        "tn": tn,
        "fn": fn,
        "precision": tp / (tp + fp) if tp + fp else None,
        "recall": tp / (tp + fn) if tp + fn else None,
        "f1": 2 * tp / (2 * tp + fp + fn) if tp + fp + fn else None,
        "false_positive_rate": fp / (fp + tn) if fp + tn else None,
        "human_review_rate": sum(row["predicted"] == "unknown" for row in rows)
        / len(rows),
        "exact_four_way": sum(row["expected"] == row["predicted"] for row in rows)
        / len(rows),
        "total_ms": sum(row["elapsed_us"] for row in rows) / 1000,
        "failures": [row["id"] for row in rows if row["expected"] != row["predicted"]],
    }


def evaluate(dataset: str, output: str) -> None:
    samples = json.loads((ROOT / dataset).read_text(encoding="utf8"))
    rng = Random(SEED)
    trials = []
    traces = []
    for run in range(RUNS):
        batch = []
        for case in rng.sample(samples, len(samples)):
            start = perf_counter_ns()
            result = check(case["text"], case["url"])
            elapsed = (perf_counter_ns() - start) / 1000
            batch.append(
                {
                    "run": run + 1,
                    "id": case["id"],
                    "expected": case["expected"],
                    "predicted": result["status"],
                    "elapsed_us": elapsed,
                }
            )
        traces.extend(batch)
        trials.append({"run": run + 1, **metrics(batch)})
    with (ROOT / (output + ".csv")).open("w", encoding="utf-8-sig", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=list(traces[0]))
        writer.writeheader()
        writer.writerows(traces)
    summary = {
        "seed": SEED,
        "count": len(samples),
        "dataset": dataset,
        "positive": sorted(ALERTS),
        "review": "unknown",
        "trials": trials,
    }
    (ROOT / (output + ".json")).write_text(
        json.dumps(summary, indent=2) + "\n", encoding="utf8"
    )
    print(dataset, trials[0])


if __name__ == "__main__":
    evaluate("shield_cases.json", "shield_results")
    evaluate("shield_variants.json", "shield_variants_results")
