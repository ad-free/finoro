from __future__ import annotations

import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_admin_list_users(client: AsyncClient, admin_headers: dict[str, str]) -> None:
    resp = await client.get("/api/v1/admin/users", headers=admin_headers)
    assert resp.status_code == 200
    data = resp.json()
    assert isinstance(data, list)


@pytest.mark.asyncio
async def test_admin_list_users_forbidden(client: AsyncClient, auth_headers: dict[str, str]) -> None:
    resp = await client.get("/api/v1/admin/users", headers=auth_headers)
    assert resp.status_code == 403


@pytest.mark.asyncio
async def test_admin_list_users_unauthorized(client: AsyncClient) -> None:
    resp = await client.get("/api/v1/admin/users")
    assert resp.status_code == 401


@pytest.mark.asyncio
async def test_admin_get_user(client: AsyncClient, admin_headers: dict[str, str]) -> None:
    list_resp = await client.get("/api/v1/admin/users", headers=admin_headers)
    users = list_resp.json()
    assert len(users) >= 1
    user_id = users[0]["id"]
    resp = await client.get(f"/api/v1/admin/users/{user_id}", headers=admin_headers)
    assert resp.status_code == 200
    assert resp.json()["id"] == user_id


@pytest.mark.asyncio
async def test_admin_get_user_not_found(client: AsyncClient, admin_headers: dict[str, str]) -> None:
    resp = await client.get("/api/v1/admin/users/00000000-0000-0000-0000-000000000000", headers=admin_headers)
    assert resp.status_code == 404


@pytest.mark.asyncio
async def test_admin_update_user(
    client: AsyncClient, auth_headers: dict[str, str], admin_headers: dict[str, str]
) -> None:
    # List users to find a non-admin user
    resp = await client.get("/api/v1/admin/users", headers=admin_headers)
    users = resp.json()
    assert len(users) > 0
    user_id = users[0]["id"]
    resp = await client.patch(
        f"/api/v1/admin/users/{user_id}",
        json={"display_name": "Updated Name"},
        headers=admin_headers,
    )
    assert resp.status_code == 200
    assert resp.json()["display_name"] == "Updated Name"


@pytest.mark.asyncio
async def test_admin_list_businesses(client: AsyncClient, admin_headers: dict[str, str]) -> None:
    resp = await client.get("/api/v1/admin/businesses", headers=admin_headers)
    assert resp.status_code == 200


@pytest.mark.asyncio
async def test_admin_get_business_not_found(client: AsyncClient, admin_headers: dict[str, str]) -> None:
    resp = await client.get("/api/v1/admin/businesses/00000000-0000-0000-0000-000000000000", headers=admin_headers)
    assert resp.status_code == 404


@pytest.mark.asyncio
async def test_admin_config_crud(client: AsyncClient, admin_headers: dict[str, str]) -> None:
    resp = await client.post(
        "/api/v1/admin/config",
        json={"key": "test_key", "value": "test_value", "description": "Test config"},
        headers=admin_headers,
    )
    assert resp.status_code == 200
    config_id = resp.json()["id"]

    resp = await client.get("/api/v1/admin/config", headers=admin_headers)
    assert resp.status_code == 200
    assert len(resp.json()) >= 1

    resp = await client.patch(
        f"/api/v1/admin/config/{config_id}",
        json={"value": "updated_value"},
        headers=admin_headers,
    )
    assert resp.status_code == 200
    assert resp.json()["value"] == "updated_value"

    resp = await client.delete(f"/api/v1/admin/config/{config_id}", headers=admin_headers)
    assert resp.status_code == 204


@pytest.mark.asyncio
async def test_admin_announcements_crud(client: AsyncClient, admin_headers: dict[str, str]) -> None:
    resp = await client.post(
        "/api/v1/admin/announcements",
        json={"title": "Test", "content": "Test content", "is_active": True},
        headers=admin_headers,
    )
    assert resp.status_code == 200
    ann_id = resp.json()["id"]

    resp = await client.get("/api/v1/admin/announcements", headers=admin_headers)
    assert resp.status_code == 200
    assert len(resp.json()) >= 1

    resp = await client.patch(
        f"/api/v1/admin/announcements/{ann_id}",
        json={"title": "Updated Title"},
        headers=admin_headers,
    )
    assert resp.status_code == 200
    assert resp.json()["title"] == "Updated Title"


@pytest.mark.asyncio
async def test_admin_audit_logs(client: AsyncClient, admin_headers: dict[str, str]) -> None:
    resp = await client.get("/api/v1/admin/audit-logs", headers=admin_headers)
    assert resp.status_code == 200
    assert isinstance(resp.json(), list)
