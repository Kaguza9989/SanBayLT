"""Functional invariants for the synthetic catalogue and the planner."""

import itertools
import random

import pytest

from backend.intelligence import (
    CATALOG,
    Planner,
    SemanticEncoder,
    distance_km,
    encoder,
    extract,
    fold,
    goals_for,
    infer,
    match,
    weights,
)
from research.matching import metrics


def test_catalogue_and_aliases():
    assert [len(CATALOG[k]) for k in ("jobs", "courses", "skills", "sectors")] == [
        40,
        31,
        100,
        10,
    ]
    for key in ("jobs", "courses"):
        ids = {row["id"] for row in CATALOG[key]}
        assert len(ids) == len(CATALOG[key])
        assert all(row["simulated"] for row in CATALOG[key])
    assert fold("QUẢN LÝ VẬT TƯ") == "quan ly vat tu"
    assert extract("Vận hành máy móc, chưa biết Excel. WMS và Microsoft Office") == [
        "Vận hành thiết bị",
        "Hệ thống WMS",
        "Tin học văn phòng",
    ]


def test_farm_hypotheses_need_confirmation():
    farm = {
        "occupation": "Lao động nông nghiệp",
        "experience": "Có kinh nghiệm vận hành máy móc, quản lý vật tư.",
    }
    result = match(farm, target="J01")
    assert len(result["inferred"]) >= 5
    negated = match({"experience": "Làm nông, chưa vận hành máy móc."})
    assert "Vận hành thiết bị" not in {item["skill"] for item in negated["inferred"]}
    assert not match({"experience": "Tôi chưa làm nông."})["inferred"]
    assert result["skills"] == []
    assert all(not job["matched"] for job in result["matches"])
    accepted = match(
        farm | {"skills": ["Quản lý vật tư", "Vận hành thiết bị"]}, target="J01"
    )
    active = next(j for j in accepted["matches"] if j["id"] == "J01")
    assert active["matched"] == ["Quản lý vật tư"]
    assert active["missing_certificates"] == ["Nghiệp vụ kho"]
    assert not active["education_met"]
    assert [route["cost"] for route in accepted["plans"]] == [2500000, 2900000, 2900000]
    assert [route["weeks"] for route in accepted["plans"]] == [12, 4, 4]
    assert set(accepted["plans"][2]["reused"]) == {
        "Quản lý vật tư",
        "Vận hành thiết bị",
    }
    ids = {node["id"] for node in accepted["graph"]["nodes"]}
    assert all(
        {edge["source"], edge["target"]} <= ids for edge in accepted["graph"]["edges"]
    )


def test_local_paraphrases_do_not_grant_skills():
    hints = infer("Computer repair. Chưa làm nông.")
    if encoder().session is not None:
        assert {row["skill"] for row in hints} == {"Sửa chữa máy tính"}
    else:
        assert hints == []
    assert not match({"experience": "Computer repair."})["skills"]


def test_education_and_sensitive_fields_not_scored():
    initial = {"skills": ["Excel"], "experience": "Đã làm văn phòng."}
    updated = initial | {
        "education": "Đại học",
        "experience": "Đã làm văn phòng. Nữ, có con, ở khu tái định cư.",
        "gender": "female",
        "family": "single parent",
        "relocated": True,
    }
    a = match(initial)["matches"]
    b = match(updated)["matches"]
    assert [(j["id"], j["score"]) for j in a] == [(j["id"], j["score"]) for j in b]
    assert any(not job["education_met"] for job in a)
    assert all(job["education_met"] for job in b)
    for job in b:
        assert 0 <= job["score"] <= 100


def test_confirmed_completion_recomputes_plan_without_assuming_hiring():
    done = match({"completed": ["C01", "C02", "C03"]}, target="J01")
    assert done["plans"][0]["courses"] == []
    assert "Nghiệp vụ kho" in done["certificates"]
    assert not next(j["education_met"] for j in done["matches"] if j["id"] == "J01")
    assert match({}, jobs=[])["graph"] == {"nodes": [], "edges": []}


def test_known_sample_plans_are_valid():
    planner = Planner(CATALOG["courses"], [], [])
    for job in CATALOG["jobs"]:
        for plan in planner.solve(job).values():
            assert not plan["truncated"]
            have = set()
            for c in plan["courses"]:
                assert set(c["prerequisites"]) <= have
                have.update(c["skills"])
                have.update("cert:" + s for s in c["certificates"])
            assert plan["feasible"] == (goals_for(job) <= have)
            assert plan["cost"] == sum(c["cost"] for c in plan["courses"])


def course(key, need, provides, cost):
    return {
        "id": key,
        "skills": list(provides),
        "prerequisites": list(need),
        "cost": cost,
        "weeks": 1,
        "capacity": 12,
        "certificates": [],
    }


def test_cycle_and_all_prerequisites():
    jobs = {"required": ["C"], "certificates": []}
    courses = [course("1", "AB", "C", 1), course("2", "C", "B", 2)]
    assert not Planner(courses, ["A"], []).solve(jobs)["cost"]["feasible"]
    courses += [course("3", "", "B", 5), course("4", "", "C", 8)]
    solutions = Planner(courses, ["A"], []).solve(jobs)
    assert solutions["cost"]["cost"] == 6
    assert solutions["time"]["cost"] == 8
    assert solutions["reuse"]["reused"] == ["A"]


def test_tiny_random_instances_against_exhaustive_oracle():
    rng = random.Random(123)
    for _ in range(40):
        courses = [
            course(
                str(i),
                rng.sample("ABCD", rng.randrange(3)),
                rng.sample("ABCD", rng.randrange(1, 3)),
                rng.randrange(1, 5),
            )
            for i in range(5)
        ]
        goals = set(rng.sample("ABCD", 2))
        best = []
        for n in range(len(courses) + 1):
            for order in itertools.permutations(courses, n):
                state = {"A"}
                for item in order:
                    if not set(item["prerequisites"]) <= state:
                        break
                    state.update(item["skills"])
                else:
                    if goals <= state:
                        best.append((sum(item["cost"] for item in order), n))
        plans = Planner(courses, ["A"], []).solve(
            {"required": list(goals), "certificates": []}
        )
        assert plans["cost"]["feasible"] == bool(best)
        if best:
            assert plans["cost"]["cost"] == min(best)[0]
            assert plans["time"]["weeks"] == min(n for cost, n in best)


def test_config_and_local_embedding_fallback(monkeypatch):
    monkeypatch.setenv("AEROLINK_WEIGHTS", '{"distance":-2}')
    with pytest.raises(ValueError):
        weights()
    monkeypatch.setenv("AEROLINK_LSA", "1")
    model = SemanticEncoder()
    assert "LSA" in model.model
    results = model.similarities("Python SQL", CATALOG["jobs"])
    assert len(results) == 40 and max(results) > min(results)
    assert distance_km(None, CATALOG["jobs"][0]) is None
    assert metrics(["J01", "J02", "J03"], {"J01", "J02"})["ndcg@3"] == 1.0
