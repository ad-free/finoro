from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Depends, Query
from fastapi.responses import Response
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.deps import get_current_user, parse_id
from app.modules.identity.models import User
from app.modules.leases.schemas import LeaseCreate, LeaseResponse, LeaseUpdate
from app.modules.leases.service import (
    create_lease,
    delete_lease,
    get_lease,
    list_leases,
    update_lease,
)

router = APIRouter(tags=["leases"])


@router.post("/businesses/{business_id}/leases", response_model=LeaseResponse, status_code=201)
async def create_lease_endpoint(
    business_id: str,
    body: LeaseCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    lease = await create_lease(db, bid, user.id, **body.model_dump())
    return lease


@router.get("/businesses/{business_id}/leases", response_model=list[LeaseResponse])
async def list_leases_endpoint(
    business_id: str,
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    search: str | None = Query(None),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    leases, _ = await list_leases(db, bid, page, per_page, search)
    return leases


@router.get("/businesses/{business_id}/leases/{lease_id}", response_model=LeaseResponse)
async def get_lease_endpoint(
    business_id: str,
    lease_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    lid = parse_id(lease_id)
    return await get_lease(db, bid, lid)


@router.patch("/businesses/{business_id}/leases/{lease_id}", response_model=LeaseResponse)
async def update_lease_endpoint(
    business_id: str,
    lease_id: str,
    body: LeaseUpdate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    lid = parse_id(lease_id)
    lease = await update_lease(db, bid, lid, **body.model_dump(exclude_unset=True))
    return lease


@router.delete("/businesses/{business_id}/leases/{lease_id}")
async def delete_lease_endpoint(
    business_id: str,
    lease_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    lid = parse_id(lease_id)
    await delete_lease(db, bid, lid)
    return Response(status_code=204)
