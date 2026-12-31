"""Summarize paired observations from a complete run. No pooling of replicates."""

from argparse import ArgumentParser
from pathlib import Path
from statistics import mean, median, stdev

import pandas as pd
from scipy.stats import t

from research.v5_policy.run import METHODS, SEEDS, SIZES, configurations, write_csv


def estimate(values):
    """Unadjusted, two-sided 95% Student interval for a sample mean."""
    y = list(values)
    center = mean(y)
    sd = stdev(y)
    width = float(t.ppf(0.975, len(y) - 1)) * sd / len(y) ** 0.5
    return {
        "mean": round(center, 6),
        "sd": round(sd, 6),
        "low95": round(center - width, 6),
        "high95": round(center + width, 6),
    }


def by_seed(data, method, metric="allocated"):
    items = data.loc[data.method == method].set_index("seed").sort_index()
    assert items.index.tolist() == list(SEEDS)
    return items[metric]


def paired(n, contrast, left, right):
    delta = left - right
    return {
        "n": n,
        "contrast": contrast,
        **estimate(delta),
        "negative": int((delta < 0).sum()),
        "equal": int((delta == 0).sum()),
        "positive": int((delta > 0).sum()),
        "min": min(delta),
        "max": max(delta),
    }


def summarize(out):
    raw = pd.read_csv(out / "policy.csv")
    assert (raw.allocated == raw.checked).all()
    expected = {(n, k) for n in SIZES for k, _ in configurations(n)} | {
        (500, "ablation")
    }
    assert set(zip(raw.n, raw.case, strict=True)) == expected
    rows, comparisons = [], []
    for (n, case), group in raw.groupby(["n", "case"], sort=False):
        assert len(group) == len(SEEDS) * len(METHODS)
        for method in METHODS:
            subset = group.loc[group.method == method]
            obs = by_seed(group, method)
            rows.append(
                {
                    "n": n,
                    "case": case,
                    "method": method,
                    **estimate(obs),
                    "eligible": round(mean(subset.eligible), 4),
                    "mean_vnd": round(mean(subset.average)),
                    "weighted_vnd": round(subset.spent.sum() / subset.allocated.sum()),
                    "usage_pct": round(mean(subset.usage), 4),
                    "mean_ms": round(mean(subset.ms), 4),
                    "median_ms": round(median(subset.ms), 4),
                    "optimal": sum(subset.status == "OPTIMAL")
                    if method == "cp"
                    else None,
                    "feasible": sum(subset.status == "FEASIBLE")
                    if method == "cp"
                    else None,
                    "max_abs_gap": subset.abs_gap.max() if method == "cp" else None,
                }
            )
            if method != "cp":
                comparisons.append(
                    paired(n, case + ":cp-" + method, by_seed(group, "cp"), obs)
                )
        if case not in ("joint", "ablation"):
            ref = raw[(raw.n == n) & (raw.case == "joint")]
            comparisons.append(
                paired(n, case + "-joint", by_seed(group, "cp"), by_seed(ref, "cp"))
            )
        if case == "ablation":
            for metric in ("skills", "admitted", "affordable", "scheduled"):
                y = by_seed(group, "cp", metric)
                comparisons.append(paired(n, metric, y, 0))
    demand = pd.read_csv(out / "demand.csv").rename(columns={"id": "method"})
    base = demand.loc[demand.demand_pct == 100]
    for pct, sub in demand.groupby("demand_pct"):
        assert len(sub) == len(SEEDS) * 4
        y = by_seed(sub, "cp_sat", "trained")
        comparisons.append(paired(1000, f"demand_{pct}", y, 0))
        comparisons.append(
            paired(1000, f"demand_{pct}-100", y, by_seed(base, "cp_sat", "trained"))
        )
    write_csv(out / "summary.csv", rows)
    write_csv(out / "contrasts.csv", comparisons)
    print(f"{len(raw)} policy and {len(demand)} multi-course runs")
    print(raw.status.value_counts().to_string())
    print(demand.status.value_counts().to_string())


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("results", type=Path)
    summarize(parser.parse_args().results)
