from __future__ import annotations

import uuid

from sqlalchemy import Integer, String, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.core.base import Base, BaseModelMixin


class Item(Base, BaseModelMixin):
    __tablename__ = "item"
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    sku: Mapped[str | None] = mapped_column(String(100), nullable=True, index=True)
    barcode: Mapped[str | None] = mapped_column(String(100), nullable=True)
    category_id: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), nullable=True, index=True)
    unit: Mapped[str] = mapped_column(String(50), nullable=False)
    current_stock: Mapped[float] = mapped_column(default=0, nullable=False)
    min_stock_level: Mapped[float | None] = mapped_column(nullable=True)
    cost_price: Mapped[int | None] = mapped_column(Integer, nullable=True)
    selling_price: Mapped[int | None] = mapped_column(Integer, nullable=True)
    is_active: Mapped[bool] = mapped_column(default=True, nullable=False)


class StockLocation(Base, BaseModelMixin):
    __tablename__ = "stock_location"
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)


class StockMovement(Base, BaseModelMixin):
    __tablename__ = "stock_movement"
    item_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), nullable=False, index=True)
    location_id: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), nullable=True)
    type: Mapped[str] = mapped_column(String(20), nullable=False)  # in, out, adjustment
    quantity: Mapped[float] = mapped_column(nullable=False)
    unit_cost: Mapped[int | None] = mapped_column(Integer, nullable=True)
    total_cost: Mapped[int | None] = mapped_column(Integer, nullable=True)
    reference_type: Mapped[str | None] = mapped_column(String(50), nullable=True)
    reference_id: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), nullable=True)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    moved_at: Mapped[str] = mapped_column(String(30), nullable=False)
