from __future__ import annotations

import uuid
from collections.abc import Sequence
from typing import Any

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.crud_base import create_entity, delete_entity, get_entity_or_error, list_entities, update_entity
from app.core.errors import AppError
from app.modules.banking.models import BankAccount, BankTransaction


# --- Bank Accounts ---


async def create_bank_account(db: AsyncSession, business_id: uuid.UUID, user_id: uuid.UUID, **data: Any) -> BankAccount:
    return await create_entity(db, BankAccount, business_id, user_id, data)


async def list_bank_accounts(
    db: AsyncSession, business_id: uuid.UUID, page: int = 1, per_page: int = 20
) -> tuple[Sequence[BankAccount], int]:
    return await list_entities(db, BankAccount, business_id, page, per_page, order_by=BankAccount.account_name.asc())


async def get_bank_account(db: AsyncSession, business_id: uuid.UUID, account_id: uuid.UUID) -> BankAccount:
    return await get_entity_or_error(db, BankAccount, business_id, account_id, "Bank account")


async def update_bank_account(
    db: AsyncSession, business_id: uuid.UUID, account_id: uuid.UUID, **data: Any
) -> BankAccount:
    return await update_entity(db, BankAccount, business_id, account_id, data)


async def delete_bank_account(db: AsyncSession, business_id: uuid.UUID, account_id: uuid.UUID) -> None:
    await delete_entity(db, BankAccount, business_id, account_id)


# --- Bank Transactions ---


async def create_bank_transaction(
    db: AsyncSession, business_id: uuid.UUID, user_id: uuid.UUID, bank_account_id: str, **data: Any
) -> BankTransaction:
    transaction = BankTransaction(
        business_id=business_id,
        bank_account_id=bank_account_id,
        created_by=user_id,
        **data,
    )
    db.add(transaction)
    await db.flush()
    await db.refresh(transaction)
    return transaction


async def list_bank_transactions(
    db: AsyncSession,
    business_id: uuid.UUID,
    bank_account_id: str,
    page: int = 1,
    per_page: int = 20,
) -> tuple[list[BankTransaction], int]:
    query = select(BankTransaction).where(
        BankTransaction.business_id == business_id,
        BankTransaction.bank_account_id == bank_account_id,
        BankTransaction.deleted_at.is_(None),
    )
    count = await db.execute(select(func.count()).select_from(query.subquery()))
    total = count.scalar() or 0
    result = await db.execute(
        query.order_by(BankTransaction.transaction_date.desc()).offset((page - 1) * per_page).limit(per_page)
    )
    return list(result.scalars().all()), total


async def get_bank_transaction(
    db: AsyncSession, business_id: uuid.UUID, transaction_id: uuid.UUID, account_id: uuid.UUID | None = None
) -> BankTransaction:
    query = select(BankTransaction).where(
        BankTransaction.id == transaction_id, BankTransaction.business_id == business_id
    )
    if account_id:
        query = query.where(BankTransaction.bank_account_id == str(account_id))
    result = await db.execute(query)
    transaction = result.scalar_one_or_none()
    if not transaction:
        raise AppError("TRANSACTION_NOT_FOUND", "Bank transaction not found", 404)
    return transaction


async def delete_bank_transaction(
    db: AsyncSession, business_id: uuid.UUID, transaction_id: uuid.UUID, account_id: uuid.UUID | None = None
) -> None:
    transaction = await get_bank_transaction(db, business_id, transaction_id, account_id)
    transaction.deleted_at = func.now()
    await db.flush()
