from __future__ import annotations

import math
from typing import Any

from fastapi import APIRouter, Depends, Query
from fastapi.responses import Response
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.deps import get_current_user, parse_id
from app.modules.identity.models import User
from app.modules.transactions.schemas import (
    CategoryCreate,
    CategoryResponse,
    CategoryUpdate,
    TagCreate,
    TagResponse,
    TransactionCreate,
    TransactionListResponse,
    TransactionResponse,
    TransactionUpdate,
)
from app.modules.transactions.service import (
    create_category,
    create_tag,
    create_transaction,
    delete_category,
    delete_transaction,
    get_transaction,
    list_categories,
    list_tags,
    list_transactions,
    update_category,
    update_transaction,
)

router = APIRouter(tags=["transactions"])


# --- Categories ---


@router.get(
    "/businesses/{business_id}/categories",
    response_model=list[CategoryResponse],
)
async def get_categories(
    business_id: str,
    type: str | None = Query(None),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    return await list_categories(db, bid, type)


@router.post(
    "/businesses/{business_id}/categories",
    response_model=CategoryResponse,
    status_code=201,
)
async def create_new_category(
    business_id: str,
    body: CategoryCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    return await create_category(db, bid, body.model_dump(), user.id)


@router.patch(
    "/businesses/{business_id}/categories/{category_id}",
    response_model=CategoryResponse,
)
async def update_existing_category(
    business_id: str,
    category_id: str,
    body: CategoryUpdate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    cid = parse_id(category_id, "category_id")
    return await update_category(db, bid, cid, body.model_dump(exclude_unset=True))


@router.delete(
    "/businesses/{business_id}/categories/{category_id}",
)
async def delete_existing_category(
    business_id: str,
    category_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    cid = parse_id(category_id, "category_id")
    await delete_category(db, bid, cid)
    return Response(status_code=204)


# --- Tags ---


@router.get(
    "/businesses/{business_id}/tags",
    response_model=list[TagResponse],
)
async def get_tags(
    business_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    return await list_tags(db, bid)


@router.post(
    "/businesses/{business_id}/tags",
    response_model=TagResponse,
)
async def create_new_tag(
    business_id: str,
    body: TagCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    return await create_tag(db, bid, body.name, body.color, user.id)


# --- Transactions ---


@router.get(
    "/businesses/{business_id}/transactions",
    response_model=TransactionListResponse,
)
async def get_transactions(
    business_id: str,
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    type: str | None = Query(None),
    category_id: str | None = Query(None),
    date_from: str | None = Query(None),
    date_to: str | None = Query(None),
    status: str | None = Query(None),
    sort_by: str = Query("transaction_date"),
    sort_dir: str = Query("desc"),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    cid = parse_id(category_id) if category_id else None
    items, total = await list_transactions(
        db, bid, page, per_page, type, cid, date_from, date_to, status, sort_by, sort_dir
    )
    return TransactionListResponse(
        items=[TransactionResponse.model_validate(t) for t in items],
        total=total,
        page=page,
        per_page=per_page,
        pages=math.ceil(total / per_page) if total > 0 else 0,
    )


@router.post(
    "/businesses/{business_id}/transactions",
    response_model=TransactionResponse,
    status_code=201,
)
async def create_new_transaction(
    business_id: str,
    body: TransactionCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    return await create_transaction(db, bid, body.model_dump(), user.id)


@router.get(
    "/businesses/{business_id}/transactions/{transaction_id}",
    response_model=TransactionResponse,
)
async def get_single_transaction(
    business_id: str,
    transaction_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    tid = parse_id(transaction_id, "transaction_id")
    return await get_transaction(db, bid, tid)


@router.patch(
    "/businesses/{business_id}/transactions/{transaction_id}",
    response_model=TransactionResponse,
)
async def update_existing_transaction(
    business_id: str,
    transaction_id: str,
    body: TransactionUpdate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    tid = parse_id(transaction_id, "transaction_id")
    return await update_transaction(db, bid, tid, body.model_dump(exclude_unset=True))


@router.delete(
    "/businesses/{business_id}/transactions/{transaction_id}",
)
async def delete_existing_transaction(
    business_id: str,
    transaction_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    tid = parse_id(transaction_id, "transaction_id")
    await delete_transaction(db, bid, tid)
    return Response(status_code=204)
