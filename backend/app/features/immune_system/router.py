from fastapi import APIRouter
from uuid import UUID

from app.features.immune_system.schemas import AISPayload, AISResponse
from app.features.immune_system.ais import immune_system

router = APIRouter(prefix="/immune-system", tags=["Flagship 4: AIS Negative Selection"])

@router.post("/{service_id}/evaluate", response_model=AISResponse)
async def evaluate_immune_response(service_id: UUID, payload: AISPayload):
    """
    Evaluates traffic using biological Negative Selection.
    Flags payloads containing 'non-self' patterns that the immune system's T-cells detect.
    """
    is_anomaly, matched_patterns = immune_system.evaluate_payload(payload.payload_data)

    return AISResponse(
        service_id=service_id,
        is_non_self_anomaly=is_anomaly,
        matched_detectors=matched_patterns,
        total_active_detectors=len(immune_system.detector_population)
    )