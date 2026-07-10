from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.responses import Response
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.deps import get_current_user, parse_id
from app.core.pagination import paginate
from app.modules.admin.schemas import (
    AdminBusinessResponse,
    AdminUserResponse,
    AdminUserUpdate,
    AnnouncementCreate,
    AnnouncementResponse,
    AnnouncementUpdate,
    AuditLogResponse,
    SystemConfigCreate,
    SystemConfigResponse,
    SystemConfigUpdate,
)
from app.modules.admin.service import (
    admin_get_business,
    create_announcement,
    create_config,
    delete_config,
    get_user,
    list_all_businesses,
    list_all_users,
    list_announcements,
    list_audit_logs,
    list_config,
    update_announcement,
    update_config,
    update_user,
)
from app.modules.identity.models import User

router = APIRouter(prefix="/api/v1/admin", tags=["admin"])


async def require_admin(user: User = Depends(get_current_user)) -> User:
    if not user.is_platform_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail={"code": "FORBIDDEN", "message": "Admin access required"},
        )
    return user


# --- Users ---


@router.get("/users")
async def get_all_users(
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(require_admin),
) -> Any:
    users, total = await list_all_users(db, page, per_page)
    return paginate([AdminUserResponse.model_validate(u) for u in users], total, page, per_page)


@router.get("/users/{user_id}", response_model=AdminUserResponse)
async def get_user_by_id(
    user_id: str,
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(require_admin),
) -> Any:
    return await get_user(db, parse_id(user_id))


@router.patch("/users/{user_id}", response_model=AdminUserResponse)
async def update_user_by_id(
    user_id: str,
    body: AdminUserUpdate,
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(require_admin),
) -> Any:
    return await update_user(db, parse_id(user_id), body.model_dump(exclude_unset=True))


# --- Businesses ---


@router.get("/businesses")
async def get_all_businesses(
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(require_admin),
) -> Any:
    businesses, total = await list_all_businesses(db, page, per_page)
    return paginate([AdminBusinessResponse.model_validate(b) for b in businesses], total, page, per_page)


@router.get("/businesses/{business_id}", response_model=AdminBusinessResponse)
async def get_business_by_id(
    business_id: str,
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(require_admin),
) -> Any:
    return await admin_get_business(db, parse_id(business_id))


# --- System Config ---


@router.get("/config", response_model=list[SystemConfigResponse])
async def get_system_config(
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(require_admin),
) -> Any:
    return await list_config(db)


@router.post("/config", response_model=SystemConfigResponse)
async def create_system_config(
    body: SystemConfigCreate,
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(require_admin),
) -> Any:
    return await create_config(db, body.key, body.value, body.description, admin.id)


@router.patch("/config/{config_id}", response_model=SystemConfigResponse)
async def update_system_config(
    config_id: str,
    body: SystemConfigUpdate,
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(require_admin),
) -> Any:
    return await update_config(db, parse_id(config_id), body.model_dump(exclude_unset=True))


@router.delete("/config/{config_id}")
async def delete_system_config(
    config_id: str,
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(require_admin),
) -> Any:
    await delete_config(db, parse_id(config_id))
    return Response(status_code=204)


# --- Announcements ---


@router.get("/announcements", response_model=list[AnnouncementResponse])
async def get_announcements(
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(require_admin),
) -> Any:
    return await list_announcements(db)


@router.post("/announcements", response_model=AnnouncementResponse)
async def create_announcement_endpoint(
    body: AnnouncementCreate,
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(require_admin),
) -> Any:
    return await create_announcement(db, body.title, body.content, body.is_active, admin.id)


@router.patch("/announcements/{announcement_id}", response_model=AnnouncementResponse)
async def update_announcement_endpoint(
    announcement_id: str,
    body: AnnouncementUpdate,
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(require_admin),
) -> Any:
    return await update_announcement(db, parse_id(announcement_id), body.model_dump(exclude_unset=True))


# --- Audit Logs ---


@router.get("/audit-logs")
async def get_audit_logs(
    page: int = Query(1, ge=1),
    per_page: int = Query(50, ge=1, le=200),
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(require_admin),
) -> Any:
    logs, total = await list_audit_logs(db, page, per_page)
    return paginate([AuditLogResponse.model_validate(log) for log in logs], total, page, per_page)
