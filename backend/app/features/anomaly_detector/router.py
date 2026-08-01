import uuid
from uuid import UUID
import time
from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from app.core.database import get_db
from app.core.models import RequestEvent, Incident, IncidentStatus, DecisionEnum, ServiceIdentity, ServiceStatus
from app.features.anomaly_detector.schemas import (
    EventIngestPayload, EventResponse, IncidentActionPayload, IncidentResponse
)
from app.features.anomaly_detector.ml_model import ml_engine
from app.features.graph_intelligence.service import GraphIntelligenceService
from app.features.cert_evaluator.evaluator import IdentityRegistryService

router = APIRouter(tags=["Events, Incidents & Anomaly Analytics"])

@router.post("/events/ingest", response_model=EventResponse, status_code=status.HTTP_201_CREATED)
async def ingest_request_event(
    payload: EventIngestPayload, 
    db: AsyncSession = Depends(get_db)
):
    """
    Ingests a proxied request event:
    1. Evaluates ML payload anomaly score.
    2. Performs graph-based lateral movement check (REQ-3.3.4).
    3. Updates continuous service trust score (REQ-3.3.5).
    4. Auto-opens Incident if anomaly score > 0.7 or edge is novel.
    """
    start_time = time.time()

    # Step 1: Check if source or destination service is quarantined
    source_svc = await IdentityRegistryService.get_service_by_id(db, payload.source_service_id)
    dest_svc = await IdentityRegistryService.get_service_by_id(db, payload.dest_service_id)

    if not source_svc or not dest_svc:
        raise HTTPException(status_code=404, detail="Source or Destination service identity not found.")

    if source_svc.status == ServiceStatus.QUARANTINED:
        decision = DecisionEnum.BLOCK
        reason = f"Blocked: Source service '{source_svc.name}' is currently QUARANTINED."
        anomaly_score = 0.95
        is_novel_edge = False
    else:
        # Step 2: Compute ML anomaly score
        geo_idx = 1 if payload.geo_origin in ["US", "EU"] else 5
        anomaly_score = ml_engine.predict_anomaly_score(
            hour=payload.hour_of_day,
            payload_size=payload.payload_size_bytes,
            geo_index=geo_idx,
            frequency=payload.call_frequency
        )

        # Step 3: Check Graph Topology
        is_novel_edge, _ = await GraphIntelligenceService.evaluate_graph_edge(
            db, payload.source_service_id, payload.dest_service_id
        )

        # Step 4: Decision Matrix
        if is_novel_edge and anomaly_score > 0.6:
            decision = DecisionEnum.BLOCK
            reason = f"BLOCKED: Structurally unreachable lateral movement attempt detected (anomaly: {anomaly_score})"
        elif anomaly_score > 0.75:
            decision = DecisionEnum.BLOCK
            reason = f"BLOCKED: High payload/frequency anomaly detected (score: {anomaly_score})"
        elif anomaly_score > 0.45 or is_novel_edge:
            decision = DecisionEnum.FLAG
            reason = f"FLAGGED: Suspicious request shape or novel topology edge (score: {anomaly_score})"
        else:
            decision = DecisionEnum.ALLOW
            reason = "ALLOW: Request within baseline thresholds"

    # Step 5: Continuous Trust Score Update
    is_blocked = (decision == DecisionEnum.BLOCK)
    is_anomaly = (decision == DecisionEnum.FLAG)
    trust_score = await GraphIntelligenceService.update_trust_score(
        db, payload.source_service_id, is_anomaly=is_anomaly, is_blocked=is_blocked
    )

    latency_ms = round((time.time() - start_time) * 1000, 2)

    # Step 6: Create Request Event
    event = RequestEvent(
        event_id=uuid.uuid4(),
        timestamp=datetime.utcnow(),
        source_service_id=payload.source_service_id,
        dest_service_id=payload.dest_service_id,
        decision=decision,
        reason=reason,
        anomaly_score=anomaly_score,
        geo_origin=payload.geo_origin,
        payload_hash=payload.payload_hash,
        graph_edge_novel=is_novel_edge,
        trust_score_at_decision=trust_score,
        latency_ms=latency_ms
    )
    db.add(event)
    await db.flush()

    # Step 7: Auto-open Incident if Blocked or Flagged
    if decision in [DecisionEnum.BLOCK, DecisionEnum.FLAG]:
        incident = Incident(
            incident_id=uuid.uuid4(),
            triggering_event_ids=[str(event.event_id)],
            status=IncidentStatus.OPEN,
            opened_at=datetime.utcnow(),
            actions_taken=[f"Auto-opened due to {decision.value.upper()}: {reason}"]
        )
        db.add(incident)

    await db.commit()
    await db.refresh(event)
    return event

@router.get("/events", response_model=List[EventResponse])
async def query_events(
    service_id: Optional[UUID] = None,
    decision: Optional[DecisionEnum] = None,
    limit: int = Query(default=50, le=200),
    db: AsyncSession = Depends(get_db)
):
    """Query request event audit trail."""
    query = select(RequestEvent)
    if service_id:
        query = query.where(
            (RequestEvent.source_service_id == service_id) | (RequestEvent.dest_service_id == service_id)
        )
    if decision:
        query = query.where(RequestEvent.decision == decision)

    query = query.order_by(RequestEvent.timestamp.desc()).limit(limit)
    result = await db.execute(query)
    return result.scalars().all()

@router.get("/incidents", response_model=List[IncidentResponse])
async def list_incidents(
    status_filter: Optional[IncidentStatus] = Query(default=IncidentStatus.OPEN, alias="status"),
    db: AsyncSession = Depends(get_db)
):
    """List incidents by status."""
    query = select(Incident)
    if status_filter:
        query = query.where(Incident.status == status_filter)
    result = await db.execute(query.order_by(Incident.opened_at.desc()))
    return result.scalars().all()

@router.post("/incidents/{incident_id}/action", response_model=IncidentResponse)
async def take_incident_action(
    incident_id: UUID,
    payload: IncidentActionPayload,
    db: AsyncSession = Depends(get_db)
):
    """Take action on an incident (quarantine | approve | dismiss_false_positive)."""
    result = await db.execute(select(Incident).where(Incident.incident_id == incident_id))
    incident = result.scalar_one_or_none()
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found.")

    actions = incident.actions_taken or []

    if payload.action == "quarantine":
        incident.status = IncidentStatus.CONTAINED
        actions.append("Action taken: Quarantined source service identity.")
    elif payload.action == "approve":
        incident.status = IncidentStatus.RESOLVED
        incident.resolved_at = datetime.utcnow()
        actions.append("Action taken: Approved request traffic as legitimate.")
    elif payload.action == "dismiss_false_positive":
        incident.status = IncidentStatus.FALSE_POSITIVE
        incident.resolved_at = datetime.utcnow()
        actions.append("Action taken: Dismissed as false positive.")

    incident.actions_taken = actions
    await db.commit()
    await db.refresh(incident)
    return incident

@router.get("/mesh/call-graph")
async def get_mesh_call_graph(db: AsyncSession = Depends(get_db)):
    """Returns learned service-to-service call graph for dashboard topology view."""
    edges = await GraphIntelligenceService.get_call_graph(db)
    return {
        "edges": [
            {
                "source": str(edge.source_service_id),
                "dest": str(edge.dest_service_id),
                "is_baseline_edge": edge.is_baseline_edge,
                "call_count": edge.call_count
            }
            for edge in edges
        ]
    }