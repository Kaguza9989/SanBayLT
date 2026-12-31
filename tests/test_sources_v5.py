"""Offline evidence checks. Do not contact any publisher in CI."""

from datetime import date
from urllib.parse import urlsplit

from backend.shield import HISTORIC, SAMPLE, check
from research.v5_sources.recheck import HOSTS, read_csv, read_json


def test_register_covers_exact_sources_and_keeps_evidence_separate():
    links = read_csv("urls.csv")
    by_url = {row["url"]: row for row in links}
    assert len(links) == len(by_url) == len({r["id"] for r in links})
    for url in by_url:
        parsed = urlsplit(url)
        assert parsed.scheme == "https" and parsed.netloc in HOSTS
    shown = {
        row["url"]
        for name in ("sources", "dongnai", "evidence45")
        for row in read_json(f"frontend/lib/{name}.json")
    }
    assert {url for url, r in by_url.items() if not r["id"].startswith("X")} == shown
    catalog = read_json("backend/catalog.json")
    assert catalog["simulated"]
    for group in ("jobs", "courses", "places"):
        assert all(r["simulated"] is True for r in catalog[group])
    assert all(r["verified"] is False for r in catalog["jobs"])
    assert all(
        "mô phỏng" in r["source"].casefold()
        for g in ("jobs", "courses")
        for r in catalog[g]
    )


def test_acv_only_historical_and_no_assumed_live_jobs():
    public = {r["id"]: r for r in read_json("frontend/lib/dongnai.json")}
    assert all(r["status"] in {"unknown", "expired"} for r in public.values())
    assert all(r["price"] is None for r in public.values() if r["type"] == "course")
    assert all(public[f"DN0{i}"]["price"] is None for i in range(1, 5))
    cx = public["CX01"]
    assert cx["category"] == "historical" and cx["status"] == "expired"
    assert cx["published"] == "2026-11-11" and cx["deadline"] == "2026-11-20"
    assert "IV.2" in cx["locator"] and "thông báo cũ" in cx["price"]
    assert "Chưa rõ số chỗ" in cx["skills"]


def test_historic_viags_matches_public_reference():
    ref = next(
        r for r in read_json("frontend/lib/sources.json") if r["url"] == HISTORIC["url"]
    )
    iso = date.fromisoformat(HISTORIC["deadline"])
    assert iso == date(2026, 12, 30) < date.fromisoformat(HISTORIC["updated"])
    assert iso.strftime("%d/%m/%Y") in HISTORIC["text"]
    assert iso.strftime("%d/%m/%Y") in ref["expiry"]
    assert check(HISTORIC["text"])["status"] == "match"
    wrong = HISTORIC["text"].replace("30/12/2026", "28/09/2026")
    report = check(wrong)
    assert report["status"] == "mismatch"
    assert any(x["expected"] == "30/12/2026" for x in report["findings"])
    assert check(HISTORIC["text"], sample_only=True)["reference"] is None
    assert check(SAMPLE["text"], sample_only=True)["status"] == "match"


def test_shield_uses_one_deadline_per_reference(monkeypatch):
    monkeypatch.setitem(HISTORIC, "deadline", "2026-08-01")
    report = check("VIAGS Nội Bài hành lý, hạn đăng ký 02/08/2026.")
    assert report["findings"][0]["expected"] == "01/08/2026"
