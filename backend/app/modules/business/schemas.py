from __future__ import annotations

import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict


class IndustryTemplateResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    name: str
    slug: str
    description: str | None
    enabled_modules: list[str]
    is_active: bool


class BusinessCreate(BaseModel):
    name: str
    slug: str | None = None
    industry_template_id: uuid.UUID
    tax_id: str | None = None
    address: str | None = None
    phone: str | None = None


class BusinessUpdate(BaseModel):
    name: str | None = None
    tax_id: str | None = None
    address: str | None = None
    phone: str | None = None
    is_active: bool | None = None


class BusinessResponse(BaseModel):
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


class BusinessMemberResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    user_id: uuid.UUID
    role: str
    is_active: bool
    joined_at: datetime
    user_email: str | None = None
    user_display_name: str | None = None


class AddMemberRequest(BaseModel):
    email: str
    role: str = "staff"


class UpdateMemberRoleRequest(BaseModel):
    role: str
