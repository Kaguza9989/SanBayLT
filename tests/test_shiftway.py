from collections import Counter
from itertools import combinations

import pytest
from pydantic import ValidationError

from backend.intelligence import infer
from backend.shiftway import Scenario, cohort, compare, evaluate, journey


@pytest.mark.parametrize(
    "occupation",
    [
        "nông nghiệp",
        "buôn bán nhỏ",
        "công nhân sản xuất",
        "lao động phổ thông",
        "giao nhận",
        "dịch vụ",
        "lao động tự do",
    ],
)
def test_suggest_only(occupation):
    assert infer(occupation, semantic_hints=False)


def test_overnight_boundaries():
    overnight = journey("work", 1320, 360, 8, 10)
    assert overnight["end"] == 1800 and overnight["back"][1] == 1810
    assert overnight["out"][1] == 1260
    assert journey("work", 840, 1320, 8, 10, 9)["back"] is None
    assert journey("work", 840, 1320, 8, 10, 10)["back"][1] == 1325
    assert journey("work", 840, 840, 8, 10)["reason"] == "Thiếu lịch"
    assert journey("work", 840, 1320, 8, 10, times={})["reason"] == "Thiếu lịch"
    assert (
        journey("work", 840, 1320, 8, 10, times={"work": ([], [])})["reason"]
        == "Lỡ lượt đi"
    )
    assert (
        journey("work", 15, 90, 5, 5, times={"work": ([1380], [95])})["out"][1] == -60
    )
    assert journey("work", 840, 1320, 8, 10, 101)["back"] is None


@pytest.mark.parametrize("field", ["budget", "cap", "bus", "seats", "service"])
def test_zero_and_missing(field):
    for case in compare(Scenario(**{field: False if field == "service" else 0})):
        assert all(m["both"] == 0 and m["average"] is None for m in case["methods"])


def test_manual_and_bruteforce():
    s = Scenario(weeks=12, tuition=2500000)
    cases = compare(s)
    assert cases[0]["work"]["reason"] and not cases[3]["work"]["reason"]
    for case, (dl, ds) in zip(cases, [(0, 0), (30, 0), (0, 30), (30, 30)]):
        _, rows = evaluate(s, cohort(12, 45), dl, ds)
        good = [r for r in rows if not r.reason]

        def ok(sub):
            trips = Counter(t for r in sub for t in r.trips)
            zones = Counter(r.zone for r in sub)
            return (
                max(trips.values(), default=0) <= s.bus
                and max(zones.values(), default=0) <= s.cap
                and sum(r.cost for r in sub) <= s.budget
                and len(sub) <= s.seats
            )

        best = max(
            (len(sub), -sum(r.cost for r in sub))
            for k in range(13)
            for sub in combinations(good, k)
            if ok(sub)
        )
        for m in case["methods"]:
            picked = [r for r in good if r.person in m["ids"]]
            assert len(picked) == m["both"] == len(m["ids"]) and ok(picked)
            assert m["both"] + sum(m["excluded"].values()) == 12
        assert (m["both"], m["remaining"] - s.budget) == best and m[
            "status"
        ] == "OPTIMAL"


@pytest.mark.parametrize(
    "data", [{"address": "ignored"}, {"budget": -1}, {"start": 1440}, {"walk": "8"}]
)
def test_invalid(data):
    with pytest.raises(ValidationError):
        Scenario(**data)
