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
        json={"name": "FeatureFlags Business", "industry_template_id": str(template_id)},
        headers=auth_headers,
    )
    return str(resp.json()["id"])


@pytest.mark.asyncio
async def test_create_feature_flag(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    resp = await client.post(
        f"/api/v1/businesses/{business_id}/feature-flags",
        json={"key": "advanced_reports", "is_enabled": True},
        headers=auth_headers,
    )
    assert resp.status_code == 201
    data = resp.json()
    assert data["flag_key"] == "advanced_reports"
    assert data["is_enabled"] is True


@pytest.mark.asyncio
async def test_list_feature_flags(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    await client.post(
        f"/api/v1/businesses/{business_id}/feature-flags",
        json={"key": "auto_invoice", "is_enabled": False},
        headers=auth_headers,
    )
    await client.post(
        f"/api/v1/businesses/{business_id}/feature-flags",
        json={"key": "multi_currency", "is_enabled": True},
        headers=auth_headers,
    )
    resp = await client.get(f"/api/v1/businesses/{business_id}/feature-flags", headers=auth_headers)
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) >= 2
    keys = [f["flag_key"] for f in data]
    assert "auto_invoice" in keys
    assert "multi_currency" in keys


@pytest.mark.asyncio
async def test_update_feature_flag(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    create = await client.post(
        f"/api/v1/businesses/{business_id}/feature-flags",
        json={"key": "sms_notify", "is_enabled": False},
        headers=auth_headers,
    )
    flag_id = create.json()["id"]
    resp = await client.patch(
        f"/api/v1/businesses/{business_id}/feature-flags/{flag_id}",
        json={"is_enabled": True},
        headers=auth_headers,
    )
    assert resp.status_code == 200
    assert resp.json()["is_enabled"] is True


@pytest.mark.asyncio
async def test_delete_feature_flag(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    create = await client.post(
        f"/api/v1/businesses/{business_id}/feature-flags",
        json={"key": "temp_feature", "is_enabled": False},
        headers=auth_headers,
    )
    flag_id = create.json()["id"]
    resp = await client.delete(
        f"/api/v1/businesses/{business_id}/feature-flags/{flag_id}",
        headers=auth_headers,
    )
    assert resp.status_code == 204


@pytest.mark.asyncio
async def test_delete_updates_list(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    create = await client.post(
        f"/api/v1/businesses/{business_id}/feature-flags",
        json={"key": "delete_me", "is_enabled": True},
        headers=auth_headers,
    )
    flag_id = create.json()["id"]
    await client.delete(
        f"/api/v1/businesses/{business_id}/feature-flags/{flag_id}",
        headers=auth_headers,
    )
    resp = await client.get(f"/api/v1/businesses/{business_id}/feature-flags", headers=auth_headers)
    assert resp.status_code == 200
    keys = [f["flag_key"] for f in resp.json()]
    assert "delete_me" not in keys


@pytest.mark.asyncio
async def test_create_feature_flag_unauthorized(client: AsyncClient, business_id: str) -> None:
    resp = await client.post(
        f"/api/v1/businesses/{business_id}/feature-flags",
        json={"key": "no_auth_flag", "is_enabled": True},
    )
    assert resp.status_code == 401
