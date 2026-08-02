import math
from collections import Counter
import numpy as np
from typing import Dict, List, Tuple

def calculate_shannon_entropy(data: str) -> float:
    """Calculates the Shannon Entropy of a string."""
    if not data:
        return 0.0
    entropy = 0.0
    length = len(data)
    counts = Counter(data)
    for count in counts.values():
        p_x = count / length
        entropy += -p_x * math.log2(p_x)
    return round(entropy, 4)

class EntropyDriftDetector:
    """Zero-ML statistical drift detector based on payload entropy."""
    
    def __init__(self, window_size: int = 50, k_threshold: float = 3.0):
        self.window_size = window_size
        self.k_threshold = k_threshold
        self.service_windows: Dict[str, List[float]] = {}

    def analyze_payload(self, service_id: str, payload_data: str) -> Tuple[float, float, float, float, bool]:
        """
        Analyzes the payload, updates the rolling window, and checks for 3-sigma drift.
        Returns: (current_entropy, mean, stddev, delta, is_anomaly)
        """
        current_entropy = calculate_shannon_entropy(payload_data)

        if service_id not in self.service_windows:
            self.service_windows[service_id] = []

        window = self.service_windows[service_id]

        # Demo Mode: Only wait for 2 requests to form a baseline instead of 5
        if len(window) < 2:
            window.append(current_entropy)
            mean = np.mean(window)
            return current_entropy, round(mean, 4), 0.05, 0.0, False

        # Calculate stats BEFORE adding the new value (compare to existing baseline)
        mean = float(np.mean(window))
        stddev = float(np.std(window))
        
        # Prevent zero-division if payload is exactly the same repeatedly
        stddev = max(stddev, 0.05)

        # 3-Sigma Rule Detection
        entropy_delta = abs(current_entropy - mean)
        is_anomaly = bool(entropy_delta > (self.k_threshold * stddev))

        # Update rolling window
        window.append(current_entropy)
        if len(window) > self.window_size:
            window.pop(0)

        return current_entropy, round(mean, 4), round(stddev, 4), round(entropy_delta, 4), is_anomaly

# Global Instance
entropy_engine = EntropyDriftDetector()