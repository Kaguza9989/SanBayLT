"""Independent minute arithmetic, with no network or timetable service."""

import itertools

import pytest

from backend.shiftway import Scenario, compare, evaluate, journey


@pytest.mark.parametrize(
    "depart,buffer,possible",
    [
        (800, 0, True),
        (801, 0, False),
        (790, 10, True),
        (790, 11, False),
        (710, 10, True),
        (709, 10, False),
    ],
)
def test_deadline(depart, buffer, possible):
    leg = journey("work", 840, 1320, 8, buffer, times={"work": ([depart], [1325])})
    assert bool(leg["out"]) is possible
    assert leg["back"] == [1320, 1325, 1345, 1350, 1360, 1368]


@pytest.mark.parametrize(
    "times,issue",
    [
        (([], [1325]), "Lỡ lượt đi"),
        (([780], []), "Lỡ lượt về"),
        (([780], [1324]), "Lỡ lượt về"),
        (([780], [1416]), "Lỡ lượt về"),
        ((None, [1325]), "Thiếu lịch"),
        (([780], [None]), "Thiếu lịch"),
        (([780],), "Thiếu lịch"),
        (([-1], [1325]), "Thiếu lịch"),
        (([780], [1415]), ""),
    ],
)
def test_last_service_and_incomplete(times, issue):
    assert journey("work", 840, 1320, 8, 10, times={"work": times})["reason"] == issue


def test_connection_night_and_separate_phases():
    leg = journey("work", 1320, 360, 8, 10)
    assert leg["out"] == [1252, 1260, 1270, 1275, 1295, 1300]
    assert leg["back"] == [1805, 1810, 1830, 1835, 1845, 1853]
    assert leg["end"] == 1800
    # Training and work need not fit the same calendar day.
    d = compare(Scenario())[3]
    assert not d["lesson"]["reason"] and not d["work"]["reason"]
    assert d["work"]["back"] == [1340, 1345, 1365, 1370, 1380, 1388]
    assert journey("work", 840, 1320, 8, 10, 101)["back"] is None


@pytest.mark.parametrize(
    "change,reason",
    [
        ({"holiday": True}, "Ngày nghỉ không có xe"),
        ({"transfer": 6}, "Không đủ thời gian đổi xe"),
        ({"service": False}, "Thiếu lịch"),
    ],
)
def test_blocked_routes(change, reason):
    for case in compare(Scenario(**change)):
        assert all(case[k]["reason"] == reason for k in ("work", "lesson"))
        assert all(m["both"] == 0 for m in case["methods"])


def test_conflict_and_no_training():
    row = [(0, 0, 0, 0, True, 100)]
    sample, people = evaluate(Scenario(conflict=True), row, 0, 30)
    assert "Trùng lớp" in sample["lesson"]["reason"] and not people[0].reachable
    # Move the training to another slot away from the other class.
    _, people = evaluate(Scenario(conflict=True, lesson=480, duration=180), row, 0, 30)
    assert people[0].reachable
    result = compare(Scenario(conflict=True, weeks=0, seats=0, budget=0))[3]
    for m in result["methods"]:
        assert m["trained"] == 0 and m["both"] > 0 and m["average"] == 0


def test_no_seat_does_not_destroy_timetable():
    d = compare(Scenario(bus=0))[3]
    assert not d["work"]["reason"]
    assert all(m["both"] == 0 and m["excluded"]["Ghế xe"] > 0 for m in d["methods"])


def test_leg_invariants_across_day_boundaries():
    for start in range(0, 1440, 5):
        for shift in (-60, 0, 10, 30, 120):
            leg = journey("work", start, (start + 480) % 1440, 8, 10, shift)
            a, b = leg["out"], leg["back"]
            if a:
                assert a == sorted(a) and 10 <= start - a[-1] <= 90
                assert [v - u for u, v in itertools.pairwise(a)] == [8, 10, 5, 20, 5]
            if b:
                assert b == sorted(b) and 0 <= b[0] - start - 480 <= 90
                assert [v - u for u, v in itertools.pairwise(b)] == [5, 20, 5, 10, 8]
            assert (not leg["reason"]) == bool(a and b)
