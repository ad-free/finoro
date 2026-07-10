from __future__ import annotations

import pytest
import pytest_asyncio
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession

from tests.conftest import seed_industry_template


@pytest_asyncio.fixture
async def business_id(
    client: AsyncClient,
    db_session: AsyncSession,
    auth_headers: dict[str, str],
) -> str:
    template_id = await seed_industry_template(db_session)
    resp = await client.post(
        "/api/v1/businesses",
        json={"name": "Emp Business", "industry_template_id": str(template_id)},
        headers=auth_headers,
    )
    return str(resp.json()["id"])


@pytest.mark.asyncio
async def test_create_employee(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    resp = await client.post(
        f"/api/v1/businesses/{business_id}/employees",
        json={"full_name": "John Doe", "role": "cashier", "salary": 5000000},
        headers=auth_headers,
    )
    assert resp.status_code == 201
    data = resp.json()
    assert data["full_name"] == "John Doe"
    assert data["role"] == "cashier"


@pytest.mark.asyncio
async def test_list_employees(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    await client.post(
        f"/api/v1/businesses/{business_id}/employees",
        json={"full_name": "Jane Doe"},
        headers=auth_headers,
    )
    resp = await client.get(f"/api/v1/businesses/{business_id}/employees", headers=auth_headers)
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) >= 1
    assert data[0]["full_name"] == "Jane Doe"


@pytest.mark.asyncio
async def test_get_employee(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    create = await client.post(
        f"/api/v1/businesses/{business_id}/employees",
        json={"full_name": "Get Test"},
        headers=auth_headers,
    )
    emp_id = create.json()["id"]
    resp = await client.get(f"/api/v1/businesses/{business_id}/employees/{emp_id}", headers=auth_headers)
    assert resp.status_code == 200
    assert resp.json()["full_name"] == "Get Test"


@pytest.mark.asyncio
async def test_update_employee(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    create = await client.post(
        f"/api/v1/businesses/{business_id}/employees",
        json={"full_name": "Update Me", "role": "staff"},
        headers=auth_headers,
    )
    emp_id = create.json()["id"]
    resp = await client.patch(
        f"/api/v1/businesses/{business_id}/employees/{emp_id}",
        json={"role": "manager"},
        headers=auth_headers,
    )
    assert resp.status_code == 200
    assert resp.json()["role"] == "manager"


@pytest.mark.asyncio
async def test_delete_employee(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    create = await client.post(
        f"/api/v1/businesses/{business_id}/employees",
        json={"full_name": "Delete Me"},
        headers=auth_headers,
    )
    emp_id = create.json()["id"]
    resp = await client.delete(f"/api/v1/businesses/{business_id}/employees/{emp_id}", headers=auth_headers)
    assert resp.status_code == 204


@pytest.mark.asyncio
async def test_employee_not_found(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    resp = await client.get(
        f"/api/v1/businesses/{business_id}/employees/00000000-0000-0000-0000-000000000000",
        headers=auth_headers,
    )
    assert resp.status_code == 404


@pytest.mark.asyncio
async def test_create_employee_unauthorized(client: AsyncClient, business_id: str) -> None:
    resp = await client.post(
        f"/api/v1/businesses/{business_id}/employees",
        json={"full_name": "No Auth"},
    )
    assert resp.status_code == 401


@pytest.mark.asyncio
async def test_create_payroll(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    create = await client.post(
        f"/api/v1/businesses/{business_id}/employees",
        json={"full_name": "Paid Employee", "salary": 8000000},
        headers=auth_headers,
    )
    emp_id = create.json()["id"]
    resp = await client.post(
        f"/api/v1/businesses/{business_id}/payroll",
        json={
            "employee_id": emp_id,
            "period_start": "2026-06-01",
            "period_end": "2026-06-30",
            "gross_amount": 8000000,
            "deductions": 500000,
        },
        headers=auth_headers,
    )
    assert resp.status_code == 201
    data = resp.json()
    assert data["gross_amount"] == 8000000
    assert data["net_amount"] == 7500000


@pytest.mark.asyncio
async def test_list_payroll(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    create = await client.post(
        f"/api/v1/businesses/{business_id}/employees",
        json={"full_name": "List Payroll"},
        headers=auth_headers,
    )
    emp_id = create.json()["id"]
    await client.post(
        f"/api/v1/businesses/{business_id}/payroll",
        json={
            "employee_id": emp_id,
            "period_start": "2026-06-01",
            "period_end": "2026-06-30",
            "gross_amount": 5000000,
        },
        headers=auth_headers,
    )
    resp = await client.get(f"/api/v1/businesses/{business_id}/payroll", headers=auth_headers)
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) >= 1


@pytest.mark.asyncio
async def test_update_payroll_status(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    create = await client.post(
        f"/api/v1/businesses/{business_id}/employees",
        json={"full_name": "Payroll Update"},
        headers=auth_headers,
    )
    emp_id = create.json()["id"]
    pay = await client.post(
        f"/api/v1/businesses/{business_id}/payroll",
        json={
            "employee_id": emp_id,
            "period_start": "2026-07-01",
            "period_end": "2026-07-31",
            "gross_amount": 6000000,
        },
        headers=auth_headers,
    )
    pay_id = pay.json()["id"]
    resp = await client.patch(
        f"/api/v1/businesses/{business_id}/payroll/{pay_id}",
        json={"status": "paid"},
        headers=auth_headers,
    )
    assert resp.status_code == 200
    assert resp.json()["status"] == "paid"
