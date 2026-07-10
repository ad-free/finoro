from __future__ import annotations

import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict

# --- Categories ---


class CategoryCreate(BaseModel):
    name: str
    type: str  # income, expense
    slug: str | None = None
    parent_id: str | None = None
    icon: str | None = None
    color: str | None = None
    sort_order: int = 0


class CategoryUpdate(BaseModel):
    name: str | None = None
    slug: str | None = None
    parent_id: str | None = None
    icon: str | None = None
    color: str | None = None
    sort_order: int | None = None


class CategoryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    parent_id: uuid.UUID | None
    name: str
    slug: str
    type: str
    icon: str | None
    color: str | None
    sort_order: int
    is_system: bool


# --- Tags ---


class TagCreate(BaseModel):
    name: str
    color: str | None = None


class TagResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    name: str
    color: str | None


# --- Transactions ---


class TransactionCreate(BaseModel):
    category_id: str
    type: str  # income, expense
    amount: int  # stored as VND*100
    description: str | None = None
    transaction_date: str  # YYYY-MM-DD
    is_cash: bool = True
    vendor_name: str | None = None
    status: str = "confirmed"


class TransactionUpdate(BaseModel):
    category_id: str | None = None
    type: str | None = None
    amount: int | None = None
    description: str | None = None
    transaction_date: str | None = None
    is_cash: bool | None = None
    vendor_name: str | None = None
    status: str | None = None


class TransactionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    category_id: uuid.UUID
    type: str
    amount: int
    description: str | None
    transaction_date: str
    is_cash: bool
    document_id: uuid.UUID | None
    vendor_name: str | None
    status: str
    created_at: datetime
    updated_at: datetime | None


class TransactionListResponse(BaseModel):
    items: list[TransactionResponse]
    total: int
    page: int
    per_page: int
    pages: int
