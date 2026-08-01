from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from uuid import UUID

from app.core.database import get_db
from app.features.policy_engine.schemas import (
    PolicyCreatePayload, PolicyActivatePayload, PolicyResponse, 
    PolicySimulationResponse, SignUtilityRequest, SignUtilityResponse
)
from app.features.policy_engine.service import PolicyEngineService

router = APIRouter(prefix="/policies", tags=["Policies"])

@router.get("", response_model=List[PolicyResponse])
async def list_policies(db: AsyncSession = Depends(get_db)):
    """List all policies with status."""
    return await PolicyEngineService.get_all_policies(db)

@router.post("", response_model=PolicyResponse, status_code=status.HTTP_201_CREATED)
async def create_policy(payload: PolicyCreatePayload, db: AsyncSession = Depends(get_db)):
    """Create a new policy in draft mode."""
    return await PolicyEngineService.create_policy(
        db, name=payload.name, rego_source=payload.rego_source, conditions=payload.conditions
    )

@router.post("/{policy_id}/simulate", response_model=PolicySimulationResponse)
async def simulate_policy(policy_id: UUID, db: AsyncSession = Depends(get_db)):
    """Dry-run a policy against historical traffic without enforcing it."""
    return await PolicyEngineService.simulate_policy(db, policy_id)

@router.post("/{policy_id}/activate", response_model=PolicyResponse)
async def activate_policy(
    policy_id: UUID, 
    payload: PolicyActivatePayload, 
    public_key: str = None,
    db: AsyncSession = Depends(get_db)
):
    """
    Promote a simulated/draft policy to active enforcement after verifying Ed25519 signature (REQ-3.2.5).
    """
    # If public key is not explicitly provided in query, use generated utility key
    if not public_key:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Query parameter 'public_key' (Base64 App Owner Public Key) is required to verify activation."
        )

    return await PolicyEngineService.activate_policy(
        db, policy_id, payload.ed25519_signature, public_key
    )

@router.post("/generate-keys-and-sign", response_model=SignUtilityResponse)
async def generate_keys_and_sign_utility(payload: SignUtilityRequest):
    """Helper tool for testing/demo: generates keypair and signs Rego source with Ed25519."""
    return PolicyEngineService.generate_and_sign_policy_utility(payload.rego_source)