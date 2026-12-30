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
