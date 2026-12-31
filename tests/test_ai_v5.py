"""V5 invariants. No human relevance estimates or synthetic accuracy targets."""

import json
from types import SimpleNamespace

import pytest

from backend import intelligence as ai
from backend.documents import _credentials
from research.v5_ai.evaluate import CASES, HERE
from research.v5_ai.score import metrics, score


def active(response):
    return next(j for j in response["matches"] if j["id"] == response["target"])


@pytest.mark.parametrize("key", ["D01", "D02", "D05", "D06", "D07", "D14", "D17"])
def test_insufficient_data_is_not_a_positive_recommendation(key):
    result = ai.match(CASES[key])
    assert len(result["matches"]) == len(ai.CATALOG["jobs"])
    assert all(j["score"] == 0 for j in result["matches"])
    assert "Chưa đủ thông tin" in active(result)["reasons"][0]


def test_curated_typos_and_synonyms_preserve_ranking():
    a, b = (ai.match(CASES[k]) for k in ("D03", "D04"))
    assert a["skills"] == b["skills"] == ["Excel", "Theo dõi đơn hàng"]
    assert a["matches"] == b["matches"]


def test_negative_structures_and_contradictions():
    assert not ai.extract("Tôi chưa biết: Excel, SQL và Python")
    assert not ai.extract("Vận hành máy móc. Tôi chưa biết vận hành thiết bị.")
    assert ai.extract("Chưa biết SQL, đã dùng Excel") == ["Excel"]
    assert ai.extract("Chưa biết Excel nhưng thành thạo SQL và Python") == [
        "SQL",
        "Python",
    ]
    assert not {
        hint["skill"]
        for hint in ai.infer("Làm nông. Chưa biết quản lý vật tư, vận hành máy móc.")
    } & {"Quản lý vật tư", "Vận hành thiết bị"}
    assert ai.interests_for(CASES["D15"]["interests"], ai.CATALOG["jobs"]) == [
        "Kho vận"
    ]
    assert ai.interests_for("Kỹ thuật hàng không", ai.CATALOG["jobs"]) == [
        "Kỹ thuật hàng không"
    ]


def test_negative_and_partial_availability():
    for value in ("Không thể học buổi tối", "Buổi"):
        job = active(ai.match(CASES["D19"] | {"availability": value}))
        assert job["components"]["schedule"] == 0
        assert len(job["schedule_conflicts"]) == len(job["plan"]["courses"]) > 0
    job = active(ai.match(CASES["D19"] | {"availability": "Buổi tối"}))
    assert 0 < job["components"]["schedule"] < 1


def test_cv_negation_and_pending_credentials():
    assert _credentials("Chưa tốt nghiệp đại học. Chưa có chứng chỉ IELTS, MOS.") == (
        "",
        [],
    )
    assert _credentials("THPT, đang học đại học. Mục tiêu TOEIC. Chứng chỉ ICDL.") == (
        "THPT",
        ["ICDL"],
    )
    assert _credentials("COSMOS. Đang chờ chứng chỉ IELTS.") == ("", [])
    assert _credentials("Đại học. Chứng chỉ IELTS") == ("Đại học", ["IELTS"])


def test_education_and_credentials_are_not_hiring_scores():
    no_degree, secondary, no_cert, certified = (
        active(ai.match(CASES[k])) for k in ("D10", "D11", "D12", "D13")
    )
    assert no_degree["score"] == secondary["score"]
    assert not no_degree["education_met"] and secondary["education_met"]
    assert not no_cert["missing"] and no_cert["missing_certificates"] == [
        "Nghiệp vụ kho"
    ]
    assert no_cert["plan"]["cost"] > 0
    assert not certified["missing_certificates"] and not certified["plan"]["courses"]


def test_hand_score_and_tie_break(monkeypatch):
    fake = SimpleNamespace(
        model="fixed test cosine", similarities=lambda _q, jobs: [0.25] * len(jobs)
    )
    monkeypatch.setattr(ai, "encoder", lambda: fake)
    monkeypatch.setattr(
        ai, "WEIGHTS", {k: v / 100 for k, v in ai.DEFAULT_WEIGHTS.items()}
    )
    job = ai.CATALOG["jobs"][0]
    jobs = [job | {"id": "B"}, job | {"id": "A"}]
    result = ai.match(CASES["D10"], jobs=jobs, target="B")
    assert [j["id"] for j in result["matches"]] == ["A", "B"]
    assert active(result)["id"] == "B"
    # 1/4 required, 1/4 preferred, .25 cosine, zero transfer, five neutral criteria.
    assert active(result)["score"] == (38 + 8 + 20) / 4 + (6 + 6 + 4 + 6 + 4) / 2


def test_blank_review_ballots_cannot_generate_metrics():
    path = HERE / "results"
    report = score(json.loads((path / "audit.json").read_text("utf-8")), path / "blind")
    assert report["pairs"] == 320 and report["both_graded"] == 0
    assert report["agreement"] is None and "local" not in report
    assert len(report["excluded_profiles"]) == 8


def test_metric_arithmetic_on_toy_grades_only():
    sample = metrics({"A": 2, "B": 1, "C": 0, "D": 0}, ["A", "B", "C"])
    assert sample == {"precision@3": 2 / 3, "recall@3": 1, "ndcg@3": 1}
    assert metrics({"A": 0, "B": 0, "C": 0}, ["C", "B", "A"]) == {
        "precision@3": 0,
        "recall@3": None,
        "ndcg@3": None,
    }
