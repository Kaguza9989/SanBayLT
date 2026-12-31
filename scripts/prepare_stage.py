"""Assemble isolated deployment inputs. Does not contact Vercel."""

import argparse
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
STAGE = ROOT / ".runtime/stage45"


def emit(source, dest):
    if (
        not source.is_file()
        or source.is_symlink()
        or not source.resolve().is_relative_to(ROOT)
        or source.name.startswith(".env")
    ):
        raise ValueError(source)
    target = STAGE / dest
    if not target.resolve().is_relative_to(STAGE.resolve()):
        raise ValueError(dest)
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(source, target)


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
    for folder in ["app", "lib", "components", "public"]:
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
    emit(ROOT / "frontend/public/roads.LICENSE.txt", "frontend/public/roads.LICENSE.txt")
    emit(ROOT / "deploy/service/.vercelignore", "frontend/.vercelignore")
    config = STAGE / "frontend/next.config.ts"
    config.write_text(
        config.read_text("utf8").replace(
            "devIndicators: false,",
            'env: { NEXT_PUBLIC_SAMPLE: "1" }, devIndicators: false,',
        ),
        encoding="utf8",
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--release", help="Fresh output directory name under .runtime")
    name = parser.parse_args().release
    if name:
        if not name.isascii() or not name.replace("-", "").isalnum():
            parser.error("Use only letters, digits and hyphens.")
        STAGE = ROOT / ".runtime" / name
        STAGE.mkdir(exist_ok=False)
    prepare()
