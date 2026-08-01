from pydantic import BaseModel, Field, EmailStr
from typing import Optional, List, Any, Dict
from uuid import UUID
from datetime import datetime
from app.core.models import ServiceStatus, PolicyStatus, IncidentStatus, DecisionEnum, UserRole

# --- Service Identity Schemas ---
class ServiceRegisterRequest(BaseModel):
    name: str
    cluster: str = "default"
    namespace: str = "default"
    public_key: Optional[str] = None  # Self-generated public key (REQ-3.1.5)

class ServiceResponse(BaseModel):
    service_id: UUID
    name: str
    status: ServiceStatus
    expires_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class QuarantineResponse(BaseModel):
    service_id: UUID
    status: ServiceStatus
    revoked_tokens: int

# --- Policy Schemas ---
class PolicyCreateRequest(BaseModel):
    name: str
    rego_source: str
    conditions: List[str] = []

class PolicyActivateRequest(BaseModel):
    ed25519_signature: str

class PolicySimulationResponse(BaseModel):
    would_block_count: int
    would_flag_count: int
    sample_blocked_events: List[str]

class PolicyResponse(BaseModel):
    policy_id: UUID
    name: str
    rego_source: str
    conditions: List[str]
    status: PolicyStatus
    signature_verified: bool

    class Config:
        from_attributes = True

# --- Incident Schemas ---
class IncidentActionRequest(BaseModel):
    action: str  # quarantine | approve | dismiss_false_positive
    biometric_verified: Optional[bool] = False

class IncidentResponse(BaseModel):
    incident_id: UUID
    status: IncidentStatus
    opened_at: datetime
    triggering_event_ids: List[str]
    actions_taken: List[str]

    class Config:
        from_attributes = True

# --- Trust & Mesh Graph Schemas ---
class TrustScoreResponse(BaseModel):
    service_id: UUID
    current_score: float
    last_updated_at: datetime
    decay_events: int

class CallGraphEdgeResponse(BaseModel):
    source: UUID
    dest: UUID
    is_baseline_edge: bool
    call_count: int

class CallGraphResponse(BaseModel):
    edges: List[CallGraphEdgeResponse]

# --- Mobile Device Registration ---
class DeviceRegisterRequest(BaseModel):
    user_id: UUID
    device_token: str
    platform: str