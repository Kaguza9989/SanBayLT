"""Reconcile each public allocation with the existing synthetic people and constraints."""

import csv
from collections import Counter, defaultdict
from pathlib import Path
from statistics import mean

import pytest

from backend.shiftway import Scenario, compare


def test_public_policy_evidence_matches_archived_pairs():
    root = Path(__file__).resolve().parents[1]
    source = root / "research/v5_policy/results/policy.csv"
    public = root / "frontend/public/paired-policy.csv"
    assert public.read_text("utf8") == source.read_text("utf8")
    pairs = defaultdict(dict)
    with source.open(encoding="utf8") as handle:
        for row in csv.DictReader(handle):
            comparison = pairs[int(row["n"]), int(row["seed"]), row["case"]]
            assert row["method"] not in comparison
            comparison[row["method"]] = int(row["allocated"]), int(row["spent"])
    assert len(pairs) == 510
    for comparison in pairs.values():
        assert set(comparison) == {"cp", "cheap", "fifo"}
        assert comparison["cp"] == comparison["cheap"]
    for size, change in [(100, 8.4), (500, 41.33), (1000, 82.73)]:
        # Pair the two schedules on the same 30 populations before rounding.
        deltas = [
            pairs[size, seed, "joint"]["cp"][0] - pairs[size, seed, "original"]["cp"][0]
            for seed in range(5001, 5031)
        ]
        assert round(mean(deltas), 2) == change


@pytest.mark.parametrize(
    ("settings", "minimum"),
    [
        ({"start": 420, "end": 900}, 0),
        ({"start": 840, "end": 1320, "shuttle": 120}, 10),
        ({"start": 1320, "end": 360}, 0),
        ({"start": 350, "end": 1052}, 10),
        ({"start": 840, "end": 1430}, 120),
        ({"start": 840, "end": 1431}, None),
        ({"bus": 0}, None),
        ({"start": 600, "end": 900}, None),
        ({"start": 840, "end": 840}, None),
        ({"service": False}, None),
        ({"holiday": True}, None),
        ({"transfer": 6}, None),
        ({"conflict": True, "seats": 0, "budget": 0, "cap": 0}, 10),
    ],
)
def test_minimum_return_shift_is_relative_to_base_and_only_checks_work(
    settings, minimum
):
    cases = compare(Scenario(**settings))
    assert [case["min_shuttle"] for case in cases] == [minimum] * 4


def test_tied_schedules_expose_cost_capacity_and_displaced_groups():
    # The J01 demo uses a 12-week course, not the API's 6-week default.
    cases = compare(Scenario(weeks=12, tuition=2_500_000))
    a, b, c, d = [case["methods"][2] for case in cases]
    assert [m["both"] for m in (a, b, c, d)] == [3, 4, 5, 5]
    assert [m["eligible"] for m in (c, d)] == [8, 10]
    # 2,500,000 tuition + 72 rides at 12,000 = 3,364,000 per full package.
    # C selects 2 quarter, 1 half, 2 three-quarter awards. D selects 3 quarter, 2 half.
    assert [m["spent"] for m in (a, b, c, d)] == [
        3_364_000,
        4_205_000,
        8_410_000,
        5_887_000,
    ]
    assert c["support_groups"] == [
        {"share": 25, "total": 3, "eligible": 2, "selected": 2},
        {"share": 50, "total": 2, "eligible": 1, "selected": 1},
        {"share": 75, "total": 6, "eligible": 5, "selected": 2},
        {"share": 100, "total": 1, "eligible": 0, "selected": 0},
    ]
    assert d["support_groups"] == [
        {"share": 25, "total": 3, "eligible": 3, "selected": 3},
        {"share": 50, "total": 2, "eligible": 2, "selected": 2},
        {"share": 75, "total": 6, "eligible": 5, "selected": 0},
        {"share": 100, "total": 1, "eligible": 0, "selected": 0},
    ]
    assert d["zones"] == [
        {"zone": 0, "total": 6, "eligible": 5, "selected": 3},
        {"zone": 1, "total": 6, "eligible": 5, "selected": 2},
    ]


@pytest.mark.parametrize(
    "settings",
    [
        {"budget": 0},
        {"budget": 2_000_000, "tuition": 1_000_009, "weeks": 1, "fare": 13},
        {"bus": 0},
        {"transfer": 6},
        {"start": 1320, "end": 360, "cap": 1},
        {"weeks": 0, "budget": 0, "seats": 0},
        {"tuition": 0, "fare": 0},
    ],
)
def test_groups_reconcile_under_changes_for_all_methods(settings):
    s = Scenario(**settings)
    # Published seed 45, one-based participant order, alternating near and far.
    shares = [75, 75, 25, 25, 50, 100, 50, 75, 75, 75, 75, 25]
    package = s.tuition + 6 * s.weeks * s.fare if s.weeks else 0
    for case in compare(s):
        for method in case["methods"]:
            selected = method["ids"]
            spend = sum(package * shares[i - 1] // 100 for i in selected)
            assert method["spent"] == spend == s.budget - method["remaining"]
            assert len(selected) == len(set(selected)) == method["both"]
            assert len(selected) + sum(method["excluded"].values()) == 12
            if not package:
                assert method["support_groups"] == []
            else:
                counts = Counter(shares[i - 1] for i in selected)
                assert all(
                    g["selected"] == counts[g["share"]]
                    for g in method["support_groups"]
                )
            zones = Counter((i - 1) % 2 for i in selected)
            assert all(g["selected"] == zones[g["zone"]] for g in method["zones"])
            for groups in (method["zones"], method["support_groups"]):
                if groups:
                    assert sum(g["total"] for g in groups) == 12
                    assert sum(g["eligible"] for g in groups) == method["eligible"]
                    assert sum(g["selected"] for g in groups) == len(selected)
                    assert all(
                        g["selected"] <= g["eligible"] <= g["total"] for g in groups
                    )
