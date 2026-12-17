from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import Base, SessionLocal, engine
from app.routers.crm import router as crm_router
from app.seed import seed_database


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(bind=engine)
    if settings.auto_seed:
        db = SessionLocal()
        try:
            seed_database(db, force=False)
        finally:
            db.close()
    yield


app = FastAPI(
    title="Murali Electronics CRM API",
    description="Python + FastAPI + PostgreSQL backend for Murali Electronics 4 AP Stores CRM",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_origin_regex=settings.cors_origin_regex or None,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(crm_router)


@app.get("/")
def root() -> dict[str, str]:
    return {
        "app": "Murali Electronics CRM API",
        "docs": "/docs",
        "health": "/api/health",
    }
