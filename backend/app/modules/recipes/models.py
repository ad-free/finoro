from __future__ import annotations

import uuid

from sqlalchemy import Integer, String, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.core.base import Base, BaseModelMixin


class Recipe(Base, BaseModelMixin):
    __tablename__ = "recipe"
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    item_id: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), nullable=True)
    yield_quantity: Mapped[float] = mapped_column(nullable=False)
    yield_unit: Mapped[str | None] = mapped_column(String(50), nullable=True)
    instructions: Mapped[str | None] = mapped_column(Text, nullable=True)
    cost_price: Mapped[int | None] = mapped_column(Integer, nullable=True)
    selling_price: Mapped[int | None] = mapped_column(Integer, nullable=True)


class RecipeIngredient(Base, BaseModelMixin):
    __tablename__ = "recipe_ingredient"
    recipe_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), nullable=False, index=True)
    item_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), nullable=False)
    quantity: Mapped[float] = mapped_column(nullable=False)
    unit: Mapped[str | None] = mapped_column(String(50), nullable=True)
    waste_percentage: Mapped[float | None] = mapped_column(nullable=True)
