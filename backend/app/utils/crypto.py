import base64
import time
from typing import Dict, Any, Optional
import jwt
from cryptography.hazmat.primitives.asymmetric import ed25519
from cryptography.exceptions import InvalidSignature
from app.core.config import settings

def generate_ed25519_keypair() -> tuple[str, str]:
    """Generates an Ed25519 private/public keypair encoded in Base64."""
    private_key = ed25519.Ed25519PrivateKey.generate()
    public_key = private_key.public_key()
    
    priv_bytes = private_key.private_bytes_raw()
    pub_bytes = public_key.public_bytes_raw()
    
    return base64.b64encode(priv_bytes).decode('utf-8'), base64.b64encode(pub_bytes).decode('utf-8')

def verify_ed25519_signature(public_key_b64: str, message: bytes, signature_b64: str) -> bool:
    """Verifies an Ed25519 signature given a Base64 encoded public key and signature."""
    try:
        pub_bytes = base64.b64decode(public_key_b64)
        sig_bytes = base64.b64decode(signature_b64)
        
        public_key = ed25519.Ed25519PublicKey.from_public_bytes(pub_bytes)
        public_key.verify(sig_bytes, message)
        return True
    except (InvalidSignature, ValueError, Exception):
        return False

def create_svid_token(
    service_id: str,
    purpose: str,
    origin_service: str,
    valid_time_window: Dict[str, str],
    ttl_seconds: int = settings.SVID_DEFAULT_TTL_SECONDS
) -> str:
    """Creates an intent-bound SVID JWT token (REQ-3.1.7)."""
    now = int(time.time())
    payload = {
        "sub": str(service_id),
        "purpose": purpose,
        "origin_service": origin_service,
        "valid_time_window": valid_time_window,
        "iat": now,
        "exp": now + ttl_seconds
    }
    return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM)

def decode_svid_token(token: str) -> Optional[Dict[str, Any]]:
    """Decodes and validates a SVID JWT token."""
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        return payload
    except jwt.PyJWTError:
        return None