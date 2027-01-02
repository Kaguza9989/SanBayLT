"""Persistence. All units of work use one short-lived SQLAlchemy session."""

import os
import time
from collections.abc import Generator
from pathlib import Path
from typing import Any

from alembic import command
from alembic.config import Config
from sqlalchemy import JSON, ForeignKey, String, create_engine, event
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, sessionmaker

BASE = Path(__file__).resolve().parent
DATABASE_URL = os.getenv(
    "DATABASE_URL", "sqlite:///" + (BASE / "aerolink.db").as_posix()
)
DEMO = os.getenv("AEROLINK_DEMO") == "1"
engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,
    hide_parameters=True,
    connect_args={"check_same_thread": False, "timeout": 20}
    if DATABASE_URL.startswith("sqlite")
    else {},
)

if engine.dialect.name == "sqlite":

    @event.listens_for(engine, "connect")
    def foreign_keys(connection: Any, _: Any) -> None:
        connection.execute("PRAGMA foreign_keys=ON")


SessionLocal = sessionmaker(engine, expire_on_commit=False)


class Base(DeclarativeBase):
    pass


class User(Base):
    __tablename__ = "users"
    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(String(254), unique=True)
    name: Mapped[str] = mapped_column(String(120))
    password_hash: Mapped[str]
    role: Mapped[str] = mapped_column(String(16))
    verified: Mapped[bool] = mapped_column(default=False)
    profile: Mapped[dict] = mapped_column(JSON, default=dict)
    demo: Mapped[bool] = mapped_column(default=False)


class Token(Base):
    __tablename__ = "sessions"
    digest: Mapped[str] = mapped_column(String(64), primary_key=True)
    owner: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), index=True
    )
    expires: Mapped[int] = mapped_column(index=True)


class Listing(Base):
    """Job, course or training request, with domain-specific payload."""

    __tablename__ = "listings"
    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    owner: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), index=True
    )
    kind: Mapped[str] = mapped_column(String(16), index=True)
    payload: Mapped[dict] = mapped_column(JSON)
    accepted_by: Mapped[int | None] = mapped_column(
        ForeignKey("users.id", ondelete="SET NULL")
    )
    created: Mapped[str] = mapped_column(String(10))


class Event(Base):
    __tablename__ = "events"
    id: Mapped[int] = mapped_column(primary_key=True)
    actor: Mapped[int | None] = mapped_column(
        ForeignKey("users.id", ondelete="SET NULL")
    )
    action: Mapped[str] = mapped_column(String(48))
    timestamp: Mapped[int] = mapped_column(default=lambda: int(time.time()))


class DemoSession(Base):
    __tablename__ = "v13_demo_sessions"
    code: Mapped[str] = mapped_column(String(12), primary_key=True)
    expires_at: Mapped[int] = mapped_column(index=True)
    created_at: Mapped[str] = mapped_column(String(25))


class V13Application(Base):
    __tablename__ = "v13_applications"
    id: Mapped[str] = mapped_column(String(40), primary_key=True)
    scope_type: Mapped[str] = mapped_column(String(12), index=True)
    session_code: Mapped[str | None] = mapped_column(String(12), index=True)
    owner_user_id: Mapped[int | None] = mapped_column(
        ForeignKey("users.id", ondelete="SET NULL"), index=True
    )
    idempotency_key: Mapped[str | None] = mapped_column(String(64), index=True)
    job_id: Mapped[str] = mapped_column(String(64))
    job_title: Mapped[str] = mapped_column(String(200))
    company: Mapped[str] = mapped_column(String(200))
    applicant_name: Mapped[str] = mapped_column(String(120))
    phone: Mapped[str] = mapped_column(String(60))
    area_id: Mapped[str] = mapped_column(String(40))
    experience_summary: Mapped[str] = mapped_column(String(2000))
    skills_text: Mapped[str] = mapped_column(String(600))
    shared_with_employer: Mapped[bool] = mapped_column(default=True)
    status: Mapped[str] = mapped_column(String(16), default="submitted")
    status_history: Mapped[list] = mapped_column(JSON, default=list)
    submitted_at: Mapped[str] = mapped_column(String(25))
    updated_at: Mapped[str] = mapped_column(String(25))


class V13PartnerPost(Base):
    __tablename__ = "v13_partner_posts"
    id: Mapped[str] = mapped_column(String(40), primary_key=True)
    scope_type: Mapped[str] = mapped_column(String(12), index=True)
    session_code: Mapped[str | None] = mapped_column(String(12), index=True)
    owner_user_id: Mapped[int | None] = mapped_column(
        ForeignKey("users.id", ondelete="SET NULL"), index=True
    )
    kind: Mapped[str] = mapped_column(String(12))
    payload: Mapped[dict] = mapped_column(JSON)
    shield_score: Mapped[int] = mapped_column(default=0)
    created_at: Mapped[str] = mapped_column(String(25))


class V13ScamReport(Base):
    __tablename__ = "v13_scam_reports"
    id: Mapped[str] = mapped_column(String(40), primary_key=True)
    scope_type: Mapped[str] = mapped_column(String(12), index=True)
    session_code: Mapped[str | None] = mapped_column(String(12), index=True)
    source_channel: Mapped[str] = mapped_column(String(120))
    excerpt_redacted: Mapped[str] = mapped_column(String(500))
    risk_level: Mapped[str] = mapped_column(String(20))
    score: Mapped[int] = mapped_column(default=0)
    moderation_status: Mapped[str] = mapped_column(String(16), default="pending")
    reported_at: Mapped[str] = mapped_column(String(25))


class V13CourseEnrollment(Base):
    __tablename__ = "v13_course_enrollments"
    id: Mapped[str] = mapped_column(String(40), primary_key=True)
    scope_type: Mapped[str] = mapped_column(String(12), index=True)
    session_code: Mapped[str | None] = mapped_column(String(12), index=True)
    owner_user_id: Mapped[int | None] = mapped_column(
        ForeignKey("users.id", ondelete="SET NULL"), index=True
    )
    course_id: Mapped[str] = mapped_column(String(64), index=True)
    course_title: Mapped[str] = mapped_column(String(200))
    career_id: Mapped[str] = mapped_column(String(64))
    missing_skills: Mapped[list] = mapped_column(JSON, default=list)
    created_at: Mapped[str] = mapped_column(String(25))


def audit(db: Session, action: str, user: User | None = None) -> None:
    db.add(Event(actor=user.id if user else None, action=action))


def database() -> Generator[Session, None, None]:
    with SessionLocal() as session:
        yield session


def migrate() -> None:
    config = Config()
    config.set_main_option("script_location", str(BASE / "migrations"))
    with engine.begin() as connection:
        config.attributes["connection"] = connection
        command.upgrade(config, "head")


if __name__ == "__main__":
    migrate()
