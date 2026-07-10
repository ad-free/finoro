from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Depends, Query
from fastapi.responses import Response
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.deps import get_current_user, parse_id
from app.modules.identity.models import User
from app.modules.notifications.schemas import (
    NotificationCreate,
    NotificationResponse,
    NotificationUpdate,
)
from app.modules.notifications.service import (
    create_notification,
    delete_notification,
    get_notification,
    list_notifications,
    update_notification,
)

router = APIRouter(tags=["notifications"])


@router.post(
    "/businesses/{business_id}/notifications",
    response_model=NotificationResponse,
    status_code=201,
)
async def create_notification_endpoint(
    business_id: str,
    body: NotificationCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    data = body.model_dump()
    data["target_user_id"] = data.pop("user_id")
    notification = await create_notification(
        db,
        bid,
        user.id,
        **data,
    )
    return notification


@router.get(
    "/businesses/{business_id}/notifications",
    response_model=list[NotificationResponse],
)
async def list_notifications_endpoint(
    business_id: str,
    user_id: str | None = Query(None),
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    uid = parse_id(user_id) if user_id else None
    notifications, _ = await list_notifications(db, bid, uid, page, per_page)
    return notifications


@router.get(
    "/businesses/{business_id}/notifications/{notification_id}",
    response_model=NotificationResponse,
)
async def get_notification_endpoint(
    business_id: str,
    notification_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    nid = parse_id(notification_id)
    return await get_notification(db, bid, nid)


@router.patch(
    "/businesses/{business_id}/notifications/{notification_id}",
    response_model=NotificationResponse,
)
async def update_notification_endpoint(
    business_id: str,
    notification_id: str,
    body: NotificationUpdate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    nid = parse_id(notification_id)
    notification = await update_notification(db, bid, nid, **body.model_dump())
    return notification


@router.delete(
    "/businesses/{business_id}/notifications/{notification_id}",
)
async def delete_notification_endpoint(
    business_id: str,
    notification_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    nid = parse_id(notification_id)
    await delete_notification(db, bid, nid)
    return Response(status_code=204)
