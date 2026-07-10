from __future__ import annotations

import uuid
from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict


class NotificationCreate(BaseModel):
    user_id: str
    type: str
    title: str
    body: str
    data: dict[str, Any] | None = None


class NotificationUpdate(BaseModel):
    is_read: bool


class NotificationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    user_id: uuid.UUID
    type: str
    title: str
    body: str
    data: dict[str, Any] | None
    is_read: bool
    read_at: str | None
    created_at: datetime
    updated_at: datetime | None
