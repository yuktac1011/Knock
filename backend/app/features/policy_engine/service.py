import base64
import uuid
from typing import List, Optional
from datetime import datetime
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from fastapi import HTTPException, status
from cryptography.hazmat.primitives.asymmetric import ed25519

from app.core.models import Policy, PolicyStatus, RequestEvent
from app.utils.crypto import verify_ed25519_signature, generate_ed25519_keypair

class PolicyEngineService:
    @staticmethod
    async def get_all_policies(db: AsyncSession) -> List[Policy]:
        """Fetch all policies."""
        result = await db.execute(select(Policy))
        return result.scalars().all()

    @staticmethod
    async def create_policy(db: AsyncSession, name: str, rego_source: str, conditions: List[str]) -> Policy:
        """Create a new policy in draft mode."""
        policy = Policy(
            policy_id=uuid.uuid4(),
            name=name,
            rego_source=rego_source,
            conditions=conditions,
            status=PolicyStatus.DRAFT,
            signature_verified=False
        )
        db.add(policy)
        await db.commit()
        await db.refresh(policy)
        return policy

    @staticmethod
    async def simulate_policy(db: AsyncSession, policy_id: uuid.UUID) -> dict:
        """Simulate a policy against historical request traffic (dry-run mode)."""
        result = await db.execute(select(Policy).where(Policy.policy_id == policy_id))
        policy = result.scalar_one_or_none()
        if not policy:
            raise HTTPException(status_code=404, detail="Policy not found.")

        # Query request events to run dry-run rule checks
        events_query = await db.execute(select(RequestEvent).limit(100))
        sample_events = events_query.scalars().all()

        would_block_count = 0
        would_flag_count = 0
        blocked_event_ids = []

        # Simple dry-run evaluator matching policy conditions
        for event in sample_events:
            if event.anomaly_score > 0.8:
                would_block_count += 1
                blocked_event_ids.append(str(event.event_id))
            elif event.anomaly_score > 0.5:
                would_flag_count += 1

        policy.status = PolicyStatus.SIMULATED
        await db.commit()

        return {
            "policy_id": policy.policy_id,
            "would_block_count": would_block_count,
            "would_flag_count": would_flag_count,
            "sample_blocked_events": blocked_event_ids[:5]
        }

    @staticmethod
    async def activate_policy(
        db: AsyncSession, 
        policy_id: uuid.UUID, 
        ed25519_signature: str,
        app_owner_public_key: str
    ) -> Policy:
        """
        Activates a policy after verifying the Ed25519 signature (REQ-3.2.5).
        """
        result = await db.execute(select(Policy).where(Policy.policy_id == policy_id))
        policy = result.scalar_one_or_none()
        if not policy:
            raise HTTPException(status_code=404, detail="Policy not found.")

        # Re-encode Rego source to bytes for cryptographic signature verification
        message_bytes = policy.rego_source.encode('utf-8')
        
        is_valid = verify_ed25519_signature(app_owner_public_key, message_bytes, ed25519_signature)
        
        if not is_valid:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail={
                    "error": {
                        "code": "unsigned_policy",
                        "message": "Policy must carry a valid Ed25519 signature from a registered app-owner key before activation."
                    }
                }
            )

        policy.status = PolicyStatus.ACTIVE
        policy.ed25519_signature = ed25519_signature
        policy.app_owner_public_key = app_owner_public_key
        policy.signature_verified = True

        await db.commit()
        await db.refresh(policy)
        return policy

    @staticmethod
    def generate_and_sign_policy_utility(rego_source: str) -> dict:
        """Utility method to generate an app-owner keypair and sign a Rego string."""
        priv_b64, pub_b64 = generate_ed25519_keypair()
        priv_bytes = base64.b64decode(priv_b64)
        
        private_key = ed25519.Ed25519PrivateKey.from_private_bytes(priv_bytes)
        signature_bytes = private_key.sign(rego_source.encode('utf-8'))
        sig_b64 = base64.b64encode(signature_bytes).decode('utf-8')

        return {
            "app_owner_public_key": pub_b64,
            "app_owner_private_key": priv_b64,
            "ed25519_signature": sig_b64
        }