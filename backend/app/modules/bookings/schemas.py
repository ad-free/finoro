from __future__ import annotations

import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict


class AppointmentCreate(BaseModel):
    customer_id: str | None = None
    title: str
    description: str | None = None
    start_at: str
    end_at: str | None = None
    status: str = "scheduled"
    employee_id: str | None = None
    notes: str | None = None


class AppointmentUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    start_at: str | None = None
    end_at: str | None = None
    status: str | None = None
    employee_id: str | None = None
    notes: str | None = None


class AppointmentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    customer_id: uuid.UUID | None
    title: str
    description: str | None
    start_at: str
    end_at: str | None
    status: str
    employee_id: uuid.UUID | None
    notes: str | None
    created_at: datetime
    updated_at: datetime | None
