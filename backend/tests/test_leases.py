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
        json={"name": "Lease Business", "industry_template_id": str(template_id)},
        headers=auth_headers,
    )
    return str(resp.json()["id"])


@pytest.mark.asyncio
async def test_create_lease(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    resp = await client.post(
        f"/api/v1/businesses/{business_id}/leases",
        json={
            "property_name": "HCM Office",
            "tenant_name": "Cong Ty TNHH ABC",
            "start_date": "2026-01-01",
            "monthly_rent": 15000000,
            "payment_day": 5,
            "deposit_amount": 30000000,
        },
        headers=auth_headers,
    )
    assert resp.status_code == 201
    data = resp.json()
    assert data["property_name"] == "HCM Office"
    assert data["tenant_name"] == "Cong Ty TNHH ABC"
    assert data["monthly_rent"] == 15000000
    assert data["payment_day"] == 5


@pytest.mark.asyncio
async def test_list_leases(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    await client.post(
        f"/api/v1/businesses/{business_id}/leases",
        json={
            "property_name": "HN Office",
            "tenant_name": "Cong Ty XYZ",
            "start_date": "2026-02-01",
            "monthly_rent": 10000000,
            "payment_day": 10,
        },
        headers=auth_headers,
    )
    resp = await client.get(f"/api/v1/businesses/{business_id}/leases", headers=auth_headers)
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) >= 1
    assert data[0]["property_name"] == "HN Office"


@pytest.mark.asyncio
async def test_get_lease(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    create = await client.post(
        f"/api/v1/businesses/{business_id}/leases",
        json={
            "property_name": "DN Warehouse",
            "tenant_name": "Logistics Corp",
            "start_date": "2026-03-01",
            "monthly_rent": 20000000,
            "payment_day": 15,
        },
        headers=auth_headers,
    )
    lease_id = create.json()["id"]
    resp = await client.get(
        f"/api/v1/businesses/{business_id}/leases/{lease_id}",
        headers=auth_headers,
    )
    assert resp.status_code == 200
    assert resp.json()["property_name"] == "DN Warehouse"


@pytest.mark.asyncio
async def test_update_lease(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    create = await client.post(
        f"/api/v1/businesses/{business_id}/leases",
        json={
            "property_name": "CT Office",
            "tenant_name": "Startup Inc",
            "start_date": "2026-04-01",
            "monthly_rent": 8000000,
            "payment_day": 5,
            "notes": "Initial terms",
        },
        headers=auth_headers,
    )
    lease_id = create.json()["id"]
    resp = await client.patch(
        f"/api/v1/businesses/{business_id}/leases/{lease_id}",
        json={"monthly_rent": 9000000, "notes": "Renewed terms"},
        headers=auth_headers,
    )
    assert resp.status_code == 200
    assert resp.json()["monthly_rent"] == 9000000
    assert resp.json()["notes"] == "Renewed terms"


@pytest.mark.asyncio
async def test_delete_lease(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    create = await client.post(
        f"/api/v1/businesses/{business_id}/leases",
        json={
            "property_name": "Temp Space",
            "tenant_name": "Temp Co",
            "start_date": "2026-05-01",
            "monthly_rent": 5000000,
            "payment_day": 1,
        },
        headers=auth_headers,
    )
    lease_id = create.json()["id"]
    resp = await client.delete(
        f"/api/v1/businesses/{business_id}/leases/{lease_id}",
        headers=auth_headers,
    )
    assert resp.status_code == 204


@pytest.mark.asyncio
async def test_get_deleted_lease_returns_404(
    client: AsyncClient, auth_headers: dict[str, str], business_id: str
) -> None:
    create = await client.post(
        f"/api/v1/businesses/{business_id}/leases",
        json={
            "property_name": "Delete Lease",
            "tenant_name": "Gone Co",
            "start_date": "2026-06-01",
            "monthly_rent": 3000000,
            "payment_day": 20,
        },
        headers=auth_headers,
    )
    lease_id = create.json()["id"]
    await client.delete(
        f"/api/v1/businesses/{business_id}/leases/{lease_id}",
        headers=auth_headers,
    )
    resp = await client.get(
        f"/api/v1/businesses/{business_id}/leases/{lease_id}",
        headers=auth_headers,
    )
    assert resp.status_code == 404


@pytest.mark.asyncio
async def test_lease_not_found(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    resp = await client.get(
        f"/api/v1/businesses/{business_id}/leases/00000000-0000-0000-0000-000000000000",
        headers=auth_headers,
    )
    assert resp.status_code == 404


@pytest.mark.asyncio
async def test_create_lease_unauthorized(client: AsyncClient, business_id: str) -> None:
    resp = await client.post(
        f"/api/v1/businesses/{business_id}/leases",
        json={
            "property_name": "No Auth",
            "tenant_name": "No Auth Co",
            "start_date": "2026-07-01",
            "monthly_rent": 1000000,
            "payment_day": 1,
        },
    )
    assert resp.status_code == 401
