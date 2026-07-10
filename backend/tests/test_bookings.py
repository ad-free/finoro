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
        json={"name": "Booking Business", "industry_template_id": str(template_id)},
        headers=auth_headers,
    )
    return str(resp.json()["id"])


@pytest.mark.asyncio
async def test_create_appointment(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    resp = await client.post(
        f"/api/v1/businesses/{business_id}/appointments",
        json={
            "title": "Customer Meeting",
            "start_at": "2026-07-05T10:00:00",
            "status": "scheduled",
        },
        headers=auth_headers,
    )
    assert resp.status_code == 201
    data = resp.json()
    assert data["title"] == "Customer Meeting"
    assert data["status"] == "scheduled"
    assert data["start_at"] == "2026-07-05T10:00:00"


@pytest.mark.asyncio
async def test_list_appointments(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    await client.post(
        f"/api/v1/businesses/{business_id}/appointments",
        json={"title": "Team Standup", "start_at": "2026-07-06T09:00:00"},
        headers=auth_headers,
    )
    resp = await client.get(f"/api/v1/businesses/{business_id}/appointments", headers=auth_headers)
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) >= 1
    assert data[0]["title"] == "Team Standup"


@pytest.mark.asyncio
async def test_get_appointment(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    create = await client.post(
        f"/api/v1/businesses/{business_id}/appointments",
        json={"title": "Review Meeting", "start_at": "2026-07-07T14:00:00"},
        headers=auth_headers,
    )
    appt_id = create.json()["id"]
    resp = await client.get(
        f"/api/v1/businesses/{business_id}/appointments/{appt_id}",
        headers=auth_headers,
    )
    assert resp.status_code == 200
    assert resp.json()["title"] == "Review Meeting"


@pytest.mark.asyncio
async def test_update_appointment(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    create = await client.post(
        f"/api/v1/businesses/{business_id}/appointments",
        json={
            "title": "Initial Meeting",
            "start_at": "2026-07-08T10:00:00",
            "notes": "Bring documents",
        },
        headers=auth_headers,
    )
    appt_id = create.json()["id"]
    resp = await client.patch(
        f"/api/v1/businesses/{business_id}/appointments/{appt_id}",
        json={"title": "Updated Meeting", "status": "completed"},
        headers=auth_headers,
    )
    assert resp.status_code == 200
    assert resp.json()["title"] == "Updated Meeting"
    assert resp.json()["status"] == "completed"


@pytest.mark.asyncio
async def test_delete_appointment(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    create = await client.post(
        f"/api/v1/businesses/{business_id}/appointments",
        json={"title": "Cancellable", "start_at": "2026-07-09T08:00:00"},
        headers=auth_headers,
    )
    appt_id = create.json()["id"]
    resp = await client.delete(
        f"/api/v1/businesses/{business_id}/appointments/{appt_id}",
        headers=auth_headers,
    )
    assert resp.status_code == 204


@pytest.mark.asyncio
async def test_get_deleted_appointment_returns_404(
    client: AsyncClient, auth_headers: dict[str, str], business_id: str
) -> None:
    create = await client.post(
        f"/api/v1/businesses/{business_id}/appointments",
        json={"title": "Delete Then Get", "start_at": "2026-07-10T10:00:00"},
        headers=auth_headers,
    )
    appt_id = create.json()["id"]
    await client.delete(
        f"/api/v1/businesses/{business_id}/appointments/{appt_id}",
        headers=auth_headers,
    )
    resp = await client.get(
        f"/api/v1/businesses/{business_id}/appointments/{appt_id}",
        headers=auth_headers,
    )
    assert resp.status_code == 404


@pytest.mark.asyncio
async def test_appointment_not_found(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    resp = await client.get(
        f"/api/v1/businesses/{business_id}/appointments/00000000-0000-0000-0000-000000000000",
        headers=auth_headers,
    )
    assert resp.status_code == 404


@pytest.mark.asyncio
async def test_create_appointment_unauthorized(client: AsyncClient, business_id: str) -> None:
    resp = await client.post(
        f"/api/v1/businesses/{business_id}/appointments",
        json={"title": "No Auth", "start_at": "2026-07-11T10:00:00"},
    )
    assert resp.status_code == 401
