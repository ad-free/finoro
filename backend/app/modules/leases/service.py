from __future__ import annotations

import uuid
from collections.abc import Sequence
from typing import Any

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.crud_base import create_entity, delete_entity, get_entity_or_error, list_entities, update_entity
from app.modules.leases.models import LeaseContract


async def create_lease(db: AsyncSession, business_id: uuid.UUID, user_id: uuid.UUID, **data: Any) -> LeaseContract:
    return await create_entity(db, LeaseContract, business_id, user_id, data)


async def list_leases(
    db: AsyncSession, business_id: uuid.UUID, page: int = 1, per_page: int = 20, search: str | None = None
) -> tuple[Sequence[LeaseContract], int]:
    filters = []
    if search:
        filters.append(LeaseContract.property_name.ilike(f"%{search}%"))
    return await list_entities(
        db, LeaseContract, business_id, page, per_page, filters, LeaseContract.property_name.asc()
    )


async def get_lease(db: AsyncSession, business_id: uuid.UUID, lease_id: uuid.UUID) -> LeaseContract:
    return await get_entity_or_error(db, LeaseContract, business_id, lease_id, "Lease")


async def update_lease(db: AsyncSession, business_id: uuid.UUID, lease_id: uuid.UUID, **data: Any) -> LeaseContract:
    return await update_entity(db, LeaseContract, business_id, lease_id, data)


async def delete_lease(db: AsyncSession, business_id: uuid.UUID, lease_id: uuid.UUID) -> None:
    await delete_entity(db, LeaseContract, business_id, lease_id)
