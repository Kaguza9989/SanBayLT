import csv
import json
from pathlib import Path
from statistics import mean
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]


def test_public_sources_and_blank_consent_workflow():
    refs = json.loads((ROOT / "frontend/lib/evidence45.json").read_text("utf8"))
    assert len({r["url"] for r in refs}) == len(refs) >= 6
    for r in refs:
        assert urlparse(r["url"]).scheme == "https"
        assert all(
            r[k] for k in ["name", "published", "accessed", "scope", "limit", "status"]
        )
    for name in ["survey", "usability", "ratings"]:
        assert (
            len((ROOT / f"docs/field/{name}.csv").read_text("utf8").splitlines()) == 1
        )


def test_paired_evidence_is_complete():
    path = ROOT / "research/results45/paired.csv"
    assert path.read_bytes() == (ROOT / "frontend/public/paired45.csv").read_bytes()
    with path.open(encoding="utf8") as f:
        rows = list(csv.DictReader(f))
    assert len(rows) == 360
    assert {(int(x["seed"]), x["scenario"], x["method"]) for x in rows} == {
        (seed, s, m)
        for seed in range(4501, 4531)
        for s in "ABCD"
        for m in ("fifo", "cheap", "cp")
    }
    d = {
        (r["seed"], r["scenario"]): int(r["both"]) for r in rows if r["method"] == "cp"
    }
    assert mean(v for (_, s), v in d.items() if s == "A") == 30.7
    assert mean(v for (_, s), v in d.items() if s == "D") == 36
    assert sum(d[k, "D"] <= v for (k, s), v in d.items() if s == "A") == 2
