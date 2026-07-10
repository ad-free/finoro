from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Depends
from fastapi.responses import Response
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.deps import get_current_user, parse_id
from app.modules.feature_flags.schemas import FeatureFlagCreate, FeatureFlagResponse, FeatureFlagUpdate
from app.modules.feature_flags.service import (
    create_feature_flag,
    delete_feature_flag,
    list_feature_flags,
    update_feature_flag,
)
from app.modules.identity.models import User

router = APIRouter(tags=["feature-flags"])


@router.post("/businesses/{business_id}/feature-flags", response_model=FeatureFlagResponse, status_code=201)
async def create_feature_flag_endpoint(
    business_id: str,
    body: FeatureFlagCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    flag = await create_feature_flag(db, bid, user.id, **body.model_dump())
    return flag


@router.get("/businesses/{business_id}/feature-flags", response_model=list[FeatureFlagResponse])
async def list_feature_flags_endpoint(
    business_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    return await list_feature_flags(db, bid)


@router.patch("/businesses/{business_id}/feature-flags/{flag_id}", response_model=FeatureFlagResponse)
async def update_feature_flag_endpoint(
    business_id: str,
    flag_id: str,
    body: FeatureFlagUpdate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    fid = parse_id(flag_id)
    flag = await update_feature_flag(db, bid, fid, **body.model_dump(exclude_unset=True))
    return flag


@router.delete("/businesses/{business_id}/feature-flags/{flag_id}")
async def delete_feature_flag_endpoint(
    business_id: str,
    flag_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    fid = parse_id(flag_id)
    await delete_feature_flag(db, bid, fid)
    return Response(status_code=204)
