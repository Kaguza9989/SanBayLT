"""Recheck the cited public HTML pages on request. No uploads, no browser state.

Run with --online to produce a new CSV of transport status and textual hints.
Parsing a date, or a 200 response, does not verify a claim. Retain manual review.
"""

import argparse
import csv
import json
import re
import time
import unicodedata
from collections import Counter
from datetime import datetime
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

import httpx

HOME = Path(__file__).resolve().parent
ROOT = HOME.parents[1]
HOSTS = {
    "dongnai.gov.vn",
    "baodongnai.com.vn",
    "acv.vn",
    "www.viags.vn",
    "sags.vn",
    "www.sasco.com.vn",
    "dntu.edu.vn",
    "lilama2.edu.vn",
    "aclanthology.org",
    "huggingface.co",
    "www.openstreetmap.org",
    "vieclamdongnai.gov.vn",
    "dtec.lilama2.edu.vn",
    "trangbom.dongnai.gov.vn",
    "www.dncet.edu.vn",
    "nhontrach.dongnai.gov.vn",
    "sxd.dongnai.gov.vn",
    "pdxscholar.library.pdx.edu",
    "opendatacommons.org",
}


def read_csv(name):
    with (HOME / name).open(encoding="utf-8-sig", newline="") as handle:
        return list(csv.DictReader(handle))


def read_json(name):
    return json.loads((ROOT / name).read_text(encoding="utf-8"))


class VisibleWords(HTMLParser):
    def __init__(self):
        super().__init__()
        self.hidden = False
        self.parts = []

    def handle_starttag(self, tag, attrs):
        if tag in {"script", "style", "noscript"}:
            self.hidden = True

    def handle_endtag(self, tag):
        if tag in {"script", "style", "noscript"}:
            self.hidden = False

    def handle_data(self, data):
        if not self.hidden:
            self.parts.append(data)


def inspect(url, markers):
    # Only the reviewed hostnames. Do not follow links, redirects or authentication.
    parts = urlsplit(url)
    if parts.scheme != "https" or parts.netloc not in HOSTS:
        raise ValueError("Source outside the fixed register")
    try:
        with httpx.stream("GET", url, timeout=12, follow_redirects=False) as r:
            code = r.status_code
            if code != 200:
                return code, "http_error_or_redirect", "", ""
            if "text/html" not in r.headers.get("Content-Type", "").lower():
                return code, "non_html", "", ""
            data = bytearray()
            for chunk in r.iter_bytes():
                if len(data) + len(chunk) > 5_000_000:
                    return code, "over_limit", "", ""
                data.extend(chunk)
            words = VisibleWords()
            words.feed(data.decode(r.encoding or "utf-8", errors="replace"))
            words.close()
    except httpx.HTTPError as error:
        return "", type(error).__name__, "", ""
    body = unicodedata.normalize(
        "NFC", " ".join(" ".join(words.parts).split())
    ).casefold()
    if re.search(
        "blocked by the waf|request rejected|access denied|just a moment", body
    ):
        return code, "blocked", "", ""
    present, absent = [], []
    for phrase in markers.split("|"):
        (present if phrase.casefold() in body else absent).append(phrase)
    return (
        code,
        "markers" if not absent else "review",
        "|".join(present),
        "|".join(absent),
    )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--online", action="store_true", help="read registered public pages once"
    )
    args = parser.parse_args()
    rows = read_csv("urls.csv")
    public = []
    for file in ("sources", "dongnai", "evidence45"):
        public.extend(read_json(f"frontend/lib/{file}.json"))
    indexed = {r["url"] for r in rows if not r["id"].startswith("X")}
    if {r["url"] for r in public} != indexed:
        raise ValueError("Web source links changed, review the register")
    catalog = read_json("backend/catalog.json")
    print("web rows", len(public), "web URLs", len(indexed), "total URLs", len(rows))
    for group, columns in [
        ("jobs", ["salary", "demand"]),
        ("courses", ["cost", "weeks", "capacity"]),
        ("places", []),
    ]:
        items = catalog[group]
        print(
            group, len(items), "simulated", sum(t["simulated"] is True for t in items)
        )
        for column in columns:
            values = [t[column] for t in items]
            print(column, "min/max/sum", min(values), max(values), sum(values))
    roads = read_json("frontend/public/roads.json")
    print("map", len(roads), Counter(r[0] for r in roads))
    if args.online:
        stamp = datetime.now().astimezone().strftime("%Y%m%d-%H%M%S")
        target = HOME / f"observed-{stamp}.csv"
        with target.open("x", encoding="utf-8-sig", newline="") as stream:
            writer = csv.writer(stream)
            writer.writerow(
                ["id", "observed_at", "http", "result", "present", "absent"]
            )
            for row in rows:
                at = datetime.now().astimezone().isoformat(timespec="seconds")
                values = inspect(row["url"], row["markers"])
                writer.writerow([row["id"], at, *values])
                stream.flush()
                print(row["id"], *values[:2], flush=True)
                time.sleep(0.5)
        print(target.name)


if __name__ == "__main__":
    main()
