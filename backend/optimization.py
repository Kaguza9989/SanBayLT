"""AeroLink's isolated workforce simulation. Inputs and outputs are synthetic.

Money at the API boundary is in VND. Internally tuition is an integer multiple of
10,000 VND. A seat allocation is a proposal for a group, never an individual.
"""

from __future__ import annotations

from collections import Counter, defaultdict
from dataclasses import dataclass, replace
from functools import lru_cache
from itertools import combinations
from random import Random
from time import perf_counter
from typing import Annotated, Any, Literal

from ortools.sat.python import cp_model
from pydantic import BaseModel, ConfigDict, Field

SectorId = Literal[
    "it",
    "security",
    "logistics",
    "engineering",
    "ground",
    "warehouse",
    "transport",
    "hospitality",
    "tourism",
    "services",
]
Scenario = Literal[
    "base",
    "airport",
    "budget_cut",
    "logistics_500",
    "closure",
    "tech_double",
    "language_discount",
    "surge",
    "logistics_double",
]
Scale = Annotated[int, Field(ge=50, le=200)]
UNIT = 10_000
DAY = 1
EVENING = 2


class SimulationRequest(BaseModel):
    """Input bounds also limit memory and CPU for the public demo endpoint."""

    model_config = ConfigDict(extra="forbid", strict=True)
    population: Literal[100, 500, 1000, 5000, 10000] = 1000
    budget: int = Field(default=1_000_000_000, ge=100_000_000, le=10_000_000_000)
    tuition_pct: Scale = 100
    demand_pct: Scale = 100
    capacity_pct: Scale = 100
    duration_pct: Scale = 100
    completion_pct: int = Field(default=85, ge=0, le=100)
    course_count: int = Field(default=20, ge=10, le=20)
    sector_demand: dict[SectorId, Annotated[int, Field(ge=0, le=10000)]] = Field(
        default_factory=dict, max_length=10
    )
    scenario: Scenario = "base"
    seed: int = Field(default=2026, ge=0, le=1_000_000)


# Illustrative area centres only. No worker has a home address or coordinates.
REGIONS = (
    ("Lộc An – Bình Sơn", 10.799, 107.024),
    ("Long Thành", 10.789, 106.944),
    ("Long Phước", 10.753, 106.967),
    ("Nhơn Trạch", 10.722, 106.903),
    ("An Phước", 10.826, 106.975),
    ("Phước Thái", 10.695, 107.008),
    ("Biên Hòa", 10.950, 106.861),
)


@dataclass(frozen=True, slots=True)
class Sector:
    id: str
    name: str
    demand: int
    skill: str
    prerequisites: tuple[str, ...]
    # Synthetic distribution of vacancies across REGIONS, not a survey.
    distribution: tuple[int, ...]

    @property
    def required(self) -> frozenset[str]:
        return frozenset((*self.prerequisites, self.id))


SECTORS = (
    Sector(
        "it",
        "Công nghệ thông tin",
        125,
        "Hỗ trợ hệ thống",
        ("digital", "english"),
        (10, 18, 8, 16, 10, 8, 30),
    ),
    Sector(
        "security",
        "An toàn thông tin",
        75,
        "Giám sát an toàn mạng",
        ("digital", "quality"),
        (8, 18, 5, 13, 12, 7, 37),
    ),
    Sector(
        "logistics",
        "Logistics",
        80,
        "Điều phối vận tải",
        ("digital", "stock"),
        (25, 24, 12, 17, 11, 7, 4),
    ),
    Sector(
        "engineering",
        "Kỹ thuật hàng không",
        130,
        "Kiểm tra thiết bị",
        ("safety", "quality"),
        (30, 22, 18, 8, 8, 4, 10),
    ),
    Sector(
        "ground",
        "Dịch vụ mặt đất",
        210,
        "Phục vụ hành khách",
        ("english", "safety"),
        (36, 25, 16, 6, 8, 3, 6),
    ),
    Sector(
        "warehouse",
        "Kho vận",
        145,
        "Vận hành kho",
        ("stock", "safety"),
        (19, 20, 8, 16, 17, 14, 6),
    ),
    Sector(
        "transport",
        "Vận tải",
        115,
        "Quản lý đội xe",
        ("safety", "digital"),
        (17, 18, 13, 21, 12, 12, 7),
    ),
    Sector(
        "hospitality",
        "Nhà hàng và khách sạn",
        95,
        "Nghiệp vụ lễ tân",
        ("service", "english"),
        (16, 24, 14, 12, 9, 6, 19),
    ),
    Sector(
        "tourism",
        "Du lịch",
        90,
        "Điều hành tour",
        ("service", "english"),
        (12, 24, 9, 13, 8, 9, 25),
    ),
    Sector(
        "services",
        "Thương mại và dịch vụ",
        130,
        "Nghiệp vụ bán lẻ",
        ("service", "digital"),
        (18, 20, 10, 12, 16, 10, 14),
    ),
)
SECTOR_BY_ID = {s.id: s for s in SECTORS}
SKILLS = {
    "safety": "An toàn lao động",
    "digital": "Tin học văn phòng",
    "stock": "Quản lý vật tư",
    "english": "Tiếng Anh giao tiếp",
    "service": "Chăm sóc khách hàng",
    "quality": "Kiểm soát chất lượng",
    **{s.id: s.skill for s in SECTORS},
}


@dataclass(frozen=True, slots=True)
class Course:
    id: str
    skill: str
    prerequisites: tuple[str, ...]
    cost: int
    capacity: int
    start: int
    weeks: int
    shift: int
    provider: str

    @property
    def end(self) -> int:
        return self.start + self.weeks

    @property
    def name(self) -> str:
        return SKILLS[self.skill] + (" · buổi tối" if self.shift == EVENING else "")


def _specialty(
    skill: str,
    cost: int,
    capacity: int,
    start: int,
    weeks: int,
    provider: str,
    shift: int = DAY,
) -> Course:
    key = skill if shift == DAY else f"{skill}_pm"
    return Course(
        key,
        skill,
        SECTOR_BY_ID[skill].prerequisites,
        cost,
        capacity,
        start,
        weeks,
        shift,
        provider,
    )


# Synthetic teaching calendar. Advanced courses require both foundations.
COURSES = (
    _specialty("it", 260, 115, 7, 7, "A"),
    _specialty("security", 320, 65, 7, 9, "A"),
    _specialty("logistics", 165, 110, 6, 5, "B"),
    _specialty("engineering", 325, 105, 7, 10, "C"),
    _specialty("ground", 225, 125, 8, 7, "C"),
    _specialty("warehouse", 175, 105, 6, 5, "B"),
    _specialty("transport", 195, 95, 6, 6, "C"),
    _specialty("hospitality", 180, 95, 7, 5, "D"),
    _specialty("tourism", 205, 90, 8, 6, "D"),
    _specialty("services", 170, 90, 6, 4, "D"),
    Course("safety", "safety", (), 55, 125, 0, 3, DAY, "C"),
    Course("digital", "digital", (), 65, 150, 3, 3, DAY, "A"),
    Course("stock", "stock", (), 75, 105, 0, 3, DAY, "B"),
    Course("english", "english", (), 115, 165, 0, 6, EVENING, "D"),
    Course("service", "service", (), 50, 120, 0, 2, DAY, "D"),
    Course("quality", "quality", (), 85, 85, 3, 4, DAY, "A"),
    _specialty("logistics", 190, 75, 7, 4, "A", EVENING),
    _specialty("warehouse", 185, 65, 7, 4, "C", EVENING),
    _specialty("ground", 240, 85, 7, 6, "B", EVENING),
    _specialty("it", 275, 50, 8, 6, "B", EVENING),
)


@dataclass(frozen=True, slots=True)
class Worker:
    targets: tuple[str, ...]
    known: frozenset[str]
    shifts: int
    deadline: int


# Preferences are correlated with prior work. Regions do not affect eligibility.
INTERESTS = (
    ("logistics", "warehouse"),
    ("logistics", "transport"),
    ("it", "security"),
    ("it", "logistics"),
    ("engineering", "ground"),
    ("ground", "hospitality"),
    ("hospitality", "tourism"),
    ("tourism", "services"),
    ("transport", "engineering"),
    ("warehouse", "services"),
)


@lru_cache(maxsize=6)
def generate_population(size: int, seed: int) -> tuple[tuple[Worker, int], ...]:
    """Deterministic prefix sampling permits demand changes on the same cohort."""
    rng = Random(seed)
    workers = []
    for _ in range(size):
        targets = rng.choices(INTERESTS, weights=(16, 12, 11, 7, 10, 10, 8, 7, 8, 11))[
            0
        ]
        primary = SECTOR_BY_ID[targets[0]]
        skill_pool = sorted(
            {k for target in targets for k in SECTOR_BY_ID[target].prerequisites}
        )
        known = {
            k
            for k in skill_pool
            if rng.random() < (0.70 if k in primary.prerequisites else 0.40)
        }
        if rng.random() < 0.08:
            known.add(primary.id)
        shifts = rng.choices((DAY, EVENING, DAY | EVENING), weights=(38, 14, 48))[0]
        deadline = rng.choices((12, 18, 26), weights=(15, 55, 30))[0]
        region = rng.choices(range(len(REGIONS)), weights=(26, 18, 12, 14, 10, 8, 12))[
            0
        ]
        workers.append((Worker(targets, frozenset(known), shifts, deadline), region))
    return tuple(workers)


@dataclass(frozen=True, slots=True, order=True)
class Plan:
    sector: str
    courses: tuple[str, ...]
    cost: int
    weeks: int


def _valid_calendar(known: frozenset[str], courses: tuple[Course, ...]) -> bool:
    for a, b in combinations(courses, 2):
        if a.shift & b.shift and a.start < b.end and b.start < a.end:
            return False
    for course in courses:
        available = known.union(c.skill for c in courses if c.end <= course.start)
        if not available.issuperset(course.prerequisites):
            return False
    return True


def possible_plans(
    worker: Worker, sector: Sector, courses: tuple[Course, ...]
) -> list[Plan]:
    """Enumerate prerequisite closures first, then validate AND and time constraints."""
    if sector.required <= worker.known or sector.demand == 0:
        return []
    options: dict[str, list[Course]] = defaultdict(list)
    for course in courses:
        if (
            course.capacity
            and course.shift & worker.shifts
            and course.end <= worker.deadline
        ):
            options[course.skill].append(course)

    def extend(required: frozenset[str], selected: tuple[Course, ...]) -> list[Plan]:
        missing = required.difference(worker.known, (c.skill for c in selected))
        if missing:
            return [
                plan
                for course in options[min(missing)]
                for plan in extend(
                    required.union(course.prerequisites), (*selected, course)
                )
            ]
        if not _valid_calendar(worker.known, selected):
            return []
        ordered = sorted(selected, key=lambda c: (c.start, c.id))
        return [
            Plan(
                sector.id,
                tuple(c.id for c in ordered),
                sum(c.cost for c in selected),
                sum(c.weeks for c in selected),
            )
        ]

    return extend(sector.required, ())


@dataclass(frozen=True, slots=True)
class Cohort:
    plans: tuple[Plan, ...]
    regions: tuple[int, ...]

    @property
    def size(self) -> int:
        return sum(self.regions)


@dataclass(frozen=True, slots=True)
class Problem:
    groups: tuple[Cohort, ...]
    courses: tuple[Course, ...]
    sectors: tuple[Sector, ...]
    budget: int  # VND
    completion_pct: int
    seed: int

    @property
    def population(self) -> int:
        return sum(g.size for g in self.groups)

    @property
    def capacities(self) -> dict[str, int]:
        return {c.id: c.capacity for c in self.courses}

    @property
    def demand(self) -> dict[str, int]:
        return {s.id: s.demand for s in self.sectors}


def _scaled(value: int, pct: int) -> int:
    return (value * pct + 50) // 100


def _adjust_demand(s: Sector, request: SimulationRequest) -> int:
    demand = _scaled(request.sector_demand.get(s.id, s.demand), request.demand_pct)
    match request.scenario:
        case "airport" if s.id in ("ground", "engineering", "transport"):
            return _scaled(demand, 150)
        case "logistics_500" if s.id == "logistics":
            return demand + 500
        case "tech_double" if s.id in ("it", "security"):
            return demand * 2
        case "logistics_double" if s.id == "logistics":
            return demand * 2
    return demand


def _adjust_course(course: Course, request: SimulationRequest) -> Course:
    cost = _scaled(course.cost, request.tuition_pct)
    if request.scenario == "language_discount" and course.skill == "english":
        cost = _scaled(cost, 50)
    return replace(
        course,
        cost=cost,
        capacity=_scaled(course.capacity, request.capacity_pct),
        weeks=max(1, _scaled(course.weeks, request.duration_pct)),
    )


def prepare(request: SimulationRequest) -> Problem:
    """Group by complete choice set, preserving all feasible aggregate assignments."""
    scenario = request.scenario
    size = (
        min(10_000, _scaled(request.population, 150))
        if scenario == "surge"
        else request.population
    )
    budget = _scaled(request.budget, 70) if scenario == "budget_cut" else request.budget
    sectors = {s.id: replace(s, demand=_adjust_demand(s, request)) for s in SECTORS}
    courses = tuple(
        _adjust_course(c, request)
        for c in COURSES[: request.course_count]
        if scenario != "closure" or c.provider != "B"
    )
    choices: dict[Worker, tuple[Plan, ...]] = {}
    counts: dict[tuple[Plan, ...], list[int]] = defaultdict(lambda: [0] * len(REGIONS))
    for worker, region in generate_population(size, request.seed):
        if worker not in choices:
            choices[worker] = tuple(
                sorted(
                    p
                    for t in worker.targets
                    for p in possible_plans(worker, sectors[t], courses)
                )
            )
        counts[choices[worker]][region] += 1
    groups = tuple(Cohort(plans, tuple(regions)) for plans, regions in counts.items())
    return Problem(
        groups,
        courses,
        tuple(sectors.values()),
        budget,
        request.completion_pct,
        request.seed,
    )


# Keys consist of a cohort index and a full course bundle, never a person ID.
Allocation = dict[tuple[int, Plan], int]


def _choices(problem: Problem) -> list[tuple[int, Plan]]:
    return [(i, p) for i, group in enumerate(problem.groups) for p in group.plans]


def _score(allocation: Allocation) -> tuple[int, int, int]:
    return (
        sum(allocation.values()),
        -sum(p.cost * n for (_, p), n in allocation.items()),
        -sum(p.weeks * n for (_, p), n in allocation.items()),
    )


def validate_allocation(problem: Problem, allocation: Allocation) -> None:
    """Independent post-solve check for all four methods."""
    used: Counter[str] = Counter()
    trained: Counter[str] = Counter()
    learners: Counter[int] = Counter()
    for (index, plan), n in allocation.items():
        if not (
            0 <= index < len(problem.groups) and plan in problem.groups[index].plans
        ):
            raise ValueError("Unknown cohort or infeasible bundle")
        if type(n) is not int or n < 0:
            raise ValueError("Invalid number of learners")
        learners[index] += n
        trained[plan.sector] += n
        for course in plan.courses:
            used[course] += n
    if any(n > problem.groups[i].size for i, n in learners.items()):
        raise ValueError("Learner assigned twice")
    if any(used[c.id] > c.capacity for c in problem.courses):
        raise ValueError("Course capacity exceeded")
    if any(trained[s.id] > s.demand for s in problem.sectors):
        raise ValueError("Demand exceeded")
    if -_score(allocation)[1] * UNIT > problem.budget:
        raise ValueError("Budget exceeded")


def baseline(
    problem: Problem, method: Literal["equal", "random", "greedy"]
) -> Allocation:
    """All heuristics use identical feasible bundles and resource constraints."""
    remaining = [g.size for g in problem.groups]
    demand = problem.demand
    seats = problem.capacities
    budget = problem.budget // UNIT
    equal_share = budget // max(1, sum(v > 0 for v in demand.values()))
    shares = dict.fromkeys(demand, equal_share)
    allocation: Counter[tuple[int, Plan]] = Counter()

    def take(i: int, p: Plan, limit: int) -> int:
        nonlocal budget
        money = min(budget, shares[p.sector]) if method == "equal" else budget
        n = min(
            limit,
            remaining[i],
            demand[p.sector],
            money // p.cost,
            *(seats[c] for c in p.courses),
        )
        if n:
            allocation[i, p] += n
            remaining[i] -= n
            demand[p.sector] -= n
            for c in p.courses:
                seats[c] -= n
            budget -= n * p.cost
            if method == "equal":
                shares[p.sector] -= n * p.cost
        return n

    if method == "random":
        rng = Random(problem.seed)
        people = [
            i for i, g in enumerate(problem.groups) if g.plans for _ in range(g.size)
        ]
        rng.shuffle(people)
        for i in people:
            options = list(problem.groups[i].plans)
            rng.shuffle(options)
            if budget == 0:
                break
            for plan in options:
                if take(i, plan, 1):
                    break
    else:
        choices = sorted(_choices(problem), key=lambda x: (x[1].cost, x[1].weeks))
        if method == "equal":
            # Round robin by sector with equal spending ceilings and no rollover.
            queues: dict[str, list[tuple[int, Plan]]] = defaultdict(list)
            for i, plan in reversed(choices):
                queues[plan.sector].append((i, plan))
            while any(queues.values()):
                for queue in queues.values():
                    while queue:
                        i, plan = queue[-1]
                        if take(i, plan, 1):
                            break
                        queue.pop()
        elif method == "greedy":
            for i, plan in choices:
                take(i, plan, remaining[i])
        else:
            raise ValueError("Unknown reference method")
    return dict(allocation)


@dataclass(frozen=True, slots=True)
class Solution:
    allocation: Allocation
    status: Literal["OPTIMAL", "FEASIBLE", "FALLBACK"]
    count_proven: bool


def optimize(problem: Problem) -> Solution:
    """Exact lexicographic objective under the synthetic catalog bounds."""
    model = cp_model.CpModel()
    variables = {
        (i, plan): model.new_int_var(0, problem.groups[i].size, f"x_{i}_{k}")
        for k, (i, plan) in enumerate(_choices(problem))
    }
    if not variables:
        return Solution({}, "OPTIMAL", True)
    for i, group in enumerate(problem.groups):
        if group.plans:
            model.add(sum(variables[i, p] for p in group.plans) <= group.size)
    for course in problem.courses:
        model.add(
            sum(x for (_, p), x in variables.items() if course.id in p.courses)
            <= course.capacity
        )
    for sector in problem.sectors:
        model.add(
            sum(x for (_, p), x in variables.items() if p.sector == sector.id)
            <= sector.demand
        )

    budget = problem.budget // UNIT
    model.add(sum(p.cost * x for (_, p), x in variables.items()) <= budget)
    # Separate integer headcount maximization from the assignment tie-breaker.
    # This avoids large objective coefficients and fractional LP headcount bounds.
    headcount = sum(variables.values())
    model.maximize(headcount)
    solver = cp_model.CpSolver()
    solver.parameters.num_search_workers = 1
    solver.parameters.random_seed = problem.seed
    solver.parameters.max_time_in_seconds = 0.95
    solver.parameters.max_deterministic_time = 0.18
    solver.parameters.absolute_gap_limit = 0.0
    status = solver.solve(model)
    if status == cp_model.OPTIMAL:
        first = {k: solver.value(x) for k, x in variables.items() if solver.value(x)}
        count = sum(first.values())
        if count == 0:
            return Solution({}, "OPTIMAL", True)
        model.add(headcount == count)
        cost_weight = count * max(p.weeks for _, p in variables) + 1
        model.minimize(
            sum((p.cost * cost_weight + p.weeks) * x for (_, p), x in variables.items())
        )
        for x in variables.values():
            model.add_hint(x, solver.value(x))
        refinement = solver.solve(model)
        if refinement in (cp_model.OPTIMAL, cp_model.FEASIBLE):
            second = {
                k: solver.value(x) for k, x in variables.items() if solver.value(x)
            }
            return Solution(
                second,
                "OPTIMAL" if refinement == cp_model.OPTIMAL else "FEASIBLE",
                True,
            )
        if refinement == cp_model.UNKNOWN:
            return Solution(first, "FEASIBLE", True)
        raise RuntimeError(
            f"Unexpected refinement status {solver.status_name(refinement)}"
        )
    if status == cp_model.FEASIBLE:
        incumbent = {
            k: solver.value(x) for k, x in variables.items() if solver.value(x)
        }
        greedy = baseline(problem, "greedy")
        if _score(incumbent) >= _score(greedy):
            return Solution(incumbent, "FEASIBLE", False)
        return Solution(greedy, "FALLBACK", False)
    if status == cp_model.UNKNOWN:
        return Solution(baseline(problem, "greedy"), "FALLBACK", False)
    raise RuntimeError(f"Unexpected CP-SAT status {solver.status_name(status)}")


def _percentage(part: int, total: int) -> float:
    return round(100 * part / total, 2) if total else 0.0


def _elapsed(start: float) -> float:
    return round((perf_counter() - start) * 1000, 3)


def _apportion(
    weights: list[int], total: int, tie_breaker: Random | None = None
) -> list[int]:
    """Largest remainders ensure column totals agree after integer rounding."""
    denominator = sum(weights)
    if not denominator:
        return [0] * len(weights)
    splits = [divmod(w * total, denominator) for w in weights]
    result = [q for q, _ in splits]
    by_remainder = list(range(len(weights)))
    if tie_breaker:
        # Do not systematically prefer the first region in small, tied groups.
        tie_breaker.shuffle(by_remainder)
    by_remainder.sort(key=lambda i: -splits[i][1])
    for index in by_remainder[: total - sum(result)]:
        result[index] += 1
    return result


METHOD_NAMES = {
    "equal": "Đồng đều",
    "random": "Ngẫu nhiên",
    "greedy": "Tham lam",
    "cp_sat": "OR-Tools CP-SAT",
}


def skill_fit(problem: Problem, allocation: Allocation) -> float | None:
    """Mean fraction of requirements already met, before the proposed training.

    possible_plans only teaches missing skills and covers every requirement.
    All workers sharing a plan therefore have the same initial overlap for it.
    Intersect with required so extra prerequisites are never counted as gaps.
    """
    count = sum(allocation.values())
    if not count:
        return None
    taught = {c.id: c.skill for c in problem.courses}
    required = {s.id: s.required for s in problem.sectors}
    total = 0.0
    for (_, plan), n in allocation.items():
        goals = required[plan.sector]
        already_known = goals.difference(taught[c] for c in plan.courses)
        total += n * len(already_known) / len(goals)
    return round(100 * total / count, 2)


def compare(problem: Problem) -> tuple[list[dict[str, Any]], Allocation]:
    """Measure only allocation time, excluding shared preprocessing and validation."""
    methods: list[dict[str, Any]] = []
    solution: Allocation = {}
    optimum: int | None = None
    for method, name in METHOD_NAMES.items():
        start = perf_counter()
        if method == "cp_sat":
            result = optimize(problem)
            allocation, status = result.allocation, result.status
            solution = allocation
            if result.count_proven:
                optimum = sum(allocation.values())
        else:
            allocation, status = baseline(problem, method), "HEURISTIC"
        elapsed = _elapsed(start)
        validate_allocation(problem, allocation)
        count, negative_units, negative_weeks = _score(allocation)
        spent = -negative_units * UNIT
        methods.append(
            {
                "id": method,
                "name": name,
                "status": status,
                "trained": count,
                "expected": _scaled(count, problem.completion_pct),
                "skill_fit_pct": skill_fit(problem, allocation),
                "spent": spent,
                "avg_cost": round(spent / count) if count else 0,
                "utilization_pct": _percentage(spent, problem.budget),
                "weeks": -negative_weeks,
                "elapsed_ms": elapsed,
            }
        )
    for row in methods:
        row["gap"] = None if optimum is None else optimum - row["trained"]
    return methods, solution


def _distribution(
    problem: Problem, allocation: Allocation, expected: int
) -> dict[str, Any]:
    by_group: Counter[int] = Counter()
    by_sector: Counter[str] = Counter()
    seats: Counter[str] = Counter()
    for (index, plan), n in allocation.items():
        by_group[index] += n
        by_sector[plan.sector] += n
        for c in plan.courses:
            seats[c] += n
    region_count = len(REGIONS)
    regional_population = [0] * region_count
    regional_training = [0] * region_count
    regional_demand = [0] * region_count
    tie_breaker = Random(problem.seed)
    for i, group in enumerate(problem.groups):
        assigned = _apportion(list(group.regions), by_group[i], tie_breaker)
        for r, n in enumerate(group.regions):
            regional_population[r] += n
            regional_training[r] += assigned[r]
    forecasts = _apportion([by_sector[s.id] for s in problem.sectors], expected)
    interested: Counter[str] = Counter()
    missing: dict[str, Counter[str]] = defaultdict(Counter)
    for worker, _ in generate_population(problem.population, problem.seed):
        for target in worker.targets:
            interested[target] += 1
            missing[target].update(SECTOR_BY_ID[target].required - worker.known)
    sectors = []
    for sector, forecast in zip(problem.sectors, forecasts, strict=True):
        demand = _apportion(list(sector.distribution), sector.demand)
        for i, n in enumerate(demand):
            regional_demand[i] += n
        options = [c for c in problem.courses if c.skill == sector.id]
        priority = min(
            options, key=lambda c: (seats[c.id] >= c.capacity, c.cost), default=None
        )
        sectors.append(
            {
                "id": sector.id,
                "name": sector.name,
                "skill": sector.skill,
                "base_demand": SECTOR_BY_ID[sector.id].demand,
                "demand": sector.demand,
                "trained": by_sector[sector.id],
                "expected": forecast,
                "shortage": sector.demand - forecast,
                "priority": priority.name if priority else f"Mở lại lớp {sector.skill}",
                "interested_profiles": interested[sector.id],
                "profile_gaps": [
                    {"skill": SKILLS[key], "missing": n}
                    for key, n in sorted(
                        missing[sector.id].items(), key=lambda x: (-x[1], x[0])
                    )
                ],
            }
        )
    regional_expected = _apportion(regional_training, expected)
    regions = [
        {
            "name": name,
            "lat": lat,
            "lng": lng,
            "population": regional_population[i],
            "demand": regional_demand[i],
            "trained": regional_training[i],
            "expected": regional_expected[i],
            "access_pct": _percentage(regional_training[i], regional_population[i]),
        }
        for i, (name, lat, lng) in enumerate(REGIONS)
    ]
    courses = [
        {
            "id": c.id,
            "name": c.name,
            "skill": SKILLS[c.skill],
            "seats": seats[c.id],
            "capacity": c.capacity,
            "cost": c.cost * UNIT,
            "weeks": c.weeks,
            "provider": f"Cơ sở {c.provider}",
            "start_week": c.start + 1,
            "shift": "Ngày" if c.shift == DAY else "Tối",
            "prerequisites": [SKILLS[k] for k in c.prerequisites],
        }
        for c in sorted(problem.courses, key=lambda c: -seats[c.id])
    ]
    return {"sectors": sectors, "regions": regions, "courses": courses}


@lru_cache(maxsize=16)
def _default_expected(seed: int) -> int:
    reference = prepare(SimulationRequest(seed=seed))
    allocation = optimize(reference).allocation
    validate_allocation(reference, allocation)
    return _scaled(sum(allocation.values()), reference.completion_pct)


def simulate(request: SimulationRequest) -> dict[str, Any]:
    start = perf_counter()
    problem = prepare(request)
    methods, allocation = compare(problem)
    best = methods[-1]
    greedy = next(row for row in methods if row["id"] == "greedy")
    difference = {
        key: round(best[key] - greedy[key], 2)
        if best[key] is not None and greedy[key] is not None
        else None
        for key in ("trained", "expected", "spent", "avg_cost", "skill_fit_pct")
    }
    if not best["trained"] or not greedy["trained"]:
        difference["avg_cost"] = None
    total_demand = sum(problem.demand.values())
    reference = (
        best["expected"]
        if request == SimulationRequest(seed=request.seed)
        else _default_expected(request.seed)
    )
    details = _distribution(problem, allocation, best["expected"])
    return {
        "synthetic": True,
        "seed": request.seed,
        "completion_pct": request.completion_pct,
        "vs_greedy": difference,
        "scenario": request.scenario,
        "population": problem.population,
        "budget": problem.budget,
        "trained": best["trained"],
        "expected": best["expected"],
        "spent": best["spent"],
        "remaining": problem.budget - best["spent"],
        "avg_cost": best["avg_cost"],
        "demand": total_demand,
        "coverage_pct": _percentage(best["expected"], total_demand),
        "base_expected": reference,
        "delta_expected": best["expected"] - reference,
        "status": best["status"],
        "count_proven": best["gap"] is not None,
        "methods": methods,
        **details,
        "elapsed_ms": _elapsed(start),
    }
