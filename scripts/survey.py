"""Validate a local, coded survey CSV and print aggregate statistics only."""

import argparse
import csv
import json
import re
from collections import Counter
from pathlib import Path
from statistics import median

HEADER = [
    "ma",
    "dong_y",
    "nhom",
    "rao_can",
    "ca",
    "uu_tien",
    "yeu_cau",
    "kiem_tra",
    "dau_ra",
    "con_lop",
    "thu_tu",
    "giay_goc",
    "dung_goc",
    "giup_goc",
    "de_goc",
    "giay_web",
    "dung_web",
    "giup_web",
    "de_web",
]
FIELDS = {
    "LD": {"rao_can": "123456", "ca": "12345", "uu_tien": "12345"},
    "DN": {"yeu_cau": "12345", "kiem_tra": "1234"},
    "DT": {"dau_ra": "12345", "con_lop": "123"},
}
MODES = ("goc", "web")


def middle(nums):
    return median(nums) if nums else None


def summarize(file):
    reader = csv.DictReader(file)
    if reader.fieldnames != HEADER:
        raise ValueError("Sai tiêu đề. Dùng CSV UTF-8, dấu phẩy và đúng mẫu.")
    seen = set()
    groups = {key: [] for key in FIELDS}
    for i, row in enumerate(reader, 2):

        def invalid(name, line=i):
            raise ValueError(f"Dòng {line}, kiểm tra {name}")

        if None in row or None in row.values():
            invalid("số cột")
        row = {k: v.strip() for k, v in row.items()}
        if not any(row.values()):
            continue
        if row["dong_y"] != "1":
            invalid("đồng ý, loại phiếu không đồng thuận trước khi nhập")
        key = row["ma"]
        if not re.fullmatch(r"P[A-Z0-9]{5}", key) or key in seen:
            invalid("mã trùng hoặc sai mẫu")
        seen.add(key)
        group = row["nhom"]
        if group not in FIELDS:
            invalid("nhóm")
        groups[group].append(row)
        for field in HEADER[3:10]:
            if row[field] and row[field] not in list(FIELDS[group].get(field, "")):
                invalid(field)
        if not any(row[k] for k in HEADER[10:]):
            continue
        if group != "LD" or row["thu_tu"] not in ("GW", "WG"):
            invalid("thứ tự thử")
        for mode in MODES:
            duration, success, helped, ease = (
                row[f"{k}_{mode}"] for k in ("giay", "dung", "giup", "de")
            )
            if not any([duration, success, helped, ease]):
                continue
            if (
                not re.fullmatch("[0-9]{1,3}", duration)
                or not 1 <= int(duration) <= 180
            ):
                invalid("giây " + mode)
            if (
                success not in ("0", "1")
                or helped not in ("0", "1")
                or ease not in ("", "1", "2", "3", "4", "5")
            ):
                invalid("kết quả " + mode)
        first = "goc" if row["thu_tu"] == "GW" else "web"
        if not row["giay_" + first]:
            invalid("thiếu lần thử đầu")
    output = {}
    for group, rows in groups.items():
        output[group] = {
            "n": len(rows),
            "tra_loi": {
                k: dict(Counter(r[k] or "bo_qua" for r in rows)) for k in FIELDS[group]
            },
        }
    for mode in MODES:
        trials = [r for r in groups["LD"] if r["giay_" + mode]]
        ok = [r for r in trials if r["dung_" + mode] == "1"]
        ratings = [int(r["de_" + mode]) for r in trials if r["de_" + mode]]
        output[mode] = {
            "bat_dau": len(trials),
            "dung": len(ok),
            "ty_le_dung": len(ok) / len(trials) if trials else None,
            "can_giup": sum(int(r["giup_" + mode]) for r in trials),
            "trung_vi_giay_dung": middle([int(r["giay_" + mode]) for r in ok]),
            "so_danh_gia": len(ratings),
            "trung_vi_de": middle(ratings),
        }
    paired = [r for r in groups["LD"] if r["giay_goc"] and r["giay_web"]]
    diffs = [
        int(r["giay_web"]) - int(r["giay_goc"])
        for r in paired
        if r["dung_web"] == r["dung_goc"] == "1"
    ]
    output["cap"] = {
        "n": len(paired),
        "thu_tu": dict(Counter(r["thu_tu"] for r in paired)),
        "chi_web_dung": sum(r["dung_web"] > r["dung_goc"] for r in paired),
        "chi_goc_dung": sum(r["dung_web"] < r["dung_goc"] for r in paired),
        "ca_hai_dung": len(diffs),
        "trung_vi_giay_web_tru_goc": middle(diffs),
    }
    return output


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("csv", type=Path)
    args = parser.parse_args()
    try:
        with args.csv.open(encoding="utf-8-sig", newline="") as f:
            report = summarize(f)
        print(json.dumps(report, indent=2, ensure_ascii=False))
    except (ValueError, csv.Error, OSError) as e:
        parser.error(str(e))
