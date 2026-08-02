import uuid
import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse, FileResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.core.config import settings
from app.core.database import engine, Base, ensure_database_exists
from app.features.cert_evaluator.router import router as cert_evaluator_router
from app.features.policy_engine.router import router as policy_router
from app.features.anomaly_detector.router import router as anomaly_router
from app.features.metrics.router import router as metrics_router
from app.features.trust_momentum.router import router as trust_momentum_router
from app.features.cadence_fingerprint.router import router as cadence_router
from app.features.payload_entropy.router import router as entropy_router
from app.features.immune_system.router import router as immune_router
from app.features.sentinel_score.router import router as sentinel_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    await ensure_database_exists()
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
        # PostgreSQL/SQLite schema migrations
        try:
            await conn.execute(text("ALTER TABLE identity_audit_logs ALTER COLUMN service_id DROP NOT NULL;"))
        except Exception:
            pass
        try:
            await conn.execute(text("ALTER TABLE trust_score_records ADD COLUMN IF NOT EXISTS velocity FLOAT DEFAULT 0.0;"))
            await conn.execute(text("ALTER TABLE trust_score_records ADD COLUMN IF NOT EXISTS damping_factor FLOAT DEFAULT 0.85;"))
            await conn.execute(text("ALTER TABLE trust_score_records ADD COLUMN IF NOT EXISTS spring_constant FLOAT DEFAULT 0.12;"))
        except Exception:
            pass
    yield
    await engine.dispose()

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Custom Exception Handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=getattr(exc, "status_code", status.HTTP_500_INTERNAL_SERVER_ERROR),
        content={
            "error": {
                "code": exc.__class__.__name__,
                "message": getattr(exc, "detail", str(exc)),
                "request_id": str(uuid.uuid4())
            }
        }
    )

# Mount Routers
app.include_router(cert_evaluator_router, prefix=settings.API_V1_STR)
app.include_router(policy_router, prefix=settings.API_V1_STR)
app.include_router(anomaly_router, prefix=settings.API_V1_STR)
app.include_router(metrics_router, prefix=settings.API_V1_STR)
app.include_router(trust_momentum_router, prefix=settings.API_V1_STR)
app.include_router(cadence_router, prefix=settings.API_V1_STR)
app.include_router(entropy_router, prefix=settings.API_V1_STR)
app.include_router(immune_router, prefix=settings.API_V1_STR)
app.include_router(sentinel_router, prefix=settings.API_V1_STR)

# Mount Static Files Directory
static_dir = os.path.join(os.path.dirname(__file__), "static")
if os.path.exists(static_dir):
    app.mount("/static", StaticFiles(directory=static_dir), name="static")

@app.get("/dashboard")
async def get_dashboard():
    """Serves the live interactive SOC Web Dashboard."""
    return FileResponse(os.path.join(static_dir, "index.html"))

@app.get("/sentinel")
async def get_sentinel_dashboard():
    """Serves the Ultimate Sentinel Fusion Test UI."""
    return FileResponse(os.path.join(static_dir, "sentinel.html"))


@app.get("/")
async def root():
    return {
        "system": "NullTrust Control Plane",
        "status": "online",
        "dashboard": "/dashboard",
        "docs": "/docs"
    }