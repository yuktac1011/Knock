from pydantic import BaseModel, Field
from typing import Dict, Any, Optional
from uuid import UUID

class SentinelWeights(BaseModel):
    graph_weight: float = 0.3
    cadence_weight: float = 0.2
    entropy_weight: float = 0.2
    ais_weight: float = 0.3

class SentinelEvaluationRequest(BaseModel):
    dest_service_id: UUID
    payload_data: str = Field(..., example='{"user_id": 12345, "action": "login"}')
    inter_arrival_time_ms: float = Field(..., example=120.5)
    weights: Optional[SentinelWeights] = Field(default_factory=SentinelWeights)

class SentinelEvaluationResponse(BaseModel):
    source_service_id: UUID
    sentinel_score: float = Field(..., description="Fused Anomaly Score [0.0 - 1.0]")
    decision: str = Field(..., description="ALLOW, FLAG, or BLOCK")
    signal_breakdown: Dict[str, Any] = Field(..., description="Transparent breakdown of all 4 engines")
    new_trust_state: float = Field(..., description="Resulting trust position after impact")