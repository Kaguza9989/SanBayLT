"""V13 Dual-mode full-stack API tests: isolated demo sessions, RBAC, idempotency, PII redaction."""

from __future__ import annotations

from collections.abc import Iterator
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker

from backend import db, main


@pytest.fixture
def isolated_app(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Iterator[None]:
    engine = create_engine(
        "sqlite:///" + (tmp_path / "v13_test.db").as_posix(),
        connect_args={"check_same_thread": False},
    )
    event.listen(engine, "connect", lambda c, _: c.execute("PRAGMA foreign_keys=ON"))
    factory = sessionmaker(engine, expire_on_commit=False)
    monkeypatch.setattr(db, "engine", engine)
    monkeypatch.setattr(db, "SessionLocal", factory)
    monkeypatch.setattr(main, "SessionLocal", factory)
    monkeypatch.setattr(main, "HISTORY", main.defaultdict(main.deque))
    yield
    engine.dispose()


def test_v13_demo_session_isolation_and_multi_device_sync(isolated_app: None):
    with TestClient(main.app) as client:
        # Device A creates isolated Demo Session 1
        s1 = client.post("/api/v13/demo-sessions")
        assert s1.status_code == 200
        code1 = s1.json()["code"]

        # Another user creates isolated Demo Session 2
        s2 = client.post("/api/v13/demo-sessions")
        assert s2.status_code == 200
        code2 = s2.json()["code"]
        assert code1 != code2

        # Device A submits CV with idempotency_key
        payload = {
            "mode": "demo",
            "session_code": code1,
            "idempotency_key": "retry-test-001",
            "job_id": "job-forklift-locan",
            "job_title": "Nhân viên Kho & Xe nâng",
            "company": "Kho vận Long Thành (Mẫu)",
            "applicant_name": "Nguyễn Văn Đa Thiết Bị",
            "phone": "0909 000 999 (Mẫu)",
            "area_id": "loc-an-binh-son",
            "experience_summary": "Làm vườn và bốc xếp hàng nông sản",
            "skills_text": "Kho bãi, Lái xe tải nhỏ",
            "shared_with_employer": True,
        }
        r1 = client.post("/api/v13/applications", json=payload)
        assert r1.status_code == 200
        assert r1.json()["duplicate"] is False
        app_id = r1.json()["application"]["id"]

        # Network retry with same idempotency_key MUST NOT create duplicate
        r_dup = client.post("/api/v13/applications", json=payload)
        assert r_dup.status_code == 200
        assert r_dup.json()["duplicate"] is True
        assert r_dup.json()["application"]["id"] == app_id

        # Session 2 MUST NOT see Session 1's application (strict isolation)
        st2 = client.get(f"/api/v13/state?mode=demo&session={code2}")
        assert st2.status_code == 200
        assert all(a["id"] != app_id for a in st2.json()["applications"])

        # Device B joins Session 1 -> updates status to interview
        upd = client.patch(
            f"/api/v13/applications/{app_id}/status",
            json={
                "mode": "demo",
                "session_code": code1,
                "status": "interview",
                "note": "Mời phỏng vấn sáng thứ 5",
            },
        )
        assert upd.status_code == 200
        assert upd.json()["application"]["status"] == "interview"
        assert len(upd.json()["application"]["statusHistory"]) == 2

        # Device A reads Session 1 -> sees live updated interview status & history
        st1 = client.get(f"/api/v13/state?mode=demo&session={code1}")
        assert st1.status_code == 200
        found = next(a for a in st1.json()["applications"] if a["id"] == app_id)
        assert found["status"] == "interview"
        assert len(found["statusHistory"]) == 2

        # Governance summary updates live for Session 1
        gov = client.get(f"/api/v13/governance/summary?session={code1}")
        assert gov.status_code == 200
        assert gov.json()["demoSession"]["interview"] >= 1


def test_v13_operational_mode_server_side_rbac_enforced(isolated_app: None):
    with (
        TestClient(main.app) as anon,
        TestClient(main.app) as worker_client,
        TestClient(main.app) as employer_client,
        TestClient(main.app) as admin_client,
    ):
        # Anonymous cannot submit operational CV
        unauth = anon.post(
            "/api/v13/applications",
            json={
                "mode": "operational",
                "job_id": "job-forklift-locan",
                "job_title": "Xe nâng",
                "company": "Test",
                "applicant_name": "Anon",
                "phone": "0900000000",
                "area_id": "long-thanh",
            },
        )
        assert unauth.status_code == 401

        # Anonymous operational state leaks ZERO personal applications
        anon_state = anon.get("/api/v13/state?mode=operational")
        assert anon_state.status_code == 200
        assert anon_state.json()["applications"] == []

        # Sign in seeded demo accounts (worker, employer, admin)
        assert (
            worker_client.post(
                "/api/login",
                json={"email": "worker@aerolink.test", "password": "AeroLink!2026"},
            ).status_code
            == 200
        )
        assert (
            employer_client.post(
                "/api/login",
                json={"email": "employer@aerolink.test", "password": "AeroLink!2026"},
            ).status_code
            == 200
        )
        assert (
            admin_client.post(
                "/api/login",
                json={"email": "admin@aerolink.test", "password": "AeroLink!2026"},
            ).status_code
            == 200
        )

        # Worker submits operational CV (shared_with_employer = True)
        sub = worker_client.post(
            "/api/v13/applications",
            json={
                "mode": "operational",
                "job_id": "job-forklift-locan",
                "job_title": "Vận hành xe nâng",
                "company": "Cánh Việt",
                "applicant_name": "Nguyễn Văn An",
                "phone": "0901 000 111",
                "area_id": "loc-an-binh-son",
                "shared_with_employer": True,
            },
        )
        assert sub.status_code == 200
        app_id = sub.json()["application"]["id"]

        # Worker CANNOT update own status to interview (403 RBAC enforced!)
        forbid_worker = worker_client.patch(
            f"/api/v13/applications/{app_id}/status",
            json={"mode": "operational", "status": "interview"},
        )
        assert forbid_worker.status_code == 403

        # Admin (Governance) CANNOT view raw applicant PII in state or mutate recruitment status
        admin_state = admin_client.get("/api/v13/state?mode=operational")
        assert admin_state.status_code == 200
        assert admin_state.json()["applications"] == []
        forbid_admin = admin_client.patch(
            f"/api/v13/applications/{app_id}/status",
            json={"mode": "operational", "status": "interview"},
        )
        assert forbid_admin.status_code == 403

        # Verified Employer CAN view shared CV and invite to interview
        emp_state = employer_client.get("/api/v13/state?mode=operational")
        assert any(a["id"] == app_id for a in emp_state.json()["applications"])
        ok_emp = employer_client.patch(
            f"/api/v13/applications/{app_id}/status",
            json={"mode": "operational", "status": "interview"},
        )
        assert ok_emp.status_code == 200
        assert ok_emp.json()["application"]["status"] == "interview"


def test_v13_shield_blocks_scam_post_and_redacts_community_report_pii(
    isolated_app: None,
):
    with TestClient(main.app) as client:
        code = client.post("/api/v13/demo-sessions").json()["code"]

        # Shield blocks scam partner post
        blocked = client.post(
            "/api/v13/partner-posts",
            json={
                "mode": "demo",
                "session_code": code,
                "kind": "job",
                "payload": {
                    "title": "Chạy suất sân bay bao đậu",
                    "company": "Môi giới",
                    "salaryText": "28 triệu không cần kinh nghiệm",
                    "description": "Đặt cọc 1.500.000đ qua Telegram",
                },
            },
        )
        assert blocked.status_code == 422

        # Community scam report redacts phone & email and starts as pending moderation
        rep = client.post(
            "/api/v13/scam-reports",
            json={
                "mode": "demo",
                "session_code": code,
                "source_channel": "Zalo 0912345678",
                "excerpt": "Đòi đặt cọc 2 triệu, gọi 0987.654.321 hoặc mail lua@gmail.com CCCD 075123456789",
            },
        )
        assert rep.status_code == 200
        data = rep.json()["report"]
        assert data["moderationStatus"] == "pending"
        assert "0987.654.321" not in data["excerpt"]
        assert "lua@gmail.com" not in data["excerpt"]
        assert "075123456789" not in data["excerpt"]
        assert "[đã ẩn SĐT]" in data["excerpt"]

        # Not publicly shown until approved
        st_before = client.get(f"/api/v13/state?mode=demo&session={code}").json()
        assert all(r["id"] != data["id"] for r in st_before["scamReports"])
        assert any(r["id"] == data["id"] for r in st_before["pendingScamReports"])

        # Approve moderation -> now appears in public list
        mod = client.patch(
            f"/api/v13/scam-reports/{data['id']}/moderate",
            json={"mode": "demo", "session_code": code, "decision": "approved"},
        )
        assert mod.status_code == 200
        st_after = client.get(f"/api/v13/state?mode=demo&session={code}").json()
        assert any(r["id"] == data["id"] for r in st_after["scamReports"])


def test_v13_course_enrollments_and_governance_aggregation(isolated_app: None):
    with TestClient(main.app) as anon, TestClient(main.app) as worker:
        # Demo session enrollment syncs to partner & governance summaries
        code = anon.post("/api/v13/demo-sessions").json()["code"]
        enr = anon.post(
            "/api/v13/enrollments",
            json={
                "mode": "demo",
                "session_code": code,
                "course_id": "lilama-ground",
                "course_title": "Kỹ thuật Mặt đất Sân bay",
                "career_id": "ground_handling",
                "missing_skills": ["basic_english", "discipline"],
                "enrolled": True,
            },
        )
        assert enr.status_code == 200
        summary = enr.json()["summary"]
        assert summary["enrollmentsTotal"] >= 3
        assert summary["enrollmentsByCourse"]["lilama-ground"] == 1
        assert summary["careerInterestCounts"]["ground_handling"] >= 1
        assert any(
            s["skillId"] == "basic_english" for s in summary["topMissingSkills"]
        )

        # Operational enrollment requires authenticated resident (401 without cookie)
        unauth = anon.post(
            "/api/v13/enrollments",
            json={
                "mode": "operational",
                "course_id": "lilama-ground",
                "course_title": "Kỹ thuật Mặt đất",
                "career_id": "ground_handling",
                "enrolled": True,
            },
        )
        assert unauth.status_code == 401

        assert (
            worker.post(
                "/api/login",
                json={"email": "worker@aerolink.test", "password": "AeroLink!2026"},
            ).status_code
            == 200
        )
        ok_op = worker.post(
            "/api/v13/enrollments",
            json={
                "mode": "operational",
                "course_id": "lilama-ground",
                "course_title": "Kỹ thuật Mặt đất",
                "career_id": "ground_handling",
                "missing_skills": ["basic_english"],
                "enrolled": True,
            },
        )
        assert ok_op.status_code == 200
        gov = anon.get(f"/api/v13/governance/summary?session={code}").json()
        assert gov["observedOperational"]["enrollmentsTotal"] == 1
        assert gov["demoSession"]["enrollmentsTotal"] >= 3
