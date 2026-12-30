"""Same-origin, server-side sessions and authorization. Never serialize ORM users."""

import hashlib
import os
import secrets
import time
from typing import Annotated

from argon2 import PasswordHasher
from argon2.exceptions import VerificationError
from argon2.low_level import Type
from fastapi import APIRouter, Depends, HTTPException, Request, Response
from sqlalchemy import delete, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from .contracts import Approval, Login, Profile, Registration
from .db import DEMO, Token, User, audit, database

router = APIRouter()
DB = Annotated[Session, Depends(database)]
COOKIE = "aerolink_session"
EXPIRY = 8 * 60 * 60
SECURE = os.getenv("AEROLINK_SECURE", "0" if DEMO else "1") == "1"
HASH = PasswordHasher(type=Type.ID)
DUMMY = HASH.hash(secrets.token_urlsafe())


def token_hash(request: Request) -> str:
    return hashlib.sha256(request.cookies.get(COOKIE, "").encode()).hexdigest()


def current(request: Request, db: DB) -> User | None:
    if not request.cookies.get(COOKIE):
        return None
    token = db.get(Token, token_hash(request))
    if token and token.expires > time.time():
        user = db.get(User, token.owner)
        return user if user and (DEMO or not user.demo) else None
    return None


def require(user: Annotated[User | None, Depends(current)]) -> User:
    if not user:
        raise HTTPException(401, "Vui lòng đăng nhập.")
    return user


Account = Annotated[User, Depends(require)]


def ensure(user: User, *roles: str, verified: bool = True) -> None:
    if user.role not in roles or (verified and not user.verified):
        raise HTTPException(403, "Bạn không có quyền hoặc tổ chức chưa được xác minh.")


def public(user: User) -> dict:
    return {
        "id": user.id,
        "name": user.name,
        "role": user.role,
        "verified": user.verified,
        "email": user.email,
        "profile": Profile(**user.profile).model_dump()
        if user.role in ("worker", "student")
        else Profile().model_dump(),
    }


def sign_in(db: Session, user: User, request: Request, response: Response) -> dict:
    secret = secrets.token_urlsafe(32)
    now = int(time.time())
    db.execute(
        delete(Token).where(
            (Token.expires <= now) | (Token.digest == token_hash(request))
        )
    )
    db.add(
        Token(
            owner=user.id,
            digest=hashlib.sha256(secret.encode()).hexdigest(),
            expires=now + EXPIRY,
        )
    )
    audit(db, "auth.login", user)
    db.commit()
    response.set_cookie(
        COOKIE,
        secret,
        max_age=EXPIRY,
        httponly=True,
        secure=SECURE,
        samesite="strict",
        path="/",
    )
    return public(user)


@router.get("/me")
def me(user: Annotated[User | None, Depends(current)]) -> dict | None:
    return public(user) if user else None


@router.get("/session-options")
def session_options() -> dict:
    return {"sample_accounts": DEMO}


@router.post("/register")
def register(form: Registration, db: DB, request: Request, response: Response) -> dict:
    email = form.email.casefold()
    if len(email) > 254 or email.endswith("@aerolink.test"):
        raise HTTPException(
            422, "Địa chỉ email không hợp lệ hoặc chỉ dành cho tài khoản mẫu."
        )
    user = User(
        email=email,
        name=form.name,
        password_hash=HASH.hash(form.password),
        role=form.role,
        verified=form.role in ("worker", "student"),
    )
    db.add(user)
    try:
        db.flush()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            409, "Không thể tạo tài khoản với địa chỉ email này."
        ) from None
    audit(db, "auth.register", user)
    return sign_in(db, user, request, response)


@router.post("/login")
def login(form: Login, db: DB, request: Request, response: Response) -> dict:
    user = db.scalar(select(User).where(User.email == form.email.casefold()))
    try:
        valid = HASH.verify(user.password_hash if user else DUMMY, form.password)
    except VerificationError:
        valid = False
    if not valid or not user or (user.demo and not DEMO):
        audit(db, "auth.invalid")
        db.commit()
        raise HTTPException(401, "Email hoặc mật khẩu không đúng.")
    if HASH.check_needs_rehash(user.password_hash):
        user.password_hash = HASH.hash(form.password)
    return sign_in(db, user, request, response)


@router.post("/logout")
def logout(db: DB, request: Request, response: Response) -> dict:
    token = db.get(Token, token_hash(request))
    if token:
        audit(db, "auth.logout", db.get(User, token.owner))
        db.delete(token)
        db.commit()
    response.delete_cookie(
        COOKIE, path="/", httponly=True, secure=SECURE, samesite="strict"
    )
    return {"ok": True}


@router.put("/profile")
def profile(form: Profile, user: Account, db: DB) -> dict:
    ensure(user, "worker", "student")
    user.profile = {**user.profile, **form.model_dump(exclude_unset=True)}
    audit(db, "profile.edit", user)
    db.commit()
    return public(user)


@router.delete("/me")
def forget(user: Account, db: DB, response: Response) -> dict:
    audit(db, "auth.erase")
    db.delete(user)
    db.commit()
    response.delete_cookie(
        COOKIE, path="/", httponly=True, secure=SECURE, samesite="strict"
    )
    return {"ok": True}


@router.put("/organizations/{org_id}")
def verify(org_id: int, form: Approval, user: Account, db: DB) -> dict:
    ensure(user, "admin")
    target = db.get(User, org_id, with_for_update=True)
    if (
        not target
        or (target.demo and not DEMO)
        or target.role not in ("school", "employer")
    ):
        raise HTTPException(404, "Không tìm thấy tổ chức.")
    if form.verified and not target.demo and not target.profile.get("organization"):
        raise HTTPException(409, "Tổ chức phải bổ sung hồ sơ trước khi được duyệt.")
    target.verified = form.verified
    audit(db, "organization.verify" if form.verified else "organization.revoke", user)
    db.commit()
    return {"ok": True}


def seed_accounts(db: Session) -> dict[str, User]:
    names = {
        "worker": "Nguyễn Văn An",
        "student": "Trần Minh Anh",
        "employer": "Kho vận Cánh Việt · Mô phỏng",
        "school": "DNTU · Giao diện thử nghiệm",
        "admin": "Quản lý đô thị",
    }
    profiles = {
        "worker": Profile(
            education="THPT",
            occupation="Lao động nông nghiệp",
            experience="Tôi làm nông nghiệp 10 năm, có kinh nghiệm vận hành máy móc và quản lý vật tư.",
            area="Lộc An – Bình Sơn",
            availability="Buổi tối",
            salary=8_000_000,
            interests="Kho vận",
            budget=3_500_000,
            skills=["Vận hành thiết bị", "Quản lý vật tư"],
        ),
        "student": Profile(
            education="THPT",
            occupation="Sinh viên công nghệ thông tin",
            experience="Đang học Python, cơ sở dữ liệu và mạng máy tính.",
            availability="Cuối tuần",
            area="Lộc An – Bình Sơn",
            salary=9_000_000,
            interests="Công nghệ thông tin",
            budget=4_000_000,
            skills=["Python"],
        ),
    }
    accounts = {}
    for role, name in names.items():
        email = role + "@aerolink.test"
        user = db.scalar(select(User).where(User.email == email))
        if not user:
            user = User(
                email=email,
                name=name,
                role=role,
                demo=True,
                verified=True,
                profile=profiles.get(role, Profile()).model_dump(),
                password_hash=HASH.hash("AeroLink!2026"),
            )
            db.add(user)
            db.flush()
        accounts[role] = user
    return accounts
