from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from uuid import UUID

from app.core.database import get_db
from app.features.sentinel_score.schemas import SentinelEvaluationRequest, SentinelEvaluationResponse
from app.features.sentinel_score.fusion import SentinelFusionEngine
from app.features.trust_momentum.engine import TrustMomentumEngine

router = APIRouter(prefix="/sentinel", tags=["Flagship 5: Sentinel Fusion (The Ultimate Score)"])

@router.post("/{source_id}/evaluate", response_model=SentinelEvaluationResponse)
async def evaluate_sentinel_score(
    source_id: UUID, 
    request: SentinelEvaluationRequest,
    db: AsyncSession = Depends(get_db)
):
    """
    Evaluates traffic across all 4 flagship engines (Graph, Cadence, Entropy, AIS).
    Fuses the scores, makes a decision, and impacts the Trust Momentum physics engine.
    """
    weights = request.weights.model_dump()

    # Run the Fusion Engine
    fused_score, decision, breakdown = await SentinelFusionEngine.evaluate_and_fuse(
        db=db,
        source_id=source_id,
        dest_id=request.dest_service_id,
        payload_data=request.payload_data,
        iat_ms=request.inter_arrival_time_ms,
        weights=weights
    )

    # Apply the fused score as the 'decay_impulse' to the Trust Physics Engine
    new_trust, _, _, _ = await TrustMomentumEngine.apply_impulse_and_tick(
        db=db,
        service_id=source_id,
        anomaly_severity=fused_score,  # Fused score becomes the physical impulse kick!
        dt=1.0
    )

    return SentinelEvaluationResponse(
        source_service_id=source_id,
        sentinel_score=fused_score,
        decision=decision,
        signal_breakdown=breakdown,
        new_trust_state=round(new_trust, 4)
    )