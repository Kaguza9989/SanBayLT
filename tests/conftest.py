"""Opt into synthetic users before loading the isolated ASGI test application."""

import os

os.environ["AEROLINK_DEMO"] = "1"
os.environ["DATABASE_URL"] = "sqlite:///:memory:"
