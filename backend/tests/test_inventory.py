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
        json={"name": "Inv Business", "industry_template_id": str(template_id)},
        headers=auth_headers,
    )
    return str(resp.json()["id"])


@pytest.mark.asyncio
async def test_create_item(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    resp = await client.post(
        f"/api/v1/businesses/{business_id}/inventory/items",
        json={"name": "Test Item", "unit": "piece", "current_stock": 100},
        headers=auth_headers,
    )
    assert resp.status_code == 201
    data = resp.json()
    assert data["name"] == "Test Item"
    assert data["current_stock"] == 100


@pytest.mark.asyncio
async def test_list_items(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    await client.post(
        f"/api/v1/businesses/{business_id}/inventory/items",
        json={"name": "Item 1", "sku": "SKU001"},
        headers=auth_headers,
    )
    resp = await client.get(f"/api/v1/businesses/{business_id}/inventory/items", headers=auth_headers)
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) >= 1
    assert data[0]["name"] == "Item 1"


@pytest.mark.asyncio
async def test_get_item(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    create = await client.post(
        f"/api/v1/businesses/{business_id}/inventory/items",
        json={"name": "Get Item"},
        headers=auth_headers,
    )
    item_id = create.json()["id"]
    resp = await client.get(
        f"/api/v1/businesses/{business_id}/inventory/items/{item_id}",
        headers=auth_headers,
    )
    assert resp.status_code == 200
    assert resp.json()["name"] == "Get Item"


@pytest.mark.asyncio
async def test_update_item(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    create = await client.post(
        f"/api/v1/businesses/{business_id}/inventory/items",
        json={"name": "Update Item", "selling_price": 50000},
        headers=auth_headers,
    )
    item_id = create.json()["id"]
    resp = await client.patch(
        f"/api/v1/businesses/{business_id}/inventory/items/{item_id}",
        json={"selling_price": 60000},
        headers=auth_headers,
    )
    assert resp.status_code == 200
    assert resp.json()["selling_price"] == 60000


@pytest.mark.asyncio
async def test_delete_item(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    create = await client.post(
        f"/api/v1/businesses/{business_id}/inventory/items",
        json={"name": "Delete Item"},
        headers=auth_headers,
    )
    item_id = create.json()["id"]
    resp = await client.delete(
        f"/api/v1/businesses/{business_id}/inventory/items/{item_id}",
        headers=auth_headers,
    )
    assert resp.status_code == 204


@pytest.mark.asyncio
async def test_item_not_found(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    resp = await client.get(
        f"/api/v1/businesses/{business_id}/inventory/items/00000000-0000-0000-0000-000000000000",
        headers=auth_headers,
    )
    assert resp.status_code == 404


@pytest.mark.asyncio
async def test_low_stock(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    await client.post(
        f"/api/v1/businesses/{business_id}/inventory/items",
        json={"name": "Low Stock Item", "current_stock": 2, "min_stock_level": 5},
        headers=auth_headers,
    )
    resp = await client.get(
        f"/api/v1/businesses/{business_id}/inventory/low-stock",
        headers=auth_headers,
    )
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) >= 1
    assert data[0]["name"] == "Low Stock Item"


@pytest.mark.asyncio
async def test_create_movement(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    create = await client.post(
        f"/api/v1/businesses/{business_id}/inventory/items",
        json={"name": "Move Item", "current_stock": 50},
        headers=auth_headers,
    )
    item_id = create.json()["id"]
    resp = await client.post(
        f"/api/v1/businesses/{business_id}/inventory/movements",
        json={
            "item_id": item_id,
            "type": "in",
            "quantity": 10,
            "unit_cost": 5000,
            "total_cost": 50000,
        },
        headers=auth_headers,
    )
    assert resp.status_code == 201
    data = resp.json()
    assert data["type"] == "in"
    assert data["quantity"] == 10


@pytest.mark.asyncio
async def test_list_movements(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    create = await client.post(
        f"/api/v1/businesses/{business_id}/inventory/items",
        json={"name": "List Move Item", "current_stock": 100},
        headers=auth_headers,
    )
    item_id = create.json()["id"]
    await client.post(
        f"/api/v1/businesses/{business_id}/inventory/movements",
        json={"item_id": item_id, "type": "in", "quantity": 5},
        headers=auth_headers,
    )
    resp = await client.get(
        f"/api/v1/businesses/{business_id}/inventory/movements",
        headers=auth_headers,
    )
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) >= 1


@pytest.mark.asyncio
async def test_create_movement_insufficient_stock(
    client: AsyncClient, auth_headers: dict[str, str], business_id: str
) -> None:
    create = await client.post(
        f"/api/v1/businesses/{business_id}/inventory/items",
        json={"name": "Low Stock", "current_stock": 1},
        headers=auth_headers,
    )
    item_id = create.json()["id"]
    resp = await client.post(
        f"/api/v1/businesses/{business_id}/inventory/movements",
        json={"item_id": item_id, "type": "out", "quantity": 10},
        headers=auth_headers,
    )
    assert resp.status_code == 400


@pytest.mark.asyncio
async def test_item_unauthorized(client: AsyncClient, business_id: str) -> None:
    resp = await client.post(
        f"/api/v1/businesses/{business_id}/inventory/items",
        json={"name": "No Auth"},
    )
    assert resp.status_code == 401
