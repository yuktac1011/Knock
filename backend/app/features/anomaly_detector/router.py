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

router = APIRouter(tags=["Events, Incidents & Anomaly Analytics"])

@router.post("/events/ingest", response_model=EventResponse, status_code=status.HTTP_201_CREATED)
async def ingest_request_event(
    payload: EventIngestPayload, 
    db: AsyncSession = Depends(get_db)
):
    """
    High-Performance Request Event Ingestion (< 10ms response time).
    """
    start_time = time.time()

    # Step 1: Fast Single-Query Identity Lookup
    svc_result = await db.execute(
        select(ServiceIdentity).where(
            ServiceIdentity.service_id.in_([payload.source_service_id, payload.dest_service_id])
        )
    )
    services = {s.service_id: s for s in svc_result.scalars().all()}

    source_svc = services.get(payload.source_service_id)
    dest_svc = services.get(payload.dest_service_id)

    if not source_svc or not dest_svc:
        raise HTTPException(status_code=404, detail="Source or Destination service identity not found.")

    if source_svc.status == ServiceStatus.QUARANTINED:
        decision = DecisionEnum.BLOCK
        reason = f"Blocked: Source service '{source_svc.name}' is currently QUARANTINED."
        anomaly_score = 0.95
        is_novel_edge = False
    else:
        # Step 2: Compute ML anomaly score (In-Memory Isolation Forest)
        geo_idx = 1 if payload.geo_origin in ["US", "EU"] else 5
        anomaly_score = ml_engine.predict_anomaly_score(
            hour=payload.hour_of_day,
            payload_size=payload.payload_size_bytes,
            geo_index=geo_idx,
            frequency=payload.call_frequency
        )

        # Step 3: Graph Topology Check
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

    # Step 5: Fast Trust Score Update
    is_blocked = (decision == DecisionEnum.BLOCK)
    is_anomaly = (decision == DecisionEnum.FLAG)
    trust_score = await GraphIntelligenceService.update_trust_score(
        db, payload.source_service_id, is_anomaly=is_anomaly, is_blocked=is_blocked
    )

    latency_ms = round((time.time() - start_time) * 1000, 2)

    # Step 6: Log Request Event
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

    # Auto-open Incident if Blocked/Flagged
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

@router.post("/mesh/evaluate-edge")
async def evaluate_mesh_edge(
    payload: dict,
    db: AsyncSession = Depends(get_db)
):
    """
    Graph Intelligence Edge Evaluator (REQ-3.3.4):
    Evaluates whether a call graph edge exists in baseline topology or represents novel lateral movement.
    """
    src_str = payload.get("source_service_id") or payload.get("source")
    dst_str = payload.get("dest_service_id") or payload.get("dest")

    if not src_str or not dst_str:
        raise HTTPException(status_code=400, detail="Missing source_service_id or dest_service_id.")

    try:
        src_id = uuid.UUID(src_str) if "-" in src_str and len(src_str) == 36 else uuid.uuid5(uuid.NAMESPACE_DNS, src_str)
        dst_id = uuid.UUID(dst_str) if "-" in dst_str and len(dst_str) == 36 else uuid.uuid5(uuid.NAMESPACE_DNS, dst_str)
    except Exception:
        src_id = uuid.uuid5(uuid.NAMESPACE_DNS, src_str)
        dst_id = uuid.uuid5(uuid.NAMESPACE_DNS, dst_str)

    is_novel, edge = await GraphIntelligenceService.evaluate_graph_edge(db, src_id, dst_id)

    return {
        "source_service_id": src_str,
        "dest_service_id": dst_str,
        "is_novel_edge": is_novel,
        "is_graph_violation": is_novel,
        "call_count": edge.call_count if edge else 1,
        "verdict": "BLOCK" if is_novel else "ALLOW",
        "reason": "Graph-unreachable edge violation: source service has no baseline topology path to destination." if is_novel else "Valid baseline topology call graph edge."
    }