import uuid
import math
from datetime import datetime
from typing import Tuple
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from app.core.models import TrustScoreRecord

class TrustMomentumEngine:
    """
    Control-Theory Damped Harmonic Oscillator for Continuous Service Trust.
    Equations:
      trust(t) = trust(t-1) + velocity(t-1) * dt
      recovery_force = spring_constant * (1.0 - trust(t-1))
      velocity(t) = (velocity(t-1) * damping_factor) - decay_impulse + recovery_force
    """

    @staticmethod
    async def apply_impulse_and_tick(
        db: AsyncSession,
        service_id: uuid.UUID,
        anomaly_severity: float = 0.0,
        dt: float = 1.0,
        damping_factor: float = 0.85,
        spring_constant: float = 0.12
    ) -> Tuple[float, float, float, float]:
        """
        Calculates 1 physics tick given an anomaly impulse kick and spring recovery force.
        """
        result = await db.execute(
            select(TrustScoreRecord).where(TrustScoreRecord.service_id == service_id)
        )
        record = result.scalar_one_or_none()

        if not record:
            record = TrustScoreRecord(
                service_id=service_id,
                current_score=1.0,
                last_updated_at=datetime.utcnow()
            )
            db.add(record)
            await db.flush()

        old_trust = getattr(record, "current_score", 1.0)
        old_velocity = getattr(record, "velocity", 0.0) or 0.0

        # 1. Calculate Hooke's Spring Recovery Force pulling trust back toward equilibrium (1.0)
        displacement = 1.0 - old_trust
        recovery_force = spring_constant * displacement

        # 2. Anomaly Kick Impulse (Downward acceleration)
        # Non-linear scaling: severe anomalies kick with exponential velocity impact
        decay_impulse = math.pow(anomaly_severity, 1.8) * 0.40

        # 3. Update Velocity with Fluid Damping + Impulse + Recovery
        new_velocity = (old_velocity * damping_factor) - decay_impulse + recovery_force

        # 4. Integrate Position: trust(t) = trust(t-1) + velocity(t) * dt
        new_trust = old_trust + (new_velocity * dt)

        # Clamping position strictly between 0.0 and 1.0
        clamped_trust = max(0.0, min(1.0, new_trust))

        # Bounce or zero velocity if hard boundaries hit
        if clamped_trust in [0.0, 1.0]:
            new_velocity = 0.0

        # Update record
        record.current_score = round(clamped_trust, 4)
        setattr(record, "velocity", round(new_velocity, 4))
        record.last_updated_at = datetime.utcnow()

        if anomaly_severity > 0.3:
            record.decay_events += 1

        await db.commit()
        await db.refresh(record)

        return record.current_score, new_velocity, decay_impulse, recovery_force