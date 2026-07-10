from __future__ import annotations

import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict


class AssetCreate(BaseModel):
    name: str
    category: str | None = None
    purchase_date: str
    purchase_cost: int
    useful_life_years: int | None = None
    salvage_value: int | None = None
    current_value: int | None = None
    status: str = "active"
    serial_number: str | None = None
    location: str | None = None
    notes: str | None = None


class AssetUpdate(BaseModel):
    name: str | None = None
    category: str | None = None
    purchase_date: str | None = None
    purchase_cost: int | None = None
    useful_life_years: int | None = None
    salvage_value: int | None = None
    current_value: int | None = None
    status: str | None = None
    serial_number: str | None = None
    location: str | None = None
    notes: str | None = None


class AssetResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    name: str
    category: str | None
    purchase_date: str
    purchase_cost: int
    useful_life_years: int | None
    salvage_value: int | None
    current_value: int | None
    status: str
    serial_number: str | None
    location: str | None
    notes: str | None
    created_at: datetime
    updated_at: datetime | None


class MaintenanceCreate(BaseModel):
    performed_at: str
    description: str
    cost: int | None = None
    vendor: str | None = None
    notes: str | None = None


class MaintenanceResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    asset_id: uuid.UUID
    performed_at: str
    description: str
    cost: int | None
    vendor: str | None
    notes: str | None
    created_at: datetime


class DepreciationCreate(BaseModel):
    method: str = "straight_line"
    useful_life_years: int
    salvage_value: int = 0
    annual_amount: float
    start_date: str


class DepreciationUpdate(BaseModel):
    method: str | None = None
    annual_amount: float | None = None
    is_active: bool | None = None


class DepreciationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    asset_id: uuid.UUID
    method: str
    useful_life_years: int
    salvage_value: int
    annual_amount: float
    start_date: str
    is_active: bool
    created_at: datetime
