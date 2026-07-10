from __future__ import annotations

import uuid

from sqlalchemy import Boolean, Integer, String, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.core.base import Base, BaseModelMixin


class Asset(Base, BaseModelMixin):
    __tablename__ = "asset"
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    category: Mapped[str | None] = mapped_column(String(100), nullable=True)
    purchase_date: Mapped[str] = mapped_column(String(20), nullable=False)
    purchase_cost: Mapped[int] = mapped_column(Integer, nullable=False)
    useful_life_years: Mapped[int | None] = mapped_column(Integer, nullable=True)
    salvage_value: Mapped[int | None] = mapped_column(Integer, nullable=True)
    current_value: Mapped[int | None] = mapped_column(Integer, nullable=True)
    status: Mapped[str] = mapped_column(
        String(20), default="active", nullable=False
    )  # active, maintenance, retired, sold
    serial_number: Mapped[str | None] = mapped_column(String(100), nullable=True)
    location: Mapped[str | None] = mapped_column(String(255), nullable=True)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)


class MaintenanceRecord(Base, BaseModelMixin):
    __tablename__ = "maintenance_record"
    asset_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), nullable=False, index=True)
    schedule_id: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), nullable=True)
    performed_at: Mapped[str] = mapped_column(String(20), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    cost: Mapped[int | None] = mapped_column(Integer, nullable=True)
    vendor: Mapped[str | None] = mapped_column(String(255), nullable=True)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)


class MaintenanceSchedule(Base, BaseModelMixin):
    __tablename__ = "maintenance_schedule"
    asset_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    frequency_days: Mapped[int | None] = mapped_column(Integer, nullable=True)
    last_done_at: Mapped[str | None] = mapped_column(String(20), nullable=True)
    next_due_at: Mapped[str | None] = mapped_column(String(20), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)


class AssetStatusLog(Base, BaseModelMixin):
    __tablename__ = "asset_status_log"
    asset_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), nullable=False, index=True)
    previous_status: Mapped[str] = mapped_column(String(20), nullable=False)
    new_status: Mapped[str] = mapped_column(String(20), nullable=False)
    reason: Mapped[str | None] = mapped_column(Text, nullable=True)


class DepreciationSchedule(Base, BaseModelMixin):
    __tablename__ = "depreciation_schedule"
    asset_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), nullable=False, index=True)
    method: Mapped[str] = mapped_column(String(30), default="straight_line", nullable=False)
    useful_life_years: Mapped[int] = mapped_column(Integer, nullable=False)
    salvage_value: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    annual_amount: Mapped[float] = mapped_column(nullable=False)
    start_date: Mapped[str] = mapped_column(String(20), nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)


class DepreciationEntry(Base, BaseModelMixin):
    __tablename__ = "depreciation_entry"
    schedule_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), nullable=False, index=True)
    period_start: Mapped[str] = mapped_column(String(20), nullable=False)
    period_end: Mapped[str] = mapped_column(String(20), nullable=False)
    amount: Mapped[int] = mapped_column(Integer, nullable=False)
    booked: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    booked_at: Mapped[str | None] = mapped_column(String(30), nullable=True)
    transaction_id: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), nullable=True)
