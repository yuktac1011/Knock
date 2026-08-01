from pydantic import BaseModel, Field
from typing import List, Optional
from uuid import UUID
from datetime import datetime
from app.core.models import PolicyStatus

class PolicyCreatePayload(BaseModel):
    name: str = Field(..., example="business-hours-only-payments-access")
    rego_source: str = Field(
        ..., 
        example="package nulltrust.allow\n\ndefault allow = false\nallow { input.time >= 9; input.time <= 17 }"
    )
    conditions: List[str] = Field(default=["time_window", "geo_allowlist"])

class PolicyActivatePayload(BaseModel):
    ed25519_signature: str = Field(
        ..., 
        description="Base64 encoded Ed25519 signature signed by app-owner private key"
    )

class PolicySimulationResponse(BaseModel):
    policy_id: UUID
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
    created_at: datetime

    class Config:
        from_attributes = True

class SignUtilityRequest(BaseModel):
    rego_source: str

class SignUtilityResponse(BaseModel):
    app_owner_public_key: str
    app_owner_private_key: str
    ed25519_signature: str