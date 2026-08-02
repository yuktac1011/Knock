from fastapi import APIRouter
from uuid import UUID

from app.features.payload_entropy.schemas import PayloadAnalysisRequest, PayloadAnalysisResponse
from app.features.payload_entropy.entropy import entropy_engine

router = APIRouter(prefix="/payload-entropy", tags=["Flagship 3: Payload Entropy Drift (Zero-ML)"])

@router.post("/{service_id}/analyze", response_model=PayloadAnalysisResponse)
async def analyze_payload_entropy(service_id: UUID, payload: PayloadAnalysisRequest):
    """
    Evaluates payload structure using Shannon Entropy and checks against a rolling baseline.
    Instantly catches data exfiltration (raw DB dumps, compressed/encrypted blobs) without ML.
    """
    svc_str = str(service_id)
    curr, avg, stddev, delta, is_anomaly = entropy_engine.analyze_payload(svc_str, payload.payload_data)

    return PayloadAnalysisResponse(
        service_id=service_id,
        current_entropy=curr,
        rolling_avg_entropy=avg,
        rolling_stddev=stddev,
        entropy_delta=delta,
        is_anomaly=is_anomaly
    )