from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Depends, Query
from fastapi.responses import Response
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.deps import get_current_user, parse_id
from app.modules.customers.schemas import CustomerCreate, CustomerResponse, CustomerUpdate
from app.modules.customers.service import (
    create_customer,
    delete_customer,
    get_customer,
    list_customers,
    update_customer,
)
from app.modules.identity.models import User

router = APIRouter(tags=["customers"])


@router.post("/businesses/{business_id}/customers", response_model=CustomerResponse, status_code=201)
async def create_customer_endpoint(
    business_id: str,
    body: CustomerCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    cust = await create_customer(db, bid, user.id, **body.model_dump())
    return cust


@router.get("/businesses/{business_id}/customers", response_model=list[CustomerResponse])
async def list_customers_endpoint(
    business_id: str,
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    search: str | None = Query(None),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    customers, _ = await list_customers(db, bid, page, per_page, search)
    return customers


@router.get("/businesses/{business_id}/customers/{customer_id}", response_model=CustomerResponse)
async def get_customer_endpoint(
    business_id: str,
    customer_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    cid = parse_id(customer_id)
    return await get_customer(db, bid, cid)


@router.patch("/businesses/{business_id}/customers/{customer_id}", response_model=CustomerResponse)
async def update_customer_endpoint(
    business_id: str,
    customer_id: str,
    body: CustomerUpdate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    cid = parse_id(customer_id)
    cust = await update_customer(db, bid, cid, **body.model_dump(exclude_unset=True))
    return cust


@router.delete("/businesses/{business_id}/customers/{customer_id}")
async def delete_customer_endpoint(
    business_id: str,
    customer_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    cid = parse_id(customer_id)
    await delete_customer(db, bid, cid)
    return Response(status_code=204)
