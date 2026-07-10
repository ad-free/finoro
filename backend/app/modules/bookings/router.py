from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Depends, Query
from fastapi.responses import Response
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.deps import get_current_user, parse_id
from app.modules.bookings.schemas import AppointmentCreate, AppointmentResponse, AppointmentUpdate
from app.modules.bookings.service import (
    create_appointment,
    delete_appointment,
    get_appointment,
    list_appointments,
    update_appointment,
)
from app.modules.identity.models import User

router = APIRouter(tags=["bookings"])


@router.post("/businesses/{business_id}/appointments", response_model=AppointmentResponse, status_code=201)
async def create_appointment_endpoint(
    business_id: str,
    body: AppointmentCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    appt = await create_appointment(db, bid, user.id, **body.model_dump())
    return appt


@router.get("/businesses/{business_id}/appointments", response_model=list[AppointmentResponse])
async def list_appointments_endpoint(
    business_id: str,
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    search: str | None = Query(None),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    appointments, _ = await list_appointments(db, bid, page, per_page, search)
    return appointments


@router.get("/businesses/{business_id}/appointments/{appointment_id}", response_model=AppointmentResponse)
async def get_appointment_endpoint(
    business_id: str,
    appointment_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    aid = parse_id(appointment_id)
    return await get_appointment(db, bid, aid)


@router.patch("/businesses/{business_id}/appointments/{appointment_id}", response_model=AppointmentResponse)
async def update_appointment_endpoint(
    business_id: str,
    appointment_id: str,
    body: AppointmentUpdate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    aid = parse_id(appointment_id)
    appt = await update_appointment(db, bid, aid, **body.model_dump(exclude_unset=True))
    return appt


@router.delete("/businesses/{business_id}/appointments/{appointment_id}")
async def delete_appointment_endpoint(
    business_id: str,
    appointment_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    aid = parse_id(appointment_id)
    await delete_appointment(db, bid, aid)
    return Response(status_code=204)
