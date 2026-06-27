import logging

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.router import api_router
from app.core.config import settings
from app.core.logging import setup_logging
from app.database.base import Base
from app.database.session import engine
from app.seed import seed_database

setup_logging()
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Personal Digital Hub API",
    description="Shaxsiy raqamli markaz uchun REST API",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.exception("Kutilmagan xatolik: %s", exc)
    return JSONResponse(
        status_code=500,
        content={"detail": "Ichki server xatoligi. Keyinroq urinib ko'ring."},
    )


@app.on_event("startup")
def on_startup():
    Base.metadata.create_all(bind=engine)
    seed_database()
    logger.info("Personal Digital Hub API ishga tushdi")


@app.get("/api/health")
def health_check():
    return {"status": "ok", "message": "API ishlayapti"}


app.include_router(api_router)
