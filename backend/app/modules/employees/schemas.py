from __future__ import annotations

import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict


class EmployeeCreate(BaseModel):
    full_name: str
    phone: str | None = None
    email: str | None = None
    role: str | None = None
    salary: int | None = None
    salary_type: str | None = None
    tax_id: str | None = None
    bank_account: str | None = None
    joined_at: str | None = None


class EmployeeUpdate(BaseModel):
    full_name: str | None = None
    phone: str | None = None
    email: str | None = None
    role: str | None = None
    salary: int | None = None
    salary_type: str | None = None
    tax_id: str | None = None
    bank_account: str | None = None
    is_active: bool | None = None


class EmployeeResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    full_name: str
    phone: str | None
    email: str | None
    role: str | None
    salary: int | None
    salary_type: str | None
    tax_id: str | None
    bank_account: str | None
    joined_at: str
    is_active: bool
    created_at: datetime
    updated_at: datetime | None


class PayrollRecordCreate(BaseModel):
    employee_id: str
    period_start: str
    period_end: str
    gross_amount: int
    deductions: int = 0
    notes: str | None = None


class PayrollRecordUpdate(BaseModel):
    status: str | None = None
    notes: str | None = None
    paid_at: str | None = None


class PayrollRecordResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    employee_id: uuid.UUID
    period_start: str
    period_end: str
    gross_amount: int
    deductions: int
    net_amount: int
    status: str
    paid_at: str | None
    notes: str | None
    created_at: datetime
