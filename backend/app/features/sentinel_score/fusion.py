from sqlalchemy.ext.asyncio import AsyncSession
import uuid
from typing import Tuple, Dict, Any

# Import our 4 mathematical engines
from app.features.graph_intelligence.service import GraphIntelligenceService
from app.features.cadence_fingerprint.fingerprint import cadence_engine
from app.features.payload_entropy.entropy import entropy_engine
from app.features.immune_system.ais import immune_system

class SentinelFusionEngine:
    
    @staticmethod
    async def evaluate_and_fuse(
        db: AsyncSession,
        source_id: uuid.UUID,
        dest_id: uuid.UUID,
        payload_data: str,
        iat_ms: float,
        weights: dict
    ) -> Tuple[float, str, Dict[str, Any]]:
        
        # 1. Graph Topology Check (Is it a novel lateral movement?)
        is_novel_edge, _ = await GraphIntelligenceService.evaluate_graph_edge(db, source_id, dest_id)
        graph_score = 1.0 if is_novel_edge else 0.0

        # 2. Cadence KL-Divergence (Is it a machine-speed burst?)
        kl_div, cadence_anomaly, _ = cadence_engine.record_interval(str(source_id), iat_ms)
        # Normalize KL div (cap at 2.0 for scoring purposes)
        cadence_score = min(1.0, kl_div / 2.0)

        # 3. Payload Entropy (Is it data exfiltration / high randomness?)
        curr_ent, avg_ent, std_ent, ent_delta, ent_anomaly = entropy_engine.analyze_payload(str(source_id), payload_data)
        # Normalize entropy delta against 3-sigma
        entropy_score = min(1.0, ent_delta / (3 * std_ent)) if std_ent > 0 else (1.0 if ent_anomaly else 0.0)

        # 4. AIS Negative Selection (Is it a zero-day structural attack?)
        ais_anomaly, matched_detectors = immune_system.evaluate_payload(payload_data)
        ais_score = 1.0 if ais_anomaly else 0.0

        # FUSION MATH (Weighted Sum)
        total_weight = weights['graph_weight'] + weights['cadence_weight'] + weights['entropy_weight'] + weights['ais_weight']
        
        fused_score = (
            (graph_score * weights['graph_weight']) +
            (cadence_score * weights['cadence_weight']) +
            (entropy_score * weights['entropy_weight']) +
            (ais_score * weights['ais_weight'])
        ) / total_weight

        fused_score = round(fused_score, 4)

        # Decision Thresholds
        if fused_score >= 0.65:
            decision = "BLOCK"
        elif fused_score >= 0.35:
            decision = "FLAG"
        else:
            decision = "ALLOW"

        breakdown = {
            "graph_intelligence": {"is_novel": is_novel_edge, "normalized_score": graph_score},
            "cadence_biometrics": {"kl_divergence": kl_div, "normalized_score": round(cadence_score, 3)},
            "payload_entropy": {"delta": ent_delta, "is_anomaly": ent_anomaly, "normalized_score": round(entropy_score, 3)},
            "immune_system_ais": {"is_anomaly": ais_anomaly, "matched_detectors": matched_detectors, "normalized_score": ais_score},
            "applied_weights": weights
        }

        return fused_score, decision, breakdown