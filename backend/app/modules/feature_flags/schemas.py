from __future__ import annotations

import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict


class FeatureFlagCreate(BaseModel):
    key: str
    is_enabled: bool = False


class FeatureFlagUpdate(BaseModel):
    is_enabled: bool


class FeatureFlagResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    business_id: uuid.UUID | None
    flag_key: str
    is_enabled: bool
    created_at: datetime
