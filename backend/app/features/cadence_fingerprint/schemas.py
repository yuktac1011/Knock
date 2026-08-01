from pydantic import BaseModel, Field
from typing import List, Dict, Any
from uuid import UUID

class CadenceRecordPayload(BaseModel):
    inter_arrival_time_ms: float = Field(..., ge=0.0, example=15.5, description="Interval in milliseconds since last outbound call")

class CadenceAnalysisResponse(BaseModel):
    service_id: UUID
    kl_divergence: float = Field(..., description="KL-Divergence distance metric D_KL(P || Q)")
    cadence_drift_anomaly: bool = Field(..., description="True if rhythm drift exceeds threshold (> 1.5)")
    live_histogram: Dict[str, float]
    baseline_histogram: Dict[str, float]
    sample_count: int