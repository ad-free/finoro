from __future__ import annotations

import uuid
from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict


class OnboardingUpdate(BaseModel):
    current_step: str
    steps_completed: dict[str, Any]
    is_completed: bool


class OnboardingResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    current_step: str
    steps_completed: dict[str, Any]
    is_completed: bool
    completed_at: str | None
    created_at: datetime
    updated_at: datetime | None
