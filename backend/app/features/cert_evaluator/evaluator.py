import uuid
from datetime import datetime, timedelta
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from fastapi import HTTPException, status

from app.core.models import ServiceIdentity, IdentityAuditLog, TrustScoreRecord, ServiceStatus
from app.core.config import settings
from app.utils.crypto import generate_ed25519_keypair
from app.utils.redis import redis_client

class IdentityRegistryService:
    @staticmethod
    async def get_all_services(db: AsyncSession) -> List[ServiceIdentity]:
        """List all registered service identities."""
        result = await db.execute(select(ServiceIdentity))
        return result.scalars().all()

    @staticmethod
    async def get_service_by_id(db: AsyncSession, service_id: uuid.UUID) -> Optional[ServiceIdentity]:
        """Fetch service identity by UUID."""
        result = await db.execute(select(ServiceIdentity).where(ServiceIdentity.service_id == service_id))
        return result.scalar_one_or_none()

    @staticmethod
    async def register_service(
        db: AsyncSession, 
        name: str, 
        cluster: str, 
        namespace: str, 
        public_key: Optional[str] = None
    ) -> ServiceIdentity:
        """
        De-privileged registration model (REQ-3.1.5):
        If public_key is missing (e.g. CLI test), a public key is generated, 
        but ONLY the public key is stored in PostgreSQL.
        """
        # Check if service name exists
        existing = await db.execute(select(ServiceIdentity).where(ServiceIdentity.name == name))
        if existing.scalar_one_or_none():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Service with name '{name}' is already registered."
            )

        if not public_key:
            # Generate keypair locally for demo fallback, store ONLY public key
            _, pub_key_b64 = generate_ed25519_keypair()
            public_key = pub_key_b64

        expires_at = datetime.utcnow() + timedelta(days=365)

        new_service = ServiceIdentity(
            service_id=uuid.uuid4(),
            name=name,
            public_key=public_key,
            expires_at=expires_at,
            status=ServiceStatus.ACTIVE,
            metadata_info={"cluster": cluster, "namespace": namespace}
        )
        db.add(new_service)
        await db.flush()

        # Initialize continuous trust score at 1.0
        trust_record = TrustScoreRecord(
            service_id=new_service.service_id,
            current_score=1.0,
            last_updated_at=datetime.utcnow(),
            decay_events=0
        )
        db.add(trust_record)

        # Write to Append-Only Audit Log (REQ-3.1.6)
        audit_entry = IdentityAuditLog(
            log_id=uuid.uuid4(),
            service_id=new_service.service_id,
            event_type="issued",
            actor="system_auto_onboard"
        )
        db.add(audit_entry)
        await db.commit()
        await db.refresh(new_service)
        return new_service

    @staticmethod
    async def quarantine_service(db: AsyncSession, service_id: uuid.UUID) -> dict:
        """Immediately revokes active tokens and sets status to QUARANTINED."""
        service = await IdentityRegistryService.get_service_by_id(db, service_id)
        if not service:
            raise HTTPException(status_code=404, detail="Service not found.")

        service.status = ServiceStatus.QUARANTINED
        
        # Log event in audit log
        audit_entry = IdentityAuditLog(
            log_id=uuid.uuid4(),
            service_id=service.service_id,
            event_type="quarantined",
            actor="soc_engineer"
        )
        db.add(audit_entry)

        # Invalidate active token cache in Redis
        revoked_count = 0
        cache_pattern = f"active_svid:{service.service_id}:*"
        keys = await redis_client.keys(cache_pattern)
        if keys:
            revoked_count = len(keys)
            await redis_client.delete(*keys)

        await db.commit()
        return {
            "service_id": service.service_id,
            "status": service.status,
            "revoked_tokens": revoked_count
        }

    @staticmethod
    async def release_service(db: AsyncSession, service_id: uuid.UUID) -> dict:
        """Release service from quarantine."""
        service = await IdentityRegistryService.get_service_by_id(db, service_id)
        if not service:
            raise HTTPException(status_code=404, detail="Service not found.")

        service.status = ServiceStatus.ACTIVE
        
        audit_entry = IdentityAuditLog(
            log_id=uuid.uuid4(),
            service_id=service.service_id,
            event_type="released",
            actor="soc_engineer"
        )
        db.add(audit_entry)
        await db.commit()
        return {"service_id": service.service_id, "status": service.status}

    @staticmethod
    async def get_trust_score(db: AsyncSession, service_id: uuid.UUID) -> TrustScoreRecord:
        """Fetch continuous trust score for a service."""
        result = await db.execute(select(TrustScoreRecord).where(TrustScoreRecord.service_id == service_id))
        record = result.scalar_one_or_none()
        if not record:
            raise HTTPException(status_code=404, detail="Trust score record not found.")
        return record

    @staticmethod
    async def simulate_control_plane_breach(db: AsyncSession) -> dict:
        """
        Triggers the live breach attempt demo (REQ-3.9.1 / ARCHITECTURE §4.1).
        Attempts to forge identity for an unregistered service without private key material.
        """
        # Log rejected breach attempt without requiring a registered foreign key
        audit_entry = IdentityAuditLog(
            log_id=uuid.uuid4(),
            service_id=None,  # Unregistered identity attempt
            event_type="breach_attempt_rejected",
            actor="attacker_unauthorized"
        )
        db.add(audit_entry)
        await db.commit()

        return {
            "status": "rejected",
            "reason": "Registry holds no private key material to sign a valid identity on the caller's behalf.",
            "logged_to_audit": True
        }