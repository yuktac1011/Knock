from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from uuid import UUID

from app.core.database import get_db
from app.core.models import TrustScoreRecord
from app.features.trust_momentum.schemas import (
    TrustPhysicsStateResponse, ImpulseApplyPayload, PhysicsTickResponse
)
from app.features.trust_momentum.engine import TrustMomentumEngine

router = APIRouter(prefix="/trust-momentum", tags=["Flagship 1: Trust Momentum Engine"])

@router.get("/{service_id}", response_model=TrustPhysicsStateResponse)
async def get_trust_physics_state(service_id: UUID, db: AsyncSession = Depends(get_db)):
    """Fetch live spring-damper control theory state (position, velocity, damping) for a service."""
    result = await db.execute(select(TrustScoreRecord).where(TrustScoreRecord.service_id == service_id))
    record = result.scalar_one_or_none()

    if not record:
        raise HTTPException(status_code=404, detail="Trust score record not found for service.")

    return TrustPhysicsStateResponse(
        service_id=service_id,
        trust_position=record.current_score,
        velocity=getattr(record, "velocity", 0.0) or 0.0,
        damping_factor=getattr(record, "damping_factor", 0.85) or 0.85,
        spring_constant=getattr(record, "spring_constant", 0.12) or 0.12,
        last_updated_at=record.last_updated_at
    )

@router.post("/{service_id}/impulse", response_model=PhysicsTickResponse)
async def apply_impulse_tick(
    service_id: UUID,
    payload: ImpulseApplyPayload,
    db: AsyncSession = Depends(get_db)
):
    """
    Applies an anomaly severity impulse kick (or clean tick) and executes 1 physics simulation step.
    """
    result = await db.execute(select(TrustScoreRecord).where(TrustScoreRecord.service_id == service_id))
    record = result.scalar_one_or_none()
    old_trust = record.current_score if record else 1.0

    new_trust, new_vel, impulse, rec_force = await TrustMomentumEngine.apply_impulse_and_tick(
        db, service_id, anomaly_severity=payload.anomaly_severity, dt=payload.delta_time
    )

    return PhysicsTickResponse(
        service_id=service_id,
        old_trust=old_trust,
        new_trust=new_trust,
        new_velocity=new_vel,
        impulse_applied=round(impulse, 4),
        recovery_force=round(rec_force, 4)
    )