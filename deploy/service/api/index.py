import os
import re
from collections import deque
from time import monotonic

from fastapi import FastAPI, Request, Response
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from backend import shield
from backend.contracts import Content, MatchInput
from backend.intelligence import CATALOG, extract, infer, match
from backend.optimization import SimulationRequest, simulate
from backend.shiftway import Scenario, compare

os.environ["AEROLINK_LSA"] = "1"
app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
app.include_router(shield.router, prefix="/api")


PUBLIC_VERSION = "local"


@app.get("/api/health")
def health(response: Response):
    response.headers["X-TerraWing-Release"] = PUBLIC_VERSION
    return {"ok": True}


@app.get("/api/me")
def me():
    return None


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


# Sandbox has no cookies, operational DB or uploads. Limit per instance.
recent = deque()


def allowed_origin(origin: str) -> bool:
    target = os.getenv("VERCEL_ENV")
    allowed = os.getenv("AEROLINK_ORIGINS", "").split(",")
    if origin in allowed:
        return True
    if target == "preview":
        # The frontend's unique deployment URL is assigned after the API build.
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
    if request.method == "POST":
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


@app.post("/api/shiftway")
def transition(form: Scenario):
    return compare(form)
