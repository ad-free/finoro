from __future__ import annotations

import uuid
from typing import Any

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.pagination import paginated_query
from app.modules.admin.models import Announcement, SystemConfig
from app.core.crud_base import get_entity_or_error
from app.core.errors import AppError
from app.modules.audit.models import AuditLog
from app.modules.business.models import Business
from app.modules.identity.models import User


# --- Users ---


async def list_all_users(db: AsyncSession, page: int = 1, per_page: int = 20) -> tuple[list[User], int]:
    count_result = await db.execute(select(func.count()).select_from(User))
    total = count_result.scalar() or 0
    result = await db.execute(
        select(User).order_by(User.created_at.desc()).offset((page - 1) * per_page).limit(per_page)
    )
    return list(result.scalars().all()), total


async def get_user(db: AsyncSession, user_id: uuid.UUID) -> User:
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise AppError("USER_NOT_FOUND", "User not found", 404)
    return user


async def update_user(db: AsyncSession, user_id: uuid.UUID, data: dict[str, Any]) -> User:
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise AppError("USER_NOT_FOUND", "User not found", 404)
    for field, value in data.items():
        setattr(user, field, value)
    await db.flush()
    await db.refresh(user)
    return user


# --- Businesses ---


async def list_all_businesses(db: AsyncSession, page: int = 1, per_page: int = 20) -> tuple[list[Business], int]:
    count_result = await db.execute(select(func.count()).select_from(Business))
    total = count_result.scalar() or 0
    result = await db.execute(
        select(Business).order_by(Business.created_at.desc()).offset((page - 1) * per_page).limit(per_page)
    )
    return list(result.scalars().all()), total


async def admin_get_business(db: AsyncSession, business_id: uuid.UUID) -> Business:
    return await get_entity_or_error(db, Business, business_id, business_id, "Business")


# --- System Config ---


async def list_config(db: AsyncSession) -> list[SystemConfig]:
    result = await db.execute(select(SystemConfig).order_by(SystemConfig.key))
    return list(result.scalars().all())


async def get_config(db: AsyncSession, config_id: uuid.UUID) -> SystemConfig:
    result = await db.execute(select(SystemConfig).where(SystemConfig.id == config_id))
    config = result.scalar_one_or_none()
    if not config:
        raise AppError("CONFIG_NOT_FOUND", "Config not found", 404)
    return config


async def create_config(
    db: AsyncSession, key: str, value: str, description: str | None, admin_id: uuid.UUID
) -> SystemConfig:
    config = SystemConfig(key=key, value=value, description=description, created_by=admin_id)
    db.add(config)
    await db.flush()
    await db.refresh(config)
    return config


async def update_config(db: AsyncSession, config_id: uuid.UUID, data: dict[str, Any]) -> SystemConfig:
    result = await db.execute(select(SystemConfig).where(SystemConfig.id == config_id))
    config = result.scalar_one_or_none()
    if not config:
        raise AppError("CONFIG_NOT_FOUND", "Config not found", 404)
    for field, value in data.items():
        setattr(config, field, value)
    await db.flush()
    await db.refresh(config)
    return config


async def delete_config(db: AsyncSession, config_id: uuid.UUID) -> None:
    result = await db.execute(select(SystemConfig).where(SystemConfig.id == config_id))
    config = result.scalar_one_or_none()
    if not config:
        raise AppError("CONFIG_NOT_FOUND", "Config not found", 404)
    config.deleted_at = func.now()
    await db.flush()


# --- Announcements ---


async def list_announcements(db: AsyncSession) -> list[Announcement]:
    result = await db.execute(select(Announcement).order_by(Announcement.created_at.desc()))
    return list(result.scalars().all())


async def create_announcement(
    db: AsyncSession, title: str, content: str, is_active: bool, admin_id: uuid.UUID
) -> Announcement:
    announcement = Announcement(title=title, content=content, is_active=is_active, created_by=admin_id)
    db.add(announcement)
    await db.flush()
    await db.refresh(announcement)
    return announcement


async def update_announcement(db: AsyncSession, announcement_id: uuid.UUID, data: dict[str, Any]) -> Announcement:
    result = await db.execute(select(Announcement).where(Announcement.id == announcement_id))
    announcement = result.scalar_one_or_none()
    if not announcement:
        raise AppError("ANNOUNCEMENT_NOT_FOUND", "Announcement not found", 404)
    for field, value in data.items():
        setattr(announcement, field, value)
    await db.flush()
    await db.refresh(announcement)
    return announcement


# --- Audit Log ---


async def list_audit_logs(db: AsyncSession, page: int = 1, per_page: int = 50) -> tuple[list[AuditLog], int]:
    logs, total = await paginated_query(
        db,
        select(AuditLog).order_by(AuditLog.id.desc()),
        page=page,
        per_page=per_page,
    )
    return list(logs), total
