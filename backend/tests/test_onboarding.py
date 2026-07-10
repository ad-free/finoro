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
        json={"name": "Onboarding Business", "industry_template_id": str(template_id)},
        headers=auth_headers,
    )
    return str(resp.json()["id"])


@pytest.mark.asyncio
async def test_get_onboarding_returns_404_when_not_setup(
    client: AsyncClient, auth_headers: dict[str, str], business_id: str
) -> None:
    resp = await client.get(
        f"/api/v1/businesses/{business_id}/onboarding",
        headers=auth_headers,
    )
    assert resp.status_code == 404


@pytest.mark.asyncio
async def test_put_onboarding_creates_new(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    resp = await client.put(
        f"/api/v1/businesses/{business_id}/onboarding",
        json={
            "current_step": "business_profile",
            "steps_completed": {"welcome": True},
            "is_completed": False,
        },
        headers=auth_headers,
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["current_step"] == "business_profile"
    assert data["steps_completed"] == {"welcome": True}
    assert data["is_completed"] is False
    assert data["completed_at"] is None


@pytest.mark.asyncio
async def test_get_onboarding_after_put_returns_progress(
    client: AsyncClient, auth_headers: dict[str, str], business_id: str
) -> None:
    await client.put(
        f"/api/v1/businesses/{business_id}/onboarding",
        json={
            "current_step": "team_setup",
            "steps_completed": {"welcome": True, "business_profile": True},
            "is_completed": False,
        },
        headers=auth_headers,
    )
    resp = await client.get(
        f"/api/v1/businesses/{business_id}/onboarding",
        headers=auth_headers,
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["current_step"] == "team_setup"
    assert data["is_completed"] is False


@pytest.mark.asyncio
async def test_put_onboarding_updates_existing(
    client: AsyncClient, auth_headers: dict[str, str], business_id: str
) -> None:
    await client.put(
        f"/api/v1/businesses/{business_id}/onboarding",
        json={
            "current_step": "step_1",
            "steps_completed": {},
            "is_completed": False,
        },
        headers=auth_headers,
    )
    resp = await client.put(
        f"/api/v1/businesses/{business_id}/onboarding",
        json={
            "current_step": "step_2",
            "steps_completed": {"step_1": True},
            "is_completed": False,
        },
        headers=auth_headers,
    )
    assert resp.status_code == 200
    assert resp.json()["current_step"] == "step_2"
    assert resp.json()["steps_completed"] == {"step_1": True}


@pytest.mark.asyncio
async def test_onboarding_mark_completed_sets_completed_at(
    client: AsyncClient, auth_headers: dict[str, str], business_id: str
) -> None:
    resp = await client.put(
        f"/api/v1/businesses/{business_id}/onboarding",
        json={
            "current_step": "done",
            "steps_completed": {"all": True},
            "is_completed": True,
        },
        headers=auth_headers,
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["is_completed"] is True
    assert data["completed_at"] is not None


@pytest.mark.asyncio
async def test_get_onboarding_unauthorized(client: AsyncClient, business_id: str) -> None:
    resp = await client.get(
        f"/api/v1/businesses/{business_id}/onboarding",
    )
    assert resp.status_code == 401


@pytest.mark.asyncio
async def test_put_onboarding_unauthorized(client: AsyncClient, business_id: str) -> None:
    resp = await client.put(
        f"/api/v1/businesses/{business_id}/onboarding",
        json={
            "current_step": "no_auth",
            "steps_completed": {},
            "is_completed": False,
        },
    )
    assert resp.status_code == 401
