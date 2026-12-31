"""Synthetic inputs only. Public handler in a subprocess avoids changing local encoder."""

import subprocess
import sys
from io import BytesIO
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from PIL import Image

from backend.main import app
from backend.read_document import read


def test_image_formats_and_bounds():
    fixture = BytesIO()
    Image.new("RGB", (2, 2)).save(fixture, format="TIFF")
    with pytest.raises(ValueError):
        read(fixture.getvalue(), "tiff")
    with pytest.raises(OSError):
        read(fixture.getvalue(), "png")


def test_local_validation_private_and_uncached():
    client = TestClient(app)
    for body in [{"transfer": 31}, {"holiday": "synthetic-marker"}, {"conflict": 1}]:
        result = client.post("/api/shiftway", json=body)
        assert result.status_code == 422 and "synthetic-marker" not in result.text
        assert result.headers["cache-control"] == "no-store"


def test_public_only_sample():
    subprocess.run(
        [
            sys.executable,
            "-c",
            """
from fastapi.testclient import TestClient
from deploy.service.api.index import app, allowed_origin
import os
os.environ.pop("AEROLINK_ORIGINS", None)
preview = "https://aerolink-dntu-abcd12345-kaguza.vercel.app"
os.environ["VERCEL_ENV"] = "preview"
assert allowed_origin(preview) and not allowed_origin(preview + ".invalid")
assert not allowed_origin(preview.replace("kaguza", "otherteam"))
os.environ["VERCEL_ENV"] = "production"
os.environ["AEROLINK_ORIGINS"] = "https://aerolink-dntu.vercel.app"
assert allowed_origin("https://aerolink-dntu.vercel.app")
assert not allowed_origin(preview) and not allowed_origin("http://localhost:3100")
del os.environ["VERCEL_ENV"], os.environ["AEROLINK_ORIGINS"]
c = TestClient(app)
for url in ('login','cv','ocr','profile','workspace','dashboard/export/xlsx'):
    assert c.post('/api/'+url,json={}).status_code==404
assert c.get('/api/me').json() is None
for body,status in [(dict(json={'conflict':'synthetic-marker'}),422),
                    (dict(json={},headers={'Origin':'https://example.invalid'}),403),
                    (dict(content=b'plain'),415), (dict(json={'x':'x'*262144}),413),
                    (dict(json={'holiday':True}),200)]:
    r=c.post('/api/shiftway',**body)
    assert r.status_code==status and 'synthetic-marker' not in r.text
    assert r.headers['cache-control']=='no-store' and 'set-cookie' not in r.headers
    assert r.headers['x-content-type-options']=='nosniff'
""",
        ],
        cwd=Path(__file__).resolve().parents[1],
        check=True,
        timeout=40,
    )
