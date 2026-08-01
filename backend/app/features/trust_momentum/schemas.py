from pydantic import BaseModel, Field
from typing import Optional
from uuid import UUID
from datetime import datetime

class TrustPhysicsStateResponse(BaseModel):
    service_id: UUID
    trust_position: float = Field(..., description="Current trust state x(t) in range [0.0, 1.0]")
    velocity: float = Field(..., description="Trust rate of change v(t)")
    damping_factor: float = Field(..., description="System damping coefficient gamma")
    spring_constant: float = Field(..., description="Hooke's spring constant k pulling trust back to 1.0")
    last_updated_at: datetime

    class Config:
        from_attributes = True

class ImpulseApplyPayload(BaseModel):
    anomaly_severity: float = Field(..., ge=0.0, le=1.0, example=0.85, description="Impulse kick strength S")
    delta_time: float = Field(default=1.0, ge=0.01, le=10.0, description="Time step dt in seconds")

class PhysicsTickResponse(BaseModel):
    service_id: UUID
    old_trust: float
    new_trust: float
    new_velocity: float
    impulse_applied: float
    recovery_force: float