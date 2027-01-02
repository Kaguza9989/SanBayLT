import os
import re
import secrets
import time
from collections import Counter, deque
from datetime import UTC, datetime
from time import monotonic
from typing import Annotated, Literal
from uuid import uuid4

from fastapi import FastAPI, HTTPException, Query, Request, Response
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field, StringConstraints

from backend import shield
from backend.contracts import Content, MatchInput
from backend.intelligence import CATALOG, extract, infer, match
from backend.optimization import SimulationRequest, simulate
from backend.shiftway import Scenario, compare

os.environ["AEROLINK_LSA"] = "1"
app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
app.include_router(shield.router, prefix="/api")


PUBLIC_VERSION = "local"

DEMO_TTL_SECONDS = 4 * 60 * 60
SESSION_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
PHONE_RE = re.compile(r"(?<!\d)(?:\+?84|0)(?:[\s.\-]?\d){8,10}(?!\d)")
EMAIL_RE = re.compile(r"[\w.+-]{1,64}@[\w-]+(?:\.[\w-]+)+")
ID_RE = re.compile(r"\b\d{9,12}\b")
EXTRA_SCAM_RE = re.compile(
    r"(?:chạy suất|bao đậu|suất nội bộ|telegram|t\.me/|nhóm kín|làm nhiệm vụ|"
    r"việc nhẹ lương cao|phí đồng phục|đặt cọc|cọc suất)",
    re.IGNORECASE,
)

# Ephemeral public demo session store (isolated per 6-char code, max 64 warm sessions)
SESSIONS: dict[str, dict] = {}


def now_iso() -> str:
    return datetime.now(UTC).strftime("%Y-%m-%d %H:%M")


def redact_pii(text: str) -> str:
    cleaned = PHONE_RE.sub("[đã ẩn SĐT]", text)
    cleaned = EMAIL_RE.sub("[đã ẩn email]", cleaned)
    cleaned = ID_RE.sub("[đã ẩn số định danh]", cleaned)
    return cleaned.strip()[:500]


def norm_code(raw: str | None) -> str:
    return re.sub(r"[^A-Z0-9]", "", (raw or "").upper())[:12]


def seed_session(code: str) -> dict:
    stamp = now_iso()
    return {
        "code": code,
        "expiresAt": int(time.time()) + DEMO_TTL_SECONDS,
        "createdAt": stamp,
        "applications": [
            {
                "id": f"demo-{code}-1",
                "scopeType": "demo",
                "sessionCode": code,
                "jobId": "job-forklift-locan",
                "jobTitle": "Nhân viên Kho & Vận hành xe nâng (Mẫu minh họa)",
                "company": "Đơn vị Kho vận Vệ tinh Long Thành (Mẫu)",
                "applicantName": "Lê Hoàng Nam (Hồ sơ mẫu)",
                "phone": "0912 000 001 (Mẫu)",
                "areaId": "loc-an-binh-son",
                "experienceSummary": "Hồ sơ mẫu: 4 năm phụ kho đóng gói và vận chuyển nông sản, đang tìm khóa sơ cấp xe nâng.",
                "skillsText": "Kho bãi & kiểm hàng, Lái xe tải nhỏ, Phối hợp nhóm",
                "sharedWithEmployer": True,
                "status": "viewed",
                "statusHistory": [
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
                "submittedAt": stamp,
                "updatedAt": stamp,
                "isDemoSample": True,
            },
            {
                "id": f"demo-{code}-2",
                "scopeType": "demo",
                "sessionCode": code,
                "jobId": "job-landscape-lt",
                "jobTitle": "Kỹ thuật viên Cảnh quan & Cây xanh Đô thị sân bay (Mẫu)",
                "company": "Đơn vị Quản lý Cảnh quan Long Thành (Mẫu)",
                "applicantName": "Trần Thị Bích Ngọc (Hồ sơ mẫu)",
                "phone": "0918 000 002 (Mẫu)",
                "areaId": "long-thanh",
                "experienceSummary": "Hồ sơ mẫu: 6 năm chăm sóc vườn cây ăn trái, quen máy cắt tỉa và hệ thống tưới.",
                "skillsText": "Làm vườn & cảnh quan, Vận hành máy móc nhẹ",
                "sharedWithEmployer": True,
                "status": "submitted",
                "statusHistory": [
                    {
                        "status": "submitted",
                        "at": stamp,
                        "actor_role": "resident",
                        "note": "Ứng viên mẫu nộp hồ sơ",
                    }
                ],
                "submittedAt": stamp,
                "updatedAt": stamp,
                "isDemoSample": True,
            },
        ],
        "partnerJobs": [],
        "partnerCourses": [],
        "scamReports": [
            {
                "id": f"rep-{code}-1",
                "sourceChannel": "Nhóm mạng xã hội (Cảnh báo mẫu đã kiểm duyệt)",
                "excerpt": "Cảnh báo mẫu: Quảng cáo 'chạy suất sân bay' lương 28 triệu không cần kinh nghiệm, đòi cọc giữ chỗ 1,5 triệu và gửi mã OTP qua Telegram.",
                "riskLevel": "high",
                "score": 95,
                "moderationStatus": "approved",
                "reportedAt": stamp,
                "isIllustrative": True,
            }
        ],
        "enrollments": [
            {
                "courseId": "vcmi-forklift",
                "careerId": "forklift_logistics",
                "missingSkills": ["warehouse", "basic_it"],
            },
            {
                "courseId": "dvvl-landscape",
                "careerId": "aerotropolis_landscape",
                "missingSkills": ["machinery", "teamwork"],
            },
        ],
        "idempotency": {},
    }


def get_or_create_demo(code: str) -> dict:
    now = int(time.time())
    for k in [k for k, v in SESSIONS.items() if v["expiresAt"] <= now]:
        SESSIONS.pop(k, None)
    if len(SESSIONS) > 64:
        oldest = min(SESSIONS.items(), key=lambda kv: kv[1]["expiresAt"])[0]
        SESSIONS.pop(oldest, None)
    c = norm_code(code)
    if not c:
        raise HTTPException(422, "Thiếu mã phiên trải nghiệm.")
    if c not in SESSIONS:
        SESSIONS[c] = seed_session(c)
    return SESSIONS[c]


def summarize(sess: dict | None) -> dict:
    if not sess:
        return {
            "applicationsTotal": 0,
            "submitted": 0,
            "viewed": 0,
            "interview": 0,
            "accepted": 0,
            "partnerJobs": 0,
            "partnerCourses": 0,
            "enrollmentsTotal": 0,
            "enrollmentsByCourse": {},
            "careerInterestCounts": {},
            "topMissingSkills": [],
            "approvedScamReports": 0,
            "pendingScamReports": 0,
        }
    apps = sess["applications"]
    enrs = sess["enrollments"]
    reps = sess["scamReports"]
    course_cnt = Counter(e["courseId"] for e in enrs)
    career_cnt = Counter(e["careerId"] for e in enrs)
    for app_item in apps:
        jid = app_item.get("jobId", "")
        if "forklift" in jid:
            career_cnt["forklift_logistics"] += 1
        elif "landscape" in jid:
            career_cnt["aerotropolis_landscape"] += 1
        else:
            career_cnt["ground_handling"] += 1
    miss_cnt: Counter[str] = Counter()
    for e in enrs:
        for sk in e.get("missingSkills", []):
            miss_cnt[sk] += 1
    return {
        "applicationsTotal": len(apps),
        "submitted": sum(1 for a in apps if a["status"] == "submitted"),
        "viewed": sum(1 for a in apps if a["status"] == "viewed"),
        "interview": sum(1 for a in apps if a["status"] == "interview"),
        "accepted": sum(1 for a in apps if a["status"] == "accepted"),
        "partnerJobs": len(sess["partnerJobs"]),
        "partnerCourses": len(sess["partnerCourses"]),
        "enrollmentsTotal": len(enrs),
        "enrollmentsByCourse": dict(course_cnt),
        "careerInterestCounts": dict(career_cnt),
        "topMissingSkills": [
            {"skillId": sk, "count": cnt} for sk, cnt in miss_cnt.most_common(6)
        ],
        "approvedScamReports": sum(
            1 for r in reps if r["moderationStatus"] == "approved"
        ),
        "pendingScamReports": sum(
            1 for r in reps if r["moderationStatus"] == "pending"
        ),
    }


class AppCreate(BaseModel):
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


class StatusPatch(BaseModel):
    mode: Literal["demo", "operational"] = "demo"
    session_code: Annotated[str, StringConstraints(max_length=12)] = ""
    status: Literal["submitted", "viewed", "interview", "accepted"]
    note: Annotated[str, StringConstraints(max_length=240)] = ""


class PostCreate(BaseModel):
    mode: Literal["demo", "operational"] = "demo"
    session_code: Annotated[str, StringConstraints(max_length=12)] = ""
    kind: Literal["job", "course"]
    payload: dict


class ReportCreate(BaseModel):
    mode: Literal["demo", "operational"] = "demo"
    session_code: Annotated[str, StringConstraints(max_length=12)] = ""
    source_channel: Annotated[str, StringConstraints(min_length=1, max_length=120)]
    excerpt: Annotated[str, StringConstraints(min_length=5, max_length=1000)]


class ReportModerate(BaseModel):
    mode: Literal["demo", "operational"] = "demo"
    session_code: Annotated[str, StringConstraints(max_length=12)] = ""
    decision: Literal["approved", "rejected"]


class EnrollToggle(BaseModel):
    mode: Literal["demo", "operational"] = "demo"
    session_code: Annotated[str, StringConstraints(max_length=12)] = ""
    course_id: Annotated[str, StringConstraints(min_length=1, max_length=64)]
    course_title: Annotated[str, StringConstraints(min_length=1, max_length=200)]
    career_id: Annotated[str, StringConstraints(min_length=1, max_length=64)]
    missing_skills: list[str] = Field(default_factory=list)
    enrolled: bool = True


@app.get("/api/health")
def health(response: Response):
    response.headers["X-TerraWing-Release"] = PUBLIC_VERSION
    return {"ok": True}


@app.get("/api/me")
def me():
    return None


@app.post("/api/login")
def login_sandbox():
    raise HTTPException(
        403,
        "Bản công khai trên Vercel chạy Chế độ Trải nghiệm mẫu (không lưu dữ liệu cá nhân). Chế độ Vận hành đăng nhập tài khoản chạy trên bản PostgreSQL cục bộ.",
    )


@app.post("/api/logout")
def logout_sandbox():
    return {"ok": True}


@app.get("/api/catalog")
def catalog():
    return CATALOG


@app.get("/api/jobs")
def jobs():
    return CATALOG["jobs"]


@app.post("/api/infer")
def detect(form: Content):
    return {"skills": extract(form.text), "inferred": infer(form.text)}


@app.post("/api/match")
@app.post("/api/demo/match")
def rank(form: MatchInput):
    return match(
        form.profile.model_dump(),
        CATALOG["jobs"],
        CATALOG["courses"],
        form.target,
        form.mode,
        rejected=form.rejected,
    )


@app.post("/api/demo/shield")
def inspect_sample(form: shield.ShieldInput):
    return shield.assess(form, sample_only=True)


@app.post("/api/simulate")
def simulation(form: SimulationRequest):
    return simulate(form)


@app.post("/api/shiftway")
def transition(form: Scenario):
    return compare(form)


@app.post("/api/v13/demo-sessions")
def v13_create_session():
    code = "TW" + "".join(secrets.choice(SESSION_ALPHABET) for _ in range(4))
    sess = seed_session(code)
    SESSIONS[code] = sess
    return {
        "code": code,
        "expiresAt": sess["expiresAt"],
        "createdAt": sess["createdAt"],
        "joinPath": f"/jobs?session={code}",
    }


@app.get("/api/v13/demo-sessions/{code}")
def v13_get_session(code: str):
    sess = get_or_create_demo(code)
    return {
        "code": sess["code"],
        "expiresAt": sess["expiresAt"],
        "createdAt": sess["createdAt"],
        "joinPath": f"/jobs?session={sess['code']}",
    }


@app.post("/api/v13/demo-sessions/{code}/reset")
def v13_reset_session(code: str):
    c = norm_code(code)
    if not c:
        raise HTTPException(422, "Thiếu mã phiên.")
    SESSIONS[c] = seed_session(c)
    return {"ok": True, "code": c}


@app.get("/api/v13/state")
def v13_state(
    mode: Literal["demo", "operational"] = Query("demo"),
    session: str = Query(""),
):
    if mode == "operational":
        return {
            "mode": "operational",
            "session": None,
            "applications": [],
            "partnerJobs": [],
            "partnerCourses": [],
            "scamReports": [],
            "pendingScamReports": [],
            "summary": summarize(None),
        }
    sess = get_or_create_demo(session)
    return {
        "mode": "demo",
        "session": {
            "code": sess["code"],
            "expiresAt": sess["expiresAt"],
            "createdAt": sess["createdAt"],
        },
        "applications": sess["applications"],
        "partnerJobs": sess["partnerJobs"],
        "partnerCourses": sess["partnerCourses"],
        "scamReports": [
            r for r in sess["scamReports"] if r["moderationStatus"] == "approved"
        ],
        "pendingScamReports": [
            r for r in sess["scamReports"] if r["moderationStatus"] == "pending"
        ],
        "summary": summarize(sess),
    }


@app.post("/api/v13/applications")
def v13_create_app(form: AppCreate):
    if form.mode != "demo":
        raise HTTPException(401, "Chế độ vận hành yêu cầu đăng nhập.")
    sess = get_or_create_demo(form.session_code)
    idem = form.idempotency_key.strip()
    if idem and idem in sess["idempotency"]:
        return {"application": sess["idempotency"][idem], "duplicate": True}
    stamp = now_iso()
    item = {
        "id": f"app-{uuid4().hex[:12]}",
        "scopeType": "demo",
        "sessionCode": sess["code"],
        "jobId": form.job_id,
        "jobTitle": form.job_title,
        "company": form.company,
        "applicantName": form.applicant_name,
        "phone": form.phone,
        "areaId": form.area_id,
        "experienceSummary": form.experience_summary,
        "skillsText": form.skills_text,
        "sharedWithEmployer": form.shared_with_employer,
        "status": "submitted",
        "statusHistory": [
            {
                "status": "submitted",
                "at": stamp,
                "actor_role": "resident",
                "note": "Ứng viên nộp hồ sơ",
            }
        ],
        "submittedAt": stamp,
        "updatedAt": stamp,
        "isDemoSample": False,
    }
    sess["applications"].insert(0, item)
    if idem:
        sess["idempotency"][idem] = item
    return {"application": item, "duplicate": False}


@app.patch("/api/v13/applications/{app_id}/status")
def v13_patch_status(app_id: str, form: StatusPatch):
    if form.mode != "demo":
        raise HTTPException(401, "Chế độ vận hành yêu cầu đăng nhập.")
    sess = get_or_create_demo(form.session_code)
    for app_item in sess["applications"]:
        if app_item["id"] == app_id:
            stamp = now_iso()
            app_item["status"] = form.status
            app_item["updatedAt"] = stamp
            app_item["statusHistory"].append(
                {
                    "status": form.status,
                    "at": stamp,
                    "actor_role": "partner-demo",
                    "note": form.note or f"Cập nhật trạng thái: {form.status}",
                }
            )
            return {"application": app_item}
    raise HTTPException(404, "Không tìm thấy hồ sơ ứng tuyển.")


@app.post("/api/v13/partner-posts")
def v13_create_post(form: PostCreate):
    if form.mode != "demo":
        raise HTTPException(401, "Chế độ vận hành yêu cầu đăng nhập.")
    sess = get_or_create_demo(form.session_code)
    combined = " ".join(
        str(form.payload.get(k, ""))
        for k in ("title", "company", "providerName", "salaryText", "description")
    )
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
    post = {
        **form.payload,
        "id": f"{form.kind}-{uuid4().hex[:10]}",
        "partnerPosted": True,
        "verifiedByShield": True,
        "postedAt": now_iso()[:10],
    }
    if form.kind == "job":
        sess["partnerJobs"].insert(0, post)
    else:
        sess["partnerCourses"].insert(0, post)
    return {"post": post, "shieldScore": int(assessment["risk_score"])}


@app.post("/api/v13/scam-reports")
def v13_add_report(form: ReportCreate):
    sess = get_or_create_demo(form.session_code)
    assessment = shield.check(form.excerpt)
    score = max(
        int(assessment["risk_score"]),
        65 if EXTRA_SCAM_RE.search(form.excerpt) else 0,
    )
    item = {
        "id": f"usr-{uuid4().hex[:10]}",
        "sourceChannel": redact_pii(form.source_channel)[:120] or "Cộng đồng",
        "excerpt": redact_pii(form.excerpt),
        "riskLevel": "high" if score >= 50 else "verify" if score >= 20 else "low",
        "score": min(100, score),
        "moderationStatus": "pending",
        "reportedAt": now_iso(),
        "isIllustrative": False,
    }
    sess["scamReports"].insert(0, item)
    return {"report": item}


@app.patch("/api/v13/scam-reports/{report_id}/moderate")
def v13_moderate(report_id: str, form: ReportModerate):
    if form.mode != "demo":
        raise HTTPException(401, "Yêu cầu đăng nhập.")
    sess = get_or_create_demo(form.session_code)
    for rep in sess["scamReports"]:
        if rep["id"] == report_id:
            rep["moderationStatus"] = form.decision
            return {"report": rep}
    raise HTTPException(404, "Không tìm thấy báo cáo.")


@app.post("/api/v13/enrollments")
def v13_toggle_enrollment(form: EnrollToggle):
    if form.mode != "demo":
        raise HTTPException(401, "Chế độ vận hành yêu cầu đăng nhập.")
    sess = get_or_create_demo(form.session_code)
    sess["enrollments"] = [
        e for e in sess["enrollments"] if e["courseId"] != form.course_id
    ]
    if form.enrolled:
        sess["enrollments"].append(
            {
                "courseId": form.course_id,
                "careerId": form.career_id,
                "missingSkills": [s[:40] for s in form.missing_skills[:8]],
            }
        )
    return {"enrolled": form.enrolled, "summary": summarize(sess)}


@app.get("/api/v13/governance/summary")
def v13_gov_summary(session: str = Query("")):
    c = norm_code(session)
    demo_sum = summarize(SESSIONS.get(c)) if c and c in SESSIONS else None
    return {
        "observedOperational": summarize(None),
        "demoSession": demo_sum,
        "policyReference": {
            "decisionCode": "QĐ 366/QĐ-UBND (07/02/2025)",
            "authority": "Sở Nội vụ tỉnh Đồng Nai (hợp nhất Sở LĐ-TB&XH từ 01/03/2025) phối hợp Sở GD&ĐT",
            "targetWorkers": 4800,
            "budgetBillionVnd": 121,
        },
    }


# Sandbox has no cookies, operational DB or uploads. Limit per instance.
recent = deque()


def allowed_origin(origin: str) -> bool:
    target = os.getenv("VERCEL_ENV")
    allowed = os.getenv("AEROLINK_ORIGINS", "").split(",")
    if origin in allowed:
        return True
    if target == "preview":
        return bool(
            re.fullmatch(
                r"https://aerolink-dntu-[a-z0-9]{9}-kaguza\.vercel\.app", origin
            )
        )
    return not target and origin in ("http://localhost:3100", "http://127.0.0.1:3100")


@app.exception_handler(RequestValidationError)
async def invalid(request, exc):
    return JSONResponse(
        headers={"Cache-Control": "no-store", "X-Content-Type-Options": "nosniff"},
        content={"detail": "Dữ liệu không hợp lệ."},
        status_code=422,
    )


@app.middleware("http")
async def public_guard(request: Request, call_next):
    if request.method in ("POST", "PATCH"):
        origin = request.headers.get("origin")
        if (origin and not allowed_origin(origin)) or request.headers.get(
            "sec-fetch-site"
        ) == "cross-site":
            return JSONResponse(
                headers={
                    "Cache-Control": "no-store",
                    "X-Content-Type-Options": "nosniff",
                },
                content={"detail": "Nguồn không hợp lệ."},
                status_code=403,
            )
        if request.headers.get("content-type", "").split(";")[0] != "application/json":
            return JSONResponse(
                headers={
                    "Cache-Control": "no-store",
                    "X-Content-Type-Options": "nosniff",
                },
                content={"detail": "Chỉ hỗ trợ JSON."},
                status_code=415,
            )
        length = request.headers.get("content-length", "")
        if (
            not length.isascii()
            or not length.isdecimal()
            or len(length) > 6
            or int(length) > 262144
            or request.headers.get("transfer-encoding")
        ):
            return JSONResponse(
                headers={
                    "Cache-Control": "no-store",
                    "X-Content-Type-Options": "nosniff",
                },
                content={"detail": "Quá giới hạn."},
                status_code=413,
            )
        now = monotonic()
        while recent and recent[0] < now - 60:
            recent.popleft()
        if len(recent) >= 180:
            return JSONResponse(
                headers={
                    "Cache-Control": "no-store",
                    "X-Content-Type-Options": "nosniff",
                },
                content={"detail": "Thử lại sau một phút."},
                status_code=429,
            )
        recent.append(now)
    response = await call_next(request)
    response.headers["cache-control"] = "no-store"
    response.headers["x-content-type-options"] = "nosniff"
    return response
