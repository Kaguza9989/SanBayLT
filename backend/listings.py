"""Verified organizations can maintain only their own records."""

import json
from datetime import date, datetime, timedelta, timezone
from uuid import uuid4

from fastapi import APIRouter, HTTPException
from sqlalchemy import or_, select, update
from sqlalchemy.orm import Session, load_only

from .auth import DB, Account, ensure, public, seed_accounts
from .contracts import Course, Job, Organization, TrainingOrder
from .db import BASE, DEMO, Event, Listing, User, audit
from .intelligence import EDUCATION

router = APIRouter()
CATALOG = json.loads((BASE / "catalog.json").read_text(encoding="utf8"))
AREAS = {a["name"]: a for a in CATALOG["areas"]}
ROLE = {"job": "employer", "request": "employer", "course": "school"}


def today() -> str:
    return datetime.now(timezone(timedelta(hours=7))).date().isoformat()


def serialize(
    record: Listing, org: User, db: Session, schools: dict[int, str] | None = None
) -> dict:
    data = {
        **record.payload,
        "id": record.id,
        "created": record.created,
        "simulated": DEMO or org.demo,
        "source": f"{org.name} · {'Mô phỏng' if DEMO or org.demo else 'Tự khai'}",
        "verified": False,
        "organization_verified": org.verified,
    }
    data["provider" if record.kind == "course" else "company"] = org.name
    if record.kind == "request":
        school = ""
        if record.accepted_by:
            school = (
                schools.get(record.accepted_by, "")
                if schools is not None
                else db.scalar(select(User.name).where(User.id == record.accepted_by))
            )
        data.update(
            status="accepted" if record.accepted_by else "pending",
            school=school or "",
        )
    else:
        location = AREAS[data["area"]]
        data.update(lat=location["lat"], lng=location["lng"])
    return data


def published(db: Session, viewer: User | None = None) -> list[tuple[Listing, User]]:
    query = (
        select(Listing, User)
        .join(User, User.id == Listing.owner)
        .where(User.verified.is_(True))
        .options(load_only(User.id, User.name, User.verified, User.demo))
    )
    if viewer is None:
        query = query.where(Listing.kind.in_(("job", "course")))
    elif viewer.role in ("school", "admin") and viewer.verified:
        query = query.where(or_(Listing.owner == viewer.id, Listing.kind == "request"))
    else:
        query = query.where(Listing.owner == viewer.id)
    if not DEMO:
        query = query.where(User.demo.is_(False))
    return list(db.execute(query.order_by(Listing.created, Listing.id)).tuples())


def catalog(db: Session, demo: bool = False) -> dict:
    data = {
        k: CATALOG[k] for k in ("areas", "sectors", "places", "skills", "certificates")
    }
    data.update(
        jobs=list(CATALOG["jobs"]) if DEMO or demo else [],
        courses=list(CATALOG["courses"]) if DEMO or demo else [],
        simulated=DEMO or demo,
    )
    if not demo:
        current_day = today()
        for record, org in published(db):
            if record.kind == "job":
                if (
                    record.payload["deadline"] >= current_day
                    and record.payload["hired"] < record.payload["demand"]
                ):
                    data["jobs"].append(serialize(record, org, db))
            elif record.kind == "course":
                data["courses"].append(serialize(record, org, db))
    return data


@router.get("/catalog")
def get_catalog(db: DB, demo: bool = False) -> dict:
    return catalog(db, demo)


@router.get("/jobs")
def jobs(db: DB, demo: bool = False) -> list:
    return catalog(db, demo)["jobs"]


@router.get("/workspace")
def workspace(db: DB, user: Account) -> dict:
    ensure(user, "school", "employer", "admin", verified=False)
    result = {
        "jobs": [],
        "courses": [],
        "requests": [],
        "organizations": [],
        "details": user.profile.get("organization"),
    }
    if user.role == "admin":
        orgs = (
            select(User).where(User.role.in_(["school", "employer"])).order_by(User.id)
        )
        result["organizations"] = [
            {
                "id": o.id,
                "name": o.name,
                "role": o.role,
                "verified": o.verified,
                "demo": o.demo,
                "details": o.profile.get("organization"),
            }
            for o in db.scalars(orgs)
            if DEMO or not o.demo
        ]
    records = published(db, user)
    ids = {r.accepted_by for r, _ in records if r.accepted_by}
    schools = (
        dict(
            db.execute(select(User.id, User.name).where(User.id.in_(ids)))
            .tuples()
            .all()
        )
        if ids
        else {}
    )
    for record, org in records:
        item = serialize(record, org, db, schools)
        if record.kind == "request":
            item["accepted_by_me"] = record.accepted_by == user.id
        result[record.kind + "s"].append(item)
    return result


@router.put("/organization")
def organization(form: Organization, db: DB, user: Account) -> dict:
    ensure(user, "employer", "school", verified=False)
    db.refresh(user, with_for_update=True)
    if form.area not in AREAS:
        raise HTTPException(422, "Chọn địa phương có trong danh mục.")
    details = form.model_dump()
    if user.profile.get("organization") != details:
        user.profile = {"organization": details}
        user.verified = False
        audit(db, "organization.submit", user)
        db.commit()
    return public(user)


def store(
    db: Session,
    org: User,
    kind: str,
    form: Job | Course | TrainingOrder,
    key: str | None = None,
) -> dict:
    ensure(org, ROLE[kind])
    if isinstance(form, (Job, Course)) and form.area not in AREAS:
        raise HTTPException(422, "Chọn địa phương có trong danh mục.")
    if isinstance(form, Job):
        try:
            if date.fromisoformat(form.deadline).isoformat() != form.deadline:
                raise ValueError
        except ValueError:
            raise HTTPException(
                422, "Ngày hết hạn phải có định dạng YYYY-MM-DD."
            ) from None
        if form.deadline < today() and not key:
            raise HTTPException(422, "Không thể đăng mới một tin đã hết hạn.")
        if form.sector not in CATALOG["sectors"]:
            raise HTTPException(422, "Chọn ngành có trong danh mục.")
        if form.education not in EDUCATION:
            raise HTTPException(422, "Chọn học vấn có trong danh mục.")
    if key:
        record = owned(db, org, key, kind)
    else:
        record = Listing(id=str(uuid4()), owner=org.id, kind=kind, created=today())
        db.add(record)
    record.payload = form.model_dump()
    audit(db, kind + (".edit" if key else ".create"), org)
    db.flush()
    result = serialize(record, org, db)
    db.commit()
    return result


def owned(db: Session, org: User, key: str, kind: str) -> Listing:
    ensure(org, ROLE[kind])
    record = db.get(Listing, key, with_for_update=True)
    if not record or record.owner != org.id or record.kind != kind:
        raise HTTPException(404, "Không tìm thấy bản ghi thuộc tổ chức của bạn.")
    if record.accepted_by:
        raise HTTPException(409, "Nhà trường đã tiếp nhận đơn này.")
    return record


def remove(db: Session, org: User, key: str, kind: str) -> dict:
    db.delete(owned(db, org, key, kind))
    audit(db, kind + ".delete", org)
    db.commit()
    return {"ok": True}


@router.post("/jobs")
def add_job(form: Job, db: DB, user: Account) -> dict:
    return store(db, user, "job", form)


@router.put("/jobs/{key}")
def edit_job(key: str, form: Job, db: DB, user: Account) -> dict:
    return store(db, user, "job", form, key)


@router.delete("/jobs/{key}")
def delete_job(key: str, db: DB, user: Account) -> dict:
    return remove(db, user, key, "job")


@router.post("/courses")
def add_course(form: Course, db: DB, user: Account) -> dict:
    return store(db, user, "course", form)


@router.put("/courses/{key}")
def edit_course(key: str, form: Course, db: DB, user: Account) -> dict:
    return store(db, user, "course", form, key)


@router.delete("/courses/{key}")
def delete_course(key: str, db: DB, user: Account) -> dict:
    return remove(db, user, key, "course")


@router.post("/requests")
def request_training(form: TrainingOrder, db: DB, user: Account) -> dict:
    return store(db, user, "request", form)


@router.put("/requests/{key}")
def edit_request(key: str, form: TrainingOrder, db: DB, user: Account) -> dict:
    return store(db, user, "request", form, key)


@router.delete("/requests/{key}")
def delete_request(key: str, db: DB, user: Account) -> dict:
    return remove(db, user, key, "request")


@router.post("/requests/{key}/accept")
def accept_training(key: str, db: DB, user: Account) -> dict:
    ensure(user, "school")
    allowed = select(User.id).where(User.verified.is_(True), User.role == "employer")
    if not DEMO:
        allowed = allowed.where(User.demo.is_(False))
    result = db.execute(
        update(Listing)
        .where(
            Listing.id == key,
            Listing.kind == "request",
            Listing.accepted_by.is_(None),
            Listing.owner.in_(allowed),
        )
        .values(accepted_by=user.id)
    )
    if not result.rowcount:
        raise HTTPException(409, "Đơn đã được nhận hoặc không còn khả dụng.")
    record = db.get(Listing, key)
    audit(db, "request.accept", user)
    db.commit()
    return serialize(record, db.get(User, record.owner), db)


def seed(db: Session) -> None:
    if not DEMO:
        return
    users = seed_accounts(db)
    if not db.scalar(select(Event).where(Event.action == "seed")):
        job = CATALOG["jobs"][0]
        course = CATALOG["courses"][1]
        demo_job = Job(
            **{k: v for k, v in job.items() if k in Job.model_fields}
            | {
                "title": "Thực tập sinh điều phối kho",
                "demand": 12,
                "hired": 2,
                "internship": True,
                "deadline": (
                    date.fromisoformat(today()) + timedelta(days=60)
                ).isoformat(),
            }
        )
        demo_course = Course(
            **{k: v for k, v in course.items() if k in Course.model_fields}
            | {
                "title": "Thực hành kiểm kê kho",
                "major": "Logistics",
                "enrolled": 21,
                "graduates": 17,
                "employed": 8,
            }
        )
        order = TrainingOrder(
            title="Bồi dưỡng quản lý kho", skills=job["required"], demand=15
        )
        for kind, form in [
            ("job", demo_job),
            ("course", demo_course),
            ("request", order),
        ]:
            db.add(
                Listing(
                    id=str(uuid4()),
                    owner=users[ROLE[kind]].id,
                    kind=kind,
                    payload=form.model_dump(),
                    created=today(),
                )
            )
        audit(db, "seed")
    db.commit()
