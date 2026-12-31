"""V9 exhaustive ShiftWay 19-case edge validation, Asia/Ho_Chi_Minh timezone, and CP-SAT small-cohort brute-force verification."""

from datetime import datetime, timedelta
from itertools import product
from zoneinfo import ZoneInfo

from fastapi.testclient import TestClient

from backend.main import app
from backend.shiftway import (
    Candidate,
    Scenario,
    allocate,
    compare,
    evaluate,
    journey,
)


# ---------------------------------------------------------------------------
# 1. All 19 ShiftWay edge cases (Prompt 8+9 Section 13)
# ---------------------------------------------------------------------------
def test_01_early_arrival_within_90m_window():
    # Outbound work bus at 780 arrives at 820 -> 20 min before 840 (within [10, 90])
    res = journey("work", 840, 1320, walk=8, buffer=10, shift=30)
    assert res["out"] is not None
    assert 10 <= 840 - res["out"][5] <= 90


def test_02_exact_on_time_boundary_equals_buffer():
    # Outbound bus 780 arrives 820; start=830 with buffer=10 -> exactly 10 min margin
    res = journey("work", 830, 1300, walk=8, buffer=10, shift=0)
    assert res["out"] is not None
    assert 830 - res["out"][5] == 10


def test_03_one_minute_late_misses_bus():
    # Bus 780 arrives 820; start=829 with buffer=10 -> only 9 min margin -> must fall back to earlier bus 750 (arrives 790)
    res = journey("work", 829, 1300, walk=8, buffer=10, shift=0)
    assert res["out"][1] == 750
    # Return bus 1315; end=1311 -> at stop 1316 (1 minute after 1315) -> missed return!
    missed_back = journey("work", 840, 1311, walk=8, buffer=10, shift=0)
    assert missed_back["out"] is not None
    assert missed_back["back"] is None
    assert missed_back["reason"] == "Lỡ lượt về"


def test_04_miss_first_bus_of_day():
    # Very early shift 05:20 (320): earliest work outbound is 300 arriving 340 (too late!),
    # previous day 1260 arrives 1300 (too early >90m) -> Lỡ lượt đi
    res = journey("work", 320, 720, walk=8, buffer=10, shift=0)
    assert res["out"] is None
    assert res["reason"] == "Lỡ lượt đi"


def test_05_miss_last_bus_of_day():
    # Classic Long Thành demo case: 14:00-22:00 (840-1320), last return 1315 (21:55) < 1325 (22:05)
    res = journey("work", 840, 1320, walk=8, buffer=10, shift=0)
    assert res["out"] is not None
    assert res["back"] is None
    assert res["reason"] == "Lỡ lượt về"


def test_06_outbound_exists_but_no_return():
    res = journey("work", 840, 1320, walk=8, buffer=10, shift=5)  # 1320 < 1325 still misses
    assert res["out"] is not None and res["back"] is None
    assert res["reason"] == "Lỡ lượt về"


def test_07_return_exists_but_no_outbound():
    # Start 09:00 (540): work outbound 365 arrives 405 (>90m early), 750 arrives 790 (late) -> no out;
    # End 15:00 (900): return 905 is exactly end+5 -> valid back!
    res = journey("work", 540, 900, walk=8, buffer=10, shift=0)
    assert res["out"] is None and res["back"] is not None
    assert res["reason"] == "Lỡ lượt đi"


def test_08_night_shift_22_to_06():
    res = journey("work", 1320, 360, walk=8, buffer=10, shift=0)
    assert res["end"] == 1800
    assert res["out"] is not None and res["out"][1] == 1260
    assert res["back"] is not None and res["back"][1] == 1810  # 06:10 (+1), NOT previous day


def test_09_shift_crossing_midnight_23_to_05():
    custom = {"work": ([1320], [310])}  # 22:00 out -> arrives 22:40 (20m before 23:00); 05:10 (+1) back
    res = journey("work", 1380, 300, walk=8, buffer=10, shift=0, times=custom)
    assert res["end"] == 1740
    assert res["out"][1] == 1320 and res["back"][1] == 1750
    assert res["out"][5] < res["start"] < res["end"] < res["back"][1]


def test_10_shift_ending_next_day_monotonic_order():
    res = journey("work", 1320, 360, walk=12, buffer=10, shift=0)
    # Never let modulo-24h invert chronological ordering
    assert res["out"][0] < res["out"][1] < res["out"][5] <= res["start"]
    assert res["start"] < res["end"] < res["back"][0] < res["back"][1] < res["back"][5]
    # Asia/Ho_Chi_Minh timezone consistency check (UTC+7, no DST jumps)
    tz = ZoneInfo("Asia/Ho_Chi_Minh")
    base_day = datetime(2026, 12, 31, 0, 0, tzinfo=tz)
    t_start = base_day + timedelta(minutes=res["start"])
    t_end = base_day + timedelta(minutes=res["end"])
    t_back = base_day + timedelta(minutes=res["back"][1])
    assert t_start.date().day == 31 and t_end.date().day == 1 and t_back.date().day == 1
    assert t_back > t_end > t_start


def test_11_walk_time_shifts_door_departure_and_arrival():
    short_walk = journey("work", 840, 1320, walk=5, buffer=10, shift=30)
    long_walk = journey("work", 840, 1320, walk=25, buffer=10, shift=30)
    assert short_walk["out"][0] - long_walk["out"][0] == 20
    assert long_walk["back"][5] - short_walk["back"][5] == 20


def test_12_transfer_time_violation():
    res = journey("work", 840, 1320, walk=8, buffer=10, shift=30, transfer=6)
    assert res["out"] is None and res["back"] is None
    assert res["reason"] == "Không đủ thời gian đổi xe"


def test_13_buffer_time_changes_feasibility():
    ok = journey("work", 840, 1320, walk=8, buffer=20, shift=30)
    tight = journey("work", 840, 1320, walk=8, buffer=25, shift=30)
    assert ok["out"][1] == 780
    assert tight["out"][1] == 750  # 780 arrives 820, only 20m < 25m buffer


def test_14_holiday_no_service():
    res = journey("work", 840, 1320, walk=8, buffer=10, shift=30, holiday=True)
    assert res["out"] is None and res["back"] is None
    assert res["reason"] == "Ngày nghỉ không có xe"


def test_15_missing_timetable_data():
    res = journey("work", 840, 1320, walk=8, buffer=10, shift=30, times={})
    assert res["reason"] == "Thiếu lịch"
    same_start_end = journey("work", 840, 840, walk=8, buffer=10, shift=30)
    assert same_start_end["reason"] == "Thiếu lịch"


def test_16_class_schedule_conflict_1800_1830():
    s = Scenario(lesson=1080, duration=120, delay=0, shuttle=30, conflict=True)
    sample, _ = evaluate(s, [(0, 0, 0, 0, True, 50)], 0, 30)
    assert sample["lesson"]["reason"] == "Trùng lớp 18:00–18:30"
    assert sample["lesson"]["out"] is None


def test_17_zero_bus_seats_prevents_allocation():
    s = Scenario(bus=0)
    cases = compare(s)
    for case in cases:
        for m in case["methods"]:
            assert m["both"] == 0


def test_18_invalid_payload_rejected_422():
    client = TestClient(app)
    for bad in [{"extra_field": 1}, {"walk": "8"}, {"lesson": 1500}, {"budget": -1}]:
        r = client.post("/api/shiftway", json=bad)
        assert r.status_code == 422


def test_19_infeasible_zero_candidates_and_exhaustive_cpsat_proof():
    # No feasible candidates -> 0 allocated, OPTIMAL with remaining == budget
    s = Scenario(service=False, budget=16_000_000)
    cases = compare(s)
    cp = cases[0]["methods"][2]
    assert cp["eligible"] == 0 and cp["both"] == 0 and cp["remaining"] == 16_000_000

    # Small cohort (n=8) where CP-SAT MUST strictly beat Greedy (counterexample with shared bus/zone conflicts)
    rows = [
        Candidate(1, 0, 100, ("B1", "B2"), "", True),
        Candidate(2, 0, 120, ("B1",), "", True),
        Candidate(3, 0, 120, ("B2",), "", True),
        Candidate(4, 1, 150, ("B3",), "", True),
        Candidate(5, 1, 140, ("B3",), "", True),
        Candidate(6, 1, 300, ("B4",), "", True),
    ]
    budget, seats, bus, cap = 500, 5, 1, 3
    cp_res = allocate(rows, budget, seats, bus, cap, "cp", with_bounds=True)
    cheap_res = allocate(rows, budget, seats, bus, cap, "cheap")
    # Brute-force over all 2^6 = 64 subsets
    best_obj = -1
    best_n = -1
    for bits in product([0, 1], repeat=len(rows)):
        picked = [r for r, b in zip(rows, bits) if b]
        cost = sum(r.cost for r in picked)
        if cost > budget or len(picked) > seats:
            continue
        if sum(r.zone == 0 for r in picked) > cap or sum(r.zone == 1 for r in picked) > cap:
            continue
        trip_counts: dict[str, int] = {}
        ok = True
        for r in picked:
            for t in r.trips:
                trip_counts[t] = trip_counts.get(t, 0) + 1
                if trip_counts[t] > bus:
                    ok = False
        if not ok:
            continue
        obj = len(picked) * (budget + 1) - cost
        if obj > best_obj:
            best_obj = obj
            best_n = len(picked)

    assert cp_res["status"] == "OPTIMAL"
    assert cp_res["absolute_gap"] == 0
    assert cp_res["both"] == best_n == 3
    assert cp_res["objective"] == best_obj
    # Greedy takes Candidate 1 (cost 100) blocking both B1 and B2 -> only gets 2 instead of 3!
    assert cheap_res["both"] == 2
    assert cp_res["both"] > cheap_res["both"]
