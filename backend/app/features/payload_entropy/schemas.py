from pydantic import BaseModel, Field
from uuid import UUID

class PayloadAnalysisRequest(BaseModel):
    payload_data: str = Field(
        ..., 
        example='{"user_id": 12345, "action": "login", "status": "success"}',
        description="Raw payload string (JSON, text, etc.) to analyze"
    )

class PayloadAnalysisResponse(BaseModel):
    service_id: UUID
    current_entropy: float = Field(..., description="Shannon entropy of the current payload")
    rolling_avg_entropy: float = Field(..., description="Historical baseline mean entropy")
    rolling_stddev: float = Field(..., description="Historical baseline standard deviation")
    entropy_delta: float = Field(..., description="Absolute difference from the mean")
    is_anomaly: bool = Field(..., description="True if delta > 3 standard deviations (3-sigma rule)")