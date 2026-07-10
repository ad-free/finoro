from __future__ import annotations

import uuid
from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict


class AdminUserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    email: str
    display_name: str
    is_platform_admin: bool
    is_active: bool
    locale: str
    created_at: datetime
    last_login_at: datetime | None


class AdminUserUpdate(BaseModel):
    display_name: str | None = None
    is_active: bool | None = None
    is_platform_admin: bool | None = None


class AdminBusinessResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    name: str
    slug: str
    industry_template_id: uuid.UUID
    enabled_modules: list[str]
    tax_id: str | None
    address: str | None
    phone: str | None
    is_active: bool
    created_at: datetime


class SystemConfigCreate(BaseModel):
    key: str
    value: str
    description: str | None = None


class SystemConfigUpdate(BaseModel):
    value: str | None = None
    description: str | None = None


class SystemConfigResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    key: str
    value: str
    description: str | None


class AnnouncementCreate(BaseModel):
    title: str
    content: str
    is_active: bool = True


class AnnouncementUpdate(BaseModel):
    title: str | None = None
    content: str | None = None
    is_active: bool | None = None


class AnnouncementResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    title: str
    content: str
    is_active: bool
    created_at: datetime


class AuditLogResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    business_id: uuid.UUID | None
    user_id: uuid.UUID | None
    action: str
    table_name: str
    record_id: str
    old_values: dict[str, Any] | None
    new_values: dict[str, Any] | None
    ip_address: str | None
    user_agent: str | None
    request_id: str | None
    created_at: datetime
