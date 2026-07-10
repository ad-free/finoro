from __future__ import annotations

import uuid
from collections.abc import Sequence
from typing import Any

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.crud_base import create_entity, delete_entity, get_entity_or_error, list_entities, update_entity
from app.modules.customers.models import Customer


async def create_customer(db: AsyncSession, business_id: uuid.UUID, user_id: uuid.UUID, **data: Any) -> Customer:
    return await create_entity(db, Customer, business_id, user_id, data)


async def list_customers(
    db: AsyncSession, business_id: uuid.UUID, page: int = 1, per_page: int = 20, search: str | None = None
) -> tuple[Sequence[Customer], int]:
    filters = []
    if search:
        filters.append(Customer.name.ilike(f"%{search}%"))
    return await list_entities(db, Customer, business_id, page, per_page, filters, Customer.name.asc())


async def get_customer(db: AsyncSession, business_id: uuid.UUID, cust_id: uuid.UUID) -> Customer:
    return await get_entity_or_error(db, Customer, business_id, cust_id, "Customer")


async def update_customer(db: AsyncSession, business_id: uuid.UUID, cust_id: uuid.UUID, **data: Any) -> Customer:
    return await update_entity(db, Customer, business_id, cust_id, data)


async def delete_customer(db: AsyncSession, business_id: uuid.UUID, cust_id: uuid.UUID) -> None:
    await delete_entity(db, Customer, business_id, cust_id)
