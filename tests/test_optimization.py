"""Independent checks for the isolated, synthetic training planner."""

from __future__ import annotations

from dataclasses import replace
from itertools import product
from random import Random
from typing import Any, get_args

import pytest
from pydantic import ValidationError

from backend.optimization import (
    DAY,
    EVENING,
    UNIT,
    Cohort,
    Course,
    Plan,
    Problem,
    Scenario,
    Sector,
    SimulationRequest,
    Worker,
    baseline,
    compare,
    generate_population,
    optimize,
    possible_plans,
    prepare,
    simulate,
    skill_fit,
    validate_allocation,
)


def lesson(name: str, start: int, cost: int = 1, weeks: int = 1) -> Course:
    return Course(name, name, (), cost, 1, start, weeks, DAY, "A")


def test_dependencies_availability_and_collisions() -> None:
    job = Sector("job", "Job", 1, "final", ("a", "b"), (1,))
    worker = Worker(("job",), frozenset(), DAY, 3)
    a, b = lesson("a", 0), lesson("b", 1)
    job_course = replace(lesson("job", 2), prerequisites=("a", "b"))
    schedule = (job_course, a, b)
    assert possible_plans(worker, job, schedule) == [
        Plan("job", ("a", "b", "job"), 3, 3)
    ]
    assert not possible_plans(
        worker, job, (job_course, a)
    )  # Missing b, even though a exists.
    assert not possible_plans(
        worker, job, (job_course, a, replace(b, start=0))
    )  # Collision.
    assert not possible_plans(replace(worker, deadline=2), job, schedule)
    assert not possible_plans(replace(worker, shifts=EVENING), job, schedule)
    assert not possible_plans(replace(worker, known=job.required), job, schedule)
    both = replace(worker, shifts=DAY | EVENING)
    assert possible_plans(
        both, job, (job_course, a, replace(b, start=0, shift=EVENING))
    )
    assert not possible_plans(
        both, job, (job_course, a, replace(b, start=2, shift=EVENING))
    )
    assert not possible_plans(
        worker, job, (job_course, a, replace(b, prerequisites=("job",)))
    )


def toy_problem() -> Problem:
    # The flexible applicant must take the more expensive track to leave the
    # only seat on track a available to the applicant without an alternative.
    a, b = Plan("a", ("a",), 1, 1), Plan("b", ("b",), 2, 1)
    groups = (Cohort((a, b), (1,)), Cohort((a,), (1,)))
    sectors = (Sector("a", "A", 1, "a", (), (1,)), Sector("b", "B", 1, "b", (), (1,)))
    return Problem(
        groups, (lesson("a", 0), lesson("b", 0, 2)), sectors, 3 * UNIT, 100, 42
    )


def test_known_greedy_counterexample_and_budget() -> None:
    p = toy_problem()
    assert sum(baseline(p, "greedy").values()) == 1
    methods, allocation = compare(p)
    assert sum(allocation.values()) == 2
    assert methods[-1]["status"] == "OPTIMAL"
    assert methods[-1]["spent"] == 3 * UNIT
    assert methods[-2]["gap"] == 1
    assert sum(optimize(replace(p, budget=3 * UNIT - 1)).allocation.values()) == 1
    assert optimize(replace(p, budget=UNIT - 1)).allocation == {}
    with pytest.raises(ValueError, match="twice"):
        validate_allocation(p, {(0, q): 1 for q in p.groups[0].plans})


def test_minimum_cost_before_weeks() -> None:
    p = toy_problem()
    options = (
        Plan("a", ("a",), 1, 8),
        Plan("b", ("b",), 2, 1),
        Plan("a", ("c",), 1, 4),
    )
    p = replace(
        p,
        groups=(Cohort(options, (1,)),),
        courses=(lesson("a", 0, weeks=8), lesson("b", 0, 2), lesson("c", 0, weeks=4)),
    )
    assert optimize(p).allocation == {(0, options[2]): 1}


def test_solver_agrees_with_exhaustive_individual_enumeration() -> None:
    rng = Random(107)
    for _ in range(12):
        p = toy_problem()
        groups = tuple(
            Cohort(rng.choice(p.groups).plans, (rng.randint(1, 3),)) for _ in range(3)
        )
        p = replace(
            p,
            groups=groups,
            courses=tuple(replace(c, capacity=rng.randint(1, 5)) for c in p.courses),
            sectors=tuple(replace(s, demand=rng.randint(1, 5)) for s in p.sectors),
            budget=rng.randint(1, 11) * UNIT,
        )
        best = (0, 0, 0)
        choices = [(None, *g.plans) for g in groups for _ in range(g.size)]
        for assignment in product(*choices):
            selected = [plan for plan in assignment if plan is not None]
            if any(
                sum(c.id in plan.courses for plan in selected) > c.capacity
                for c in p.courses
            ):
                continue
            if any(
                sum(plan.sector == s.id for plan in selected) > s.demand
                for s in p.sectors
            ):
                continue
            cost = sum(plan.cost for plan in selected)
            if cost * UNIT <= p.budget:
                best = max(
                    best, (len(selected), -cost, -sum(plan.weeks for plan in selected))
                )
        answer = optimize(p)
        assert answer.status == "OPTIMAL"
        x = answer.allocation
        assert (
            sum(x.values()),
            -sum(k.cost * n for (_, k), n in x.items()),
            -sum(k.weeks * n for (_, k), n in x.items()),
        ) == best


@pytest.mark.parametrize("scenario", get_args(Scenario))
def test_scenario_conservation(scenario: Scenario) -> None:
    output = simulate(SimulationRequest(scenario=scenario))
    assert output["synthetic"] is True
    assert output["remaining"] >= 0
    assert output["remaining"] + output["spent"] == output["budget"]
    assert output["trained"] <= min(output["population"], output["demand"])
    assert sum(c["seats"] * c["cost"] for c in output["courses"]) == output["spent"]
    assert all(0 <= c["seats"] <= c["capacity"] for c in output["courses"])
    assert all(
        0 <= s["expected"] <= s["trained"] <= s["demand"] for s in output["sectors"]
    )
    assert all(
        0 <= r["expected"] <= r["trained"] <= r["population"] for r in output["regions"]
    )
    for key in ("demand", "trained", "expected"):
        for group in ("regions", "sectors"):
            assert sum(row[key] for row in output[group]) == output[key]
    assert all(m["gap"] is None or m["gap"] >= 0 for m in output["methods"])
    assert len(output["methods"]) == 4


def test_scale_parameters_and_reproducibility() -> None:
    assert generate_population(500, 7) == generate_population(1000, 7)[:500]
    assert generate_population(500, 7) != generate_population(500, 8)
    request = SimulationRequest(
        population=10000,
        completion_pct=0,
        scenario="logistics_double",
        sector_demand={"logistics": 45},
        demand_pct=150,
        course_count=15,
        capacity_pct=50,
        tuition_pct=200,
        duration_pct=200,
    )
    problem = prepare(request)
    assert problem.population == 10000
    assert problem.demand["logistics"] == 136
    assert len(problem.courses) == 15
    assert baseline(problem, "random") == baseline(problem, "random")
    assert simulate(request)["expected"] == 0


def test_no_demand_no_beneficiaries() -> None:
    p = prepare(SimulationRequest())
    result = simulate(SimulationRequest(sector_demand=dict.fromkeys(p.demand, 0)))
    assert (
        result["spent"]
        == result["trained"]
        == result["avg_cost"]
        == result["coverage_pct"]
        == 0
    )
    assert result["status"] == "OPTIMAL"
    assert all(row["skill_fit_pct"] is None for row in result["methods"])
    assert result["vs_greedy"]["avg_cost"] is None
    assert result["vs_greedy"]["skill_fit_pct"] is None


def test_pretraining_fit_matches_actual_skill_sets() -> None:
    p = prepare(SimulationRequest(population=100))
    for worker, _ in generate_population(p.population, p.seed):
        for sector in p.sectors:
            if sector.id not in worker.targets:
                continue
            for plan in possible_plans(worker, sector, p.courses):
                known = worker.known & sector.required
                assert skill_fit(p, {(0, plan): 1}) == round(
                    len(known) * 100 / len(sector.required), 2
                )


def test_comparison_uses_identical_constraints_and_denominators() -> None:
    output = simulate(SimulationRequest(completion_pct=0, demand_pct=150))
    rows = {r["id"]: r for r in output["methods"]}
    for row in rows.values():
        assert row["spent"] <= output["budget"]
        assert row["expected"] == 0
        assert 0 <= row["skill_fit_pct"] < 100
    for key, delta in output["vs_greedy"].items():
        assert delta == round(rows["cp_sat"][key] - rows["greedy"][key], 2)


@pytest.mark.parametrize(
    "params",
    [
        {"population": 9999},
        {"budget": 1},
        {"sector_demand": {"other": 3}},
        {"scenario": "unknown"},
        {"tuition_pct": 201},
        {"capacity_pct": -5},
        {"completion_pct": 101},
        {"gender": "forbidden"},
        {"seed": True},
    ],
)
def test_input_limits(params: dict[str, Any]) -> None:
    with pytest.raises(ValidationError):
        SimulationRequest.model_validate(params)
