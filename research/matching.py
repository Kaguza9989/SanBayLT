"""Repeatable ranking smoke test on synthetic, explicitly tagged scenarios."""

import argparse
import csv
import json
import math
import random
import statistics
from collections.abc import Callable
from pathlib import Path
from time import perf_counter

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer

from backend.intelligence import CATALOG, Record, encoder, fold, job_text, match

HERE = Path(__file__).resolve().parent
SEED = 2026
K = 3


def metrics(items: list[str], expected: set[str], k: int = K) -> dict[str, float]:
    top = items[:k]
    hits = [int(item in expected) for item in top]
    dcg = sum(hit / math.log2(rank + 2) for rank, hit in enumerate(hits))
    ideal = sum(1 / math.log2(rank + 2) for rank in range(min(len(expected), k)))
    return {
        f"precision@{k}": sum(hits) / k,
        f"recall@{k}": sum(hits) / len(expected),
        f"ndcg@{k}": dcg / ideal,
    }


def run(cases: list[Record], repetitions: int) -> tuple[list[Record], Record]:
    jobs = CATALOG["jobs"]
    ids = [j["id"] for j in jobs]
    corpus = [job_text(j) for j in jobs]
    tfidf = TfidfVectorizer(ngram_range=(1, 2), preprocessor=fold)
    sparse_jobs = tfidf.fit_transform(corpus)
    tokens = [set(fold(text).split()) for text in corpus]
    engine = encoder()
    engine.job_vectors(tuple(corpus))

    def raw(profile: Record) -> str:
        return ". ".join(
            [profile["occupation"], *profile["skills"], profile.get("interests", "")]
        )

    def ranked(scores: list[float]) -> list[str]:
        return [
            ids[i]
            for i in sorted(range(len(scores)), key=lambda i: (-scores[i], ids[i]))
        ]

    def keyword(profile: Record) -> list[str]:
        words = set(fold(raw(profile)).split())
        return ranked([len(words & doc) for doc in tokens])

    def tfidf_rank(profile: Record) -> list[str]:
        return ranked(
            (sparse_jobs @ tfidf.transform([raw(profile)]).T).toarray().ravel().tolist()
        )

    def semantic(profile: Record) -> list[str]:
        return ranked(engine.similarities(raw(profile), jobs))

    def hybrid(profile: Record) -> list[str]:
        return [job["id"] for job in match(profile)["matches"]]

    methods: dict[str, Callable] = {
        "keyword": keyword,
        "tfidf": tfidf_rank,
        "semantic": semantic,
        "hybrid": hybrid,
    }
    rng = random.Random(SEED)
    np.random.seed(SEED)
    rows: list[Record] = []
    for fn in methods.values():
        fn(cases[0]["profile"])
    for n in range(repetitions):
        schedule = [(method, case) for method in methods for case in cases]
        rng.shuffle(schedule)
        for method, case in schedule:
            start = perf_counter()
            ranking = methods[method](case["profile"])
            elapsed = perf_counter() - start
            labels = set(case.get("expected", []))
            if not labels.issubset(ids):
                raise ValueError(f"Unknown target in case {case['id']}")
            rows.append(
                {
                    "run": n + 1,
                    "method": method,
                    "case": case["id"],
                    "ms": round(elapsed * 1000, 5),
                    "top": "|".join(ranking[:K]),
                    "expected": "|".join(sorted(labels)),
                    **(metrics(ranking, labels) if labels else {}),
                }
            )
    summary = {}
    for method in methods:
        sample = [r for r in rows if r["method"] == method]
        summary[method] = {
            metric: round(statistics.fmean(r[metric] for r in sample if metric in r), 5)
            for metric in ("ms", "precision@3", "recall@3", "ndcg@3")
            if any(metric in r for r in sample)
        }
        summary[method]["misses"] = sorted(
            {r["case"] for r in sample if r.get("recall@3") == 0}
        )
    return rows, {
        "scope": "Tình huống giả lập, nhãn kỳ vọng do người xây dựng mã đặt trước. Chỉ kiểm tra chức năng.",
        "model": engine.model,
        "seed": SEED,
        "cases": len(cases),
        "labeled": sum(bool(x.get("expected")) for x in cases),
        "repetitions": repetitions,
        "k": K,
        "summary": summary,
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--cases", type=Path, default=HERE / "matching_cases.json")
    parser.add_argument("--runs", type=int, default=3, choices=range(1, 101))
    args = parser.parse_args()
    data, output = run(json.loads(args.cases.read_text(encoding="utf-8")), args.runs)
    with (HERE / "matching_results.csv").open(
        "w", encoding="utf-8-sig", newline=""
    ) as fp:
        writer = csv.DictWriter(
            fp, fieldnames=list(dict.fromkeys(k for row in data for k in row))
        )
        writer.writeheader()
        writer.writerows(data)
    (HERE / "matching_results.json").write_text(
        json.dumps(output, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(json.dumps(output))
