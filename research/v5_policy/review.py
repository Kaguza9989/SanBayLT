"""Check archived Policy Lab allocations without importing application code.

Specialized to this experiment's same-day services, shared work return and
uniform bus capacity. The exchange argument does not generalize to other data.
"""

import csv
import gzip
import json
from argparse import ArgumentParser
from collections import Counter
from pathlib import Path


def direct_check(person, params, scenario, times, case):
    zone, dl, ds, late, admitted, share = person
    lesson = scenario["lesson"] + params["delay"] + dl
    stages = [
        ("lesson", lesson, lesson + scenario["duration"], 0),
        (
            "work",
            scenario["start"] + ds,
            scenario["end"] + ds + late,
            params["shuttle"],
        ),
    ]
    charge = params["tuition"] + params["fare"] * 6 * scenario["weeks"]
    cost = (charge * share) // 100
    for label, start, end, shift in stages:
        # These particular runs never approach a midnight edge.
        assert 120 < start < end < 1440
        starts, ends = times[label]
        if not any(start - 130 <= t <= start - 40 - scenario["buffer"] for t in starts):
            return None
        inbound = [t + shift for t in ends if end + 5 <= t + shift <= end + 95]
        if not inbound:
            return None
        if label == "work":
            assert inbound == [1315 + shift]
    if not admitted:
        return None
    if case is not None:
        mask, reserve = case
        if not mask or reserve + cost < charge:
            return None
    return zone, cost, share


def check(out):
    if not __debug__:
        raise RuntimeError("Run without -O to enable checks")
    with gzip.open(out / "inputs.jsonl.gz", "rt", encoding="utf8") as f:
        cohorts = {obj["seed"]: obj for obj in map(json.loads, f)}
    assert sorted(cohorts) == list(range(5001, 5031))
    meta = json.loads((out / "parameters.json").read_text(encoding="utf8"))
    s = meta["scenario"]
    assert (
        s["service"] and not s["holiday"] and not s["conflict"] and s["transfer"] <= 5
    )
    counts, known_ids, reachable = Counter(), set(), {}
    offers, grants = Counter(), Counter()
    with (
        gzip.open(out / "selected.jsonl.gz", "rt", encoding="utf8") as chosen,
        (out / "policy.csv").open(encoding="utf8") as raw,
    ):
        for row, block in zip(csv.DictReader(raw), chosen, strict=True):
            key, ids, excluded = json.loads(block)
            n, seed, case, method = (
                int(row["n"]),
                int(row["seed"]),
                row["case"],
                row["method"],
            )
            assert key == f"{n}/{seed}/{case}/{method}" and key not in known_ids
            known_ids.add(key)
            group = cohorts[seed]
            params = meta["configs"][str(n)]["joint" if case == "ablation" else case]
            assert all(int(row[k]) == v for k, v in params.items())
            version = (seed, case, n)
            if version not in reachable:
                people = {}
                for i, p in enumerate(group["policy"][:n]):
                    extra = group["extra"][i] if case == "ablation" else None
                    entry = direct_check(p, params, s, meta["times"], extra)
                    if entry is not None:
                        people[i + 1] = entry
                reachable[version] = people
            eligible = reachable[version]
            assert len(eligible) == int(row["eligible"])
            assert (
                len(ids)
                == len(set(ids))
                == int(row["checked"])
                == int(row["allocated"])
            )
            assert set(ids) <= eligible.keys()
            size = len(eligible) if case == "ablation" else n
            assert len(ids) + sum(excluded.values()) == size
            paid = sum(eligible[i][1] for i in ids)
            assert paid == int(row["spent"]) <= params["budget"]
            assert (
                max(Counter(eligible[i][0] for i in ids).values(), default=0)
                <= params["cap"]
            )
            limit = min(params["seats"], params["bus"])
            assert len(ids) <= limit
            counts[method] += 1
            # Every eligible person shares the same trip home. A cardinality
            # ceiling therefore implies all other equal bus limits too.
            if method == "cp":
                costs = []
                for zone in (0, 1):
                    costs.extend(
                        sorted(c for z, c, _ in eligible.values() if z == zone)[
                            : params["cap"]
                        ]
                    )
                best_count, min_cost = 0, 0
                for cost in sorted(costs)[:limit]:
                    if min_cost + cost > params["budget"]:
                        break
                    min_cost += cost
                    best_count += 1
                assert (len(ids), paid) == (best_count, min_cost)
            if n == 500 and case == "joint":
                offers.update((method, share) for _, _, share in eligible.values())
                grants.update((method, eligible[i][2]) for i in ids)
    assert counts == {"fifo": 510, "cheap": 510, "cp": 510}
    print("Checked records:", len(known_ids))
    print("Paired cases with shared return:", len(reachable))
    print("CP optimal count and cost agree with independent sort:", counts["cp"])
    print("n=500 joint, pooled over seeds, method / grant % / eligible / selected")
    for k in sorted(offers):
        print(*k, offers[k], grants[k])


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("results", type=Path)
    check(parser.parse_args().results)
