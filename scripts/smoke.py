"""Kiểm tra nhanh bản local sau khi chạy START.bat. Không cần tài khoản."""

import json
from urllib.request import ProxyHandler, Request, build_opener

BASE = "http://127.0.0.1:3000"
http = build_opener(ProxyHandler({}))


def get(path: str, payload: dict | None = None) -> dict:
    request = Request(
        BASE + path,
        data=json.dumps(payload).encode("utf-8") if payload is not None else None,
        headers={"Content-Type": "application/json", "Origin": BASE},
    )
    with http.open(request, timeout=40) as response:
        print(response.status, path)
        if response.status != 200:
            raise RuntimeError(path)
        if path.startswith("/api/"):
            return json.load(response)
        if b"<html" not in response.read():
            raise ValueError(path)
        return {}


def main() -> None:
    for path in (
        "/",
        "/career",
        "/practice",
        "/finance",
        "/jobs",
        "/shield",
        "/map",
        "/profile",
        "/partner",
        "/governance",
        "/sources",
        "/demo",
    ):
        get(path)
    assert get("/api/health")["ok"]
    assert "policyReference" in get("/api/v13/governance/summary")
    catalog = get("/api/catalog?demo=true")
    counts = {
        key: len(catalog[key]) for key in ("jobs", "courses", "sectors", "skills")
    }
    assert catalog["simulated"] and all(counts.values())
    print(counts)
    match = get(
        "/api/demo/match",
        {
            "demo": True,
            "profile": {
                "occupation": "Lao động nông nghiệp",
                "skills": ["Quản lý vật tư"],
                "education": "THPT",
            },
            "target": "J01",
        },
    )
    assert len(match["matches"]) == counts["jobs"] and match["target"] == "J01"
    assert match["plans"] and match["graph"]["nodes"]
    print(match["model"], len(match["plans"]), "plans")
    plan = get("/api/simulate", {})
    assert plan["synthetic"] and len(plan["methods"]) == 4
    assert 0 <= plan["expected"] <= plan["trained"] <= plan["population"]
    assert 0 <= plan["spent"] <= plan["budget"]
    greedy = next(m for m in plan["methods"] if m["id"] == "greedy")
    assert plan["vs_greedy"]["trained"] == plan["trained"] - greedy["trained"]
    assert all(0 <= m["skill_fit_pct"] <= 100 for m in plan["methods"])
    print({k: plan[k] for k in ("status", "population", "trained", "spent")})
    print("TerraWing smoke OK")


if __name__ == "__main__":
    main()
