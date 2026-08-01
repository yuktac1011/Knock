import numpy as np
from sklearn.ensemble import IsolationForest
from typing import List, Tuple

class AnomalyDetectorML:
    def __init__(self):
        # Initialize Isolation Forest model
        self.model = IsolationForest(
            n_estimators=100, 
            contamination=0.05, 
            random_state=42
        )
        self.is_trained = False
        self._initialize_synthetic_baseline()

    def _initialize_synthetic_baseline(self):
        """Train model on synthetic baseline traffic features."""
        # Feature vector: [hour_of_day, payload_size_bytes, geo_index, call_frequency]
        normal_traffic = np.random.normal(loc=[14, 500, 1, 50], scale=[3, 100, 0.5, 10], size=(500, 4))
        self.model.fit(normal_traffic)
        self.is_trained = True

    def predict_anomaly_score(
        self, 
        hour: int, 
        payload_size: int, 
        geo_index: int, 
        frequency: int
    ) -> float:
        """
        Computes an anomaly score normalized between 0.0 (normal) and 1.0 (highly anomalous).
        """
        feature_vector = np.array([[hour, payload_size, geo_index, frequency]])
        # Decision function returns negative values for anomalies
        raw_score = self.model.decision_function(feature_vector)[0]
        
        # Normalize score to [0.0, 1.0] range
        # Higher score = higher anomaly probability
        normalized_score = 1.0 - (1.0 / (1.0 + np.exp(-raw_score * 5)))
        return round(float(np.clip(normalized_score, 0.0, 1.0)), 3)

# Global instance
ml_engine = AnomalyDetectorML()