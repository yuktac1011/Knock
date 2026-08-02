from pydantic import BaseModel, Field
from uuid import UUID

class AISPayload(BaseModel):
    payload_data: str = Field(..., example='{"user_id": 123}')

class AISResponse(BaseModel):
    service_id: UUID
    is_non_self_anomaly: bool = Field(..., description="True if payload triggered an immune detector")
    matched_detectors: list[str] = Field(..., description="The specific non-self patterns that caught the attack")
    total_active_detectors: int