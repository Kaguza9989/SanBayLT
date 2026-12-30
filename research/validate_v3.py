"""Evaluate frozen synthetic prompts separately from development prompts."""

import hashlib
import json
from pathlib import Path

from backend.intelligence import encoder, infer
from research.matching import run

HERE = Path(__file__).parent


def probe(cases):
    results = []
    for text, *labels in cases:
        suggested = [r["skill"] for r in infer(text)]
        errors = [
            s for s in labels if (s.lstrip("!") in suggested) == s.startswith("!")
        ]
        results.append(
            {"text": text, "labels": labels, "hints": suggested, "errors": errors}
        )
    return {
        "passed": sum(not case["errors"] for case in results),
        "total": len(results),
        "cases": results,
    }


def main():
    if not encoder().model.startswith("MiniLM"):
        raise RuntimeError("MiniLM required for comparative report")
    source = (HERE / "holdout_v3.json").read_bytes()
    data = json.loads(source)
    dev = json.loads((HERE / "development_v3.json").read_text("utf8"))
    old = json.loads((HERE / "matching_cases.json").read_text("utf8"))
    assert not {d[0] for d in dev}.intersection(d[0] for d in data["extraction"])
    assert not {d["profile"]["occupation"] for d in old}.intersection(
        d["profile"]["occupation"] for d in data["ranking"]
    )
    rows, ranking = run(data["ranking"], 1)
    _, regression = run(old, 1)
    report = {
        "sha256": hashlib.sha256(source).hexdigest(),
        "development": probe(dev),
        "holdout": probe(data["extraction"]),
        "ranking": ranking,
        "rows": rows,
        "regression": regression,
    }
    (HERE / "validation_v3.json").write_text(
        json.dumps(report, ensure_ascii=False, indent=2) + "\n", "utf8"
    )
    print(ranking["summary"], regression["summary"]["hybrid"])
    for k in ["development", "holdout"]:
        print(
            k,
            report[k]["passed"],
            [(v["text"], v["errors"]) for v in report[k]["cases"] if v["errors"]],
        )


if __name__ == "__main__":
    main()
