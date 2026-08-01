import math
from fastapi import APIRouter, HTTPException
from uuid import UUID

from app.features.cadence_fingerprint.schemas import CadenceRecordPayload, CadenceAnalysisResponse
from app.features.cadence_fingerprint.fingerprint import cadence_engine, IAT_BINS

router = APIRouter(prefix="/cadence", tags=["Flagship 2: Cadence Fingerprinting (Biometrics)"])

@router.post("/{service_id}/record", response_model=CadenceAnalysisResponse)
async def record_inter_arrival_time(service_id: UUID, payload: CadenceRecordPayload):
    """
    Records an outbound API call inter-arrival interval (ms) and evaluates KL-Divergence rhythm drift.
    """
    svc_str = str(service_id)
    kl_div, is_anomaly, live_hist = cadence_engine.record_interval(svc_str, payload.inter_arrival_time_ms)

    return CadenceAnalysisResponse(
        service_id=service_id,
        kl_divergence=kl_div,
        cadence_drift_anomaly=is_anomaly,
        live_histogram=live_hist,
        baseline_histogram=cadence_engine.default_baseline,
        sample_count=len(cadence_engine.service_windows.get(svc_str, []))
    )

@router.get("/{service_id}", response_model=CadenceAnalysisResponse)
async def get_cadence_fingerprint(service_id: UUID):
    """Fetches the current live IAT cadence fingerprint and KL-divergence score."""
    svc_str = str(service_id)
    window = cadence_engine.service_windows.get(svc_str, [100.0])
    
    # Calculate current state
    counts = {b: 0 for b in IAT_BINS}
    for sample in window:
        counts[cadence_engine._get_bin_key(sample)] += 1
    total = len(window)
    live_hist = {b: counts[b] / total for b in IAT_BINS}

    epsilon = 1e-6
    kl_div = 0.0
    for b in IAT_BINS:
        p_i = live_hist[b] + epsilon
        q_i = cadence_engine.default_baseline[b] + epsilon
        kl_div += p_i * math.log2(p_i / q_i)

    kl_div = round(max(0.0, float(kl_div)), 4)

    return CadenceAnalysisResponse(
        service_id=service_id,
        kl_divergence=kl_div,
        cadence_drift_anomaly=bool(kl_div > 1.25),
        live_histogram=live_hist,
        baseline_histogram=cadence_engine.default_baseline,
        sample_count=len(window)
    )