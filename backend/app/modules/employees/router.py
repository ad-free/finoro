from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Depends, Query
from fastapi.responses import Response
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.deps import get_current_user, parse_id
from app.modules.employees.schemas import (
    EmployeeCreate,
    EmployeeResponse,
    EmployeeUpdate,
    PayrollRecordCreate,
    PayrollRecordResponse,
    PayrollRecordUpdate,
)
from app.modules.employees.service import (
    create_employee,
    create_payroll,
    delete_employee,
    get_employee,
    list_employees,
    list_payrolls,
    update_employee,
    update_payroll_status,
)
from app.modules.identity.models import User

router = APIRouter(tags=["employees"])


# --- Employees ---


@router.post("/businesses/{business_id}/employees", response_model=EmployeeResponse, status_code=201)
async def create_employee_endpoint(
    business_id: str,
    body: EmployeeCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    emp = await create_employee(
        db,
        bid,
        user.id,
        **body.model_dump(),
    )
    return emp


@router.get("/businesses/{business_id}/employees", response_model=list[EmployeeResponse])
async def list_employees_endpoint(
    business_id: str,
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    search: str | None = Query(None),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    emps, _ = await list_employees(db, bid, page, per_page, search)
    return emps


@router.get("/businesses/{business_id}/employees/{employee_id}", response_model=EmployeeResponse)
async def get_employee_endpoint(
    business_id: str,
    employee_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    eid = parse_id(employee_id)
    return await get_employee(db, bid, eid)


@router.patch("/businesses/{business_id}/employees/{employee_id}", response_model=EmployeeResponse)
async def update_employee_endpoint(
    business_id: str,
    employee_id: str,
    body: EmployeeUpdate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    eid = parse_id(employee_id)
    emp = await update_employee(db, bid, eid, **body.model_dump(exclude_unset=True))
    return emp


@router.delete("/businesses/{business_id}/employees/{employee_id}")
async def delete_employee_endpoint(
    business_id: str,
    employee_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    eid = parse_id(employee_id)
    await delete_employee(db, bid, eid)
    return Response(status_code=204)


# --- Payroll ---


@router.post("/businesses/{business_id}/payroll", response_model=PayrollRecordResponse, status_code=201)
async def create_payroll_endpoint(
    business_id: str,
    body: PayrollRecordCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    record = await create_payroll(db, bid, user.id, **body.model_dump())
    return record


@router.get("/businesses/{business_id}/payroll", response_model=list[PayrollRecordResponse])
async def list_payroll_endpoint(
    business_id: str,
    employee_id: str | None = Query(None),
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    eid = parse_id(employee_id) if employee_id else None
    records, _ = await list_payrolls(db, bid, eid, page, per_page)
    return records


@router.patch("/businesses/{business_id}/payroll/{record_id}", response_model=PayrollRecordResponse)
async def update_payroll_endpoint(
    business_id: str,
    record_id: str,
    body: PayrollRecordUpdate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    rid = parse_id(record_id)
    record = await update_payroll_status(db, bid, rid, body.status or "", body.paid_at)
    return record
