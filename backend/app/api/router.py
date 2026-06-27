from fastapi import APIRouter

from app.api.routes import admin, ai_tools, auth, categories, dashboard, notes, websites

api_router = APIRouter(prefix="/api/v1")
api_router.include_router(auth.router)
api_router.include_router(websites.router)
api_router.include_router(ai_tools.router)
api_router.include_router(notes.router)
api_router.include_router(categories.router)
api_router.include_router(dashboard.router)
api_router.include_router(admin.router)
