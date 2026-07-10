from __future__ import annotations

import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict


class LeaseCreate(BaseModel):
    property_name: str
    tenant_name: str
    start_date: str
    end_date: str | None = None
    monthly_rent: int
    deposit_amount: int | None = None
    payment_day: int
    status: str = "active"
    notes: str | None = None


class LeaseUpdate(BaseModel):
    property_name: str | None = None
    tenant_name: str | None = None
    start_date: str | None = None
    end_date: str | None = None
    monthly_rent: int | None = None
    deposit_amount: int | None = None
    payment_day: int | None = None
    status: str | None = None
    notes: str | None = None


class LeaseResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    property_name: str
    tenant_name: str
    start_date: str
    end_date: str | None
    monthly_rent: int
    deposit_amount: int | None
    payment_day: int
    status: str
    notes: str | None
    created_at: datetime
    updated_at: datetime | None
