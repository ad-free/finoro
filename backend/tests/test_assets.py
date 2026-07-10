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
        json={"name": "Asset Business", "industry_template_id": str(template_id)},
        headers=auth_headers,
    )
    return str(resp.json()["id"])


@pytest_asyncio.fixture
async def asset_id(
    client: AsyncClient,
    auth_headers: dict[str, str],
    business_id: str,
) -> str:
    resp = await client.post(
        f"/api/v1/businesses/{business_id}/assets",
        json={
            "name": "Test Machine",
            "purchase_date": "2025-01-15",
            "purchase_cost": 10000000,
            "useful_life_years": 5,
            "salvage_value": 500000,
        },
        headers=auth_headers,
    )
    return str(resp.json()["id"])


@pytest.mark.asyncio
async def test_create_asset(
    client: AsyncClient,
    auth_headers: dict[str, str],
    business_id: str,
) -> None:
    resp = await client.post(
        f"/api/v1/businesses/{business_id}/assets",
        json={
            "name": "Office Desk",
            "purchase_date": "2025-03-01",
            "purchase_cost": 2500000,
            "category": "furniture",
        },
        headers=auth_headers,
    )
    assert resp.status_code == 201
    data = resp.json()
    assert data["name"] == "Office Desk"
    assert data["purchase_cost"] == 2500000
    assert data["status"] == "active"


@pytest.mark.asyncio
async def test_list_assets(
    client: AsyncClient,
    auth_headers: dict[str, str],
    business_id: str,
    asset_id: str,
) -> None:
    resp = await client.get(
        f"/api/v1/businesses/{business_id}/assets",
        headers=auth_headers,
    )
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) >= 1
    assert data[0]["name"] == "Test Machine"


@pytest.mark.asyncio
async def test_get_asset(
    client: AsyncClient,
    auth_headers: dict[str, str],
    business_id: str,
    asset_id: str,
) -> None:
    resp = await client.get(
        f"/api/v1/businesses/{business_id}/assets/{asset_id}",
        headers=auth_headers,
    )
    assert resp.status_code == 200
    assert resp.json()["name"] == "Test Machine"


@pytest.mark.asyncio
async def test_update_asset(
    client: AsyncClient,
    auth_headers: dict[str, str],
    business_id: str,
    asset_id: str,
) -> None:
    resp = await client.patch(
        f"/api/v1/businesses/{business_id}/assets/{asset_id}",
        json={"status": "maintenance"},
        headers=auth_headers,
    )
    assert resp.status_code == 200
    assert resp.json()["status"] == "maintenance"


@pytest.mark.asyncio
async def test_delete_asset(
    client: AsyncClient,
    auth_headers: dict[str, str],
    business_id: str,
    asset_id: str,
) -> None:
    resp = await client.delete(
        f"/api/v1/businesses/{business_id}/assets/{asset_id}",
        headers=auth_headers,
    )
    assert resp.status_code == 204


@pytest.mark.asyncio
async def test_get_asset_not_found(
    client: AsyncClient,
    auth_headers: dict[str, str],
    business_id: str,
) -> None:
    resp = await client.get(
        f"/api/v1/businesses/{business_id}/assets/00000000-0000-0000-0000-000000000000",
        headers=auth_headers,
    )
    assert resp.status_code == 404


@pytest.mark.asyncio
async def test_create_maintenance(
    client: AsyncClient,
    auth_headers: dict[str, str],
    business_id: str,
    asset_id: str,
) -> None:
    resp = await client.post(
        f"/api/v1/businesses/{business_id}/assets/{asset_id}/maintenance",
        json={
            "performed_at": "2025-06-10",
            "description": "Routine check",
            "cost": 200000,
        },
        headers=auth_headers,
    )
    assert resp.status_code == 201
    data = resp.json()
    assert data["description"] == "Routine check"
    assert data["cost"] == 200000


@pytest.mark.asyncio
async def test_list_maintenance(
    client: AsyncClient,
    auth_headers: dict[str, str],
    business_id: str,
    asset_id: str,
) -> None:
    await client.post(
        f"/api/v1/businesses/{business_id}/assets/{asset_id}/maintenance",
        json={"performed_at": "2025-06-15", "description": "Oil change"},
        headers=auth_headers,
    )
    resp = await client.get(
        f"/api/v1/businesses/{business_id}/assets/{asset_id}/maintenance",
        headers=auth_headers,
    )
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) >= 1
    assert data[0]["description"] == "Oil change"


@pytest.mark.asyncio
async def test_get_maintenance_record(
    client: AsyncClient,
    auth_headers: dict[str, str],
    business_id: str,
    asset_id: str,
) -> None:
    create = await client.post(
        f"/api/v1/businesses/{business_id}/assets/{asset_id}/maintenance",
        json={"performed_at": "2025-07-01", "description": "Inspection"},
        headers=auth_headers,
    )
    record_id = create.json()["id"]
    resp = await client.get(
        f"/api/v1/businesses/{business_id}/maintenance/{record_id}",
        headers=auth_headers,
    )
    assert resp.status_code == 200
    assert resp.json()["description"] == "Inspection"


@pytest.mark.asyncio
async def test_delete_maintenance(
    client: AsyncClient,
    auth_headers: dict[str, str],
    business_id: str,
    asset_id: str,
) -> None:
    create = await client.post(
        f"/api/v1/businesses/{business_id}/assets/{asset_id}/maintenance",
        json={"performed_at": "2025-07-05", "description": "Delete me"},
        headers=auth_headers,
    )
    record_id = create.json()["id"]
    resp = await client.delete(
        f"/api/v1/businesses/{business_id}/maintenance/{record_id}",
        headers=auth_headers,
    )
    assert resp.status_code == 204


@pytest.mark.asyncio
async def test_create_depreciation(
    client: AsyncClient,
    auth_headers: dict[str, str],
    business_id: str,
    asset_id: str,
) -> None:
    resp = await client.post(
        f"/api/v1/businesses/{business_id}/assets/{asset_id}/depreciation",
        json={
            "method": "straight_line",
            "useful_life_years": 5,
            "salvage_value": 500000,
            "annual_amount": 1900000.0,
            "start_date": "2025-01-15",
        },
        headers=auth_headers,
    )
    assert resp.status_code == 201
    data = resp.json()
    assert data["method"] == "straight_line"
    assert data["annual_amount"] == 1900000.0


@pytest.mark.asyncio
async def test_list_depreciation(
    client: AsyncClient,
    auth_headers: dict[str, str],
    business_id: str,
    asset_id: str,
) -> None:
    await client.post(
        f"/api/v1/businesses/{business_id}/assets/{asset_id}/depreciation",
        json={
            "method": "straight_line",
            "useful_life_years": 5,
            "salvage_value": 0,
            "annual_amount": 2000000.0,
            "start_date": "2025-01-01",
        },
        headers=auth_headers,
    )
    resp = await client.get(
        f"/api/v1/businesses/{business_id}/assets/{asset_id}/depreciation",
        headers=auth_headers,
    )
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) >= 1


@pytest.mark.asyncio
async def test_update_depreciation(
    client: AsyncClient,
    auth_headers: dict[str, str],
    business_id: str,
    asset_id: str,
) -> None:
    create = await client.post(
        f"/api/v1/businesses/{business_id}/assets/{asset_id}/depreciation",
        json={
            "method": "straight_line",
            "useful_life_years": 5,
            "salvage_value": 0,
            "annual_amount": 2000000.0,
            "start_date": "2025-01-01",
        },
        headers=auth_headers,
    )
    schedule_id = create.json()["id"]
    resp = await client.patch(
        f"/api/v1/businesses/{business_id}/depreciation/{schedule_id}",
        json={"annual_amount": 1800000.0},
        headers=auth_headers,
    )
    assert resp.status_code == 200
    assert resp.json()["annual_amount"] == 1800000.0


@pytest.mark.asyncio
async def test_delete_depreciation(
    client: AsyncClient,
    auth_headers: dict[str, str],
    business_id: str,
    asset_id: str,
) -> None:
    create = await client.post(
        f"/api/v1/businesses/{business_id}/assets/{asset_id}/depreciation",
        json={
            "method": "straight_line",
            "useful_life_years": 3,
            "salvage_value": 0,
            "annual_amount": 3000000.0,
            "start_date": "2025-06-01",
        },
        headers=auth_headers,
    )
    schedule_id = create.json()["id"]
    resp = await client.delete(
        f"/api/v1/businesses/{business_id}/depreciation/{schedule_id}",
        headers=auth_headers,
    )
    assert resp.status_code == 204


@pytest.mark.asyncio
async def test_create_asset_unauthorized(
    client: AsyncClient,
    business_id: str,
) -> None:
    resp = await client.post(
        f"/api/v1/businesses/{business_id}/assets",
        json={
            "name": "No Auth Asset",
            "purchase_date": "2025-01-01",
            "purchase_cost": 1000000,
        },
    )
    assert resp.status_code == 401
