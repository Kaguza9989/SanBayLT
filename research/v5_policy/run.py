"""Paired synthetic experiments. Run python -m research.v5_policy.run <new_folder>."""

import csv
import gzip
import json
import platform
from argparse import ArgumentParser
from collections import Counter
from dataclasses import asdict
from pathlib import Path
from random import Random

import ortools

from backend import optimization as multi
from backend.shiftway import TIMES, Scenario, allocate, cohort, evaluate

SEEDS = range(5001, 5031)
SIZES = (100, 500, 1000)
METHODS = ("fifo", "cheap", "cp")
BASE = Scenario(tuition=2_500_000, weeks=12)


def configurations(n):
    # Use the application's single-route model. The API's 12-person demo
    # caps do not apply to the separate allocation function in this study.
    ref = {
        "budget": n * 400_000,
        "seats": n // 2,
        "bus": n * 3 // 10,
        "cap": n // 5,
        "tuition": BASE.tuition,
        "fare": BASE.fare,
        "delay": 30,
        "shuttle": 30,
    }
    yield "original", ref | {"delay": 0, "shuttle": 0}
    yield "joint", ref
    if n == 500:
        for key, low, high in (
            ("budget", 140_000_000, 260_000_000),
            ("tuition", 1_875_000, 3_125_000),
            ("fare", 6_000, 18_000),
            ("shuttle", 0, 60),
            ("seats", 125, 375),
        ):
            yield key + "_low", ref | {key: low}
            yield key + "_high", ref | {key: high}


def audit(rows, limits, result):
    """Recount from selected IDs, independently of allocate's used[] and units()."""
    ids = set(result["ids"])
    picked = [row for row in rows if row.person in ids]
    assert len(ids) == len(result["ids"]) == len(picked) == result["trained"]
    assert len(ids) + sum(result["excluded"].values()) == len(rows)
    assert len(ids) <= limits["seats"]
    spent = sum(row.cost for row in picked)
    assert spent == limits["budget"] - result["remaining"] <= limits["budget"]
    assert result["average"] == (round(spent / len(ids)) if ids else None)
    assert max(Counter(row.zone for row in picked).values(), default=0) <= limits["cap"]
    loads = Counter(trip for row in picked for trip in row.trips)
    assert max(loads.values(), default=0) <= limits["bus"]
    ok = sum(
        row.reachable and not row.reason and len(set(row.trips)) == 4 for row in picked
    )
    assert ok == len(picked) == result["both"]
    if result["method"] == "cp":
        assert result["objective"] == (limits["budget"] + 1) * ok - spent
        assert result["absolute_gap"] >= 0
        if result["status"] == "OPTIMAL":
            assert result["absolute_gap"] == 0
    return ok, spent


def extras(seed):
    """Additional *synthetic* factors for the research-only nested filter study."""
    rng = Random(1_000_000 + seed)
    return [
        (rng.randrange(4), rng.choice([0, 900_000, 1_800_000, 2_700_000]))
        for _ in range(500)
    ]


def ablation(rows, population, extra, limits):
    # Each bit in a two-bit mask represents a transferable skill. No AI labels.
    a, b, c, d = [], [], [], []
    for row, profile, (skills, reserve) in zip(rows, population, extra, strict=True):
        if not skills:
            continue
        a.append(row)
        if not profile[4]:
            continue
        b.append(row)
        charge = limits["tuition"] + 6 * BASE.weeks * limits["fare"]
        if reserve < charge - row.cost:
            continue
        c.append(row)
        if not row.reason and row.reachable:
            d.append(row)
    return [len(stage) for stage in (a, b, c, d)], d


def compact(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(",", ":"))


def policy(seed, people, extra, choices):
    for n in SIZES:
        for case, params in configurations(n):
            study = BASE.model_copy(update={k: params[k] for k in ("tuition", "fare")})
            _, rows = evaluate(study, people[:n], params["delay"], params["shuttle"])
            for r, person in zip(rows, people[:n], strict=True):
                assert r.cost == (study.tuition + 72 * study.fare) * person[5] // 100
                assert (not r.reason) == (person[4] and r.reachable)
            stages = [(case, rows, [None] * 4)]
            if n == 500 and case == "joint":
                counts, filtered = ablation(rows, people[:n], extra, params)
                stages.append(("ablation", filtered, counts))
            for variant, group, counts in stages:
                limits = {k: params[k] for k in ("budget", "seats", "bus", "cap")}
                for method in METHODS:
                    result = allocate(group, **limits, method=method, with_bounds=True)
                    ok, spent = audit(group, limits, result)
                    key = f"{n}/{seed}/{variant}/{method}"
                    choices.write(
                        compact([key, result["ids"], result["excluded"]]) + "\n"
                    )
                    yield dict(
                        n=n,
                        seed=seed,
                        case=variant,
                        method=method,
                        **params,
                        skills=counts[0],
                        admitted=counts[1],
                        affordable=counts[2],
                        scheduled=counts[3],
                        eligible=result["eligible"],
                        allocated=result["trained"],
                        checked=ok,
                        spent=spent,
                        average=result["average"],
                        usage=round(100 * spent / limits["budget"], 6),
                        ms=result["ms"],
                        status=result["status"],
                        objective=result.get("objective"),
                        raw_bound=result.get("raw_bound"),
                        bound=result.get("best_bound"),
                        abs_gap=result.get("absolute_gap"),
                    )


def demand(seed):
    for pct in (50, 100, 150):
        req = multi.SimulationRequest(population=1000, seed=seed, demand_pct=pct)
        problem = multi.prepare(req)
        benchmarks, _ = multi.compare(problem)
        for row in benchmarks:
            yield dict(
                seed=seed,
                demand_pct=pct,
                demand=sum(problem.demand.values()),
                budget=problem.budget,
                **row,
            )


def write_csv(path, records):
    with path.open("x", encoding="utf8", newline="") as stream:
        writer = None
        for row in records:
            if writer is None:
                writer = csv.DictWriter(
                    stream, fieldnames=list(row), lineterminator="\n"
                )
                writer.writeheader()
            writer.writerow(row)


def inputs(out):
    meta = {
        "python": platform.python_version(),
        "ortools": ortools.__version__,
        "seeds": list(SEEDS),
        "synthetic": True,
        "times": TIMES,
        "scenario": BASE.model_dump(),
        "configs": {str(n): dict(configurations(n)) for n in SIZES},
        "multi": multi.SimulationRequest().model_dump(exclude={"seed", "demand_pct"}),
        "demand_pct": [50, 100, 150],
        "courses": [asdict(x) for x in multi.COURSES],
        "sectors": [asdict(x) for x in multi.SECTORS],
    }
    (out / "parameters.json").write_text(
        json.dumps(meta, ensure_ascii=False, indent=2) + "\n", encoding="utf8"
    )
    with gzip.open(
        out / "inputs.jsonl.gz", "xt", encoding="utf8", newline="\n"
    ) as stream:
        for seed in SEEDS:
            workers = [
                [w.targets, sorted(w.known), w.shifts, w.deadline, area]
                for w, area in multi.generate_population(1000, seed)
            ]
            stream.write(
                compact(
                    {
                        "seed": seed,
                        "policy": cohort(1000, seed),
                        "extra": extras(seed),
                        "multi": workers,
                    }
                )
                + "\n"
            )


def run(out):
    if not __debug__:
        raise RuntimeError("Run without -O for allocation checks")
    out.mkdir(exist_ok=False, parents=True)
    inputs(out)
    with (
        gzip.open(out / "inputs.jsonl.gz", "rt", encoding="utf8") as people,
        gzip.open(
            out / "selected.jsonl.gz", "xt", encoding="utf8", newline="\n"
        ) as choices,
    ):

        def steps():
            for line in people:
                data = json.loads(line)
                yield from policy(data["seed"], data["policy"], data["extra"], choices)
                print(f"Policy seed {data['seed']} checked", flush=True)

        write_csv(out / "policy.csv", steps())
    write_csv(out / "demand.csv", (r for seed in SEEDS for r in demand(seed)))
    print("Complete", out)


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path)
    run(parser.parse_args().destination)
