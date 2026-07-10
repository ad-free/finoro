from __future__ import annotations

import uuid
from datetime import date

from sqlalchemy import Boolean, Integer, String, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.core.base import Base, BaseModelMixin


class Employee(Base, BaseModelMixin):
    __tablename__ = "employee"
    full_name: Mapped[str] = mapped_column(String(255), nullable=False)
    phone: Mapped[str | None] = mapped_column(String(20), nullable=True)
    email: Mapped[str | None] = mapped_column(String(255), nullable=True)
    role: Mapped[str | None] = mapped_column(String(100), nullable=True)
    salary: Mapped[int | None] = mapped_column(Integer, nullable=True)
    salary_type: Mapped[str | None] = mapped_column(String(20), nullable=True)  # monthly, hourly, per_shift
    tax_id: Mapped[str | None] = mapped_column(String(50), nullable=True)
    bank_account: Mapped[str | None] = mapped_column(String(100), nullable=True)
    joined_at: Mapped[str] = mapped_column(String(20), default=date.today().isoformat, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)


class PayrollRecord(Base, BaseModelMixin):
    __tablename__ = "payroll_record"
    employee_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), nullable=False, index=True)
    period_start: Mapped[str] = mapped_column(String(20), nullable=False)
    period_end: Mapped[str] = mapped_column(String(20), nullable=False)
    gross_amount: Mapped[int] = mapped_column(Integer, nullable=False)
    deductions: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    net_amount: Mapped[int] = mapped_column(Integer, nullable=False)
    status: Mapped[str] = mapped_column(String(20), default="draft", nullable=False)  # draft, paid, cancelled
    paid_at: Mapped[str | None] = mapped_column(String(30), nullable=True)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
