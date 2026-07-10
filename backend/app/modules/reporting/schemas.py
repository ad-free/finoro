from __future__ import annotations

import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict


class PeriodSummary(BaseModel):
    total_income: int
    total_expense: int
    net: int
    transaction_count: int
    income_count: int
    expense_count: int


class MonthlySummary(BaseModel):
    month: str
    income: int
    expense: int
    net: int


class CategoryBreakdown(BaseModel):
    category_id: uuid.UUID
    category_name: str
    type: str
    amount: int
    percentage: float
    count: int


class PnLReport(BaseModel):
    period_start: str
    period_end: str
    total_income: int
    total_expense: int
    net_profit: int
    income_breakdown: list[CategoryBreakdown]
    expense_breakdown: list[CategoryBreakdown]


class CashFlowItem(BaseModel):
    date: str
    income: int
    expense: int
    balance: int


class RecentTransaction(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    type: str
    amount: int
    description: str | None
    transaction_date: str
    category_name: str | None = None
    vendor_name: str | None


class BudgetCreate(BaseModel):
    category_id: str
    period: str
    period_start: str
    period_end: str
    amount: int
    notes: str | None = None


class BudgetResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    category_id: uuid.UUID
    period: str
    period_start: str
    period_end: str
    amount: int
    notes: str | None
    created_at: datetime
    updated_at: datetime | None


class BudgetWithSpend(BudgetResponse):
    spent: int = 0
    remaining: int = 0
    percentage: float = 0
