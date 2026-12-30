import csv
import hashlib
import io
import json
from collections import Counter
from datetime import date
from pathlib import Path
from urllib.parse import urlparse

import pytest

from backend.intelligence import CATALOG, infer, match
from research.evidence import OUT, read, summary
from research.matching import metrics
from scripts.survey import HEADER, middle, summarize

ROOT = Path(__file__).resolve().parents[1]


@pytest.mark.parametrize(
    ("text", "skill", "wanted"),
    [
        ("tung ql vat tu", "Quản lý vật tư", True),
        ("Tôi ko biết Excel", "Excel", False),
        ("muốn học Python", "Python", False),
        ("chưa biết SQL nhưng từng xài exel", "Excel", True),
        ("làm nông, k biết quản lý vật tư", "Quản lý vật tư", False),
    ],
)
def test_development_prompts(text, skill, wanted):
    assert (skill in {h["skill"] for h in infer(text)}) == wanted


def test_rejected_bridge():
    p = {"occupation": "Làm nông"}
    raw = match(p)
    skills = [s["skill"] for s in raw["inferred"]]
    assert skills
    filtered = match(p, rejected=skills)
    assert not filtered["inferred"] and not filtered["skills"]
    assert filtered["matches"] == match({})["matches"]


def test_public_scope():
    records = json.loads((ROOT / "frontend/lib/dongnai.json").read_text("utf8"))
    ids = {r["id"] for r in records}
    assert len(ids) == len(records) and {"DN01", "DN05", "DT01"} <= ids
    assert not ids.intersection(
        r["id"] for group in ["jobs", "courses"] for r in CATALOG[group]
    )
    for r in records:
        assert all(
            r[key]
            for key in [
                "provider",
                "title",
                "conditions",
                "location",
                "locator",
                "checked",
            ]
        )
        assert {"published", "updated", "price", "skills", "deadline"} <= r.keys()
        url = urlparse(r["url"])
        assert url.scheme == "https" and url.hostname in {
            "vieclamdongnai.gov.vn",
            "dtec.lilama2.edu.vn",
            "acv.vn",
            "dntu.edu.vn",
        }
        checked = date.fromisoformat(r["checked"])
        for key in ["published", "updated"]:
            if r[key]:
                assert date.fromisoformat(r[key]) <= checked
        if r["deadline"]:
            assert (
                date.fromisoformat(r["deadline"]) < checked and r["status"] == "expired"
            )
        else:
            assert r["status"] == "unknown"
        if r["category"] == "unverified":
            assert not r["price"] and not r["skills"]


def test_evidence_matches_runs():
    data = summary()
    assert data == json.loads(OUT.read_text("utf8"))
    with (ROOT / "research/policy_v3.csv").open(encoding="utf-8-sig") as f:
        pairs = {}
        for row in csv.DictReader(f):
            key = (row["scenario"], int(row["population"]), int(row["seed"]))
            methods = pairs.setdefault(key, {})
            assert row["id"] not in methods
            methods[row["id"]] = row
    assert len(pairs) == len(read("policy_v3")["grid"])
    counts = Counter()
    for (scenario, size, seed), r in pairs.items():
        assert set(r) == {"cp_sat", "greedy", "equal", "random"}
        diff = int(r["cp_sat"]["trained"]) - int(r["greedy"]["trained"])
        counts[size, "wins" if diff > 0 else "losses" if diff < 0 else "ties"] += 1
    for r in data["grid"]:
        for field in ("wins", "losses", "ties"):
            assert r[field] == counts[r["population"], field]


def test_frozen_labels():
    report = read("validation_v3")
    assert (
        report["sha256"]
        == hashlib.sha256((ROOT / "research/holdout_v3.json").read_bytes()).hexdigest()
    )
    labels = {c["id"]: set(c["expected"]) for c in read("holdout_v3")["ranking"]}
    for r in report["rows"]:
        assert metrics(r["top"].split("|"), labels[r["case"]]).items() <= r.items()


def test_blank_forms_and_validation():
    with (ROOT / "docs/KHAO_SAT.csv").open(encoding="utf-8-sig") as f:
        result = summarize(f)
    assert all(result[k]["n"] == 0 for k in ("LD", "DN", "DT", "cap"))
    assert result["web"]["ty_le_dung"] is None
    assert middle([]) is None and middle([1, 4, 10, 3]) == 3.5
    with pytest.raises(ValueError, match="tiêu đề"):
        summarize(io.StringIO("x,y"))
    with pytest.raises(ValueError, match="đồng ý"):
        summarize(
            io.StringIO(",".join(HEADER) + "\n," + "0," + "," * (len(HEADER) - 3))
        )
