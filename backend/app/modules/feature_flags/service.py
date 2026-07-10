from __future__ import annotations

import uuid
from typing import Any

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.crud_base import create_entity, delete_entity, get_entity_or_error, list_entities, update_entity
from app.modules.feature_flags.models import FeatureFlag


async def create_feature_flag(db: AsyncSession, business_id: uuid.UUID, user_id: uuid.UUID, **data: Any) -> FeatureFlag:
    key = data.pop("key")
    return await create_entity(
        db, FeatureFlag, business_id, user_id, data, flag_key=key, is_enabled=data.get("is_enabled", False)
    )


async def list_feature_flags(db: AsyncSession, business_id: uuid.UUID) -> list[FeatureFlag]:
    items, _ = await list_entities(
        db, FeatureFlag, business_id, page=1, per_page=9999, order_by=FeatureFlag.flag_key.asc()
    )
    return list(items)


async def get_feature_flag(db: AsyncSession, business_id: uuid.UUID, flag_id: uuid.UUID) -> FeatureFlag:
    return await get_entity_or_error(db, FeatureFlag, business_id, flag_id, "Feature flag")


async def update_feature_flag(db: AsyncSession, business_id: uuid.UUID, flag_id: uuid.UUID, **data: Any) -> FeatureFlag:
    return await update_entity(db, FeatureFlag, business_id, flag_id, data)


async def delete_feature_flag(db: AsyncSession, business_id: uuid.UUID, flag_id: uuid.UUID) -> None:
    await delete_entity(db, FeatureFlag, business_id, flag_id)
