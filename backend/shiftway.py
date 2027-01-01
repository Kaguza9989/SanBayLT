"""Daily timetable in local service minutes. No geocoding or stored profiles."""

from collections import Counter
from dataclasses import dataclass
from random import Random
from time import perf_counter

from ortools.sat.python import cp_model
from pydantic import BaseModel, ConfigDict, Field


class Scenario(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    lesson: int = Field(1080, ge=0, lt=1440)
    duration: int = Field(120, ge=30, le=480)
    start: int = Field(840, ge=0, lt=1440)
    end: int = Field(1320, ge=0, lt=1440)
    delay: int = Field(30, ge=-60, le=90)
    shuttle: int = Field(30, ge=-60, le=120)
    walk: int = Field(8, ge=0, le=60)
    buffer: int = Field(10, ge=0, le=45)
    fare: int = Field(12000, ge=0, le=100000)
    service: bool = True
    holiday: bool = False  # No service on this simulated service day.
    conflict: bool = False  # Existing daily class at [18:00,18:30).
    transfer: int = Field(5, ge=0, le=30)  # Required minimum at interchange.
    budget: int = Field(16000000, ge=0, le=100000000)
    seats: int = Field(8, ge=0, le=12)
    bus: int = Field(5, ge=0, le=12)
    cap: int = Field(6, ge=0, le=12)
    tuition: int = Field(2000000, ge=0, le=1000000000)
    weeks: int = Field(6, ge=0, le=1000)


# Minutes past midnight at pickup, and at the destination for return.
# Each bus connects to a feeder. The transfer is guaranteed in this scenario only.
TIMES = {
    "lesson": ([410, 750, 1020, 1050], [690, 990, 1220, 1270]),
    "work": ([300, 365, 750, 780, 990, 1260], [370, 450, 905, 1050, 1315]),
}


def journey(
    kind: str,
    start: int,
    end: int,
    walk: int,
    buffer: int,
    shift: int = 0,
    times=TIMES,
    *,
    transfer: int = 5,
    holiday: bool = False,
) -> dict:
    """Choose latest feasible outbound and earliest return. Never wrap before filtering."""
    if end < start:
        end += 1440
    base = {"start": start, "end": end, "out": None, "back": None}
    pair = times.get(kind) if times else None
    if (
        start == end
        or not isinstance(pair, (tuple, list))
        or len(pair) != 2
        or any(
            not isinstance(route, (tuple, list))
            or any(type(m) is not int or not 0 <= m < 1440 for m in route)
            for route in pair
        )
    ):
        return base | {"reason": "Thiếu lịch"}
    if holiday:
        return base | {"reason": "Ngày nghỉ không có xe"}
    if transfer > 5:
        return base | {"reason": "Không đủ thời gian đổi xe"}
    outbound, inbound = pair
    # 10 min feeder, 5 min transfer, 20 min shuttle, 5 min final walk.
    trips = [m + day * 1440 for m in outbound for day in (-1, 0, 1)]
    options = [m for m in trips if buffer <= start - (m + 40) <= 90]
    if options:
        m = max(options)
        base["out"] = [m - walk, m, m + 10, m + 15, m + 35, m + 40]
    returns = [m + shift + day * 1440 for m in inbound for day in (0, 1, 2, -1)]
    options = [m for m in returns if 0 <= m - (end + 5) <= 90]
    if options:
        m = min(options)
        base["back"] = [m - 5, m, m + 20, m + 25, m + 35, m + 35 + walk]
    reason = (
        "Lỡ lượt đi" if not base["out"] else "Lỡ lượt về" if not base["back"] else ""
    )
    return base | {"reason": reason}


@dataclass(frozen=True)
class Candidate:
    person: int
    zone: int
    cost: int
    trips: tuple[str, ...]
    reason: str
    reachable: bool


def cohort(n: int, seed: int) -> list[tuple]:
    rng = Random(seed)
    # First row follows the adjusted timetable exactly. All other rows are synthetic.
    return [(0, 0, 0, 0, True, 75)] + [
        (
            i % 2,
            rng.choice([-15, 0, 15]),
            rng.choice([-30, 0, 30]),
            rng.choice([-30, 0, 15]),
            rng.random() > 0.1,
            rng.choice([25, 50, 75, 100]),
        )
        for i in range(1, n)
    ]


def evaluate(s: Scenario, rows: list[tuple], delay: int, shuttle: int):
    data, sample = [], {}
    for i, (zone, lesson_offset, offset, overtime, admitted, share) in enumerate(rows):
        walk = s.walk + zone * 7
        t = s.lesson + delay + lesson_offset
        timetable = TIMES if s.service else {}
        options = {"transfer": s.transfer, "holiday": s.holiday}
        school = journey(
            "lesson", t, t + s.duration, walk, s.buffer, times=timetable, **options
        )
        # Half-open intervals. Teaching and employment are different phases.
        if (
            s.weeks
            and s.conflict
            and any(
                (school["out"][0] if school["out"] else t) < day + 1110
                and day + 1080
                < (school["back"][-1] if school["back"] else t + s.duration)
                for day in (-1440, 0, 1440)
            )
        ):
            school.update(out=None, back=None, reason="Trùng lớp 18:00–18:30")
        start = s.start + offset
        end = start + (s.end - s.start) % 1440 + overtime
        work = journey(
            "work",
            start,
            end if s.start != s.end and end > start else start,
            walk,
            s.buffer,
            shuttle,
            timetable,
            **options,
        )
        if not i:
            sample = {"lesson": school, "work": work}
        reason = "" if admitted else "Điều kiện đầu vào"
        slots = []
        for label, leg in (("Học", school), ("Ca", work)):
            if label == "Học" and s.weeks == 0:
                continue
            if leg["reason"]:
                reason = reason or label + " · " + leg["reason"]
            else:
                # Capacity on each daily run, separately for training and work.
                slots.extend(f"{label}{d}{leg[d][1] % 1440}" for d in ("out", "back"))
        # One grant per person, covering part of fees and training fares.
        cost = (s.tuition + 6 * s.weeks * s.fare) * share // 100 if s.weeks else 0
        data.append(
            Candidate(
                i + 1,
                zone,
                cost,
                tuple(slots),
                reason,
                len(slots) == (4 if s.weeks else 2),
            )
        )
    return sample, data


def allocate(
    rows: list[Candidate],
    budget: int,
    seats: int,
    bus: int,
    cap: int,
    method: str,
    *,
    training: bool = True,
    with_bounds: bool = False,
):
    begin = perf_counter()
    if len({r.person for r in rows}) != len(rows):
        raise ValueError("Trùng mã người tham gia")
    if min(budget, seats, bus, cap) < 0 or any(
        r.cost < 0
        or (not training and r.cost)
        or r.zone not in (0, 1)
        or len(set(r.trips)) != len(r.trips)
        or (not r.reason and not r.reachable)
        for r in rows
    ):
        raise ValueError("Nguồn lực hoặc hồ sơ không hợp lệ")
    valid = [r for r in rows if not r.reason]
    # Direct-to-work candidates only use the shuttle and zone quotas.
    shared = ("budget", "seats") if training else ("budget",)

    def resources(r):
        return (*shared, f"zone{r.zone}", *r.trips)

    limits = {k: bus for r in valid for k in r.trips}
    limits.update(budget=budget, zone0=cap, zone1=cap)
    if training:
        limits["seats"] = seats

    def units(r, k):
        return r.cost if k == "budget" else 1

    status = "HEURISTIC" if method == "cheap" else "ORDER"
    chosen = []
    diagnostics = {}
    if method == "cp":
        model = cp_model.CpModel()
        x = [model.new_bool_var(f"p{r.person}") for r in valid]
        for key, limit in limits.items():
            model.add(
                sum(v * units(r, key) for v, r in zip(x, valid) if key in resources(r))
                <= limit
            )
        model.maximize(sum(v * (budget + 1 - r.cost) for v, r in zip(x, valid)))
        solver = cp_model.CpSolver()
        solver.parameters.num_workers = 1
        solver.parameters.max_time_in_seconds = 2
        solver.parameters.absolute_gap_limit = 0.0
        state = solver.solve(model)
        status = solver.status_name(state)
        if state not in (cp_model.OPTIMAL, cp_model.FEASIBLE):
            raise RuntimeError("Không có kết quả bộ giải")
        chosen = [r for v, r in zip(x, valid) if solver.value(v)]
        value = sum(budget + 1 - r.cost for r in chosen)
        # Integer objective. CP-SAT's Python API exposes the bound as a double.
        bound = round(solver.best_objective_bound)
        diagnostics = {
            "objective": value,
            "raw_bound": solver.best_objective_bound,
            "best_bound": bound,
            "absolute_gap": bound - value,
        }
    elif method == "cheap":
        valid.sort(key=lambda r: r.cost)
    elif method != "fifo":
        raise ValueError(method)
    used = Counter()
    excluded = Counter(r.reason for r in rows if r.reason)

    def constraint(r):
        return next(
            (k for k in resources(r) if used[k] + units(r, k) > limits[k]), None
        )

    def take(r):
        for k in resources(r):
            used[k] += units(r, k)

    if method != "cp":
        for r in valid:
            if not constraint(r):
                chosen.append(r)
                take(r)
    else:
        for r in chosen:
            take(r)
    selected = {r.person for r in chosen}
    assert len(selected) == len(chosen) and all(used[k] <= v for k, v in limits.items())
    for r in valid:
        if r.person not in selected:
            k = constraint(r) or ""
            excluded[
                {
                    "budget": "Ngân sách",
                    "seats": "Chỗ học",
                    "zone0": "Trần vùng",
                    "zone1": "Trần vùng",
                    "": "Chưa chọn",
                }.get(k, "Ghế xe")
            ] += 1
    return {
        "method": method,
        "status": status,
        "total": len(rows),
        "trained": len(chosen) if training else 0,
        "reachable": sum(r.reachable for r in rows),
        "eligible": len(valid),
        "both": len(chosen),
        "remaining": budget - used["budget"],
        "average": round(used["budget"] / len(chosen)) if chosen else None,
        "ids": sorted(selected),
        "excluded": dict(excluded),
        **(diagnostics if with_bounds else {}),
        "ms": round((perf_counter() - begin) * 1000, 3),
    }


def _breakdown(
    pool: list[Candidate], selected: set[int], field: str, values: list[int]
) -> list[dict[str, int]]:
    """Count admission and schedule eligibility separately from funded places."""
    groups = {}
    for candidate, value in zip(pool, values, strict=True):
        group = groups.setdefault(
            value, {field: value, "total": 0, "eligible": 0, "selected": 0}
        )
        group["total"] += 1
        group["eligible"] += int(not candidate.reason)
        group["selected"] += int(candidate.person in selected)
    return [groups[key] for key in sorted(groups)]


def _minimum_shuttle(s: Scenario) -> int | None:
    """Earliest five-minute return delay from the base schedule, for one worker."""
    if not s.service or not s.bus:
        return None
    for delay in range(0, 121, 5):
        work = journey(
            "work",
            s.start,
            s.end,
            s.walk,
            s.buffer,
            delay,
            transfer=s.transfer,
            holiday=s.holiday,
        )
        if not work["reason"]:
            return delay
        if not work["out"]:
            break  # Delaying a return service can never fix a missed outbound.
    return None


def compare(s: Scenario):
    rows = cohort(12, 45)
    minimum = _minimum_shuttle(s)
    # Use the requested percentages, not percentages inferred from rounded grants.
    shares = [row[-1] for row in rows] if s.weeks and (s.tuition or s.fare) else []
    results = []
    for key, delay, shuttle in (
        ("A", 0, 0),
        ("B", s.delay, 0),
        ("C", 0, s.shuttle),
        ("D", s.delay, s.shuttle),
    ):
        sample, pool = evaluate(s, rows, delay, shuttle)
        methods = []
        for method in ("fifo", "cheap", "cp"):
            result = allocate(
                pool, s.budget, s.seats, s.bus, s.cap, method, training=s.weeks > 0
            )
            selected = set(result["ids"])
            result["spent"] = s.budget - result["remaining"]
            result["zones"] = _breakdown(pool, selected, "zone", [r.zone for r in pool])
            result["support_groups"] = (
                _breakdown(pool, selected, "share", shares) if shares else []
            )
            methods.append(result)
        results.append(
            {
                "key": key,
                "min_shuttle": minimum,
                **sample,
                "blocked": [
                    sum(r.zone == z and not r.reachable for r in pool) for z in (0, 1)
                ],
                "methods": methods,
            }
        )
    return results
