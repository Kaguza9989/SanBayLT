"""Create a portable source handoff without credentials, databases or caches."""

import argparse
import posixpath
import re
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

root = Path(__file__).resolve().parent.parent
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument(
    "--competition", action="store_true", help="Create a separate competition handoff"
)
parser.add_argument(
    "--v3", action="store_true", help="Create the V3 package independently"
)
args = parser.parse_args()
out = root / (
    "AeroLink-V3.zip"
    if args.v3
    else ("AeroLink-Competition.zip" if args.competition else "AeroLink-Dong-Nai.zip")
)
allowed = {"backend", "frontend", "research", "tests", "docs", "scripts"}
skip = {
    "__pycache__",
    ".venv",
    ".next",
    ".git",
    "node_modules",
    ".runtime",
    ".models",
    ".pytest_cache",
    ".ruff_cache",
    "playwright-report",
    "test-results",
}
ignore = {"next-env.d.ts", "YEU_CAU.txt", "inspect.mjs"}
top = [
    p
    for p in root.iterdir()
    if p.is_file()
    and (
        p.suffix in {".md", ".bat", ".yaml"}
        or p.name in {".dockerignore", ".gitignore", ".gitattributes"}
    )
]


def included(directory: Path):
    for p in directory.iterdir():
        if p.is_symlink() or p.name in skip or p.name in ignore:
            continue
        if p.is_dir():
            yield from included(p)
        elif not (
            p.name.startswith(".env")
            or p.suffix in {".log", ".pyc", ".tsbuildinfo"}
            or ".db" in p.name
            or p.suffix in {".key", ".pem", ".pfx"}
        ):
            yield p


paths = top + [p for name in sorted(allowed) for p in included(root / name)]
with ZipFile(out, "w", compression=ZIP_DEFLATED, compresslevel=7) as archive:
    for p in sorted(paths):
        archive.write(p, "AeroLink/" + p.relative_to(root).as_posix())
with ZipFile(out) as archive:
    assert archive.testzip() is None
    for required in [
        "START.bat",
        "STOP.bat",
        "frontend/package-lock.json",
        "scripts/package-lock.json",
        "backend/requirements.txt",
        "frontend/public/roads.json",
        "backend/tessdata/vie.traineddata",
        "backend/migrations/versions/0001_entities.py",
        "scripts/smoke.py",
        "PROGRESS.md",
        "docs/qa/README.md",
        "docs/qa/metadata.json",
        "README.md",
    ]:
        assert "AeroLink/" + required in archive.namelist()
    names = set(archive.namelist())
    assert not any(
        set(Path(n).parts) & (skip | {"pgpass", "pgdata", "uploads"}) for n in names
    )
    for filename in names:
        if not filename.endswith(".md"):
            continue
        content = archive.read(filename).decode("utf-8")
        for target in re.findall(r"\]\(([^\s]+?)\)", content):
            if ":" in target or target.startswith("#"):
                continue
            path = posixpath.join(posixpath.dirname(filename), target.split("#")[0])
            if posixpath.normpath(path) not in names:
                raise ValueError(f"Missing link in {filename}: {target}")
    print(
        f"{out}: {len(archive.namelist())} files, {out.stat().st_size:,} bytes, CRC OK"
    )
