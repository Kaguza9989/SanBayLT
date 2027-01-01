"""Assemble isolated deployment inputs. Does not contact Vercel."""

import argparse
import hashlib
import json
import shutil
from pathlib import Path
from uuid import uuid4

ROOT = Path(__file__).resolve().parents[1]
STAGE: Path


def emit(source, dest):
    if (
        not source.is_file()
        or source.is_symlink()
        or not source.resolve().is_relative_to(ROOT)
        or source.name.startswith(".env")
    ):
        raise ValueError(source)
    target = STAGE / dest
    if target.exists() or not target.resolve().is_relative_to(STAGE.resolve()):
        raise ValueError(dest)
    target.parent.mkdir(parents=True, exist_ok=True)
    if source.suffix.lower() in {".jpg", ".png", ".webp"}:
        shutil.copyfile(source, target)
    else:
        # The same Git tree must produce identical release IDs with CRLF or LF.
        target.write_bytes(source.read_bytes().replace(b"\r\n", b"\n"))


def prepare():
    for f in [
        "api/index.py",
        "requirements.txt",
        ".python-version",
        ".vercelignore",
        "vercel.json",
    ]:
        emit(ROOT / "deploy/service" / f, "service/" + f)
    for f in [
        "__init__.py",
        "contracts.py",
        "optimization.py",
        "shield.py",
        "catalog.json",
        "intelligence.py",
        "shiftway.py",
        "fetch_model.py",
    ]:
        emit(ROOT / "backend" / f, "service/backend/" + f)
    for f in [
        "package-lock.json",
        "package.json",
        "next.config.ts",
        "postcss.config.mjs",
        "tsconfig.json",
        "eslint.config.mjs",
    ]:
        emit(ROOT / "frontend" / f, "frontend/" + f)
    for folder in ["app", "lib", "components"]:
        for path in (ROOT / "frontend" / folder).rglob("*"):
            if path.suffix in {
                ".ts",
                ".tsx",
                ".css",
                ".json",
                ".svg",
                ".webp",
                ".png",
                ".jpg",
                ".html",
                ".js",
                ".webmanifest",
                ".csv",
            }:
                relative = path.relative_to(ROOT)
                if relative.as_posix() == "frontend/lib/local-demo.ts":
                    emit(ROOT / "deploy/public-demo.ts", relative)
                else:
                    emit(path, relative)
    # Never include local screenshots, raw illustrations, forms or submissions.
    for asset in (
        "192.png",
        "512.png",
        "features.webp",
        "terminal.webp",
        "manifest.webmanifest",
        "offline.html",
        "paired45.csv",
        "paired-policy.csv",
        "support-groups.csv",
        "roads.json",
        "roads.LICENSE.txt",
        "sw.js",
    ):
        emit(ROOT / "frontend/public" / asset, "frontend/public/" + asset)
    emit(ROOT / "deploy/service/.vercelignore", "frontend/.vercelignore")
    config = STAGE / "frontend/next.config.ts"
    config.write_text(
        config.read_text("utf8").replace(
            "devIndicators: false,",
            'env: { NEXT_PUBLIC_SAMPLE: "1" }, devIndicators: false,',
        ),
        encoding="utf8",
        newline="\n",
    )
    version = stamp(STAGE)
    return version


def stamp(root: Path) -> str:
    """Fingerprint the effective inputs of both services before inserting the ID."""
    state = hashlib.sha256()
    for path in sorted(root.rglob("*")):
        if path.is_file():
            key = path.relative_to(root).as_posix().encode()
            state.update(key + b"\0" + hashlib.sha256(path.read_bytes()).digest())
    version = "tw10.1-" + state.hexdigest()[:16]
    for name, marker in (
        ("service/api/index.py", 'PUBLIC_VERSION = "local"'),
        ("frontend/public/sw.js", 'const VERSION = "terrawing-local"'),
    ):
        path = root / name
        src = path.read_text("utf8")
        if src.count(marker) != 1:
            raise ValueError(f"Missing or duplicate version marker in {name}")
        path.write_text(
            src.replace(marker, marker.replace("local", version)),
            encoding="utf8",
            newline="\n",
        )
    (root / "frontend/public/version.json").write_text(
        json.dumps({"version": version}) + "\n", encoding="utf8", newline="\n"
    )
    return version


def assemble(name: str) -> str:
    global STAGE
    if not name.isascii() or not name.replace("-", "").isalnum():
        raise ValueError("Use only letters, digits and hyphens.")
    parent = ROOT / ".runtime"
    parent.mkdir(exist_ok=True)
    if parent.resolve() != parent:
        raise ValueError("The stage must remain in the project.")
    STAGE = parent / name
    STAGE.mkdir(exist_ok=False)
    return prepare()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--release", help="Fresh output directory name under .runtime")
    name = parser.parse_args().release or "tw-" + uuid4().hex[:12]
    version = assemble(name)
    print(name, version)
