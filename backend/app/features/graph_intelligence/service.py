import uuid
from datetime import datetime
from typing import List, Tuple
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import update

from app.core.models import CallGraphEdge, TrustScoreRecord, ServiceIdentity, ServiceStatus

class GraphIntelligenceService:
    @staticmethod
    async def evaluate_graph_edge(
        db: AsyncSession, 
        source_id: uuid.UUID, 
        dest_id: uuid.UUID
    ) -> Tuple[bool, CallGraphEdge]:
        """
        Graph-Based Lateral Movement Detection (REQ-3.3.4):
        Checks if the call edge exists in baseline topology.
        If edge does not exist, marks it as graph_edge_novel = True.
        """
        result = await db.execute(
            select(CallGraphEdge).where(
                CallGraphEdge.source_service_id == source_id,
                CallGraphEdge.dest_service_id == dest_id
            )
        )
        edge = result.scalar_one_or_none()

        if edge:
            edge.call_count += 1
            is_novel = False
        else:
            # Structurally unreachable or unseen edge detected!
            is_novel = True

            # Only persist the edge if BOTH endpoints are registered services.
            # If dest_id is an unknown UUID (e.g. a novel-edge attack simulation),
            # recording it would violate the FK constraint on call_graph_edges.
            # We still return is_novel=True so the anomaly detector can block it.
            src_exists = await db.execute(
                select(ServiceIdentity).where(ServiceIdentity.service_id == source_id)
            )
            dst_exists = await db.execute(
                select(ServiceIdentity).where(ServiceIdentity.service_id == dest_id)
            )
            if src_exists.scalar_one_or_none() and dst_exists.scalar_one_or_none():
                edge = CallGraphEdge(
                    source_service_id=source_id,
                    dest_service_id=dest_id,
                    first_seen_at=datetime.utcnow(),
                    call_count=1,
                    is_baseline_edge=False
                )
                db.add(edge)
            else:
                # One or both endpoints not in registry — return a transient edge
                # object (not persisted) so callers still get a valid return value.
                edge = CallGraphEdge(
                    source_service_id=source_id,
                    dest_service_id=dest_id,
                    first_seen_at=datetime.utcnow(),
                    call_count=1,
                    is_baseline_edge=False
                )

        return is_novel, edge

    @staticmethod
    async def update_trust_score(
        db: AsyncSession, 
        service_id: uuid.UUID, 
        is_anomaly: bool, 
        is_blocked: bool
    ) -> float:
        """
        Continuous Trust-Decay Model (REQ-3.3.5):
        Score drops sharply on anomaly/block event and recovers gradually on clean traffic.
        """
        result = await db.execute(
            select(TrustScoreRecord).where(TrustScoreRecord.service_id == service_id)
        )
        record = result.scalar_one_or_none()

        if not record:
            record = TrustScoreRecord(
                service_id=service_id, current_score=1.0, last_updated_at=datetime.utcnow()
            )
            db.add(record)

        if is_blocked:
            # Severe drop on blocked request / lateral movement
            record.current_score = max(0.0, record.current_score - 0.35)
            record.decay_events += 1
        elif is_anomaly:
            # Moderate drop on flagged anomaly
            record.current_score = max(0.0, record.current_score - 0.15)
            record.decay_events += 1
        else:
            # Gradual recovery on clean behavior
            record.current_score = min(1.0, record.current_score + record.recovery_rate)

        record.last_updated_at = datetime.utcnow()
        await db.flush()
        return record.current_score

    @staticmethod
    async def get_call_graph(db: AsyncSession) -> List[CallGraphEdge]:
        """Fetch all call graph edges for mesh visualization."""
        result = await db.execute(select(CallGraphEdge))
        return result.scalars().all()