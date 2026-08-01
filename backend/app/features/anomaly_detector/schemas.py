from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from uuid import UUID
from datetime import datetime
from app.core.models import DecisionEnum, IncidentStatus

class EventIngestPayload(BaseModel):
    source_service_id: UUID
    dest_service_id: UUID
    geo_origin: str = Field(default="US", example="US")
    payload_size_bytes: int = Field(default=500, example=2500)
    hour_of_day: int = Field(default=14, example=3)  # 3 AM off-hours
    call_frequency: int = Field(default=10, example=250)
    payload_hash: Optional[str] = "sha256_hash_value"

class EventResponse(BaseModel):
    event_id: UUID
    timestamp: datetime
    source_service_id: UUID
    dest_service_id: UUID
    decision: DecisionEnum
    reason: str
    anomaly_score: float
    graph_edge_novel: bool
    trust_score_at_decision: float
    latency_ms: float

    class Config:
        from_attributes = True

class IncidentActionPayload(BaseModel):
    action: str = Field(..., example="quarantine")  # quarantine | approve | dismiss_false_positive
    biometric_verified: Optional[bool] = False

class IncidentResponse(BaseModel):
    incident_id: UUID
    status: IncidentStatus
    opened_at: datetime
    triggering_event_ids: List[str]
    actions_taken: List[str]

    class Config:
        from_attributes = True