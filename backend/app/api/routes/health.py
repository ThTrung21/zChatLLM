from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.api.services.ollama import ollama_service
from app.core.database import get_db

router = APIRouter(tags=["health"])
DbSession = Annotated[Session, Depends(get_db)]


@router.get("/health")
def health():
    return {"status": "ok"}


@router.get("/health/ready")
async def readiness(db: DbSession):
    database_ok = True
    try:
        db.execute(text("SELECT 1"))
    except Exception:
        database_ok = False
    ollama_ok = await ollama_service.healthcheck()
    return {
        "status": "ready" if database_ok and ollama_ok else "degraded",
        "database": database_ok,
        "ollama": ollama_ok,
    }
