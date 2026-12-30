"""Integration through ASGI routes, isolated temporary database and actual document readers."""

from collections.abc import Iterator
from io import BytesIO
from pathlib import Path
from zipfile import ZipFile

import pytest
from fastapi.testclient import TestClient
from openpyxl import load_workbook
from PIL import Image, ImageDraw, ImageFont
from reportlab.pdfgen.canvas import Canvas
from sqlalchemy import create_engine, event, select
from sqlalchemy.orm import sessionmaker

from backend import db, main
from backend.listings import CATALOG

PASSWORD = "AeroLink!2026"


@pytest.fixture
def client(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Iterator[TestClient]:
    engine = create_engine(
        "sqlite:///" + (tmp_path / "test.db").as_posix(),
        connect_args={"check_same_thread": False},
    )
    event.listen(engine, "connect", lambda c, _: c.execute("PRAGMA foreign_keys=ON"))
    factory = sessionmaker(engine, expire_on_commit=False)
    monkeypatch.setattr(db, "engine", engine)
    monkeypatch.setattr(db, "SessionLocal", factory)
    monkeypatch.setattr(main, "SessionLocal", factory)
    monkeypatch.setattr(main, "HISTORY", main.defaultdict(main.deque))
    with TestClient(main.app) as session:
        yield session
    engine.dispose()


def login(client: TestClient, role: str) -> dict:
    user = client.post(
        "/api/login", json={"email": role + "@aerolink.test", "password": PASSWORD}
    )
    assert user.status_code == 200, user.text
    assert "HttpOnly" in user.headers["set-cookie"]
    assert "samesite=strict" in user.headers["set-cookie"].lower()
    assert "password_hash" not in user.text
    return user.json()


def test_demo_uses_no_database_queries_with_active_session(client: TestClient) -> None:
    login(client, "admin")
    calls = []

    def count(*_args) -> None:
        calls.append(1)

    event.listen(db.engine, "before_cursor_execute", count)
    try:
        assert client.get("/api/catalog?demo=true").status_code == 200
        assert (
            client.post("/api/infer", json={"text": "Quản lý vật tư"}).status_code
            == 200
        )
        assert client.post("/api/demo/match", json={"profile": {}}).status_code == 200
        sample = client.get("/api/shield/sample").json()
        assert (
            client.post("/api/demo/shield", json={"text": sample["text"]}).status_code
            == 200
        )
        assert client.post("/api/simulate", json={}).status_code == 200
        assert not calls
        assert client.get("/api/me").json()["role"] == "admin"
        assert calls  # positive control for the SQL counter
    finally:
        event.remove(db.engine, "before_cursor_execute", count)


def test_disabled_sample_accounts_and_existing_session(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    login(client, "admin")
    monkeypatch.setattr(main.auth, "DEMO", False)
    monkeypatch.setattr(main.listings, "DEMO", False)
    assert client.get("/api/session-options").json() == {"sample_accounts": False}
    assert client.get("/api/me").json() is None
    assert client.get("/api/dashboard").status_code == 401
    assert (
        client.post(
            "/api/login", json={"email": "admin@aerolink.test", "password": PASSWORD}
        ).status_code
        == 401
    )
    assert not client.get("/api/catalog").json()["jobs"]
    assert client.get("/api/catalog?demo=true").json()["jobs"] == CATALOG["jobs"]


def test_shared_limits_and_no_reflection(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    marker = "sample_private_field"
    reply = client.post("/api/demo/match", json={"profile": {marker: marker}})
    assert reply.status_code == 422 and marker not in reply.text
    monkeypatch.setitem(main.RATE, "/api/catalog", 1)
    assert client.get("/api/catalog?demo=true").status_code == 200
    assert client.get("/api/jobs").status_code == 429
    monkeypatch.setitem(main.RATE, "/api/shield", 1)
    assert client.post("/api/demo/shield", json={"text": "AL-027"}).status_code == 200
    assert client.post("/api/shield", json={"text": "AL-027"}).status_code == 429


def test_registration_and_deletion(client: TestClient) -> None:
    assert client.get("/api/me").json() is None
    details = {
        "email": "thao@example.test",
        "password": PASSWORD,
        "name": "Nguyễn Thảo",
        "role": "student",
    }
    assert (
        client.post("/api/register", json=details | {"role": "admin"}).status_code
        == 422
    )
    assert client.post("/api/register", json=details).json()["role"] == "student"
    session1 = client.cookies.get("aerolink_session")
    with db.SessionLocal() as conn:
        row = conn.scalar(select(db.User).where(db.User.email == details["email"]))
        assert row.password_hash.startswith("$argon2id$")
        assert row.password_hash != PASSWORD
    assert client.post("/api/register", json=details).status_code == 409
    assert (
        client.put(
            "/api/profile", json={"skills": ["Python"], "salary": -1}
        ).status_code
        == 422
    )
    assert (
        client.put(
            "/api/profile", json={"skills": ["Python"], "budget": 2500000}
        ).status_code
        == 200
    )
    assert client.post("/api/logout").json() == {"ok": True}
    assert (
        client.get("/api/me", headers={"Cookie": f"aerolink_session={session1}"}).json()
        is None
    )
    auth = {"email": details["email"], "password": PASSWORD}
    assert client.post("/api/login", json=auth).json()["profile"]["skills"] == [
        "Python"
    ]
    assert client.delete("/api/me").status_code == 200
    assert client.post("/api/login", json=auth).status_code == 401
    with db.SessionLocal() as conn:
        assert not conn.scalar(select(db.User).where(db.User.email == details["email"]))
        assert not conn.scalar(select(db.Token))
        assert conn.scalar(select(db.Event).where(db.Event.action == "auth.erase"))


def test_access_and_origin(client: TestClient) -> None:
    assert client.get("/api/health").json() == {"ok": True}
    assert client.get("/api/dashboard").status_code == 401
    assert client.get("/api/dashboard/export/csv").status_code == 401
    login(client, "worker")
    assert client.get("/api/dashboard").status_code == 403
    assert client.get("/api/workspace").status_code == 403
    assert (
        client.put("/api/organizations/1", json={"verified": True}).status_code == 403
    )
    assert (
        client.delete("/api/me", headers={"Origin": "https://outside.test"}).status_code
        == 403
    )
    assert client.get("/api/me").json()["role"] == "worker"
    assert client.put("/api/profile", json={"role": "admin"}).status_code == 422
    assert client.put("/api/profile", json={"budget": True}).status_code == 422
    assert (
        client.put("/api/profile", json={"experience": "nội\x00dung"}).status_code
        == 422
    )
    assert client.get("/api/me").headers["cache-control"] == "no-store"
    for _ in range(main.RATE["/api/register"]):
        client.post("/api/register", json={})
    assert client.post("/api/register", json={}).status_code == 429


def test_verification_ownership_and_training(client: TestClient) -> None:
    form = {
        "email": "school-contact@example.test",
        "password": PASSWORD,
        "name": "Kho vận thử nghiệm",
        "role": "employer",
    }
    account = client.post("/api/register", json=form).json()
    assert not account["verified"]
    login(client, "admin")
    approval = "/api/organizations/" + str(account["id"])
    assert client.put(approval, json={"verified": True}).status_code == 409
    assert client.put(approval, json={"verified": "true"}).status_code == 422
    client.post("/api/login", json={"email": form["email"], "password": PASSWORD})
    details = {
        "area": "Long Thành",
        "registration": "QA-01",
        "domain": "school.example.test",
    }
    assert client.put("/api/organization", json=details).status_code == 200
    assert client.get("/api/workspace").json()["details"] == details
    job = {
        "title": "Nhân viên điều phối",
        "sector": "Logistics",
        "area": "Long Thành",
        "education": "THPT",
        "salary": 8700000,
        "required": ["Quản lý vật tư"],
        "demand": 4,
        "deadline": "2099-12-31",
    }
    assert client.post("/api/jobs", json=job).status_code == 403
    login(client, "admin")
    assert details["registration"] in client.get("/api/workspace").text
    assert (
        client.put(
            "/api/organizations/" + str(account["id"]), json={"verified": True}
        ).status_code
        == 200
    )
    assert client.post(
        "/api/login", json={"email": form["email"], "password": PASSWORD}
    ).json()["verified"]
    assert client.post("/api/jobs", json=job | {"demand": 0}).status_code == 422
    assert (
        client.post("/api/jobs", json=job | {"deadline": "2000-04-12"}).status_code
        == 422
    )
    created = client.post("/api/jobs", json=job).json()
    assert client.post("/api/jobs", json=job | {"education": "?"}).status_code == 422
    endpoint = "/api/jobs/" + created["id"]
    assert created["id"] in client.get("/api/catalog").text
    assert created["id"] not in client.get("/api/catalog?demo=true").text
    assert client.put(endpoint, json=job | {"hired": 5}).status_code == 422
    assert client.put(endpoint, json=job | {"hired": 1}).json()["hired"] == 1
    result = client.post(
        "/api/match", json={"profile": {}, "target": created["id"]}
    ).json()
    assert (
        next(n for n in result["graph"]["nodes"] if n["id"] == "job")["label"]
        == "3 vị trí"
    )
    isolated = client.post(
        "/api/demo/match", json={"profile": {}, "demo": False, "target": created["id"]}
    )
    assert isolated.status_code == 200 and created["id"] not in isolated.text
    request = client.post(
        "/api/requests",
        json={"title": "Đào tạo kho", "skills": ["Lưu kho"], "demand": 7},
    ).json()
    change = "/api/requests/" + request["id"]
    assert (
        client.put(
            change, json={"title": "Tập huấn kho", "skills": ["Lưu kho"], "demand": 5}
        ).json()["demand"]
        == 5
    )
    login(client, "employer")
    assert client.delete(endpoint).status_code == 404
    assert client.put(endpoint, json=job).status_code == 404
    login(client, "school")
    assert request["id"] in client.get("/api/workspace").text
    url = "/api/requests/" + request["id"] + "/accept"
    assert client.post(url).json()["status"] == "accepted"
    assert client.post(url).status_code == 409
    assert next(
        x
        for x in client.get("/api/workspace").json()["requests"]
        if x["id"] == request["id"]
    )["accepted_by_me"]
    assert client.post("/api/jobs", json=job).status_code == 403
    form_course = {
        "title": "Lưu kho",
        "area": "Long Thành",
        "cost": 1200000,
        "weeks": 4,
        "skills": ["Lưu kho"],
        "schedule": "Buổi tối",
        "capacity": 20,
    }
    assert (
        client.post("/api/courses", json=form_course | {"graduates": 2}).status_code
        == 422
    )
    result = client.post("/api/courses", json=form_course).json()
    assert result["id"] in client.get("/api/catalog").text
    assert client.delete("/api/courses/" + result["id"]).status_code == 200
    client.post("/api/login", json={"email": form["email"], "password": PASSWORD})
    assert client.get("/api/workspace").json()["requests"][0]["status"] == "accepted"
    assert not client.get("/api/workspace").json()["requests"][0]["accepted_by_me"]
    assert client.delete(change).status_code == 409
    assert client.delete(endpoint).status_code == 200
    assert created["id"] not in client.get("/api/catalog").text
    changed = client.put("/api/organization", json=details | {"area": "Biên Hòa"})
    assert not changed.json()["verified"]
    assert client.post("/api/jobs", json=job).status_code == 403


def test_dashboard_exports(client: TestClient) -> None:
    login(client, "admin")
    data = client.get("/api/dashboard").json()
    assert data["workers"] == 1000 and sum(r["workers"] for r in data["areas"]) == 1000
    assert sum(r["demand"] for r in data["sectors"]) == data["demand"]
    assert sum(r["demand"] for r in data["timeline"]) == data["demand"]
    assert sum(r["cost"] for r in data["programs"]) == data["budget"]
    filtered = client.get("/api/dashboard", params={"sector": "Kho vận"}).json()
    assert filtered["workers"] < 1000 and filtered["sectors"][0]["name"] == "Kho vận"
    assert (
        client.get("/api/dashboard?start=2026-04-30&end=2026-01-01").status_code == 422
    )
    assert client.get("/api/dashboard/export/pdf").content.startswith(b"%PDF")
    xlsx = load_workbook(BytesIO(client.get("/api/dashboard/export/xlsx").content))
    assert xlsx.active["A5"].value == 1000
    assert "Lao động" in client.get("/api/dashboard/export/csv").text
    assert (
        "'=12" in client.get("/api/dashboard/export/csv", params={"title": "=12"}).text
    )


def test_matching_and_planning(client: TestClient) -> None:
    profile = login(client, "worker")["profile"]
    result = client.post(
        "/api/match", json={"profile": profile, "demo": True, "target": "J01"}
    ).json()
    assert result["target"] == "J01"
    assert len(result["matches"]) == len(CATALOG["jobs"])
    assert len(result["graph"]["nodes"]) > 1
    assert result["plans"] and result["inferred"]
    assert client.post("/api/infer", json={"text": "Tôi làm nông nghiệp"}).json()[
        "inferred"
    ]
    simulation = client.post("/api/simulate", json={"population": 100}).json()
    assert (
        simulation["spent"] <= simulation["budget"] and len(simulation["methods"]) >= 4
    )


def test_cv_and_invalid_files(client: TestClient) -> None:
    stream = BytesIO()
    with ZipFile(stream, "w") as archive:
        archive.writestr("[Content_Types].xml", "<Types/>")
        archive.writestr(
            "word/document.xml",
            '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:p><w:t>Đại học. Kinh nghiệm làm việc: Python và SQL</w:t></w:p><w:p><w:t>Chứng chỉ IELTS</w:t></w:p></w:document>',
        )
    data = client.post(
        "/api/cv", files={"file": ("resume.docx", stream.getvalue())}
    ).json()
    assert data["education"] == "Đại học" and "Python" in data["skills"]
    assert "IELTS" in data["certificates"]
    stream = BytesIO()
    pdf = Canvas(stream)
    pdf.drawString(80, 760, "THPT. Python, SQL")
    pdf.save()
    data = client.post(
        "/api/cv", files={"file": ("resume.pdf", stream.getvalue())}
    ).json()
    assert data["education"] == "THPT" and "SQL" in data["skills"]
    assert data["experience"] == ""
    assert (
        client.post("/api/cv", files={"file": ("bad.pdf", b"xyz")}).status_code == 422
    )
    assert (
        client.post("/api/cv", files={"file": ("bad.zip", b"xyz")}).status_code == 415
    )
    assert (
        client.post(
            "/api/ocr", files={"file": ("big.png", b"0" * 6_000_000)}
        ).status_code
        == 413
    )


def test_ocr_and_shield(client: TestClient) -> None:
    img = Image.new("RGB", (1200, 160), "white")
    font = next(
        p
        for p in (
            Path("C:/Windows/Fonts/arial.ttf"),
            Path("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"),
        )
        if p.exists()
    )
    ImageDraw.Draw(img).text(
        (60, 35),
        "Đặt cọc 500.000 đồng để giữ chỗ",
        font=ImageFont.truetype(str(font), 55),
        fill="black",
    )
    stream = BytesIO()
    img.save(stream, format="PNG")
    data = client.post(
        "/api/ocr", files={"file": ("suspect.png", stream.getvalue())}
    ).json()
    assert "cọc" in data["text"], data
    assert client.post("/api/shield", json=data).json()["status"] == "risk"
    sample = client.get("/api/shield/sample").json()
    isolated = client.post("/api/demo/shield", json={"text": "VIAGS Nội Bài hành lý"})
    assert isolated.json()["reference"] is None
    for text, expected in [
        (sample["original"], "match"),
        (sample["text"], "risk"),
        (sample["original"].replace("THPT", "THCS"), "mismatch"),
        ("Không yêu cầu chuyển khoản trước.", "unknown"),
    ]:
        result = client.post("/api/shield", json={"text": text}).json()
        assert result["status"] == expected
    assert (
        client.post("/api/shield", json={"url": "https://example.test"}).json()[
            "status"
        ]
        == "unknown"
    )
