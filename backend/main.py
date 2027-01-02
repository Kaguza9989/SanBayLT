"""TerraWing HTTP entry point. Run with python -m uvicorn backend.main:app."""

import os
from collections import defaultdict, deque
from collections.abc import AsyncIterator, Awaitable, Callable
from contextlib import asynccontextmanager
from threading import BoundedSemaphore
from time import monotonic

from fastapi import FastAPI, HTTPException, Request, Response
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from sqlalchemy import text

from . import auth, documents, listings, reports, shield, v13
from .auth import DB
from .contracts import Content, MatchInput
from .db import SessionLocal, migrate
from .intelligence import extract, infer, match
from .optimization import SimulationRequest, simulate
from .shiftway import Scenario, compare


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncIterator[None]:
    migrate()
    with SessionLocal() as db:
        listings.seed(db)
    yield


app = FastAPI(
    title="TerraWing Đồng Nai",
    version="1.0",
    docs_url=None,
    redoc_url=None,
    openapi_url="/api/openapi.json",
    lifespan=lifespan,
)
for module in (auth, documents, listings, reports, shield, v13):
    app.include_router(module.router, prefix="/api")

ORIGINS = set(
    os.getenv(
        "AEROLINK_ORIGINS",
        "http://localhost:3000,http://127.0.0.1:3000,http://localhost:8100,http://127.0.0.1:8100",
    ).split(",")
)
RATE = {
    "/api/shiftway": 150,
    "/api/login": 24,
    "/api/register": 10,
    "/api/ocr": 15,
    "/api/cv": 15,
    "/api/simulate": 90,
    "/api/match": 90,
    "/api/infer": 90,
    "/api/shield": 120,
    "/api/dashboard/export": 30,
    "/api/dashboard": 90,
    "/api/catalog": 180,
    "/api/workspace": 120,
}
HISTORY: dict[tuple[str, str], deque[float]] = defaultdict(deque)
SOLVERS = BoundedSemaphore(2)
MATCHERS = BoundedSemaphore(2)


def reject(code: int, reason: str) -> JSONResponse:
    return JSONResponse(
        status_code=code,
        content={"detail": reason},
        headers={"Cache-Control": "no-store"},
    )


@app.exception_handler(RequestValidationError)
async def invalid(_: Request, exc: RequestValidationError) -> JSONResponse:
    error = exc.errors()[0]
    # Never echo arbitrary extra field names (which may contain document text).
    location = (
        ".".join(str(k) for k in error["loc"][1:])
        if error["type"] != "extra_forbidden"
        else ""
    )
    if error.get("type") == "value_error":
        return reject(422, error["msg"].replace("Value error, ", ""))
    return reject(
        422,
        "Kiểm tra trường " + location + "." if location else "Dữ liệu không hợp lệ.",
    )


@app.middleware("http")
async def policy(
    request: Request, call_next: Callable[[Request], Awaitable[Response]]
) -> Response:
    path = request.url.path.rstrip("/")
    write = request.method not in ("GET", "HEAD", "OPTIONS")
    if write:
        origin = request.headers.get("origin")
        if (origin and origin not in ORIGINS) or request.headers.get(
            "sec-fetch-site"
        ) == "cross-site":
            return reject(403, "Nguồn yêu cầu không được phép.")
    bucket = {
        "/api/demo/match": "/api/match",
        "/api/demo/shield": "/api/shield",
        "/api/jobs": "/api/catalog" if not write else "write",
    }.get(path, path)
    if bucket.startswith("/api/dashboard/export/"):
        bucket = "/api/dashboard/export"
    if write or bucket in RATE:
        if len(HISTORY) > 1024:
            now = monotonic()
            for key in list(HISTORY):
                if not HISTORY[key] or HISTORY[key][-1] < now - 60:
                    del HISTORY[key]
        client = request.client.host if request.client else "unknown"
        bucket = bucket if bucket in RATE else "write"
        now = monotonic()
        queue = HISTORY[(client, bucket)]
        while queue and queue[0] < now - 60:
            queue.popleft()
        if len(queue) >= RATE.get(bucket, 180):
            return reject(429, "Quá nhiều yêu cầu. Vui lòng chờ một phút.")
        queue.append(now)
    if write:
        limit = documents.LIMIT + 32_768 if path in ("/api/ocr", "/api/cv") else 262_144
        size = request.headers.get("content-length", "0")
        if (
            not size.isascii()
            or not size.isdecimal()
            or len(size) > 12
            or int(size) > limit
        ):
            return reject(413, "Nội dung gửi lên quá lớn.")
        if (
            "transfer-encoding" in request.headers
            or "content-length" not in request.headers
        ):
            # Read chunked requests with a bound before Starlette can spool multipart data.
            parts = []
            total = 0
            async for chunk in request.stream():
                total += len(chunk)
                if total > limit:
                    return reject(413, "Nội dung gửi lên quá lớn.")
                parts.append(chunk)
            request._body = b"".join(parts)
    response = await call_next(request)
    response.headers["Cache-Control"] = "no-store"
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    return response


@app.get("/api/health")
def health(db: DB) -> dict:
    return {"ok": db.scalar(text("SELECT 1")) == 1}


@app.post("/api/infer")
def suggest(form: Content) -> dict:
    return {"skills": extract(form.text), "inferred": infer(form.text)}


@app.post("/api/match")
def recommendations(form: MatchInput, db: DB) -> dict:
    data = listings.catalog(db, form.demo)
    db.close()  # Do not hold a database connection during local inference.
    if not data["jobs"]:
        raise HTTPException(404, "Chưa có tin tuyển dụng phù hợp.")
    return rank(form, data)


@app.post("/api/demo/match")
def demo_recommendations(form: MatchInput) -> dict:
    # This route intentionally has no database or session dependency.
    return rank(form, listings.CATALOG)


def rank(form: MatchInput, data: dict) -> dict:
    if not MATCHERS.acquire(timeout=2):
        raise HTTPException(429, "Hệ thống đang phân tích hồ sơ. Hãy thử lại sau.")
    try:
        return match(
            form.profile.model_dump(),
            data["jobs"],
            data["courses"],
            form.target,
            form.mode,
            rejected=form.rejected,
        )
    finally:
        MATCHERS.release()


@app.post("/api/demo/shield")
def demo_shield(form: shield.ShieldInput) -> dict:
    return shield.assess(form, sample_only=True)


@app.post("/api/simulate")
def simulation(form: SimulationRequest) -> dict:
    if not SOLVERS.acquire(timeout=2):
        raise HTTPException(
            429, "Hệ thống đang tính toán. Vui lòng thử lại sau ít giây."
        )
    try:
        return simulate(form)
    finally:
        SOLVERS.release()


@app.post("/api/shiftway")
def shiftway(form: Scenario) -> list:
    if not SOLVERS.acquire(timeout=2):
        raise HTTPException(429, "Bộ giải đang bận.")
    try:
        return compare(form)
    finally:
        SOLVERS.release()
