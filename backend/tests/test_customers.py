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
        json={"name": "Customer Business", "industry_template_id": str(template_id)},
        headers=auth_headers,
    )
    return str(resp.json()["id"])


@pytest.mark.asyncio
async def test_create_customer(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    resp = await client.post(
        f"/api/v1/businesses/{business_id}/customers",
        json={"name": "Nguyen Van A", "phone": "0901234567", "email": "a@example.com"},
        headers=auth_headers,
    )
    assert resp.status_code == 201
    data = resp.json()
    assert data["name"] == "Nguyen Van A"
    assert data["phone"] == "0901234567"
    assert data["email"] == "a@example.com"
    assert data["is_active"] is True


@pytest.mark.asyncio
async def test_list_customers(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    await client.post(
        f"/api/v1/businesses/{business_id}/customers",
        json={"name": "Tran Van B"},
        headers=auth_headers,
    )
    resp = await client.get(f"/api/v1/businesses/{business_id}/customers", headers=auth_headers)
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) >= 1
    assert data[0]["name"] == "Tran Van B"


@pytest.mark.asyncio
async def test_get_customer(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    create = await client.post(
        f"/api/v1/businesses/{business_id}/customers",
        json={"name": "Le Van C"},
        headers=auth_headers,
    )
    cust_id = create.json()["id"]
    resp = await client.get(
        f"/api/v1/businesses/{business_id}/customers/{cust_id}",
        headers=auth_headers,
    )
    assert resp.status_code == 200
    assert resp.json()["name"] == "Le Van C"


@pytest.mark.asyncio
async def test_update_customer(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    create = await client.post(
        f"/api/v1/businesses/{business_id}/customers",
        json={"name": "Pham Van D", "loyalty_points": 10},
        headers=auth_headers,
    )
    cust_id = create.json()["id"]
    resp = await client.patch(
        f"/api/v1/businesses/{business_id}/customers/{cust_id}",
        json={"loyalty_points": 50, "notes": "VIP customer"},
        headers=auth_headers,
    )
    assert resp.status_code == 200
    assert resp.json()["loyalty_points"] == 50
    assert resp.json()["notes"] == "VIP customer"


@pytest.mark.asyncio
async def test_delete_customer(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    create = await client.post(
        f"/api/v1/businesses/{business_id}/customers",
        json={"name": "Delete Me"},
        headers=auth_headers,
    )
    cust_id = create.json()["id"]
    resp = await client.delete(
        f"/api/v1/businesses/{business_id}/customers/{cust_id}",
        headers=auth_headers,
    )
    assert resp.status_code == 204


@pytest.mark.asyncio
async def test_get_deleted_customer_returns_404(
    client: AsyncClient, auth_headers: dict[str, str], business_id: str
) -> None:
    create = await client.post(
        f"/api/v1/businesses/{business_id}/customers",
        json={"name": "Delete Then Get"},
        headers=auth_headers,
    )
    cust_id = create.json()["id"]
    await client.delete(
        f"/api/v1/businesses/{business_id}/customers/{cust_id}",
        headers=auth_headers,
    )
    resp = await client.get(
        f"/api/v1/businesses/{business_id}/customers/{cust_id}",
        headers=auth_headers,
    )
    assert resp.status_code == 404


@pytest.mark.asyncio
async def test_customer_not_found(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    resp = await client.get(
        f"/api/v1/businesses/{business_id}/customers/00000000-0000-0000-0000-000000000000",
        headers=auth_headers,
    )
    assert resp.status_code == 404


@pytest.mark.asyncio
async def test_create_customer_unauthorized(client: AsyncClient, business_id: str) -> None:
    resp = await client.post(
        f"/api/v1/businesses/{business_id}/customers",
        json={"name": "No Auth"},
    )
    assert resp.status_code == 401
