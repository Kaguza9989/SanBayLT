"""Compare actual handlers in fresh processes, without HTTP, DB I/O or relevance labels."""

import argparse
import csv
import hashlib
import json
import os
import random
import subprocess
import sys
from importlib.metadata import PackageNotFoundError, version
from itertools import combinations
from pathlib import Path

from sklearn.feature_extraction.text import TfidfVectorizer

from backend import intelligence as ai
from backend.contracts import Content, MatchInput
from backend.fetch_model import MODEL, REVISION

HERE = Path(__file__).parent
CASES = json.loads((HERE / "cases.json").read_text("utf-8"))
JOBS = ai.CATALOG["jobs"]
SEED = 51005
K = 3


def worker(mode):
    if mode == "local":
        from backend.main import demo_recommendations as rank
        from backend.main import suggest as detect
    else:
        from deploy.service.api.index import detect, rank

    rows = {}
    for key, profile in CASES.items():
        form = MatchInput(profile=profile, demo=True)
        result = rank(form)
        text = f"{form.profile.occupation}. {form.profile.experience}"
        hints = detect(Content(text=text))["inferred"]
        target = next(j for j in result["matches"] if j["id"] == result["target"])
        rows[key] = {
            "scores": {j["id"]: j["score"] for j in result["matches"]},
            "matched_skills": result["skills"],
            "hints": [h["skill"] for h in hints],
            "target": target["id"],
            "education_met": target["education_met"],
            "missing_certificates": target["missing_certificates"],
            "components": target["components"],
        }
    return {"model": result["model"], "weights": result["weights"], "cases": rows}


def run_handler(mode):
    env = os.environ | {
        "DATABASE_URL": "sqlite:///:memory:",
        "AEROLINK_DEMO": "1",
        "PYTHONUTF8": "1",
    }
    # Staging must set its own flag. Do not allow machine overrides to change this trial.
    env.pop("AEROLINK_LSA", None)
    env.pop("AEROLINK_WEIGHTS", None)
    out = subprocess.check_output(
        [sys.executable, "-m", "research.v5_ai.evaluate", "--worker", mode], env=env
    )
    return json.loads(out)


def baseline():
    """No aliases, inferred traits, user constraints or preference weights."""
    model = TfidfVectorizer(preprocessor=ai.fold, ngram_range=(1, 2))
    docs = model.fit_transform([ai.job_text(job) for job in JOBS])
    results = {}
    for key, data in CASES.items():
        p = MatchInput(profile=data).profile
        raw = " ".join([p.occupation, p.experience, *p.skills, p.interests])
        scores = (docs @ model.transform([raw]).T).toarray().ravel()
        results[key] = {
            job["id"]: float(s) for job, s in zip(JOBS, scores, strict=True)
        }
    return results


def write_csv(path, columns, rows):
    with path.open("x", encoding="utf-8-sig", newline="") as f:
        writer = csv.writer(f, lineterminator="\n")
        writer.writerow(columns)
        writer.writerows(rows)


def ballots(out):
    """A distinct set of fictional profiles. No target, predicted score or ordering."""
    out.mkdir()
    keys = [k for k in CASES if k.startswith("H")]
    columns = [
        "id",
        "title",
        "sector",
        "education",
        "required",
        "preferred",
        "certificates",
    ]
    write_csv(
        out / "jobs.csv",
        columns,
        [
            [", ".join(j[f]) if isinstance(j[f], list) else j[f] for f in columns]
            for j in JOBS
        ],
    )
    write_csv(
        out / "profiles.csv",
        ["id", "occupation", "education", "skills", "certificates"],
        [
            [
                k,
                CASES[k]["occupation"],
                CASES[k]["education"],
                ", ".join(CASES[k]["skills"]),
                ", ".join(CASES[k].get("certificates", [])),
            ]
            for k in keys
        ],
    )
    for i, name in enumerate(("A", "B", "final")):
        rng = random.Random(SEED + i)
        people = rng.sample(keys, len(keys))
        rows = [
            [k, job["id"], "", ""]
            for k in people
            for job in rng.sample(JOBS, len(JOBS))
        ]
        write_csv(out / f"{name}.csv", ["profile", "job", "grade", "reason"], rows)


def run(out):
    out.mkdir(exist_ok=False, parents=True)
    methods = {m: run_handler(m) for m in ("local", "staging")}
    rankings = {
        m: {k: v["scores"] for k, v in r["cases"].items()} for m, r in methods.items()
    }
    rankings["tfidf"] = baseline()
    rows, top = [], {}
    for method, profiles in rankings.items():
        top[method] = {}
        for key, scores in profiles.items():
            ranked = sorted(scores, key=lambda x: (-scores[x], x))
            # Store tie order for reproducibility. Do not count all-zero lists as predictions.
            top[method][key] = ranked[:K] if scores[ranked[0]] > 0 else []
            for i, job in enumerate(ranked, 1):
                rows.append([method, key, i, job, scores[job]])
    write_csv(out / "rankings.csv", ["method", "profile", "rank", "job", "score"], rows)
    ballots(out / "blind")
    pairs = {}
    for first, second in combinations(top, 2):
        a, b = top[first], top[second]
        both = [k for k in CASES if k.startswith("D") and a[k] and b[k]]
        pairs[first + "_" + second] = {
            "both_nonzero": both,
            "same_first": [k for k in both if a[k][0] == b[k][0]],
            "overlap_top3": sum(len(set(a[k]) & set(b[k])) for k in both),
        }
    files = [
        HERE / "cases.json",
        Path(__file__),
        Path(ai.__file__),
        Path(ai.__file__).with_name("documents.py"),
        Path(ai.__file__).with_name("catalog.json"),
    ]
    versions = {"python": sys.version.split()[0]}
    for package in ("scikit-learn", "numpy", "onnxruntime", "tokenizers"):
        try:
            versions[package] = version(package)
        except PackageNotFoundError:
            versions[package] = None
    report = {
        "scope": "Bài thử mô phỏng. Chưa gán nhãn độc lập. Đếm giao nhau trên nhóm D.",
        "seed_ballot": SEED,
        "local_model_if_available": MODEL,
        "model_revision": REVISION,
        "versions": versions,
        "sha256": {p.name: hashlib.sha256(p.read_bytes()).hexdigest() for p in files},
        "pairs": pairs,
        "top3": top,
        "handlers": methods,
    }
    (out / "audit.json").write_text(
        json.dumps(report, ensure_ascii=False, indent=2) + "\n", "utf-8"
    )
    print({k: r["model"] for k, r in methods.items()}, pairs)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--worker", choices=("local", "staging"))
    group.add_argument("--out", type=Path)
    args = parser.parse_args()
    if args.worker:
        print(json.dumps(worker(args.worker)))
    else:
        run(args.out)
