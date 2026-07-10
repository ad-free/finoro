from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.deps import get_current_user, parse_id
from app.modules.identity.models import User
from app.modules.onboarding.schemas import OnboardingResponse, OnboardingUpdate
from app.modules.onboarding.service import (
    get_onboarding,
    update_onboarding,
)

router = APIRouter(tags=["onboarding"])


@router.get("/businesses/{business_id}/onboarding", response_model=OnboardingResponse)
async def get_onboarding_endpoint(
    business_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    return await get_onboarding(db, bid)


@router.put("/businesses/{business_id}/onboarding", response_model=OnboardingResponse)
async def update_onboarding_endpoint(
    business_id: str,
    body: OnboardingUpdate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    ob = await update_onboarding(db, bid, user.id, **body.model_dump())
    return ob
