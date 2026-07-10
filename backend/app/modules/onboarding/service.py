from __future__ import annotations

import uuid
from datetime import UTC, datetime
from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.errors import AppError
from app.modules.onboarding.models import BusinessOnboarding


async def get_onboarding(db: AsyncSession, business_id: uuid.UUID) -> BusinessOnboarding:
    result = await db.execute(select(BusinessOnboarding).where(BusinessOnboarding.business_id == business_id))
    ob = result.scalar_one_or_none()
    if not ob:
        raise AppError("ONBOARDING_NOT_FOUND", "Onboarding progress not found for this business", 404)
    return ob


async def _set_completed_at(ob: BusinessOnboarding) -> None:
    if ob.is_completed and not ob.completed_at:
        ob.completed_at = datetime.now(UTC).isoformat()


async def update_onboarding(
    db: AsyncSession, business_id: uuid.UUID, user_id: uuid.UUID, **data: Any
) -> BusinessOnboarding:
    result = await db.execute(select(BusinessOnboarding).where(BusinessOnboarding.business_id == business_id))
    ob = result.scalar_one_or_none()
    if ob:
        for key, value in data.items():
            if value is not None:
                setattr(ob, key, value)
        await _set_completed_at(ob)
    else:
        ob = BusinessOnboarding(
            business_id=business_id,
            created_by=user_id,
            **data,
        )
        await _set_completed_at(ob)
        db.add(ob)
    await db.flush()
    await db.refresh(ob)
    return ob
