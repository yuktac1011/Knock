import uuid
import enum
from datetime import datetime
from sqlalchemy import Column, String, DateTime, Float, Boolean, Integer, JSON, Enum, ForeignKey, Text, Table
from sqlalchemy.dialects.postgresql import UUID, ARRAY
from sqlalchemy.orm import relationship
from app.core.database import Base

class ServiceStatus(str, enum.Enum):
    ACTIVE = "active"
    FLAGGED = "flagged"
    QUARANTINED = "quarantined"
    REVOKED = "revoked"

class PolicyStatus(str, enum.Enum):
    DRAFT = "draft"
    SIMULATED = "simulated"
    ACTIVE = "active"
    ARCHIVED = "archived"

class IncidentStatus(str, enum.Enum):
    OPEN = "open"
    ACKNOWLEDGED = "acknowledged"
    CONTAINED = "contained"
    RESOLVED = "resolved"
    FALSE_POSITIVE = "false_positive"

class DecisionEnum(str, enum.Enum):
    ALLOW = "allow"
    FLAG = "flag"
    BLOCK = "block"

class UserRole(str, enum.Enum):
    SOC_ENGINEER = "soc_engineer"
    PLATFORM_ENGINEER = "platform_engineer"
    CISO_READONLY = "ciso_readonly"

# --- DB Models ---

class ServiceIdentity(Base):
    __tablename__ = "service_identities"

    service_id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(128), unique=True, nullable=False, index=True)
    public_key = Column(Text, nullable=False)  # REQ-3.1.5: Only public key stored
    svid = Column(Text, nullable=True)
    issued_at = Column(DateTime, default=datetime.utcnow)
    expires_at = Column(DateTime, nullable=True)
    status = Column(Enum(ServiceStatus), default=ServiceStatus.ACTIVE, nullable=False)
    registered_at = Column(DateTime, default=datetime.utcnow)
    metadata_info = Column(JSON, default={})  # cluster, namespace, etc.

    trust_score = relationship("TrustScoreRecord", back_populates="service", uselist=False, cascade="all, delete-orphan")

class IdentityAuditLog(Base):
    __tablename__ = "identity_audit_logs"

    log_id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    # Changed nullable=False -> nullable=True to allow logging unauthorized attempts from unknown identities
    service_id = Column(UUID(as_uuid=True), ForeignKey("service_identities.service_id", ondelete="CASCADE"), nullable=True)
    event_type = Column(String(64), nullable=False) # issued, rotated, revoked, quarantined, breach_attempt_rejected
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    actor = Column(String(128), default="system")

class Policy(Base):
    __tablename__ = "policies"

    policy_id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(128), nullable=False)
    rego_source = Column(Text, nullable=False)
    conditions = Column(JSON, default=[])  # e.g. ["time_window", "geo_allowlist"]
    version = Column(Integer, default=1)
    created_by = Column(UUID(as_uuid=True), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    status = Column(Enum(PolicyStatus), default=PolicyStatus.DRAFT, nullable=False)
    ed25519_signature = Column(Text, nullable=True)  # REQ-3.2.5
    signed_by = Column(UUID(as_uuid=True), nullable=True)
    app_owner_public_key = Column(Text, nullable=True)
    signature_verified = Column(Boolean, default=False)

class RequestEvent(Base):
    __tablename__ = "request_events"

    event_id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    source_service_id = Column(UUID(as_uuid=True), ForeignKey("service_identities.service_id"), nullable=False, index=True)
    dest_service_id = Column(UUID(as_uuid=True), ForeignKey("service_identities.service_id"), nullable=False, index=True)
    decision = Column(Enum(DecisionEnum), nullable=False)
    reason = Column(Text, nullable=False)
    anomaly_score = Column(Float, default=0.0)
    geo_origin = Column(String(64), nullable=True)
    payload_hash = Column(String(128), nullable=True)
    payload_shape_vector = Column(JSON, nullable=True)
    graph_edge_novel = Column(Boolean, default=False)
    trust_score_at_decision = Column(Float, default=1.0)
    latency_ms = Column(Float, default=0.0)

class BaselineProfile(Base):
    __tablename__ = "baseline_profiles"

    service_id = Column(UUID(as_uuid=True), ForeignKey("service_identities.service_id", ondelete="CASCADE"), primary_key=True)
    avg_calls_per_min = Column(Float, default=0.0)
    typical_destinations = Column(JSON, default=[])
    payload_shape_centroid = Column(JSON, default=[])
    typical_hours = Column(JSON, default=[])
    typical_geo_origins = Column(JSON, default=[])
    last_trained_at = Column(DateTime, default=datetime.utcnow)

class CallGraphEdge(Base):
    __tablename__ = "call_graph_edges"

    source_service_id = Column(UUID(as_uuid=True), ForeignKey("service_identities.service_id", ondelete="CASCADE"), primary_key=True)
    dest_service_id = Column(UUID(as_uuid=True), ForeignKey("service_identities.service_id", ondelete="CASCADE"), primary_key=True)
    first_seen_at = Column(DateTime, default=datetime.utcnow)
    call_count = Column(Integer, default=1)
    is_baseline_edge = Column(Boolean, default=True)

class TrustScoreRecord(Base):
    __tablename__ = "trust_score_records"

    service_id = Column(UUID(as_uuid=True), ForeignKey("service_identities.service_id", ondelete="CASCADE"), primary_key=True)
    current_score = Column(Float, default=1.0, nullable=False)
    last_updated_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    decay_events = Column(Integer, default=0)
    recovery_rate = Column(Float, default=0.05)  # gained per interval of clean behavior

    service = relationship("ServiceIdentity", back_populates="trust_score")

class Incident(Base):
    __tablename__ = "incidents"

    incident_id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    triggering_event_ids = Column(JSON, default=[])
    status = Column(Enum(IncidentStatus), default=IncidentStatus.OPEN, nullable=False, index=True)
    assigned_to = Column(UUID(as_uuid=True), nullable=True)
    opened_at = Column(DateTime, default=datetime.utcnow)
    resolved_at = Column(DateTime, nullable=True)
    actions_taken = Column(JSON, default=[])

class User(Base):
    __tablename__ = "users"

    user_id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String(255), unique=True, nullable=False, index=True)
    hashed_password = Column(String(255), nullable=False)
    role = Column(Enum(UserRole), default=UserRole.SOC_ENGINEER, nullable=False)
    device_tokens = Column(JSON, default=[])
    biometric_enabled = Column(Boolean, default=False)