from __future__ import annotations

import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict


class ItemCreate(BaseModel):
    name: str
    sku: str | None = None
    barcode: str | None = None
    category_id: str | None = None
    unit: str = "piece"
    current_stock: float = 0
    min_stock_level: float | None = None
    cost_price: int | None = None
    selling_price: int | None = None


class ItemUpdate(BaseModel):
    name: str | None = None
    sku: str | None = None
    barcode: str | None = None
    category_id: str | None = None
    unit: str | None = None
    min_stock_level: float | None = None
    cost_price: int | None = None
    selling_price: int | None = None
    is_active: bool | None = None


class ItemResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    name: str
    sku: str | None
    barcode: str | None
    category_id: uuid.UUID | None
    unit: str
    current_stock: float
    min_stock_level: float | None
    cost_price: int | None
    selling_price: int | None
    is_active: bool
    created_at: datetime
    updated_at: datetime | None


class StockMovementCreate(BaseModel):
    item_id: str
    type: str  # in, out, adjustment
    quantity: float
    unit_cost: int | None = None
    total_cost: int | None = None
    notes: str | None = None
    moved_at: str | None = None


class StockMovementResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    item_id: uuid.UUID
    location_id: uuid.UUID | None
    type: str
    quantity: float
    unit_cost: int | None
    total_cost: int | None
    reference_type: str | None
    reference_id: uuid.UUID | None
    notes: str | None
    moved_at: str
    created_at: datetime


class LowStockItem(BaseModel):
    id: uuid.UUID
    name: str
    sku: str | None
    current_stock: float
    min_stock_level: float | None
