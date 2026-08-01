from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from uuid import UUID
from datetime import datetime
from app.core.models import ServiceStatus

class ServiceRegisterPayload(BaseModel):
    name: str = Field(..., example="payments-service")
    cluster: str = Field(default="default", example="us-east-1")
    namespace: str = Field(default="production", example="prod")
    public_key: Optional[str] = Field(
        default=None, 
        description="Base64 encoded Ed25519 public key generated locally by the service (REQ-3.1.5)"
    )

class ServiceIdentityResponse(BaseModel):
    service_id: UUID
    name: str
    status: ServiceStatus
    expires_at: Optional[datetime]
    registered_at: datetime
    public_key: str

    class Config:
        from_attributes = True

class QuarantineResponse(BaseModel):
    service_id: UUID
    status: ServiceStatus
    revoked_tokens: int

class TrustScoreResponse(BaseModel):
    service_id: UUID
    current_score: float
    last_updated_at: datetime
    decay_events: int

class BreachAttemptResponse(BaseModel):
    status: str
    reason: str
    logged_to_audit: bool