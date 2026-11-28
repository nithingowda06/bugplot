from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.logging import get_logger
from app.db.session import get_db
from app.schemas.auth import HealthResponse, ReadyResponse

router = APIRouter()
logger = get_logger(__name__)
settings = get_settings()


@router.get("/health", response_model=HealthResponse)
async def health_check():
    return HealthResponse(
        status="healthy",
        version="1.0.0",
        environment=settings.app_env,
    )


@router.get("/ready", response_model=ReadyResponse)
async def readiness_check(db: AsyncSession = Depends(get_db)):
    db_status = "unknown"
    supabase_status = "unknown"

    try:
        await db.execute(text("SELECT 1"))
        db_status = "connected"
    except Exception as e:
        logger.warning("readiness_db_check_failed", error=str(e))
        db_status = "disconnected"

    try:
        import httpx
        async with httpx.AsyncClient(timeout=5.0) as client:
            response = await client.get(f"{settings.supabase_url}/rest/v1/")
            if response.status_code == 200:
                supabase_status = "connected"
            else:
                supabase_status = "degraded"
    except Exception as e:
        logger.warning("readiness_supabase_check_failed", error=str(e))
        supabase_status = "disconnected"

    overall_status = "ready" if db_status == "connected" and supabase_status == "connected" else "degraded"

    return ReadyResponse(
        status=overall_status,
        database=db_status,
        supabase=supabase_status,
    )