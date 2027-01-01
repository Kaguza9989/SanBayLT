"""Local skill detection, semantic job matching, and AND-prerequisite planning."""

from __future__ import annotations

import json
import logging
import math
import os
import re
import threading
import unicodedata
from collections.abc import Iterator
from functools import lru_cache
from pathlib import Path
from typing import Any

import networkx as nx
import numpy as np
from sklearn.decomposition import TruncatedSVD
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import normalize

from .fetch_model import FILES, MODEL_DIR, verified

Record = dict[str, Any]
CATALOG = json.loads(
    Path(__file__).with_name("catalog.json").read_text(encoding="utf-8")
)
EDUCATION = ["THCS", "THPT", "Trung cấp", "Cao đẳng", "Đại học", "Sau đại học"]
MODES = ("cost", "time", "reuse")
DEFAULT_WEIGHTS = {
    "required": 38,
    "preferred": 8,
    "semantic": 20,
    "transfer": 8,
    "distance": 6,
    "budget": 6,
    "schedule": 4,
    "interests": 6,
    "salary": 4,
}


def weights() -> dict[str, float]:
    values = DEFAULT_WEIGHTS | json.loads(os.getenv("AEROLINK_WEIGHTS", "{}"))
    if (
        values.keys() != DEFAULT_WEIGHTS.keys()
        or any(not math.isfinite(v) or v < 0 for v in values.values())
        or not 0 < sum(values.values()) < math.inf
    ):
        raise ValueError("Invalid AEROLINK_WEIGHTS")
    return {key: value / sum(values.values()) for key, value in values.items()}


WEIGHTS = weights()


def fold(text: str) -> str:
    base = unicodedata.normalize("NFD", text.casefold().replace("đ", "d"))
    return " ".join(
        re.findall(
            r"[a-z0-9]+", "".join(c for c in base if not unicodedata.combining(c))
        )
    )


ALIASES = {
    fold(term): skill
    for skill, variants in CATALOG["aliases"].items()
    for term in [skill, *variants]
}
# Curated full phrases only. Broad fuzzy matching can imply unrelated skills.
ALIASES.update(
    {
        "ql vat tu": "Quản lý vật tư",
        "chay xe nang": "Vận hành xe nâng",
        "exel": "Excel",
        "may quet ma": "Quét mã vạch",
        "chay may cay": "Vận hành thiết bị",
        "dong goi nong san": "Đóng gói",
        "kiem hang": "Kiểm kê hàng hóa",
        "sap xep hang": "Quản lý tồn kho",
        "bao quan nong san": "Bảo quản hàng hóa",
    }
)
TERMS = re.compile(r"\b(?:" + "|".join(sorted(ALIASES, key=len, reverse=True)) + r")\b")
# Keep "hàng không" as a sector name but recognise "bán hàng không biết …".
DENIAL = r"(?<!hang )khong|khong(?= (?:biet|the|co|muon))|ko|k biet|chua|no|never|not"
NEGATIVE = re.compile(
    rf"\b(?:{DENIAL}|(?:muon|dinh) (?:hoc|lam|chuyen sang|tro thanh))\b"
)
EXCLUDED = re.compile(rf"\b(?:{DENIAL}|tranh|ngoai tru)\b")
AFFIRMATIVE = re.compile(
    r"^(?:(?:toi|em|minh) )?(?:da|tung|biet|thanh thao|co the|co kinh nghiem|"
    r"thich|muon|ranh|lam duoc|su dung duoc)\b"
)
# These occupation associations are hypotheses. They never grant a credential or skill.
BRIDGES = {
    "Nông nghiệp": (
        [
            "nông nghiệp",
            "nông dân",
            "làm nông",
            "làm vườn",
            "trồng tiêu",
            "trồng điều",
            "thu hoạch",
            "chăn nuôi",
            "làm ruộng",
            "trồng trọt",
            "trồng cây",
            "canh tác",
            "farming",
        ],
        [
            "Vận hành thiết bị",
            "Quản lý vật tư",
            "Kiểm soát chất lượng",
            "Làm việc theo quy trình",
            "Bảo quản hàng hóa",
            "Chăm sóc cây xanh",
        ],
    ),
    "Bán lẻ": (
        ["buôn bán nhỏ", "tiểu thương", "bán hàng", "tạp hóa", "kinh doanh nhỏ", "bán lẻ", "bán quán", "retail"],
        [
            "Giao tiếp",
            "Chăm sóc khách hàng",
            "Thu ngân",
            "Kiểm kê hàng hóa",
            "Quản lý tồn kho",
        ],
    ),
    "Sản xuất": (
        ["công nhân", "sản xuất", "dây chuyền", "nhà máy"],
        [
            "Làm việc theo quy trình",
            "Kiểm soát chất lượng",
            "Đóng gói",
            "An toàn lao động",
        ],
    ),
    "Lao động phổ thông": (
        ["lao động phổ thông", "bốc xếp", "bốc hàng", "phụ kho", "đóng gói nông sản"],
        ["Đóng gói", "An toàn lao động", "Làm việc theo quy trình"],
    ),
    "Lao động tự do": (
        ["lao động tự do", "làm thuê", "làm tự do"],
        ["Quản lý thời gian", "Giao tiếp", "Làm việc nhóm"],
    ),
    "Giao vận": (
        ["tài xế", "giao hàng", "lái xe", "chở hàng", "chạy xe tải nhỏ", "xe tải nhỏ", "giao nhận", "shipper"],
        ["Sử dụng GPS", "Lập tuyến đường", "Giao tiếp", "Quản lý thời gian", "Bảo quản hàng hóa"],
    ),
    "Tin học": (
        ["cntt", "công nghệ thông tin", "lập trình viên", "khoa học máy tính"],
        ["Tin học văn phòng", "Git", "Python", "SQL"],
    ),
    "Dịch vụ": (
        ["dịch vụ", "nhà hàng", "phục vụ", "lễ tân", "khách sạn"],
        ["Giao tiếp", "Xử lý tình huống", "Làm việc nhóm", "Chăm sóc khách hàng"],
    ),
}


def canonical(items: list[str]) -> list[str]:
    return list(
        dict.fromkeys(
            ALIASES.get(fold(item), item.strip())
            for item in items
            if item.strip() and not item.strip().startswith("cert:")
        )
    )


def claim_parts(
    text: str, negative: re.Pattern = NEGATIVE
) -> Iterator[tuple[str, str, int | None]]:
    """Keep denials across lists until a new assertion or sentence.

    The third item marks the start of the denied suffix in the folded string.
    The original fragment is retained for the multilingual sentence encoder.
    """
    for sentence in re.split(
        r"[.!?;\n]|\b(?:nhưng|nhung|tuy nhiên|tuy nhien|bù lại|bu lai|but)\b",
        text,
        flags=re.IGNORECASE,
    ):
        denied = False
        for part in sentence.split(","):
            clean = fold(part)
            if not clean:
                continue
            if denied and not AFFIRMATIVE.match(clean):
                yield part, clean, 0
                continue
            marker = negative.search(clean)
            denied = marker is not None
            yield part, clean, marker.start() if marker else None


def _mentions(text: str) -> tuple[list[str], set[str], list[str]]:
    found: dict[str, None] = {}
    denied: set[str] = set()
    positive = []
    for _, clean, start in claim_parts(text):
        if start != 0:
            positive.append(clean[:start])
        for term in TERMS.finditer(clean):
            if start is not None and term.start() >= start:
                denied.add(ALIASES[term.group()])
            else:
                found[ALIASES[term.group()]] = None
    # Ambiguous or contradictory statements need explicit user confirmation.
    clean_all = fold(text)
    if re.search(
        r"\b(?:khong|ko|chua)\s+(?:co\s+)?(?:bang lai|giay phep lai xe|chung chi xe nang)\b",
        clean_all,
    ):
        denied.add("Vận hành xe nâng")
    return [skill for skill in found if skill not in denied], denied, positive


def extract(text: str) -> list[str]:
    return _mentions(text)[0]


def infer(text: str, *, semantic_hints: bool = True) -> list[Record]:
    explicit, denied, chunks = _mentions(text)
    hints = {
        skill: "Có từ khóa tương ứng trong mô tả. Hãy xác nhận nếu bạn đã thực hành."
        for skill in explicit
    }
    for field, (terms, skills) in BRIDGES.items():
        pattern = r"\b(?:" + "|".join(map(fold, terms)) + r")\b"
        if any(re.search(pattern, chunk) for chunk in chunks):
            for skill in skills:
                if skill in denied:
                    continue
                hints.setdefault(
                    skill,
                    f"{field} có thể liên quan đến kỹ năng này. Bạn từng thực hiện công việc này chưa?",
                )
    if semantic_hints:
        for skill, reason in semantic_candidates(text).items():
            if skill not in denied:
                hints.setdefault(skill, reason)
    return [{"skill": skill, "reason": reason} for skill, reason in hints.items()]


def job_text(job: Record) -> str:
    return ". ".join([job["title"], job["sector"], *job["required"], *job["preferred"]])


class SemanticEncoder:
    """Run pretrained MiniLM locally or build an offline LSA model on the public catalogue."""

    def __init__(self) -> None:
        self.session: Any = None
        self._latest: tuple[tuple[str, ...], np.ndarray] | None = None
        self._index_lock = threading.Lock()
        self.model = "LSA · TerraWing"
        if not os.getenv("AEROLINK_LSA") and all(
            verified(MODEL_DIR / Path(name).name, digest)
            for name, digest in FILES.items()
        ):
            try:
                import onnxruntime as ort
                from tokenizers import Tokenizer

                self.tokenizer = Tokenizer.from_file(
                    str(MODEL_DIR / "tokenizer.json")
                ).compile()
                opts = ort.SessionOptions()
                opts.intra_op_num_threads = 2
                opts.inter_op_num_threads = 1
                self.session = ort.InferenceSession(
                    str(MODEL_DIR / "model_quint8_avx2.onnx"),
                    opts,
                    providers=["CPUExecutionProvider"],
                )
                self.model = "MiniLM đa ngôn ngữ · ONNX"
                return
            except (ImportError, OSError, RuntimeError, ValueError, AttributeError):
                logging.getLogger(__name__).exception(
                    "MiniLM offline initialization failed. Using LSA."
                )
        corpus = (
            [job_text(job) for job in CATALOG["jobs"]]
            + [
                " ".join([course["title"], *course["skills"]])
                for course in CATALOG["courses"]
            ]
            + [
                " ".join([skill, *aliases])
                for skill, aliases in CATALOG["aliases"].items()
            ]
            + [" ".join([*terms, *skills]) for terms, skills in BRIDGES.values()]
        )
        self.lsa = make_pipeline(
            TfidfVectorizer(ngram_range=(1, 2)),
            TruncatedSVD(n_components=40, random_state=42),
        )
        self.lsa.fit([fold(text) for text in corpus])

    def encode(self, texts: list[str]) -> np.ndarray:
        if self.session is None:
            return normalize(self.lsa.transform([fold(text) for text in texts]))
        batches = []
        for index in range(0, len(texts), 16):
            tokens = self.tokenizer.encode_batch(
                [text[:2048] for text in texts[index : index + 16]]
            )
            masks = np.asarray([x.attention_mask for x in tokens], dtype=np.int64)
            inputs = {
                "input_ids": np.asarray([x.ids for x in tokens], dtype=np.int64),
                "attention_mask": masks,
                "token_type_ids": np.asarray(
                    [x.type_ids for x in tokens], dtype=np.int64
                ),
            }
            hidden = self.session.run(None, inputs)[0]
            # Same attention-mask mean pooling used by this Sentence Transformers model.
            batches.append(
                np.sum(hidden * masks[:, :, None], axis=1)
                / masks.sum(axis=1, keepdims=True)
            )
        return normalize(np.vstack(batches))

    def job_vectors(self, descriptions: tuple[str, ...]) -> np.ndarray:
        with self._index_lock:
            if self._latest is None or self._latest[0] != descriptions:
                self._latest = (descriptions, self.encode(list(descriptions)))
            return self._latest[1]

    def similarities(self, query: str, jobs: list[Record]) -> list[float]:
        if not query.strip() or not jobs:
            return [0.0] * len(jobs)
        vectors = self.job_vectors(tuple(job_text(job) for job in jobs))
        return np.clip(vectors @ self.encode([query])[0], 0, 1).tolist()


_LOAD_LOCK = threading.Lock()


@lru_cache(maxsize=1)
def _encoder() -> SemanticEncoder:
    return SemanticEncoder()


def encoder() -> SemanticEncoder:
    with _LOAD_LOCK:
        return _encoder()


@lru_cache(maxsize=1)
def _skill_vectors() -> np.ndarray:
    return encoder().encode(CATALOG["skills"])


def semantic_candidates(text: str) -> dict[str, str]:
    """Suggest novel phrasing locally, without writing or ranking unconfirmed traits."""
    fragments = []
    for fragment, clean, denied in claim_parts(text):
        if denied is not None:
            continue
        if not 2 <= len(clean.split()) <= 18 or len(fragment) > 160:
            continue
        if TERMS.search(clean) or re.search(r"[@\d]", fragment):
            continue
        if re.search(
            r"\b(dia chi|gioi tinh|gia dinh|nam|nu|tai dinh cu|"
            r"khuyet tat|dan toc|ton giao|tuoi|mong muon|tim viec)\b",
            clean,
        ):
            continue
        fragments.append(fragment.strip())
        if len(fragments) == 8:
            break
    if not fragments or encoder().session is None:
        return {}
    scores = encoder().encode(fragments) @ _skill_vectors().T
    proposals = {}
    for row in scores:
        first, second = np.argsort(row)[-2:][::-1]
        if row[first] >= 0.76 and row[first] - row[second] >= 0.08:
            skill = CATALOG["skills"][first]
            proposals[skill] = (
                "MiniLM nhận thấy cách diễn đạt gần nghĩa. Chỉ chọn nếu bạn từng thực hành."
            )
    return proposals


def _cert(name: str) -> str:
    return "cert:" + name


def goals_for(job: Record) -> set[str]:
    return set(canonical(job["required"])) | {_cert(x) for x in job["certificates"]}


class Planner:
    """Backward regression of AND goals, with explicit checks against sequential prerequisites."""

    def __init__(
        self, courses: list[Record], skills: list[str], certificates: list[str]
    ):
        self.have = set(skills) | {_cert(x) for x in certificates}
        self.courses = {
            c["id"]: c for c in courses if c.get("enrolled", 0) < c["capacity"]
        }
        self.gain = {
            k: set(canonical(c["skills"])) | {_cert(x) for x in c["certificates"]}
            for k, c in self.courses.items()
        }
        self.need = {
            k: set(canonical(c["prerequisites"])) for k, c in self.courses.items()
        }
        # Least fixed point removes impossible goals and cycles without a starting skill.
        self.reachable = self.have.copy()
        while True:
            size = len(self.reachable)
            for k in self.courses:
                if self.need[k] <= self.reachable:
                    self.reachable.update(self.gain[k])
            if len(self.reachable) == size:
                break

    def _order(self, selected: frozenset[str]) -> tuple[list[str], set[str]]:
        waiting = set(selected)
        have = self.have.copy()
        path: list[str] = []
        while waiting:
            ready = sorted(k for k in waiting if self.need[k] <= have)
            if not ready:
                break
            for k in ready:
                waiting.remove(k)
                have.update(self.gain[k])
                path.append(k)
        return path, have

    def solve(self, job: Record) -> dict[str, Record]:
        goals = goals_for(job)
        wanted = (goals & self.reachable) - self.have
        best: dict[str, tuple[tuple, list[str], set[str]]] = {}
        providers: dict[str, set[str]] = {}
        for k in self.courses:
            if self.need[k] <= self.reachable:
                for skill in self.gain[k] - self.need[k]:
                    providers.setdefault(skill, set()).add(k)
        stack: list[frozenset[str]] = [frozenset()]
        seen: set[frozenset[str]] = set()
        limit = 3000
        while stack and len(seen) < limit:
            selected = stack.pop()
            if selected in seen:
                continue
            seen.add(selected)
            path, known = self._order(selected)
            if not wanted <= known:
                needs = wanted.union(*(self.need[k] for k in selected)) - known
                pending = needs.difference(*(self.gain[k] for k in selected))
                if pending:
                    rare = min(pending, key=lambda x: (len(providers[x]), x))
                    candidates = providers[rare] - selected
                else:
                    # A dependency cycle can only be broken by an outside provider.
                    candidates = set().union(*(providers[x] for x in needs)) - selected
                stack.extend(selected | {k} for k in sorted(candidates, reverse=True))
                continue
            # Reject padding a route with classes whose removal preserves feasibility.
            if len(path) != len(selected) or any(
                wanted <= self._order(selected - {k})[1] for k in selected
            ):
                continue
            spent = sum(self.courses[k]["cost"] for k in path)
            weeks = sum(self.courses[k]["weeks"] for k in path)
            reused = self.have & (goals.union(*(self.need[k] for k in path)))
            reused = {item for item in reused if not item.startswith("cert:")}
            # Deterministic ties, without weighting weeks in VND.
            ranks = {
                "cost": (spent, weeks, -len(reused)),
                "time": (weeks, spent, -len(reused)),
                "reuse": (-len(reused), spent, weeks),
            }
            for mode, rank in ranks.items():
                tie = (*rank, len(path), tuple(path))
                if mode not in best or tie < best[mode][0]:
                    best[mode] = (tie, path, reused)
        plans: dict[str, Record] = {}
        for mode in MODES:
            _, path, reused = best.get(mode, ((), [], self.have & goals))
            chosen = [self.courses[k] for k in path]
            unmet = goals - self.have.union(*(self.gain[k] for k in path))
            plans[mode] = {
                "mode": mode,
                "courses": chosen,
                "cost": sum(c["cost"] for c in chosen),
                "weeks": sum(c["weeks"] for c in chosen),
                "feasible": not unmet,
                "uncovered": sorted(s.removeprefix("cert:") for s in unmet),
                "reused": sorted(s for s in reused if not s.startswith("cert:")),
                "truncated": bool(stack),
            }
        return plans


def graph_for(job: Record, occupation: str, have: set[str]) -> Record:
    graph = nx.DiGraph()

    def node(
        key: str, label: str, kind: str, detail: str, missing: bool = False
    ) -> str:
        graph.add_node(key, label=label, type=kind, detail=detail, missing=missing)
        return key

    def link(a: str, b: str, label: str) -> None:
        graph.add_edge(a, b, label=label)

    home = node(
        "current",
        occupation or "Hồ sơ của tôi",
        "current",
        "Nghề hiện tại do người học khai báo.",
    )
    target = node("target", job["title"], "target", job["sector"])
    remaining = job["demand"] - job.get("hired", 0)
    slot = node("job", f"{remaining} vị trí", "job", job["source"])
    company = node("company", job["company"], "company", job["area"])
    link(company, slot, "Có nhu cầu tuyển")
    link(slot, target, "Vị trí tuyển dụng")
    link(home, target, "Hướng chuyển đổi để tìm hiểu")
    needed = goals_for(job)
    optional = set(canonical(job["preferred"])) - needed
    courses = job["plan"]["courses"]
    prerequisites = set().union(*(canonical(c["prerequisites"]) for c in courses))
    relevant = needed | optional | prerequisites
    for item in sorted(relevant):
        kind = "certificate" if item.startswith("cert:") else "skill"
        label = item.removeprefix("cert:")
        detail = (
            "Bắt buộc"
            if item in needed
            else "Ưu tiên"
            if item in optional
            else "Đầu vào khóa học"
        )
        detail += " · Đã khai báo" if item in have else " · Cần bổ sung hoặc xác nhận"
        key = node("trait:" + item, label, kind, detail, item not in have)
        if item in have:
            link(home, key, "Có thể áp dụng")
        if item in needed or item in optional:
            link(key, target, "Bắt buộc" if item in needed else "Ưu tiên")
    for course in courses:
        school = node(
            "school:" + course["provider"], course["provider"], "school", course["area"]
        )
        detail = f"{course['weeks']} tuần · {course['schedule']} · {course['cost']:,} đ"
        key = node("course:" + course["id"], course["title"], "course", detail)
        link(school, key, "Đào tạo")
        if not course["prerequisites"]:
            link(home, key, "Có thể bắt đầu")
        for req in canonical(course["prerequisites"]):
            link("trait:" + req, key, "Tiên quyết")
        provided = set(canonical(course["skills"])) | {
            _cert(item) for item in course["certificates"]
        }
        for item in sorted((provided & relevant) - have):
            link(key, "trait:" + item, "Bổ sung")
    return {
        "nodes": [{"id": item, **info} for item, info in graph.nodes(data=True)],
        "edges": [
            {"source": a, "target": b, **info} for a, b, info in graph.edges(data=True)
        ],
    }


def distance_km(origin: Record | None, job: Record) -> float | None:
    if not origin:
        return None
    lat1, lat2 = math.radians(origin["lat"]), math.radians(job["lat"])
    dlng = math.radians(origin["lng"] - job["lng"])
    a = (
        math.sin((lat1 - lat2) / 2) ** 2
        + math.cos(lat1) * math.cos(lat2) * math.sin(dlng / 2) ** 2
    )
    return round(12742 * math.asin(min(1.0, math.sqrt(a))), 1)


def education_met(current: str, expected: str) -> bool:
    labels = [fold(value) for value in EDUCATION]
    given, requirement = fold(current), fold(expected)
    if requirement not in labels:
        return not requirement or given == requirement
    return given in labels and labels.index(given) >= labels.index(requirement)


def known_traits(profile: Record, courses: list[Record]) -> tuple[list[str], list[str]]:
    skills = list(profile.get("skills", []))
    certs = list(profile.get("certificates", []))
    for course in courses:
        if course["id"] in profile.get("completed", []):
            skills.extend(course["skills"])
            certs.extend(course["certificates"])
    return canonical(skills), list(dict.fromkeys(certs))


def _positive_clauses(text: str) -> list[str]:
    """Only positive preferences can earn interest or availability points."""
    return [
        f" {clause} "
        for _, clause, denied in claim_parts(text, EXCLUDED)
        if denied is None
    ]


def interests_for(text: str, jobs: list[Record]) -> list[str]:
    clean = "|".join(_positive_clauses(text))
    terms = {j["sector"] for j in jobs} | {j["title"] for j in jobs}
    return sorted(term for term in terms if f" {fold(term)} " in clean)


def _available_for(schedule: str, clauses: list[str]) -> bool:
    slot = fold(schedule)
    return bool(slot) and any(
        f" {slot} " in clause
        or clause.strip() == "ca ngay"
        and slot in ("ban ngay", "buoi sang", "buoi chieu")
        for clause in clauses
    )


def employer_evidence(job: Record, have: set[str], education: str) -> Record:
    required = canonical(job["required"])
    preferred = [
        skill for skill in canonical(job["preferred"]) if skill not in required
    ]
    return {
        **job,
        "required": required,
        "preferred": preferred,
        "matched": [skill for skill in required if skill in have],
        "missing": [skill for skill in required if skill not in have],
        "preferred_matched": [skill for skill in preferred if skill in have],
        "missing_certificates": [
            s for s in job["certificates"] if _cert(s) not in have
        ],
        "education_met": education_met(education, job["education"]),
    }


def recommendation(
    job: Record,
    profile: Record,
    plan: Record,
    distance: float | None,
    similarity: float,
    transfer: set[str],
    interests: list[str],
    signals: bool,
) -> Record:
    salary = profile.get("salary", 0)
    budget = profile.get("budget", 0)
    available = profile.get("availability", "").strip()
    windows = _positive_clauses(available)
    conflicts = [
        c["title"]
        for c in plan["courses"]
        if available and not _available_for(c["schedule"], windows)
    ]
    required = job["required"]
    preferred = job["preferred"]
    shared = transfer.intersection(required + preferred)
    component = {
        "required": len(job["matched"]) / max(len(required), 1),
        "preferred": len(job["preferred_matched"]) / len(preferred)
        if preferred
        else 0.5,
        "semantic": similarity,
        "transfer": len(shared) / max(len(required + preferred), 1),
        "distance": 1 / (1 + distance / 15) if distance is not None else 0.5,
        "budget": (min(1, budget / max(1, plan["cost"])) if budget else 0.5)
        if plan["feasible"]
        else 0,
        "schedule": (
            1 - len(conflicts) / max(1, len(plan["courses"])) if available else 0.5
        )
        if plan["feasible"]
        else 0,
        "interests": float(job["sector"] in interests or job["title"] in interests)
        if interests
        else 0.5,
        "salary": min(1, job["salary"] / salary) if salary else 0.5,
    }
    if not signals:
        component = dict.fromkeys(component, 0.0)
    score = round(100 * sum(WEIGHTS[k] * value for k, value in component.items()), 1)
    reasons = []
    if not signals:
        reasons.append(
            "Chưa đủ thông tin để phân hạng. Hãy bổ sung kỹ năng hoặc ngành quan tâm."
        )
    if job["matched"]:
        reasons.append(
            "Kỹ năng bắt buộc đã khai báo gồm " + ", ".join(job["matched"]) + "."
        )
    if job["preferred_matched"]:
        reasons.append(
            "Có kỹ năng ưu tiên " + ", ".join(job["preferred_matched"]) + "."
        )
    if shared:
        reasons.append(
            "Có thể áp dụng " + ", ".join(sorted(shared)) + " nếu bạn xác nhận."
        )
    if component["interests"] == 1:
        reasons.append("Thuộc nhóm công việc bạn quan tâm.")
    if not reasons:
        reasons.append(
            "Chưa có kỹ năng trùng khớp được xác nhận. Hãy đối chiếu yêu cầu của nghề."
        )
    if not job["education_met"]:
        reasons.append("Cần đối chiếu yêu cầu học vấn " + job["education"] + ".")
    if job["missing_certificates"]:
        reasons.append(
            "Cần xác minh chứng chỉ " + ", ".join(job["missing_certificates"]) + "."
        )
    if plan["uncovered"]:
        reasons.append(
            "Chưa có lộ trình đầy đủ cho " + ", ".join(plan["uncovered"]) + "."
        )
    if plan["truncated"]:
        reasons.append("Đã chạm giới hạn tìm kiếm, chưa chứng minh tối ưu.")
    if budget and plan["cost"] > budget:
        reasons.append("Học phí dự kiến vượt ngân sách bạn đã chọn.")
    if conflicts:
        reasons.append("Cần kiểm tra lại lịch học của " + ", ".join(conflicts) + ".")
    return {
        **job,
        "score": score,
        "transfer_candidates": sorted(shared),
        "schedule_conflicts": conflicts,
        "reasons": reasons,
        "distance": distance,
        "commute_cost": round(distance * 1.3 * 1500) if distance is not None else None,
        "plan": plan,
        "components": {k: round(value, 5) for k, value in component.items()},
    }


def match(
    profile: Record,
    jobs: list[Record] | None = None,
    courses: list[Record] | None = None,
    target: str | None = None,
    mode: str = "cost",
    rejected: list[str] | None = None,
) -> Record:
    jobs = CATALOG["jobs"] if jobs is None else jobs
    courses = CATALOG["courses"] if courses is None else courses
    skills, certs = known_traits(profile, courses)
    hints = infer(
        profile.get("occupation", "") + ". " + profile.get("experience", ""),
        semantic_hints=False,
    )
    excluded = set(canonical(rejected or []))
    inferred = [
        hint
        for hint in hints
        if hint["skill"] not in skills and hint["skill"] not in excluded
    ]
    transfer = {hint["skill"] for hint in inferred}
    interests = interests_for(profile.get("interests", ""), jobs)
    # Do not feed free-form personal text to the encoder or save the user's query.
    query = ". ".join(
        [*(s for s in skills if s in CATALOG["aliases"]), *interests, *sorted(transfer)]
    )
    origin = next(
        (a for a in CATALOG["areas"] if a["name"] == profile.get("area")), None
    )
    engine = encoder()
    similarities = engine.similarities(query, jobs)
    # Cost, location or availability alone do not establish a career match.
    # Keep all jobs browsable, but show the UI's insufficient-information state.
    signals = bool(query) or any(
        s in skills for j in jobs for s in canonical(j["required"] + j["preferred"])
    )
    planner = Planner(courses, skills, certs)
    options = {}
    matches = []
    for job, similarity in zip(jobs, similarities, strict=True):
        evidence = employer_evidence(job, planner.have, profile.get("education", ""))
        plans = planner.solve(job)
        options[job["id"]] = list(plans.values())
        matches.append(
            recommendation(
                evidence,
                profile,
                plans[mode],
                distance_km(origin, job),
                similarity,
                transfer,
                interests,
                signals,
            )
        )
    matches.sort(key=lambda job: (-job["score"], job["id"]))
    selection = target or profile.get("target")
    active = next(
        (item for item in matches if item["id"] == selection),
        matches[0] if matches else None,
    )
    return {
        "matches": matches,
        "target": active["id"] if active else "",
        "plans": options[active["id"]] if active else [],
        "graph": graph_for(active, profile.get("occupation", ""), planner.have)
        if active
        else {"nodes": [], "edges": []},
        "inferred": inferred,
        "skills": skills,
        "certificates": certs,
        "model": engine.model,
        "weights": WEIGHTS,
    }
