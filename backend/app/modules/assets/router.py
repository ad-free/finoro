from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Depends, Query
from fastapi.responses import Response
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.deps import get_current_user, parse_id
from app.modules.assets.schemas import (
    AssetCreate,
    AssetResponse,
    AssetUpdate,
    DepreciationCreate,
    DepreciationResponse,
    DepreciationUpdate,
    MaintenanceCreate,
    MaintenanceResponse,
)
from app.modules.assets.service import (
    create_asset,
    create_depreciation,
    create_maintenance,
    delete_asset,
    delete_depreciation_schedule,
    delete_maintenance,
    get_asset,
    get_maintenance,
    list_assets,
    list_depreciation_schedules,
    list_maintenance,
    update_asset,
    update_depreciation_schedule,
)
from app.modules.identity.models import User

router = APIRouter(tags=["assets"])


# --- Assets ---


@router.post("/businesses/{business_id}/assets", response_model=AssetResponse, status_code=201)
async def create_asset_endpoint(
    business_id: str,
    body: AssetCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    asset = await create_asset(db, bid, user.id, **body.model_dump())
    return asset


@router.get("/businesses/{business_id}/assets", response_model=list[AssetResponse])
async def list_assets_endpoint(
    business_id: str,
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    assets, _ = await list_assets(db, bid, page, per_page)
    return assets


@router.get("/businesses/{business_id}/assets/{asset_id}", response_model=AssetResponse)
async def get_asset_endpoint(
    business_id: str,
    asset_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    aid = parse_id(asset_id)
    return await get_asset(db, bid, aid)


@router.patch("/businesses/{business_id}/assets/{asset_id}", response_model=AssetResponse)
async def update_asset_endpoint(
    business_id: str,
    asset_id: str,
    body: AssetUpdate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    aid = parse_id(asset_id)
    asset = await update_asset(db, bid, aid, **body.model_dump(exclude_unset=True))
    return asset


@router.delete("/businesses/{business_id}/assets/{asset_id}")
async def delete_asset_endpoint(
    business_id: str,
    asset_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    aid = parse_id(asset_id)
    await delete_asset(db, bid, aid)
    return Response(status_code=204)


# --- Maintenance Records ---


@router.post(
    "/businesses/{business_id}/assets/{asset_id}/maintenance",
    response_model=MaintenanceResponse,
    status_code=201,
)
async def create_maintenance_endpoint(
    business_id: str,
    asset_id: str,
    body: MaintenanceCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    aid = parse_id(asset_id)
    record = await create_maintenance(db, bid, user.id, aid, **body.model_dump())
    return record


@router.get(
    "/businesses/{business_id}/assets/{asset_id}/maintenance",
    response_model=list[MaintenanceResponse],
)
async def list_maintenance_endpoint(
    business_id: str,
    asset_id: str,
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    aid = parse_id(asset_id)
    records, _ = await list_maintenance(db, bid, aid, page, per_page)
    return records


@router.get(
    "/businesses/{business_id}/maintenance/{record_id}",
    response_model=MaintenanceResponse,
)
async def get_maintenance_endpoint(
    business_id: str,
    record_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    rid = parse_id(record_id)
    return await get_maintenance(db, bid, rid)


@router.delete("/businesses/{business_id}/maintenance/{record_id}")
async def delete_maintenance_endpoint(
    business_id: str,
    record_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    rid = parse_id(record_id)
    await delete_maintenance(db, bid, rid)
    return Response(status_code=204)


# --- Depreciation Schedules ---


@router.post(
    "/businesses/{business_id}/assets/{asset_id}/depreciation",
    response_model=DepreciationResponse,
    status_code=201,
)
async def create_depreciation_endpoint(
    business_id: str,
    asset_id: str,
    body: DepreciationCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    aid = parse_id(asset_id)
    schedule = await create_depreciation(db, bid, user.id, aid, **body.model_dump())
    return schedule


@router.get(
    "/businesses/{business_id}/assets/{asset_id}/depreciation",
    response_model=list[DepreciationResponse],
)
async def list_depreciation_endpoint(
    business_id: str,
    asset_id: str,
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    aid = parse_id(asset_id)
    schedules, _ = await list_depreciation_schedules(db, bid, aid, page, per_page)
    return schedules


@router.patch(
    "/businesses/{business_id}/depreciation/{schedule_id}",
    response_model=DepreciationResponse,
)
async def update_depreciation_endpoint(
    business_id: str,
    schedule_id: str,
    body: DepreciationUpdate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    sid = parse_id(schedule_id)
    schedule = await update_depreciation_schedule(db, bid, sid, **body.model_dump(exclude_unset=True))
    return schedule


@router.delete("/businesses/{business_id}/depreciation/{schedule_id}")
async def delete_depreciation_endpoint(
    business_id: str,
    schedule_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    sid = parse_id(schedule_id)
    await delete_depreciation_schedule(db, bid, sid)
    return Response(status_code=204)
