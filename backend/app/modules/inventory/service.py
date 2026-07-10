from __future__ import annotations

import uuid
from collections.abc import Sequence
from datetime import date
from typing import Any

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.crud_base import create_entity, delete_entity, get_entity_or_error, list_entities, update_entity
from app.core.errors import AppError
from app.modules.inventory.models import Item, StockMovement


# --- Items ---


async def create_item(db: AsyncSession, business_id: uuid.UUID, user_id: uuid.UUID, **data: Any) -> Item:
    return await create_entity(db, Item, business_id, user_id, data)


async def list_items(
    db: AsyncSession, business_id: uuid.UUID, page: int = 1, per_page: int = 20, search: str | None = None
) -> tuple[Sequence[Item], int]:
    filters = []
    if search:
        filters.append(Item.name.ilike(f"%{search}%") | Item.sku.ilike(f"%{search}%"))
    return await list_entities(db, Item, business_id, page, per_page, filters, Item.name.asc())


async def get_item(db: AsyncSession, business_id: uuid.UUID, item_id: uuid.UUID) -> Item:
    return await get_entity_or_error(db, Item, business_id, item_id, "Item")


async def update_item(db: AsyncSession, business_id: uuid.UUID, item_id: uuid.UUID, **data: Any) -> Item:
    return await update_entity(db, Item, business_id, item_id, data)


async def delete_item(db: AsyncSession, business_id: uuid.UUID, item_id: uuid.UUID) -> None:
    await delete_entity(db, Item, business_id, item_id)


async def get_low_stock_items(db: AsyncSession, business_id: uuid.UUID) -> list[Item]:
    result = await db.execute(
        select(Item).where(
            Item.business_id == business_id,
            Item.min_stock_level.isnot(None),
            Item.current_stock <= Item.min_stock_level,
        )
    )
    return list(result.scalars().all())


# --- Stock Movements ---


async def create_stock_movement(
    db: AsyncSession,
    business_id: uuid.UUID,
    user_id: uuid.UUID,
    item_id: uuid.UUID,
    movement_type: str,
    quantity: float,
    unit_cost: int | None = None,
    total_cost: int | None = None,
    notes: str | None = None,
    moved_at: str | None = None,
) -> StockMovement:
    item = await get_entity_or_error(db, Item, business_id, item_id, "Item")
    if movement_type not in ("in", "out", "adjustment"):
        raise AppError("INVALID_MOVEMENT_TYPE", "Type must be 'in', 'out', or 'adjustment'")

    if movement_type == "out" and quantity > item.current_stock:
        raise AppError("INSUFFICIENT_STOCK", f"Not enough stock. Available: {item.current_stock}")

    delta = quantity if movement_type == "in" else -quantity if movement_type == "out" else 0
    if movement_type == "adjustment":
        delta = quantity - item.current_stock

    item.current_stock += delta

    movement = StockMovement(
        business_id=business_id,
        item_id=item_id,
        type=movement_type,
        quantity=quantity,
        unit_cost=unit_cost,
        total_cost=total_cost,
        notes=notes,
        moved_at=moved_at or date.today().isoformat(),
        created_by=user_id,
    )
    db.add(movement)
    await db.flush()
    await db.refresh(movement)
    return movement


async def list_stock_movements(
    db: AsyncSession, business_id: uuid.UUID, item_id: uuid.UUID | None = None, page: int = 1, per_page: int = 20
) -> tuple[list[StockMovement], int]:
    query = (
        select(StockMovement).where(
            StockMovement.business_id == business_id,
            StockMovement.item_id == item_id,
            StockMovement.deleted_at.is_(None),
        )
        if item_id
        else select(StockMovement).where(StockMovement.business_id == business_id, StockMovement.deleted_at.is_(None))
    )

    count_result = await db.execute(select(func.count()).select_from(query.subquery()))
    total = count_result.scalar() or 0

    result = await db.execute(
        query.order_by(StockMovement.moved_at.desc()).offset((page - 1) * per_page).limit(per_page)
    )
    return list(result.scalars().all()), total
