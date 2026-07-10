from __future__ import annotations

import uuid

import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession

from tests.conftest import seed_industry_template


@pytest.mark.asyncio
async def test_create_business(
    client: AsyncClient,
    db_session: AsyncSession,
    auth_headers: dict[str, str],
) -> None:
    template_id = await seed_industry_template(db_session)
    resp = await client.post(
        "/api/v1/businesses",
        json={"name": "Test Business", "industry_template_id": str(template_id)},
        headers=auth_headers,
    )
    assert resp.status_code == 201
    data = resp.json()
    assert data["name"] == "Test Business"
    assert "id" in data


@pytest.mark.asyncio
async def test_list_businesses(
    client: AsyncClient,
    db_session: AsyncSession,
    auth_headers: dict[str, str],
) -> None:
    template_id = await seed_industry_template(db_session)
    await client.post(
        "/api/v1/businesses",
        json={"name": "Biz 1", "industry_template_id": str(template_id)},
        headers=auth_headers,
    )
    resp = await client.get("/api/v1/businesses", headers=auth_headers)
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) >= 1
    assert data[0]["name"] == "Biz 1"


@pytest.mark.asyncio
async def test_get_business(
    client: AsyncClient,
    db_session: AsyncSession,
    auth_headers: dict[str, str],
) -> None:
    template_id = await seed_industry_template(db_session)
    create = await client.post(
        "/api/v1/businesses",
        json={"name": "Get Test", "industry_template_id": str(template_id)},
        headers=auth_headers,
    )
    biz_id = create.json()["id"]
    resp = await client.get(f"/api/v1/businesses/{biz_id}", headers=auth_headers)
    assert resp.status_code == 200
    assert resp.json()["name"] == "Get Test"


@pytest.mark.asyncio
async def test_create_business_unauthorized(client: AsyncClient) -> None:
    resp = await client.post(
        "/api/v1/businesses",
        json={"name": "No Auth", "industry_template_id": str(uuid.uuid4())},
    )
    assert resp.status_code == 401
