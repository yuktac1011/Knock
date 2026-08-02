import random
import string
from typing import Set, Tuple, List

class ArtificialImmuneSystem:
    """
    Bio-inspired Negative Selection Algorithm.
    Uses character N-grams as 'peptides' (features).
    """
    def __init__(self, n_gram_size: int = 3):
        self.n_gram_size = n_gram_size
        self.self_repertoire: Set[str] = set()
        self.detector_population: Set[str] = set()
        self.is_trained = False

    def _extract_ngrams(self, text: str) -> Set[str]:
        """Extracts overlapping substrings of length N."""
        if len(text) < self.n_gram_size:
            return {text}
        return {text[i:i+self.n_gram_size] for i in range(len(text) - self.n_gram_size + 1)}

    def train_self_tolerance(self, normal_payloads: List[str]):
        """Step 1 & 2: Define 'Self' and destroy matching detectors."""
        # 1. Define Self
        for payload in normal_payloads:
            self.self_repertoire.update(self._extract_ngrams(payload))

        # 2. Generate Random Detectors (T-Cells)
        # BUGFIX: We must include all punctuation so it can catch SQL/XSS symbols!
        chars = string.ascii_letters + string.digits + string.punctuation + " "
        generated_detectors = set()
        
        # Increased population from 5k to 40k to ensure a tight net (high coverage)
        for _ in range(40000):
            candidate = "".join(random.choices(chars, k=self.n_gram_size))
            generated_detectors.add(candidate)

        # 3. Negative Selection (The thymus process)
        # Destroy any detector that matches 'Self'. Keep the rest.
        self.detector_population = generated_detectors - self.self_repertoire
        self.is_trained = True

    def evaluate_payload(self, payload: str) -> Tuple[bool, List[str]]:
        """
        Step 3: Circulation.
        If the payload contains any N-gram present in the detector population,
        it is 'Non-Self' (an anomaly).
        """
        if not self.is_trained:
            return False, []

        payload_ngrams = self._extract_ngrams(payload)
        
        # Intersection between payload and surviving detectors
        matched = payload_ngrams.intersection(self.detector_population)
        
        is_anomaly = len(matched) > 0
        return is_anomaly, list(matched)[:5]  # Return up to 5 matching patterns

# Global instance
immune_system = ArtificialImmuneSystem(n_gram_size=3)

# Pre-train the immune system on a basic JSON baseline
baseline_data = [
    '{"user_id": 12345, "action": "login", "status": "success"}',
    '{"account": "admin", "role": "superuser"}',
    '{"amount": 500, "currency": "USD"}'
]
immune_system.train_self_tolerance(baseline_data)