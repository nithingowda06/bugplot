from fastapi import APIRouter

from app.api.v1.endpoints import health, auth, users, onboarding, dashboard, workspaces, notifications, search, projects, environments, verification
from app.core.config import get_settings


settings = get_settings()

api_router = APIRouter(prefix=settings.api_v1_prefix)

api_router.include_router(health.router, tags=["health"])
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(users.router, prefix="/users", tags=["users"])
api_router.include_router(onboarding.router, tags=["onboarding"])

for module in (dashboard, workspaces, notifications, search, projects, environments, verification):
    api_router.include_router(module.router, tags=[module.__name__.rsplit(".", 1)[-1]])
