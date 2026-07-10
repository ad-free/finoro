from __future__ import annotations

import uuid
from collections.abc import Sequence
from datetime import date
from typing import Any

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.crud_base import create_entity, delete_entity, get_entity_or_error, list_entities, update_entity
from app.core.errors import AppError
from app.modules.employees.models import Employee, PayrollRecord


# --- Employees ---


async def create_employee(db: AsyncSession, business_id: uuid.UUID, user_id: uuid.UUID, **data: Any) -> Employee:
    return await create_entity(db, Employee, business_id, user_id, data)


async def list_employees(
    db: AsyncSession, business_id: uuid.UUID, page: int = 1, per_page: int = 20, search: str | None = None
) -> tuple[Sequence[Employee], int]:
    filters = []
    if search:
        filters.append(Employee.full_name.ilike(f"%{search}%"))
    return await list_entities(db, Employee, business_id, page, per_page, filters, Employee.full_name.asc())


async def get_employee(db: AsyncSession, business_id: uuid.UUID, emp_id: uuid.UUID) -> Employee:
    return await get_entity_or_error(db, Employee, business_id, emp_id, "Employee")


async def update_employee(db: AsyncSession, business_id: uuid.UUID, emp_id: uuid.UUID, **data: Any) -> Employee:
    return await update_entity(db, Employee, business_id, emp_id, data)


async def delete_employee(db: AsyncSession, business_id: uuid.UUID, emp_id: uuid.UUID) -> None:
    await delete_entity(db, Employee, business_id, emp_id)


# --- Payroll ---


async def create_payroll(db: AsyncSession, business_id: uuid.UUID, user_id: uuid.UUID, **data: Any) -> PayrollRecord:
    emp = await get_entity_or_error(db, Employee, business_id, uuid.UUID(data["employee_id"]), "Employee")
    gross = data["gross_amount"]
    deductions = data.get("deductions", 0)
    net = gross - deductions
    record = PayrollRecord(
        business_id=business_id,
        employee_id=emp.id,
        period_start=data["period_start"],
        period_end=data["period_end"],
        gross_amount=gross,
        deductions=deductions,
        net_amount=net,
        status="draft",
        notes=data.get("notes"),
        created_by=user_id,
    )
    db.add(record)
    await db.flush()
    await db.refresh(record)
    return record


async def list_payrolls(
    db: AsyncSession,
    business_id: uuid.UUID,
    employee_id: uuid.UUID | None = None,
    page: int = 1,
    per_page: int = 20,
) -> tuple[list[PayrollRecord], int]:
    query = select(PayrollRecord).where(PayrollRecord.business_id == business_id)
    if employee_id:
        query = query.where(PayrollRecord.employee_id == employee_id)
    count = await db.execute(select(func.count()).select_from(query.subquery()))
    total = count.scalar() or 0
    result = await db.execute(
        query.order_by(PayrollRecord.period_start.desc()).offset((page - 1) * per_page).limit(per_page)
    )
    return list(result.scalars().all()), total


async def update_payroll_status(
    db: AsyncSession, business_id: uuid.UUID, record_id: uuid.UUID, status: str, paid_at: str | None = None
) -> PayrollRecord:
    result = await db.execute(
        select(PayrollRecord).where(PayrollRecord.id == record_id, PayrollRecord.business_id == business_id)
    )
    record = result.scalar_one_or_none()
    if not record:
        raise AppError("PAYROLL_NOT_FOUND", "Payroll record not found", 404)
    record.status = status
    if paid_at:
        record.paid_at = paid_at
    elif status == "paid" and not record.paid_at:
        record.paid_at = date.today().isoformat()
    await db.flush()
    await db.refresh(record)
    return record
