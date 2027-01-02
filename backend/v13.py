"""V13 Dual-mode full-stack workspace: isolated Demo Sessions + RBAC Operational Mode."""

from __future__ import annotations

import re
import secrets
import time
from collections import Counter
from datetime import UTC, datetime
from typing import Annotated, Literal
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import Field, StringConstraints
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from . import shield
from .auth import DB, current, ensure
from .contracts import Form
from .db import (
    DemoSession,
    User,
    V13Application,
    V13CourseEnrollment,
    V13PartnerPost,
    V13ScamReport,
    audit,
)

router = APIRouter(prefix="/v13")

DEMO_TTL_SECONDS = 4 * 60 * 60  # 4 hours expiry for multi-device demo join codes
SESSION_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"

PHONE_RE = re.compile(r"(?<!\d)(?:\+?84|0)(?:[\s.\-]?\d){8,10}(?!\d)")
EMAIL_RE = re.compile(r"[\w.+-]{1,64}@[\w-]+(?:\.[\w-]+)+")
ID_RE = re.compile(r"\b\d{9,12}\b")

EXTRA_SCAM_RE = re.compile(
    r"(?:chạy suất|bao đậu|suất nội bộ|telegram|t\.me/|nhóm kín|làm nhiệm vụ|"
    r"việc nhẹ lương cao|phí đồng phục|đặt cọc|cọc suất)",
    re.IGNORECASE,
)


def now_iso() -> str:
    return datetime.now(UTC).strftime("%Y-%m-%d %H:%M")


def redact_pii(text: str) -> str:
    cleaned = PHONE_RE.sub("[đã ẩn SĐT]", text)
    cleaned = EMAIL_RE.sub("[đã ẩn email]", cleaned)
    cleaned = ID_RE.sub("[đã ẩn số định danh]", cleaned)
    return cleaned.strip()[:500]


def normalize_code(code: str | None) -> str:
    if not code:
        return ""
    return re.sub(r"[^A-Z0-9]", "", code.upper())[:12]


def require_demo_session(db: Session, raw_code: str | None) -> DemoSession:
    code = normalize_code(raw_code)
    if not code:
        raise HTTPException(422, "Thiếu mã phiên trải nghiệm (session).")
    session = db.get(DemoSession, code)
    if not session:
        raise HTTPException(404, "Không tìm thấy phiên trải nghiệm hoặc mã đã hết hạn.")
    if session.expires_at <= int(time.time()):
        raise HTTPException(410, "Phiên trải nghiệm đã hết hạn. Hãy tạo phiên mới.")
    return session


def seed_demo_session_rows(db: Session, code: str) -> None:
    stamp = now_iso()
    sample_apps = [
        V13Application(
            id=f"demo-{code}-1",
            scope_type="demo",
            session_code=code,
            owner_user_id=None,
            idempotency_key=f"seed-{code}-1",
            job_id="job-forklift-locan",
            job_title="Nhân viên Kho & Vận hành xe nâng (Mẫu minh họa)",
            company="Đơn vị Kho vận Vệ tinh Long Thành (Mẫu)",
            applicant_name="Lê Hoàng Nam (Hồ sơ mẫu)",
            phone="0912 000 001 (Mẫu)",
            area_id="loc-an-binh-son",
            experience_summary="Hồ sơ mẫu: 4 năm phụ kho đóng gói và vận chuyển nông sản, đang tìm khóa sơ cấp xe nâng.",
            skills_text="Kho bãi & kiểm hàng, Lái xe tải nhỏ, Phối hợp nhóm",
            shared_with_employer=True,
            status="viewed",
            status_history=[
                {
                    "status": "submitted",
                    "at": stamp,
                    "actor_role": "resident",
                    "note": "Ứng viên mẫu nộp hồ sơ",
                },
                {
                    "status": "viewed",
                    "at": stamp,
                    "actor_role": "partner",
                    "note": "Doanh nghiệp mẫu đã xem hồ sơ",
                },
            ],
            submitted_at=stamp,
            updated_at=stamp,
        ),
        V13Application(
            id=f"demo-{code}-2",
            scope_type="demo",
            session_code=code,
            owner_user_id=None,
            idempotency_key=f"seed-{code}-2",
            job_id="job-landscape-lt",
            job_title="Kỹ thuật viên Cảnh quan & Cây xanh Đô thị sân bay (Mẫu)",
            company="Đơn vị Quản lý Cảnh quan Long Thành (Mẫu)",
            applicant_name="Trần Thị Bích Ngọc (Hồ sơ mẫu)",
            phone="0918 000 002 (Mẫu)",
            area_id="long-thanh",
            experience_summary="Hồ sơ mẫu: 6 năm chăm sóc vườn cây ăn trái, quen máy cắt tỉa và hệ thống tưới.",
            skills_text="Làm vườn & cảnh quan, Vận hành máy móc nhẹ",
            shared_with_employer=True,
            status="submitted",
            status_history=[
                {
                    "status": "submitted",
                    "at": stamp,
                    "actor_role": "resident",
                    "note": "Ứng viên mẫu nộp hồ sơ",
                }
            ],
            submitted_at=stamp,
            updated_at=stamp,
        ),
    ]
    sample_report = V13ScamReport(
        id=f"rep-{code}-1",
        scope_type="demo",
        session_code=code,
        source_channel="Nhóm mạng xã hội (Cảnh báo mẫu đã kiểm duyệt)",
        excerpt_redacted="Cảnh báo mẫu: Quảng cáo 'chạy suất sân bay' lương 28 triệu không cần kinh nghiệm, đòi cọc giữ chỗ 1,5 triệu và gửi mã OTP qua Telegram.",
        risk_level="high",
        score=95,
        moderation_status="approved",
        reported_at=stamp,
    )
    sample_enrollments = [
        V13CourseEnrollment(
            id=f"enr-{code}-1",
            scope_type="demo",
            session_code=code,
            owner_user_id=None,
            course_id="vcmi-forklift",
            course_title="Vận hành Xe nâng & An toàn kho bãi (Sơ cấp)",
            career_id="forklift_logistics",
            missing_skills=["warehouse", "basic_it"],
            created_at=stamp,
        ),
        V13CourseEnrollment(
            id=f"enr-{code}-2",
            scope_type="demo",
            session_code=code,
            owner_user_id=None,
            course_id="dvvl-landscape",
            course_title="Chăm sóc Cảnh quan, Cây xanh & ATVSLĐ Đô thị",
            career_id="aerotropolis_landscape",
            missing_skills=["machinery", "teamwork"],
            created_at=stamp,
        ),
    ]
    db.add_all(sample_apps)
    db.add(sample_report)
    db.add_all(sample_enrollments)


def serialize_app(row: V13Application) -> dict:
    return {
        "id": row.id,
        "scopeType": row.scope_type,
        "sessionCode": row.session_code,
        "jobId": row.job_id,
        "jobTitle": row.job_title,
        "company": row.company,
        "applicantName": row.applicant_name,
        "phone": row.phone,
        "areaId": row.area_id,
        "experienceSummary": row.experience_summary,
        "skillsText": row.skills_text,
        "sharedWithEmployer": row.shared_with_employer,
        "status": row.status,
        "statusHistory": row.status_history or [],
        "submittedAt": row.submitted_at,
        "updatedAt": row.updated_at,
        "isDemoSample": row.id.startswith("demo-"),
    }


def serialize_report(row: V13ScamReport) -> dict:
    return {
        "id": row.id,
        "sourceChannel": row.source_channel,
        "excerpt": row.excerpt_redacted,
        "riskLevel": row.risk_level,
        "score": row.score,
        "moderationStatus": row.moderation_status,
        "reportedAt": row.reported_at,
        "isIllustrative": row.id.startswith("rep-"),
    }


def compute_counts(db: Session, scope_type: str, session_code: str | None) -> dict:
    app_q = select(V13Application).where(V13Application.scope_type == scope_type)
    post_q = select(V13PartnerPost).where(V13PartnerPost.scope_type == scope_type)
    rep_q = select(V13ScamReport).where(V13ScamReport.scope_type == scope_type)
    enr_q = select(V13CourseEnrollment).where(
        V13CourseEnrollment.scope_type == scope_type
    )
    if scope_type == "demo":
        app_q = app_q.where(V13Application.session_code == session_code)
        post_q = post_q.where(V13PartnerPost.session_code == session_code)
        rep_q = rep_q.where(V13ScamReport.session_code == session_code)
        enr_q = enr_q.where(V13CourseEnrollment.session_code == session_code)

    apps = list(db.scalars(app_q))
    posts = list(db.scalars(post_q))
    reps = list(db.scalars(rep_q))
    enrs = list(db.scalars(enr_q))

    course_counter: Counter[str] = Counter(e.course_id for e in enrs)
    career_counter: Counter[str] = Counter(e.career_id for e in enrs)
    for app in apps:
        if "forklift" in app.job_id:
            career_counter["forklift_logistics"] += 1
        elif "landscape" in app.job_id:
            career_counter["aerotropolis_landscape"] += 1
        elif "catering" in app.job_id:
            career_counter["in_flight_catering"] += 1
        elif "cabin" in app.job_id:
            career_counter["aircraft_cabin"] += 1
        elif "ground" in app.job_id:
            career_counter["ground_handling"] += 1
        else:
            career_counter["terminal_service"] += 1

    missing_counter: Counter[str] = Counter()
    for e in enrs:
        for sk in e.missing_skills or []:
            if isinstance(sk, str) and sk.strip():
                missing_counter[sk.strip()] += 1

    return {
        "applicationsTotal": len(apps),
        "submitted": sum(1 for a in apps if a.status == "submitted"),
        "viewed": sum(1 for a in apps if a.status == "viewed"),
        "interview": sum(1 for a in apps if a.status == "interview"),
        "accepted": sum(1 for a in apps if a.status == "accepted"),
        "partnerJobs": sum(1 for p in posts if p.kind == "job"),
        "partnerCourses": sum(1 for p in posts if p.kind == "course"),
        "enrollmentsTotal": len(enrs),
        "enrollmentsByCourse": dict(course_counter),
        "careerInterestCounts": dict(career_counter),
        "topMissingSkills": [
            {"skillId": sk, "count": cnt}
            for sk, cnt in missing_counter.most_common(6)
        ],
        "approvedScamReports": sum(
            1 for r in reps if r.moderation_status == "approved"
        ),
        "pendingScamReports": sum(1 for r in reps if r.moderation_status == "pending"),
    }


class ApplicationCreate(Form):
    mode: Literal["demo", "operational"] = "demo"
    session_code: Annotated[str, StringConstraints(max_length=12)] = ""
    idempotency_key: Annotated[str, StringConstraints(max_length=64)] = ""
    job_id: Annotated[str, StringConstraints(min_length=1, max_length=64)]
    job_title: Annotated[str, StringConstraints(min_length=1, max_length=200)]
    company: Annotated[str, StringConstraints(min_length=1, max_length=200)]
    applicant_name: Annotated[str, StringConstraints(min_length=1, max_length=120)]
    phone: Annotated[str, StringConstraints(min_length=1, max_length=60)]
    area_id: Annotated[str, StringConstraints(min_length=1, max_length=40)]
    experience_summary: Annotated[str, StringConstraints(max_length=2000)] = ""
    skills_text: Annotated[str, StringConstraints(max_length=600)] = ""
    shared_with_employer: bool = True


class StatusUpdate(Form):
    mode: Literal["demo", "operational"] = "demo"
    session_code: Annotated[str, StringConstraints(max_length=12)] = ""
    status: Literal["submitted", "viewed", "interview", "accepted"]
    note: Annotated[str, StringConstraints(max_length=240)] = ""


class PartnerPostCreate(Form):
    mode: Literal["demo", "operational"] = "demo"
    session_code: Annotated[str, StringConstraints(max_length=12)] = ""
    kind: Literal["job", "course"]
    payload: dict


class ScamReportCreate(Form):
    mode: Literal["demo", "operational"] = "demo"
    session_code: Annotated[str, StringConstraints(max_length=12)] = ""
    source_channel: Annotated[str, StringConstraints(min_length=1, max_length=120)]
    excerpt: Annotated[str, StringConstraints(min_length=5, max_length=1000)]


class ModerateReport(Form):
    mode: Literal["demo", "operational"] = "demo"
    session_code: Annotated[str, StringConstraints(max_length=12)] = ""
    decision: Literal["approved", "rejected"]


class CourseEnrollmentToggle(Form):
    mode: Literal["demo", "operational"] = "demo"
    session_code: Annotated[str, StringConstraints(max_length=12)] = ""
    course_id: Annotated[str, StringConstraints(min_length=1, max_length=64)]
    course_title: Annotated[str, StringConstraints(min_length=1, max_length=200)]
    career_id: Annotated[str, StringConstraints(min_length=1, max_length=64)]
    missing_skills: list[str] = Field(default_factory=list)
    enrolled: bool = True


@router.post("/demo-sessions")
def create_demo_session(db: DB) -> dict:
    # Prune expired demo sessions cleanly
    now = int(time.time())
    expired_codes = list(
        db.scalars(select(DemoSession.code).where(DemoSession.expires_at <= now))
    )
    if expired_codes:
        db.execute(
            delete(V13Application).where(
                V13Application.scope_type == "demo",
                V13Application.session_code.in_(expired_codes),
            )
        )
        db.execute(
            delete(V13PartnerPost).where(
                V13PartnerPost.scope_type == "demo",
                V13PartnerPost.session_code.in_(expired_codes),
            )
        )
        db.execute(
            delete(V13ScamReport).where(
                V13ScamReport.scope_type == "demo",
                V13ScamReport.session_code.in_(expired_codes),
            )
        )
        db.execute(
            delete(V13CourseEnrollment).where(
                V13CourseEnrollment.scope_type == "demo",
                V13CourseEnrollment.session_code.in_(expired_codes),
            )
        )
        db.execute(delete(DemoSession).where(DemoSession.code.in_(expired_codes)))

    code = "TW" + "".join(secrets.choice(SESSION_ALPHABET) for _ in range(4))
    while db.get(DemoSession, code):
        code = "TW" + "".join(secrets.choice(SESSION_ALPHABET) for _ in range(4))

    session = DemoSession(
        code=code,
        expires_at=now + DEMO_TTL_SECONDS,
        created_at=now_iso(),
    )
    db.add(session)
    db.flush()
    seed_demo_session_rows(db, code)
    audit(db, f"v13.demo.create:{code}")
    db.commit()
    return {
        "code": session.code,
        "expiresAt": session.expires_at,
        "createdAt": session.created_at,
        "joinPath": f"/jobs?session={session.code}",
    }


@router.get("/demo-sessions/{code}")
def get_demo_session(code: str, db: DB) -> dict:
    session = require_demo_session(db, code)
    return {
        "code": session.code,
        "expiresAt": session.expires_at,
        "createdAt": session.created_at,
        "joinPath": f"/jobs?session={session.code}",
    }


@router.post("/demo-sessions/{code}/reset")
def reset_demo_session(code: str, db: DB) -> dict:
    session = require_demo_session(db, code)
    db.execute(
        delete(V13Application).where(
            V13Application.scope_type == "demo",
            V13Application.session_code == session.code,
        )
    )
    db.execute(
        delete(V13PartnerPost).where(
            V13PartnerPost.scope_type == "demo",
            V13PartnerPost.session_code == session.code,
        )
    )
    db.execute(
        delete(V13ScamReport).where(
            V13ScamReport.scope_type == "demo",
            V13ScamReport.session_code == session.code,
        )
    )
    db.execute(
        delete(V13CourseEnrollment).where(
            V13CourseEnrollment.scope_type == "demo",
            V13CourseEnrollment.session_code == session.code,
        )
    )
    seed_demo_session_rows(db, session.code)
    db.commit()
    return {"ok": True, "code": session.code}


@router.get("/state")
def get_workspace_state(
    db: DB,
    user: Annotated[User | None, Depends(current)],
    mode: Literal["demo", "operational"] = Query("demo"),
    session: str = Query(""),
) -> dict:
    if mode == "demo":
        sess = require_demo_session(db, session)
        apps = list(
            db.scalars(
                select(V13Application)
                .where(
                    V13Application.scope_type == "demo",
                    V13Application.session_code == sess.code,
                )
                .order_by(V13Application.submitted_at.desc())
            )
        )
        posts = list(
            db.scalars(
                select(V13PartnerPost)
                .where(
                    V13PartnerPost.scope_type == "demo",
                    V13PartnerPost.session_code == sess.code,
                )
                .order_by(V13PartnerPost.created_at.desc())
            )
        )
        reports = list(
            db.scalars(
                select(V13ScamReport)
                .where(
                    V13ScamReport.scope_type == "demo",
                    V13ScamReport.session_code == sess.code,
                )
                .order_by(V13ScamReport.reported_at.desc())
            )
        )
        return {
            "mode": "demo",
            "session": {
                "code": sess.code,
                "expiresAt": sess.expires_at,
                "createdAt": sess.created_at,
            },
            "applications": [serialize_app(a) for a in apps],
            "partnerJobs": [p.payload for p in posts if p.kind == "job"],
            "partnerCourses": [p.payload for p in posts if p.kind == "course"],
            "scamReports": [
                serialize_report(r)
                for r in reports
                if r.moderation_status == "approved"
            ],
            "pendingScamReports": [
                serialize_report(r)
                for r in reports
                if r.moderation_status == "pending"
            ],
            "summary": compute_counts(db, "demo", sess.code),
        }

    # OPERATIONAL MODE — Strict server-side PII & RBAC filtering
    posts = list(
        db.scalars(
            select(V13PartnerPost)
            .where(V13PartnerPost.scope_type == "operational")
            .order_by(V13PartnerPost.created_at.desc())
        )
    )
    reports = list(
        db.scalars(
            select(V13ScamReport)
            .where(V13ScamReport.scope_type == "operational")
            .order_by(V13ScamReport.reported_at.desc())
        )
    )
    visible_apps: list[V13Application] = []
    can_moderate = False
    if user:
        if user.role in ("worker", "student"):
            visible_apps = list(
                db.scalars(
                    select(V13Application)
                    .where(
                        V13Application.scope_type == "operational",
                        V13Application.owner_user_id == user.id,
                    )
                    .order_by(V13Application.submitted_at.desc())
                )
            )
        elif user.role in ("employer", "school") and user.verified:
            visible_apps = list(
                db.scalars(
                    select(V13Application)
                    .where(
                        V13Application.scope_type == "operational",
                        V13Application.shared_with_employer.is_(True),
                    )
                    .order_by(V13Application.submitted_at.desc())
                )
            )
            can_moderate = True
        elif user.role == "admin":
            # Governance receives aggregated counts & moderation queue ONLY — no personal CV PII
            visible_apps = []
            can_moderate = True

    return {
        "mode": "operational",
        "session": None,
        "applications": [serialize_app(a) for a in visible_apps],
        "partnerJobs": [p.payload for p in posts if p.kind == "job"],
        "partnerCourses": [p.payload for p in posts if p.kind == "course"],
        "scamReports": [
            serialize_report(r)
            for r in reports
            if r.moderation_status == "approved"
        ],
        "pendingScamReports": (
            [serialize_report(r) for r in reports if r.moderation_status == "pending"]
            if can_moderate
            else []
        ),
        "summary": compute_counts(db, "operational", None),
    }


@router.post("/applications")
def create_application(
    form: ApplicationCreate,
    db: DB,
    user: Annotated[User | None, Depends(current)],
) -> dict:
    session_code: str | None = None
    owner_id: int | None = None
    if form.mode == "demo":
        sess = require_demo_session(db, form.session_code)
        session_code = sess.code
    else:
        if not user:
            raise HTTPException(
                401, "Chế độ vận hành yêu cầu đăng nhập tài khoản ứng viên."
            )
        ensure(user, "worker", "student", verified=False)
        owner_id = user.id

    # Idempotency check to prevent duplicate submissions on network retry
    idem = form.idempotency_key.strip() or None
    if idem:
        existing_q = select(V13Application).where(
            V13Application.scope_type == form.mode,
            V13Application.idempotency_key == idem,
        )
        if form.mode == "demo":
            existing_q = existing_q.where(V13Application.session_code == session_code)
        else:
            existing_q = existing_q.where(V13Application.owner_user_id == owner_id)
        existing = db.scalar(existing_q)
        if existing:
            return {"application": serialize_app(existing), "duplicate": True}

    stamp = now_iso()
    app_row = V13Application(
        id=f"app-{uuid4().hex[:12]}",
        scope_type=form.mode,
        session_code=session_code,
        owner_user_id=owner_id,
        idempotency_key=idem,
        job_id=form.job_id,
        job_title=form.job_title,
        company=form.company,
        applicant_name=form.applicant_name,
        phone=form.phone,
        area_id=form.area_id,
        experience_summary=form.experience_summary,
        skills_text=form.skills_text,
        shared_with_employer=form.shared_with_employer,
        status="submitted",
        status_history=[
            {
                "status": "submitted",
                "at": stamp,
                "actor_role": "resident",
                "note": "Ứng viên nộp hồ sơ",
            }
        ],
        submitted_at=stamp,
        updated_at=stamp,
    )
    db.add(app_row)
    audit(db, f"v13.app.submit:{form.mode}", user)
    db.commit()
    return {"application": serialize_app(app_row), "duplicate": False}


@router.patch("/applications/{app_id}/status")
def update_application_status(
    app_id: str,
    form: StatusUpdate,
    db: DB,
    user: Annotated[User | None, Depends(current)],
) -> dict:
    row = db.get(V13Application, app_id)
    if not row or row.scope_type != form.mode:
        raise HTTPException(404, "Không tìm thấy hồ sơ ứng tuyển.")

    if form.mode == "demo":
        sess = require_demo_session(db, form.session_code)
        if row.session_code != sess.code:
            raise HTTPException(403, "Hồ sơ thuộc phiên trải nghiệm khác.")
        actor_label = "partner-demo"
    else:
        if not user:
            raise HTTPException(401, "Vui lòng đăng nhập tài khoản doanh nghiệp.")
        ensure(user, "employer", "school", verified=True)
        if not row.shared_with_employer:
            raise HTTPException(
                403, "Ứng viên chưa cho phép chia sẻ hồ sơ với nhà tuyển dụng."
            )
        actor_label = user.role

    stamp = now_iso()
    history = list(row.status_history or [])
    history.append(
        {
            "status": form.status,
            "at": stamp,
            "actor_role": actor_label,
            "note": form.note or f"Cập nhật trạng thái: {form.status}",
        }
    )
    row.status = form.status
    row.status_history = history
    row.updated_at = stamp
    audit(db, f"v13.app.status:{form.status}", user)
    db.commit()
    return {"application": serialize_app(row)}


@router.post("/partner-posts")
def create_partner_post(
    form: PartnerPostCreate,
    db: DB,
    user: Annotated[User | None, Depends(current)],
) -> dict:
    session_code: str | None = None
    owner_id: int | None = None
    if form.mode == "demo":
        sess = require_demo_session(db, form.session_code)
        session_code = sess.code
    else:
        if not user:
            raise HTTPException(
                401, "Chế độ vận hành yêu cầu đăng nhập tài khoản doanh nghiệp/trường nghề."
            )
        ensure(user, "employer", "school", verified=True)
        owner_id = user.id

    text_parts = [
        str(form.payload.get("title", "")),
        str(form.payload.get("company", "")),
        str(form.payload.get("providerName", "")),
        str(form.payload.get("salaryText", "")),
        str(form.payload.get("description", "")),
        " ".join(str(x) for x in form.payload.get("requirements", []) or []),
    ]
    combined = " ".join(p for p in text_parts if p).strip()
    assessment = shield.check(combined)
    extra_hit = bool(EXTRA_SCAM_RE.search(combined)) and not re.search(
        r"(?:không|miễn|tuyệt đối không)\s+(?:thu|đóng|yêu cầu|đặt)\s+(?:phí|cọc)",
        combined,
        re.IGNORECASE,
    )
    if assessment["status"] == "risk" or assessment["risk_score"] >= 45 or extra_hit:
        raise HTTPException(
            422,
            "TerraWing Shield chặn xuất bản do phát hiện dấu hiệu thu phí, cọc suất, chạy suất hoặc liên hệ rủi ro cao.",
        )

    post_id = f"{form.kind}-{uuid4().hex[:10]}"
    payload = {
        **form.payload,
        "id": post_id,
        "partnerPosted": True,
        "verifiedByShield": True,
        "postedAt": now_iso()[:10],
    }
    row = V13PartnerPost(
        id=post_id,
        scope_type=form.mode,
        session_code=session_code,
        owner_user_id=owner_id,
        kind=form.kind,
        payload=payload,
        shield_score=int(assessment["risk_score"]),
        created_at=now_iso(),
    )
    db.add(row)
    audit(db, f"v13.partner.post:{form.kind}", user)
    db.commit()
    return {"post": payload, "shieldScore": row.shield_score}


@router.post("/scam-reports")
def submit_scam_report(form: ScamReportCreate, db: DB) -> dict:
    session_code: str | None = None
    if form.mode == "demo":
        sess = require_demo_session(db, form.session_code)
        session_code = sess.code

    redacted = redact_pii(form.excerpt)
    assessment = shield.check(form.excerpt)
    has_extra = bool(EXTRA_SCAM_RE.search(form.excerpt))
    score = max(int(assessment["risk_score"]), 65 if has_extra else 0)
    level = "high" if score >= 50 else "verify" if score >= 20 else "low"

    row = V13ScamReport(
        id=f"usr-{uuid4().hex[:10]}",
        scope_type=form.mode,
        session_code=session_code,
        source_channel=redact_pii(form.source_channel)[:120] or "Cộng đồng",
        excerpt_redacted=redacted,
        risk_level=level,
        score=min(100, score),
        moderation_status="pending",
        reported_at=now_iso(),
    )
    db.add(row)
    db.commit()
    return {"report": serialize_report(row)}


@router.patch("/scam-reports/{report_id}/moderate")
def moderate_scam_report(
    report_id: str,
    form: ModerateReport,
    db: DB,
    user: Annotated[User | None, Depends(current)],
) -> dict:
    row = db.get(V13ScamReport, report_id)
    if not row or row.scope_type != form.mode:
        raise HTTPException(404, "Không tìm thấy báo cáo cần kiểm duyệt.")

    if form.mode == "demo":
        sess = require_demo_session(db, form.session_code)
        if row.session_code != sess.code:
            raise HTTPException(403, "Báo cáo thuộc phiên trải nghiệm khác.")
    else:
        if not user:
            raise HTTPException(401, "Vui lòng đăng nhập để kiểm duyệt báo cáo.")
        ensure(user, "admin", "employer", "school", verified=True)

    row.moderation_status = form.decision
    audit(db, f"v13.scam.moderate:{form.decision}", user)
    db.commit()
    return {"report": serialize_report(row)}


@router.post("/enrollments")
def toggle_course_enrollment(
    form: CourseEnrollmentToggle,
    db: DB,
    user: Annotated[User | None, Depends(current)],
) -> dict:
    session_code: str | None = None
    owner_id: int | None = None
    if form.mode == "demo":
        sess = require_demo_session(db, form.session_code)
        session_code = sess.code
    else:
        if not user:
            raise HTTPException(
                401, "Chế độ vận hành yêu cầu đăng nhập tài khoản học viên/người dân."
            )
        ensure(user, "worker", "student", verified=False)
        owner_id = user.id

    existing_q = select(V13CourseEnrollment).where(
        V13CourseEnrollment.scope_type == form.mode,
        V13CourseEnrollment.course_id == form.course_id,
    )
    if form.mode == "demo":
        existing_q = existing_q.where(
            V13CourseEnrollment.session_code == session_code
        )
    else:
        existing_q = existing_q.where(
            V13CourseEnrollment.owner_user_id == owner_id
        )
    existing = db.scalar(existing_q)

    if not form.enrolled:
        if existing:
            db.delete(existing)
            db.commit()
        return {"enrolled": False, "summary": compute_counts(db, form.mode, session_code)}

    if not existing:
        row = V13CourseEnrollment(
            id=f"enr-{uuid4().hex[:10]}",
            scope_type=form.mode,
            session_code=session_code,
            owner_user_id=owner_id,
            course_id=form.course_id,
            course_title=form.course_title,
            career_id=form.career_id,
            missing_skills=[s[:40] for s in (form.missing_skills or [])[:8]],
            created_at=now_iso(),
        )
        db.add(row)
        audit(db, f"v13.course.enroll:{form.mode}", user)
        db.commit()
    return {"enrolled": True, "summary": compute_counts(db, form.mode, session_code)}


@router.get("/governance/summary")
def governance_summary(
    db: DB,
    session: str = Query(""),
) -> dict:
    demo_counts = None
    code = normalize_code(session)
    if code:
        sess = db.get(DemoSession, code)
        if sess and sess.expires_at > int(time.time()):
            demo_counts = compute_counts(db, "demo", sess.code)
    return {
        "observedOperational": compute_counts(db, "operational", None),
        "demoSession": demo_counts,
        "policyReference": {
            "decisionCode": "QĐ 366/QĐ-UBND (07/02/2025)",
            "authority": "Sở Nội vụ tỉnh Đồng Nai (hợp nhất Sở LĐ-TB&XH từ 01/03/2025) phối hợp Sở GD&ĐT",
            "targetWorkers": 4800,
            "budgetBillionVnd": 121,
        },
    }
