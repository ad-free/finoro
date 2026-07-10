from __future__ import annotations

import uuid

import pytest
import pytest_asyncio
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.identity.models import User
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
        json={"name": "Notif Business", "industry_template_id": str(template_id)},
        headers=auth_headers,
    )
    return str(resp.json()["id"])


@pytest_asyncio.fixture
async def notification_user_id(db_session: AsyncSession) -> str:
    uid = uuid.uuid4()
    user = User(
        id=uid,
        email="notif@example.com",
        password_hash="hash",
        display_name="Notif User",
        is_active=True,
    )
    db_session.add(user)
    await db_session.commit()
    return str(uid)


@pytest_asyncio.fixture
async def notification_id(
    client: AsyncClient,
    auth_headers: dict[str, str],
    business_id: str,
    notification_user_id: str,
) -> str:
    resp = await client.post(
        f"/api/v1/businesses/{business_id}/notifications",
        json={
            "user_id": notification_user_id,
            "type": "info",
            "title": "Welcome",
            "body": "Hello there",
        },
        headers=auth_headers,
    )
    return str(resp.json()["id"])


@pytest.mark.asyncio
async def test_create_notification(
    client: AsyncClient,
    auth_headers: dict[str, str],
    business_id: str,
    notification_user_id: str,
) -> None:
    resp = await client.post(
        f"/api/v1/businesses/{business_id}/notifications",
        json={
            "user_id": notification_user_id,
            "type": "alert",
            "title": "Test Alert",
            "body": "This is a test",
        },
        headers=auth_headers,
    )
    assert resp.status_code == 201
    data = resp.json()
    assert data["title"] == "Test Alert"
    assert data["type"] == "alert"
    assert data["body"] == "This is a test"
    assert data["is_read"] is False


@pytest.mark.asyncio
async def test_list_notifications(
    client: AsyncClient,
    auth_headers: dict[str, str],
    business_id: str,
    notification_id: str,
) -> None:
    resp = await client.get(
        f"/api/v1/businesses/{business_id}/notifications",
        headers=auth_headers,
    )
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) >= 1
    assert data[0]["title"] == "Welcome"


@pytest.mark.asyncio
async def test_get_notification(
    client: AsyncClient,
    auth_headers: dict[str, str],
    business_id: str,
    notification_id: str,
) -> None:
    resp = await client.get(
        f"/api/v1/businesses/{business_id}/notifications/{notification_id}",
        headers=auth_headers,
    )
    assert resp.status_code == 200
    assert resp.json()["title"] == "Welcome"


@pytest.mark.asyncio
async def test_update_notification(
    client: AsyncClient,
    auth_headers: dict[str, str],
    business_id: str,
    notification_id: str,
) -> None:
    resp = await client.patch(
        f"/api/v1/businesses/{business_id}/notifications/{notification_id}",
        json={"is_read": True},
        headers=auth_headers,
    )
    assert resp.status_code == 200
    assert resp.json()["is_read"] is True


@pytest.mark.asyncio
async def test_delete_notification(
    client: AsyncClient,
    auth_headers: dict[str, str],
    business_id: str,
    notification_id: str,
) -> None:
    resp = await client.delete(
        f"/api/v1/businesses/{business_id}/notifications/{notification_id}",
        headers=auth_headers,
    )
    assert resp.status_code == 204


@pytest.mark.asyncio
async def test_get_notification_not_found(
    client: AsyncClient,
    auth_headers: dict[str, str],
    business_id: str,
) -> None:
    resp = await client.get(
        f"/api/v1/businesses/{business_id}/notifications/00000000-0000-0000-0000-000000000000",
        headers=auth_headers,
    )
    assert resp.status_code == 404


@pytest.mark.asyncio
async def test_create_notification_unauthorized(
    client: AsyncClient,
    business_id: str,
    notification_user_id: str,
) -> None:
    resp = await client.post(
        f"/api/v1/businesses/{business_id}/notifications",
        json={
            "user_id": notification_user_id,
            "type": "info",
            "title": "No Auth",
            "body": "Should fail",
        },
    )
    assert resp.status_code == 401
