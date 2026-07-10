from __future__ import annotations

import uuid
from collections.abc import Sequence
from typing import Any, TypeVar

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.errors import NotFoundError

ModelT = TypeVar("ModelT")


async def create_entity(
    db: AsyncSession,
    model: type[ModelT],
    business_id: uuid.UUID,
    user_id: uuid.UUID,
    data: dict[str, Any] | None = None,
    **kwargs: Any,
) -> ModelT:
    merged = {**(data or {}), **kwargs}
    entity = model(business_id=business_id, created_by=user_id, **merged)
    db.add(entity)
    await db.flush()
    await db.refresh(entity)
    return entity


async def list_entities(
    db: AsyncSession,
    model: type[ModelT],
    business_id: uuid.UUID,
    page: int = 1,
    per_page: int = 20,
    filters: list | None = None,
    order_by: Any | None = None,
) -> tuple[Sequence[ModelT], int]:
    query = select(model).where(model.deleted_at.is_(None), model.business_id == business_id)
    if filters:
        query = query.where(*filters)
    count_q = select(func.count()).select_from(query.subquery())
    total = (await db.execute(count_q)).scalar() or 0
    ordered = query.order_by(order_by or model.created_at.desc())
    result = await db.execute(ordered.offset((page - 1) * per_page).limit(per_page))
    return result.scalars().all(), total


async def get_entity(
    db: AsyncSession,
    model: type[ModelT],
    business_id: uuid.UUID,
    id: uuid.UUID,
) -> ModelT | None:
    result = await db.execute(
        select(model).where(model.id == id, model.business_id == business_id, model.deleted_at.is_(None))
    )
    return result.scalar_one_or_none()


async def get_entity_or_error(
    db: AsyncSession,
    model: type[ModelT],
    business_id: uuid.UUID,
    id: uuid.UUID,
    resource_name: str = "Entity",
) -> ModelT:
    entity = await get_entity(db, model, business_id, id)
    if not entity:
        raise NotFoundError(resource_name)
    return entity


async def update_entity(
    db: AsyncSession,
    model: type[ModelT],
    business_id: uuid.UUID,
    id: uuid.UUID,
    data: dict[str, Any],
) -> ModelT:
    entity = await get_entity_or_error(db, model, business_id, id)
    for key, value in data.items():
        if value is not None and hasattr(entity, key):
            setattr(entity, key, value)
    await db.flush()
    await db.refresh(entity)
    return entity


async def delete_entity(
    db: AsyncSession,
    model: type[ModelT],
    business_id: uuid.UUID,
    id: uuid.UUID,
) -> None:
    entity = await get_entity_or_error(db, model, business_id, id)
    entity.deleted_at = func.now()
    await db.flush()
