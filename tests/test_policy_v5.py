"""Independent small-instance checks for the single-route Policy Lab."""

from collections import Counter
from dataclasses import replace
from itertools import combinations
from random import Random

import pytest

from backend.shiftway import Candidate, Scenario, allocate, compare

METHODS = ("fifo", "cheap", "cp")


def row(person, zone, cost, outbound, inbound):
    # Only two varying legs here. The other two runs have unique IDs.
    trips = (f"a{outbound}", f"b{inbound}", f"c{person}", f"d{person}")
    return Candidate(person, zone, cost, trips, "", True)


def reference(rows, budget, seats, bus, cap):
    """No solver, eligibility flags computed by caller."""
    allowed = {}
    for size in range(min(len(rows), seats) + 1):
        for subset in combinations(rows, size):
            if any(not r.reachable or r.reason for r in subset):
                continue
            loads = Counter(trip for r in subset for trip in r.trips)
            counts = Counter(r.zone for r in subset)
            paid = sum(r.cost for r in subset)
            if (
                max(loads.values(), default=0) <= bus
                and max(counts.values(), default=0) <= cap
                and paid <= budget
            ):
                allowed[tuple(sorted(r.person for r in subset))] = (size, -paid)
    return allowed


def test_cp_exhaustive_both_objectives_and_independent_constraints():
    rng = Random(5050)
    for _ in range(40):
        rows = []
        for i in range(1, 10):
            entry = row(
                i,
                rng.randrange(2),
                rng.randrange(9),
                rng.randrange(4),
                rng.randrange(4),
            )
            if i == 3:
                entry = replace(entry, reason="Đầu vào")
            if i == 4:
                entry = replace(entry, reason="Về", reachable=False)
            rows.append(entry)
        limits = (
            rng.randrange(22),
            rng.randint(1, 9),
            rng.randint(1, 4),
            rng.randint(1, 5),
        )
        allowed = reference(rows, *limits)
        for method in METHODS:
            r = allocate(rows, *limits, method, with_bounds=True)
            assert allowed[tuple(r["ids"])] == (r["both"], r["remaining"] - limits[0])
            assert r["trained"] == r["both"] <= r["eligible"] == 7
            assert r["both"] + sum(r["excluded"].values()) == 9
            if method == "cp":
                count, cost_neg = max(allowed.values())
                assert r["status"] == "OPTIMAL"
                assert r["absolute_gap"] == 0
                assert (
                    r["objective"]
                    == r["best_bound"]
                    == (limits[0] + 1) * count + cost_neg
                )
                assert (r["both"], r["remaining"] - limits[0]) == (count, cost_neg)


def test_crossing_trips_are_a_counterexample_to_cheapest_first():
    rows = [row(1, 0, 1, 1, 1), row(2, 0, 2, 1, 2), row(3, 1, 2, 2, 1)]
    results = [allocate(rows, 4, 3, 1, 3, m) for m in METHODS]
    assert [r["ids"] for r in results] == [[1], [1], [2, 3]]
    assert results[-1]["remaining"] == 0


@pytest.mark.parametrize("method", METHODS)
def test_reject_malformed_resources_and_duplicate_people(method):
    r = row(1, 0, 3, 1, 1)
    for rows in (
        [r, replace(r, zone=1)],
        [replace(r, cost=-1)],
        [replace(r, zone=2)],
        [replace(r, trips=("a1", "a1"))],
        [replace(r, reachable=False)],
    ):
        with pytest.raises(ValueError):
            allocate(rows, 9, 2, 2, 2, method)
    with pytest.raises(ValueError):
        allocate([r], 9, 2, 2, 2, method, training=False)
    assert allocate([], 0, 0, 0, 0, method)["both"] == 0


def test_no_study_uses_no_study_seats_or_tuition():
    # Even a stale tuition value cannot turn a direct path into a grant.
    direct = Scenario(weeks=0, tuition=9_000_000, seats=0, budget=0)
    joint = compare(direct)[-1]
    for result in joint["methods"]:
        assert result["trained"] == 0 < result["both"]
        assert result["average"] == result["remaining"] == 0
        assert "Chỗ học" not in result["excluded"]
    for limit in ("bus", "cap"):
        scenarios = compare(direct.model_copy(update={limit: 0}))
        assert all(r["both"] == 0 for s in scenarios for r in s["methods"])
    assert not any(r["both"] for r in compare(Scenario(seats=0))[-1]["methods"])
