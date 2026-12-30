"""Optional model acquisition. No user or profile data leave the machine."""

import hashlib
import shutil
import urllib.request
from pathlib import Path

MODEL_DIR = Path(__file__).resolve().parent.parent / ".models" / "minilm"
MODEL = "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2"
REVISION = "e8f8c211226b894fcb81acc59f3b34ba3efd5f42"
FILES = {
    "tokenizer.json": "2c3387be76557bd40970cec13153b3bbf80407865484b209e655e5e4729076b8",
    "onnx/model_quint8_avx2.onnx": "98a01d88b7de996cdea58c32ca71208c09968d143798814b2ea09d3439dc334f",
}


def verified(path: Path, expected: str) -> bool:
    if not path.is_file():
        return False
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest() == expected


def fetch() -> None:
    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    for filename, digest in FILES.items():
        destination = MODEL_DIR / Path(filename).name
        if verified(destination, digest):
            continue
        pending = destination.with_suffix(".part")
        url = f"https://huggingface.co/{MODEL}/resolve/{REVISION}/{filename}"
        print(f"Downloading {filename}", flush=True)
        try:
            with (
                urllib.request.urlopen(url, timeout=120) as source,
                pending.open("wb") as target,
            ):
                shutil.copyfileobj(source, target)
            if not verified(pending, digest):
                raise ValueError(f"Invalid SHA256 for {filename}")
            pending.replace(destination)
        finally:
            pending.unlink(missing_ok=True)
    print(f"{MODEL} ready, Apache-2.0. https://huggingface.co/{MODEL}")


if __name__ == "__main__":
    fetch()
