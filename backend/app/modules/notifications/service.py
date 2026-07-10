from __future__ import annotations

import uuid
from collections.abc import Sequence
from datetime import UTC, datetime
from typing import Any

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.crud_base import create_entity, delete_entity, get_entity_or_error, list_entities, update_entity
from app.modules.notifications.models import Notification


async def create_notification(
    db: AsyncSession, business_id: uuid.UUID, user_id: uuid.UUID, **data: Any
) -> Notification:
    target_user_id = uuid.UUID(data.pop("target_user_id"))
    return await create_entity(db, Notification, business_id, user_id, data, user_id=target_user_id)


async def list_notifications(
    db: AsyncSession,
    business_id: uuid.UUID,
    user_id_filter: uuid.UUID | None = None,
    page: int = 1,
    per_page: int = 20,
) -> tuple[Sequence[Notification], int]:
    filters = []
    if user_id_filter:
        filters.append(Notification.user_id == user_id_filter)
    return await list_entities(db, Notification, business_id, page, per_page, filters, Notification.created_at.desc())


async def get_notification(db: AsyncSession, business_id: uuid.UUID, notification_id: uuid.UUID) -> Notification:
    return await get_entity_or_error(db, Notification, business_id, notification_id, "Notification")


async def update_notification(
    db: AsyncSession,
    business_id: uuid.UUID,
    notification_id: uuid.UUID,
    **data: Any,
) -> Notification:
    notification = await get_entity_or_error(db, Notification, business_id, notification_id, "Notification")
    if "is_read" in data:
        notification.is_read = data["is_read"]
        notification.read_at = datetime.now(UTC).isoformat() if data["is_read"] else None
        data.pop("is_read")
    if "read_at" in data:
        data.pop("read_at")
    for key, value in data.items():
        if value is not None and hasattr(notification, key):
            setattr(notification, key, value)
    await db.flush()
    await db.refresh(notification)
    return notification


async def delete_notification(db: AsyncSession, business_id: uuid.UUID, notification_id: uuid.UUID) -> None:
    await delete_entity(db, Notification, business_id, notification_id)
