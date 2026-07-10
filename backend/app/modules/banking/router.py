from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Depends, Query
from fastapi.responses import Response
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.deps import get_current_user, parse_id
from app.core.pagination import paginate
from app.modules.banking.schemas import (
    BankAccountCreate,
    BankAccountResponse,
    BankAccountUpdate,
    BankTransactionCreate,
    BankTransactionResponse,
)
from app.modules.banking.service import (
    create_bank_account,
    create_bank_transaction,
    delete_bank_account,
    delete_bank_transaction,
    get_bank_account,
    get_bank_transaction,
    list_bank_accounts,
    list_bank_transactions,
    update_bank_account,
)
from app.modules.identity.models import User

router = APIRouter(tags=["banking"])


# --- Bank Accounts ---


@router.post("/businesses/{business_id}/bank-accounts", response_model=BankAccountResponse, status_code=201)
async def create_bank_account_endpoint(
    business_id: str,
    body: BankAccountCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    account = await create_bank_account(db, bid, user.id, **body.model_dump())
    return account


@router.get("/businesses/{business_id}/bank-accounts")
async def list_bank_accounts_endpoint(
    business_id: str,
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    accounts, total = await list_bank_accounts(db, bid, page, per_page)
    return paginate([BankAccountResponse.model_validate(a) for a in accounts], total, page, per_page)


@router.get(
    "/businesses/{business_id}/bank-accounts/{account_id}",
    response_model=BankAccountResponse,
)
async def get_bank_account_endpoint(
    business_id: str,
    account_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    aid = parse_id(account_id)
    return await get_bank_account(db, bid, aid)


@router.patch(
    "/businesses/{business_id}/bank-accounts/{account_id}",
    response_model=BankAccountResponse,
)
async def update_bank_account_endpoint(
    business_id: str,
    account_id: str,
    body: BankAccountUpdate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    aid = parse_id(account_id)
    account = await update_bank_account(db, bid, aid, **body.model_dump(exclude_unset=True))
    return account


@router.delete("/businesses/{business_id}/bank-accounts/{account_id}")
async def delete_bank_account_endpoint(
    business_id: str,
    account_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    aid = parse_id(account_id)
    await delete_bank_account(db, bid, aid)
    return Response(status_code=204)


# --- Bank Transactions ---


@router.post(
    "/businesses/{business_id}/bank-accounts/{account_id}/transactions",
    response_model=BankTransactionResponse,
    status_code=201,
)
async def create_bank_transaction_endpoint(
    business_id: str,
    account_id: str,
    body: BankTransactionCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    aid = parse_id(account_id)
    transaction = await create_bank_transaction(db, bid, user.id, str(aid), **body.model_dump())
    return transaction


@router.get(
    "/businesses/{business_id}/bank-accounts/{account_id}/transactions",
)
async def list_bank_transactions_endpoint(
    business_id: str,
    account_id: str,
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    aid = parse_id(account_id)
    transactions, total = await list_bank_transactions(db, bid, str(aid), page, per_page)
    return paginate([BankTransactionResponse.model_validate(t) for t in transactions], total, page, per_page)


@router.get(
    "/businesses/{business_id}/bank-accounts/{account_id}/transactions/{transaction_id}",
    response_model=BankTransactionResponse,
)
async def get_bank_transaction_endpoint(
    business_id: str,
    account_id: str,
    transaction_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    aid = parse_id(account_id)
    tid = parse_id(transaction_id)
    return await get_bank_transaction(db, bid, tid, aid)


@router.delete("/businesses/{business_id}/bank-accounts/{account_id}/transactions/{transaction_id}")
async def delete_bank_transaction_endpoint(
    business_id: str,
    account_id: str,
    transaction_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    aid = parse_id(account_id)
    tid = parse_id(transaction_id)
    await delete_bank_transaction(db, bid, tid, aid)
    return Response(status_code=204)
