from __future__ import annotations

import uuid
from typing import Any

from sqlalchemy import Boolean, String
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.core.base import Base, BaseModelMixin


class OnboardingProgress(Base, BaseModelMixin):
    __tablename__ = "onboarding_progress"
    user_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), nullable=False, index=True)
    step: Mapped[str] = mapped_column(String(50), nullable=False)
    status: Mapped[str] = mapped_column(String(20), default="pending", nullable=False)
    data: Mapped[dict[str, Any] | None] = mapped_column(JSONB, nullable=True)
    completed_at: Mapped[str | None] = mapped_column(String(40), nullable=True)


class BusinessOnboarding(Base, BaseModelMixin):
    __tablename__ = "business_onboarding"
    business_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), nullable=False, unique=True, index=True)
    current_step: Mapped[str] = mapped_column(String(50), nullable=False)
    steps_completed: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False)
    is_completed: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    completed_at: Mapped[str | None] = mapped_column(String(40), nullable=True)
