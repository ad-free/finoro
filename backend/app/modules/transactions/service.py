from __future__ import annotations

import uuid
from math import ceil
from typing import Any

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.crud_base import delete_entity, get_entity_or_error
from app.core.errors import AppError
from app.modules.transactions.models import Category, Tag, Transaction


# --- Categories ---


async def list_categories(db: AsyncSession, business_id: uuid.UUID, category_type: str | None = None) -> list[Category]:
    query = select(Category).where(Category.business_id == business_id, Category.deleted_at.is_(None))
    if category_type:
        query = query.where(Category.type == category_type)
    query = query.order_by(Category.sort_order, Category.name)
    result = await db.execute(query)
    return list(result.scalars().all())


async def create_category(
    db: AsyncSession, business_id: uuid.UUID, data: dict[str, Any], user_id: uuid.UUID
) -> Category:
    category = Category(
        business_id=business_id,
        name=data["name"],
        slug=data.get("slug", data["name"].lower().replace(" ", "-")),
        type=data["type"],
        parent_id=uuid.UUID(data["parent_id"]) if data.get("parent_id") else None,
        icon=data.get("icon"),
        color=data.get("color"),
        sort_order=data.get("sort_order", 0),
        created_by=user_id,
    )
    db.add(category)
    await db.flush()
    await db.refresh(category)
    return category


async def get_category(db: AsyncSession, business_id: uuid.UUID, category_id: uuid.UUID) -> Category:
    return await get_entity_or_error(db, Category, business_id, category_id, "Category")


async def update_category(
    db: AsyncSession, business_id: uuid.UUID, category_id: uuid.UUID, data: dict[str, Any]
) -> Category:
    category = await get_entity_or_error(db, Category, business_id, category_id, "Category")
    if category.is_system:
        raise AppError("SYSTEM_CATEGORY", "System categories cannot be modified", 403)
    for field, value in data.items():
        setattr(category, field, value)
    await db.flush()
    await db.refresh(category)
    return category


async def delete_category(db: AsyncSession, business_id: uuid.UUID, category_id: uuid.UUID) -> None:
    category = await get_entity_or_error(db, Category, business_id, category_id, "Category")
    if category.is_system:
        raise AppError("SYSTEM_CATEGORY", "System categories cannot be deleted", 403)
    category.deleted_at = func.now()
    await db.flush()


# --- Tags ---


async def list_tags(db: AsyncSession, business_id: uuid.UUID) -> list[Tag]:
    result = await db.execute(
        select(Tag).where(Tag.business_id == business_id, Tag.deleted_at.is_(None)).order_by(Tag.name)
    )
    return list(result.scalars().all())


async def create_tag(db: AsyncSession, business_id: uuid.UUID, name: str, color: str | None, user_id: uuid.UUID) -> Tag:
    tag = Tag(business_id=business_id, name=name, color=color, created_by=user_id)
    db.add(tag)
    await db.flush()
    await db.refresh(tag)
    return tag


# --- Transactions ---


async def list_transactions(
    db: AsyncSession,
    business_id: uuid.UUID,
    page: int = 1,
    per_page: int = 20,
    tx_type: str | None = None,
    category_id: uuid.UUID | None = None,
    date_from: str | None = None,
    date_to: str | None = None,
    status: str | None = None,
    sort_by: str = "transaction_date",
    sort_dir: str = "desc",
) -> tuple[list[Transaction], int]:
    base_query = select(Transaction).where(Transaction.business_id == business_id, Transaction.deleted_at.is_(None))

    if tx_type:
        base_query = base_query.where(Transaction.type == tx_type)
    if category_id:
        base_query = base_query.where(Transaction.category_id == category_id)
    if date_from:
        base_query = base_query.where(Transaction.transaction_date >= date_from)
    if date_to:
        base_query = base_query.where(Transaction.transaction_date <= date_to)
    if status:
        base_query = base_query.where(Transaction.status == status)

    count_query = select(func.count()).select_from(base_query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    sort_col = getattr(Transaction, sort_by, Transaction.transaction_date)
    order = sort_col.asc() if sort_dir == "asc" else sort_col.desc()
    query = base_query.order_by(order).offset((page - 1) * per_page).limit(per_page)

    result = await db.execute(query)
    items = list(result.scalars().all())
    return items, total


async def create_transaction(
    db: AsyncSession, business_id: uuid.UUID, data: dict[str, Any], user_id: uuid.UUID
) -> Transaction:
    transaction = Transaction(
        business_id=business_id,
        category_id=uuid.UUID(data["category_id"]),
        type=data["type"],
        amount=data["amount"],
        description=data.get("description"),
        transaction_date=data["transaction_date"],
        is_cash=data.get("is_cash", True),
        vendor_name=data.get("vendor_name"),
        status=data.get("status", "confirmed"),
        created_by=user_id,
    )
    db.add(transaction)
    await db.flush()
    await db.refresh(transaction)
    return transaction


async def get_transaction(db: AsyncSession, business_id: uuid.UUID, transaction_id: uuid.UUID) -> Transaction:
    return await get_entity_or_error(db, Transaction, business_id, transaction_id, "Transaction")


async def update_transaction(
    db: AsyncSession, business_id: uuid.UUID, transaction_id: uuid.UUID, data: dict[str, Any]
) -> Transaction:
    transaction = await get_entity_or_error(db, Transaction, business_id, transaction_id, "Transaction")
    for field, value in data.items():
        if field == "category_id" and value:
            value = uuid.UUID(value)
        setattr(transaction, field, value)
    await db.flush()
    await db.refresh(transaction)
    return transaction


async def delete_transaction(db: AsyncSession, business_id: uuid.UUID, transaction_id: uuid.UUID) -> None:
    await delete_entity(db, Transaction, business_id, transaction_id)
