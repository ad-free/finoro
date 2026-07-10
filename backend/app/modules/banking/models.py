from __future__ import annotations

from sqlalchemy import Boolean, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.base import Base, BaseModelMixin


class BankAccount(Base, BaseModelMixin):
    __tablename__ = "bank_account"
    account_name: Mapped[str] = mapped_column(String(255), nullable=False)
    account_number: Mapped[str] = mapped_column(String(50), nullable=False)
    bank_name: Mapped[str] = mapped_column(String(255), nullable=False)
    branch: Mapped[str | None] = mapped_column(String(255), nullable=True)
    swift_code: Mapped[str | None] = mapped_column(String(20), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)


class BankTransaction(Base, BaseModelMixin):
    __tablename__ = "bank_transaction"
    bank_account_id: Mapped[str] = mapped_column(nullable=False, index=True)
    transaction_date: Mapped[str] = mapped_column(String(20), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    reference: Mapped[str | None] = mapped_column(String(100), nullable=True)
    debit_amount: Mapped[int | None] = mapped_column(Integer, nullable=True)
    credit_amount: Mapped[int | None] = mapped_column(Integer, nullable=True)
    balance: Mapped[int | None] = mapped_column(Integer, nullable=True)
    matched_transaction_id: Mapped[str | None] = mapped_column(nullable=True)


class BankReconciliation(Base, BaseModelMixin):
    __tablename__ = "bank_reconciliation"
    bank_account_id: Mapped[str] = mapped_column(nullable=False, index=True)
    statement_period_start: Mapped[str] = mapped_column(String(20), nullable=False)
    statement_period_end: Mapped[str] = mapped_column(String(20), nullable=False)
    opening_balance: Mapped[int] = mapped_column(Integer, nullable=False)
    closing_balance: Mapped[int] = mapped_column(Integer, nullable=False)
    system_balance: Mapped[int] = mapped_column(Integer, nullable=False)
    difference: Mapped[int] = mapped_column(Integer, nullable=False)
    status: Mapped[str] = mapped_column(String(20), default="draft", nullable=False)
    resolved_at: Mapped[str | None] = mapped_column(String(30), nullable=True)
