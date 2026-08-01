from fastapi import APIRouter, Depends, status
from fastapi.responses import JSONResponse
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from uuid import UUID

from app.core.database import get_db
from app.features.cert_evaluator.schemas import (
    ServiceRegisterPayload, ServiceIdentityResponse, QuarantineResponse,
    TrustScoreResponse, BreachAttemptResponse
)
from app.features.cert_evaluator.evaluator import IdentityRegistryService

router = APIRouter(tags=["Identity & Services"])

@router.get("/services", response_model=List[ServiceIdentityResponse])
async def list_services(db: AsyncSession = Depends(get_db)):
    """List all registered service identities."""
    return await IdentityRegistryService.get_all_services(db)

@router.post("/services/register", response_model=ServiceIdentityResponse, status_code=status.HTTP_201_CREATED)
async def register_service(
    payload: ServiceRegisterPayload, 
    db: AsyncSession = Depends(get_db)
):
    """Manually/auto-register a service identity with public-key-only storage (REQ-3.1.5)."""
    return await IdentityRegistryService.register_service(
        db,
        name=payload.name,
        cluster=payload.cluster,
        namespace=payload.namespace,
        public_key=payload.public_key
    )

@router.post("/services/{service_id}/quarantine", response_model=QuarantineResponse)
async def quarantine_service(service_id: UUID, db: AsyncSession = Depends(get_db)):
    """Immediately revoke active tokens and quarantine service."""
    return await IdentityRegistryService.quarantine_service(db, service_id)

@router.post("/services/{service_id}/release")
async def release_service(service_id: UUID, db: AsyncSession = Depends(get_db)):
    """Release a service from quarantine after review."""
    return await IdentityRegistryService.release_service(db, service_id)

@router.get("/services/{service_id}/trust-score", response_model=TrustScoreResponse)
async def get_service_trust_score(service_id: UUID, db: AsyncSession = Depends(get_db)):
    """Returns the live, continuous trust score for a service."""
    return await IdentityRegistryService.get_trust_score(db, service_id)

@router.post("/demo/breach-attempt", response_model=BreachAttemptResponse)
async def breach_attempt_demo(db: AsyncSession = Depends(get_db)):
    """Live demo: Attempts to forge identity without key material and proves registry rejection (REQ-3.9.1)."""
    result = await IdentityRegistryService.simulate_control_plane_breach(db)
    return JSONResponse(
        status_code=status.HTTP_403_FORBIDDEN,
        content=result
    )