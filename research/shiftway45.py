"""Run from the project root with python -m research.shiftway45."""

import csv
import json
from dataclasses import asdict
from pathlib import Path
from statistics import mean, stdev

from backend.shiftway import Scenario, allocate, cohort, evaluate

OUT = Path(__file__).parent / "results45"


def run():
    OUT.mkdir(exist_ok=True)
    s = Scenario(tuition=2500000, weeks=12)
    manual = {"params": s.model_dump(), "inputs": cohort(12, 45)}
    records = []
    for n, seeds, limits in [
        (12, [45], (s.budget, s.seats, s.bus, s.cap)),
        (120, range(4501, 4531), (68000000, 60, 36, 32)),
    ]:
        for seed in seeds:
            people = cohort(n, seed)
            for key, dl, ds in [("A", 0, 0), ("B", 30, 0), ("C", 0, 30), ("D", 30, 30)]:
                sample, rows = evaluate(s, people, dl, ds)
                runs = [allocate(rows, *limits, m) for m in ["fifo", "cheap", "cp"]]
                if n == 12:
                    manual[key] = {
                        "sample": sample,
                        "candidates": [asdict(r) for r in rows],
                        "runs": runs,
                    }
                else:
                    for result in runs:
                        records.append(
                            dict(
                                seed=seed,
                                scenario=key,
                                **{
                                    k: v
                                    for k, v in result.items()
                                    if k not in ("excluded", "ids")
                                },
                            )
                        )
    (OUT / "manual.json").write_text(
        json.dumps(manual, ensure_ascii=False, indent=2), encoding="utf8"
    )
    with (OUT / "paired.csv").open("w", encoding="utf8", newline="") as file:
        writer = csv.DictWriter(file, fieldnames=list(records[0]))
        writer.writeheader()
        writer.writerows(records)
    for case in "ABCD":

        def sample(method, metric="both", case=case):
            return [
                v[metric]
                for v in records
                if v["scenario"] == case and v["method"] == method
            ]

        for method in ("fifo", "cheap", "cp"):
            x = sample(method)
            diff = [a - b for a, b in zip(sample("cp"), x)]
            print(
                case,
                method,
                f"mean {mean(x):.3f} SD {stdev(x):.3f} ms {mean(sample(method, 'ms')):.3f} CP-minus {mean(diff):.3f} SD {stdev(diff):.3f} ties {diff.count(0)} min {min(diff)} max {max(diff)}",
            )
        delta = [a - b for a, b in zip(sample("cp"), sample("cp", case="A"))]
        print(
            case,
            "vs A",
            mean(delta),
            stdev(delta),
            "no increase",
            sum(x <= 0 for x in delta),
        )
    print("CP statuses", {r["status"] for r in records if r["method"] == "cp"})


if __name__ == "__main__":
    run()
