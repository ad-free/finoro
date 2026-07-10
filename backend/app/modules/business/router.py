from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Depends
from fastapi.responses import Response
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.deps import get_current_user, parse_id
from app.modules.business.schemas import (
    AddMemberRequest,
    BusinessCreate,
    BusinessMemberResponse,
    BusinessResponse,
    BusinessUpdate,
    IndustryTemplateResponse,
    UpdateMemberRoleRequest,
)
from app.modules.business.service import (
    add_member,
    create_business,
    get_business,
    list_active_templates,
    list_members,
    list_user_businesses,
    remove_member,
    update_business,
    update_member_role,
)
from app.modules.identity.models import User

router = APIRouter(prefix="/businesses", tags=["businesses"])


# --- Industry Templates ---


@router.get("/industry-templates", response_model=list[IndustryTemplateResponse])
async def get_industry_templates(
    db: AsyncSession = Depends(get_db),
) -> Any:
    return await list_active_templates(db)


# --- Businesses ---


@router.get("", response_model=list[BusinessResponse])
async def get_my_businesses(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    return await list_user_businesses(db, user.id)


@router.post("", response_model=BusinessResponse, status_code=201)
async def create_new_business(
    body: BusinessCreate,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    business = await create_business(
        db=db,
        user=user,
        name=body.name,
        industry_template_id=body.industry_template_id,
        slug=body.slug,
        tax_id=body.tax_id,
        address=body.address,
        phone=body.phone,
    )
    return business


@router.get("/{business_id}", response_model=BusinessResponse)
async def get_business_by_id(
    business_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    return await get_business(db, bid)


@router.patch("/{business_id}", response_model=BusinessResponse)
async def update_business_by_id(
    business_id: str,
    body: BusinessUpdate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    return await update_business(db, bid, body.model_dump(exclude_unset=True))


# --- Members ---


@router.get("/{business_id}/members", response_model=list[BusinessMemberResponse])
async def get_members(
    business_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    members = await list_members(db, bid)
    result: list[dict[str, Any]] = []
    for m in members:
        result.append(
            {
                "id": m.id,
                "user_id": m.user_id,
                "role": m.role,
                "is_active": m.is_active,
                "joined_at": m.joined_at,
                "user_email": m.user.email if m.user else None,
                "user_display_name": m.user.display_name if m.user else None,
            }
        )
    return result


@router.post("/{business_id}/members")
async def add_business_member(
    business_id: str,
    body: AddMemberRequest,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    bid = parse_id(business_id)
    member = await add_member(db, bid, body.email, body.role, user.id)
    return {
        "id": member.id,
        "user_id": member.user_id,
        "role": member.role,
        "is_active": member.is_active,
        "joined_at": member.joined_at,
        "user_email": member.user.email if member.user else None,
        "user_display_name": member.user.display_name if member.user else None,
    }


@router.patch("/{business_id}/members/{member_id}")
async def update_member(
    business_id: str,
    member_id: str,
    body: UpdateMemberRoleRequest,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    bid = parse_id(business_id)
    mid = parse_id(member_id)
    member = await update_member_role(db, bid, mid, body.role)
    return {
        "id": member.id,
        "user_id": member.user_id,
        "role": member.role,
        "is_active": member.is_active,
        "joined_at": member.joined_at,
    }


@router.delete("/{business_id}/members/{member_id}")
async def delete_member(
    business_id: str,
    member_id: str,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    bid = parse_id(business_id)
    mid = parse_id(member_id)
    await remove_member(db, bid, mid)
    return Response(status_code=204)
