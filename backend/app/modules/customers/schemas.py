from __future__ import annotations

import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict


class CustomerCreate(BaseModel):
    name: str
    phone: str | None = None
    email: str | None = None
    address: str | None = None
    tax_code: str | None = None
    total_purchases: int = 0
    loyalty_points: int = 0
    notes: str | None = None


class CustomerUpdate(BaseModel):
    name: str | None = None
    phone: str | None = None
    email: str | None = None
    address: str | None = None
    tax_code: str | None = None
    total_purchases: int | None = None
    loyalty_points: int | None = None
    notes: str | None = None
    is_active: bool | None = None


class CustomerResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    name: str
    phone: str | None
    email: str | None
    address: str | None
    tax_code: str | None
    total_purchases: int
    loyalty_points: int
    notes: str | None
    is_active: bool
    created_at: datetime
    updated_at: datetime | None
