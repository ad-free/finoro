from __future__ import annotations

import uuid
from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.crud_base import get_entity_or_error, update_entity
from app.core.errors import AppError
from app.modules.business.models import Business, BusinessSetting, IndustryTemplate
from app.modules.identity.models import BusinessMember, User


def _slugify(name: str) -> str:
    return name.lower().replace(" ", "-").replace("/", "-")[:255]


# --- Industry Templates ---


async def list_active_templates(db: AsyncSession) -> list[IndustryTemplate]:
    result = await db.execute(
        select(IndustryTemplate).where(IndustryTemplate.is_active == True, IndustryTemplate.deleted_at.is_(None))  # noqa: E712
    )
    return list(result.scalars().all())


# --- Businesses ---


async def create_business(
    db: AsyncSession,
    user: User,
    name: str,
    industry_template_id: uuid.UUID,
    slug: str | None = None,
    tax_id: str | None = None,
    address: str | None = None,
    phone: str | None = None,
) -> Business:
    result = await db.execute(select(IndustryTemplate).where(IndustryTemplate.id == industry_template_id))
    template = result.scalar_one_or_none()
    if not template:
        raise AppError("TEMPLATE_NOT_FOUND", "Industry template not found", 404)

    slug = slug or _slugify(name)
    existing = await db.execute(select(Business).where(Business.slug == slug, Business.deleted_at.is_(None)))
    if existing.scalar_one_or_none():
        raise AppError("SLUG_TAKEN", "A business with this slug already exists", 409)

    business = Business(
        name=name,
        slug=slug,
        industry_template_id=industry_template_id,
        enabled_modules=template.enabled_modules,
        tax_id=tax_id,
        address=address,
        phone=phone,
        created_by=user.id,
    )
    db.add(business)
    await db.flush()
    await db.refresh(business)

    setting = BusinessSetting(
        business_id=business.id,
        created_by=user.id,
    )
    db.add(setting)

    member = BusinessMember(
        business_id=business.id,
        user_id=user.id,
        role="owner",
        created_by=user.id,
    )
    db.add(member)
    await db.flush()

    return business


async def get_business(db: AsyncSession, business_id: uuid.UUID) -> Business:
    return await get_entity_or_error(db, Business, business_id, business_id, "Business")


async def list_user_businesses(db: AsyncSession, user_id: uuid.UUID) -> list[Business]:
    result = await db.execute(
        select(Business)
        .join(BusinessMember, BusinessMember.business_id == Business.id)
        .where(BusinessMember.user_id == user_id, BusinessMember.is_active == True)  # noqa: E712
    )
    return list(result.scalars().all())


async def update_business(db: AsyncSession, business_id: uuid.UUID, data: dict[str, Any]) -> Business:
    business = await get_entity_or_error(db, Business, business_id, business_id, "Business")
    for field, value in data.items():
        setattr(business, field, value)
    await db.flush()
    await db.refresh(business)
    return business


# --- Members ---


async def list_members(db: AsyncSession, business_id: uuid.UUID) -> list[BusinessMember]:
    result = await db.execute(
        select(BusinessMember)
        .where(BusinessMember.business_id == business_id)
        .options(selectinload(BusinessMember.user))
    )
    return list(result.scalars().all())


async def add_member(
    db: AsyncSession, business_id: uuid.UUID, email: str, role: str, current_user_id: uuid.UUID
) -> BusinessMember:
    user_result = await db.execute(select(User).where(User.email == email))
    user = user_result.scalar_one_or_none()
    if not user:
        raise AppError("USER_NOT_FOUND", "User with this email not found", 404)

    existing = await db.execute(
        select(BusinessMember).where(
            BusinessMember.business_id == business_id,
            BusinessMember.user_id == user.id,
        )
    )
    if existing.scalar_one_or_none():
        raise AppError("ALREADY_MEMBER", "User is already a member of this business", 409)

    member = BusinessMember(
        business_id=business_id,
        user_id=user.id,
        role=role,
        created_by=current_user_id,
    )
    db.add(member)
    await db.flush()
    await db.refresh(member)
    member.user = user
    return member


async def update_member_role(
    db: AsyncSession, business_id: uuid.UUID, member_id: uuid.UUID, role: str
) -> BusinessMember:
    result = await db.execute(
        select(BusinessMember).where(
            BusinessMember.id == member_id,
            BusinessMember.business_id == business_id,
        )
    )
    member = result.scalar_one_or_none()
    if not member:
        raise AppError("MEMBER_NOT_FOUND", "Member not found", 404)

    member.role = role
    await db.flush()
    await db.refresh(member)
    return member


async def remove_member(db: AsyncSession, business_id: uuid.UUID, member_id: uuid.UUID) -> None:
    result = await db.execute(
        select(BusinessMember).where(
            BusinessMember.id == member_id,
            BusinessMember.business_id == business_id,
        )
    )
    member = result.scalar_one_or_none()
    if not member:
        raise AppError("MEMBER_NOT_FOUND", "Member not found", 404)

    await db.delete(member)
    await db.flush()
