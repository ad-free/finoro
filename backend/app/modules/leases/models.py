from __future__ import annotations

from sqlalchemy import Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.base import Base, BaseModelMixin


class LeaseContract(Base, BaseModelMixin):
    __tablename__ = "lease_contract"
    property_name: Mapped[str] = mapped_column(String(255), nullable=False)
    tenant_name: Mapped[str] = mapped_column(String(255), nullable=False)
    start_date: Mapped[str] = mapped_column(String(20), nullable=False)
    end_date: Mapped[str | None] = mapped_column(String(20), nullable=True)
    monthly_rent: Mapped[int] = mapped_column(Integer, nullable=False)
    deposit_amount: Mapped[int | None] = mapped_column(Integer, nullable=True)
    payment_day: Mapped[int] = mapped_column(Integer, nullable=False)
    status: Mapped[str] = mapped_column(String(20), default="active", nullable=False)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
