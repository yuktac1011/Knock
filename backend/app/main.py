import uuid
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.core.config import settings
from app.core.database import engine, Base
from app.features.cert_evaluator.router import router as cert_evaluator_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Auto-create tables on startup for development/testing
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
        # Drop NOT NULL constraint on service_id for audit logs (allows logging unregistered breach attempts)
        await conn.execute(text("ALTER TABLE identity_audit_logs ALTER COLUMN service_id DROP NOT NULL;"))
    yield
    # Shutdown logic if needed
    await engine.dispose()

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan
)

# Set CORS origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Custom Error Response Middleware (conforms to API_SPEC.md)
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

# Include Routers
app.include_router(cert_evaluator_router, prefix=settings.API_V1_STR)

@app.get("/")
async def root():
    return {
        "system": "NullTrust Control Plane",
        "status": "online",
        "docs": "/docs"
    }