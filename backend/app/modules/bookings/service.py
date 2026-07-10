from __future__ import annotations

import uuid
from collections.abc import Sequence
from typing import Any

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.crud_base import create_entity, delete_entity, get_entity_or_error, list_entities, update_entity
from app.modules.bookings.models import Appointment


async def create_appointment(db: AsyncSession, business_id: uuid.UUID, user_id: uuid.UUID, **data: Any) -> Appointment:
    raw_customer_id = data.pop("customer_id", None)
    raw_employee_id = data.pop("employee_id", None)
    customer_id = uuid.UUID(raw_customer_id) if raw_customer_id else None
    employee_id = uuid.UUID(raw_employee_id) if raw_employee_id else None
    return await create_entity(
        db,
        Appointment,
        business_id,
        user_id,
        data,
        customer_id=customer_id,
        employee_id=employee_id,
    )


async def list_appointments(
    db: AsyncSession, business_id: uuid.UUID, page: int = 1, per_page: int = 20, search: str | None = None
) -> tuple[Sequence[Appointment], int]:
    filters = []
    if search:
        filters.append(Appointment.title.ilike(f"%{search}%"))
    return await list_entities(db, Appointment, business_id, page, per_page, filters, Appointment.start_at.desc())


async def get_appointment(db: AsyncSession, business_id: uuid.UUID, appt_id: uuid.UUID) -> Appointment:
    return await get_entity_or_error(db, Appointment, business_id, appt_id, "Appointment")


async def update_appointment(db: AsyncSession, business_id: uuid.UUID, appt_id: uuid.UUID, **data: Any) -> Appointment:
    return await update_entity(db, Appointment, business_id, appt_id, data)


async def delete_appointment(db: AsyncSession, business_id: uuid.UUID, appt_id: uuid.UUID) -> None:
    await delete_entity(db, Appointment, business_id, appt_id)
