import os
from pathlib import Path

from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parents[1]
load_dotenv(ROOT / ".env")


def origins():
    return [
        s.strip().rstrip("/")
        for s in os.getenv(
            "WEB_ORIGIN",
            "http://127.0.0.1:3000,http://localhost:3000,http://127.0.0.1:3100",
        ).split(",")
        if s.strip() and s.strip() != "*"
    ]


def configured():
    return all(
        os.getenv(k)
        for k in (
            "CF_ACCOUNT_ID",
            "CF_AI_API_TOKEN",
            "PINECONE_API_KEY",
            "PINECONE_INDEX",
            "DATABASE_URL",
            "CLERK_SECRET_KEY",
        )
    )


def database_url() -> str:
    """Psycopg accepts a libpq URL, not a SQLAlchemy driver qualifier."""
    url = os.environ["DATABASE_URL"]
    for scheme in ("postgresql+asyncpg://", "postgresql+psycopg://"):
        if url.startswith(scheme):
            return "postgresql://" + url[len(scheme) :]
    return url
