import numpy as np
import math
from typing import Dict, List, Tuple

# Discrete Inter-Arrival Time (IAT) Histogram Bins in Milliseconds
IAT_BINS = ["0-10ms", "10-50ms", "50-200ms", "200-1000ms", ">1000ms"]

class CadenceFingerprinter:
    """
    Computes KL-Divergence between live request inter-arrival intervals P(x)
    and baseline interval distribution Q(x).
    """

    def __init__(self):
        # Default baseline distribution Q(x) representing steady microservice traffic
        # Most calls fall in 50-200ms or 200-1000ms range
        self.default_baseline = {
            "0-10ms": 0.05,
            "10-50ms": 0.15,
            "50-200ms": 0.50,
            "200-1000ms": 0.25,
            ">1000ms": 0.05
        }
        # In-memory window store per service
        self.service_windows: Dict[str, List[float]] = {}

    def _get_bin_key(self, iat_ms: float) -> str:
        if iat_ms <= 10.0:
            return "0-10ms"
        elif iat_ms <= 50.0:
            return "10-50ms"
        elif iat_ms <= 200.0:
            return "50-200ms"
        elif iat_ms <= 1000.0:
            return "200-1000ms"
        else:
            return ">1000ms"

    def record_interval(self, service_id: str, iat_ms: float) -> Tuple[float, bool, Dict[str, float]]:
        """
        Records a new inter-arrival interval, computes rolling histogram P(x),
        and returns KL-Divergence D_KL(P || Q).
        """
        if service_id not in self.service_windows:
            self.service_windows[service_id] = []

        window = self.service_windows[service_id]
        window.append(iat_ms)
        if len(window) > 50:  # Maintain rolling 50-sample window
            window.pop(0)

        # Compute empirical histogram P(x)
        counts = {b: 0 for b in IAT_BINS}
        for sample in window:
            key = self._get_bin_key(sample)
            counts[key] += 1

        total = len(window)
        live_histogram = {b: counts[b] / total for b in IAT_BINS}

        # Calculate KL-Divergence D_KL(P || Q)
        epsilon = 1e-6  # Smoothing to prevent division by zero
        kl_div = 0.0

        for b in IAT_BINS:
            p_i = live_histogram[b] + epsilon
            q_i = self.default_baseline[b] + epsilon
            kl_div += p_i * math.log2(p_i / q_i)

        kl_div = round(max(0.0, float(kl_div)), 4)
        is_anomaly = bool(kl_div > 1.25)  # Threshold for timing rhythm anomaly

        return kl_div, is_anomaly, live_histogram

# Global Instance
cadence_engine = CadenceFingerprinter()