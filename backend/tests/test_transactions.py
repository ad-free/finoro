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
        json={"name": "Tx Business", "industry_template_id": str(template_id)},
        headers=auth_headers,
    )
    data = resp.json()
    assert isinstance(data["id"], str)
    return data["id"]


@pytest_asyncio.fixture
async def category_id(
    client: AsyncClient,
    auth_headers: dict[str, str],
    business_id: str,
) -> str:
    resp = await client.post(
        f"/api/v1/businesses/{business_id}/categories",
        json={"name": "Food", "slug": "food", "type": "expense"},
        headers=auth_headers,
    )
    data = resp.json()
    assert isinstance(data["id"], str)
    return data["id"]


@pytest.mark.asyncio
async def test_create_transaction(
    client: AsyncClient, auth_headers: dict[str, str], business_id: str, category_id: str
) -> None:
    resp = await client.post(
        f"/api/v1/businesses/{business_id}/transactions",
        json={
            "category_id": category_id,
            "type": "expense",
            "amount": 500000,
            "description": "Lunch",
            "transaction_date": "2026-07-05",
        },
        headers=auth_headers,
    )
    assert resp.status_code == 201
    data = resp.json()
    assert data["amount"] == 500000
    assert data["description"] == "Lunch"


@pytest.mark.asyncio
async def test_list_transactions(
    client: AsyncClient, auth_headers: dict[str, str], business_id: str, category_id: str
) -> None:
    await client.post(
        f"/api/v1/businesses/{business_id}/transactions",
        json={
            "category_id": category_id,
            "type": "expense",
            "amount": 100000,
            "description": "Snack",
            "transaction_date": "2026-07-05",
        },
        headers=auth_headers,
    )
    resp = await client.get(
        f"/api/v1/businesses/{business_id}/transactions",
        headers=auth_headers,
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["total"] >= 1
    assert len(data["items"]) >= 1


@pytest.mark.asyncio
async def test_filter_transactions_by_type(
    client: AsyncClient, auth_headers: dict[str, str], business_id: str, category_id: str
) -> None:
    await client.post(
        f"/api/v1/businesses/{business_id}/transactions",
        json={
            "category_id": category_id,
            "type": "expense",
            "amount": 200000,
            "description": "Test",
            "transaction_date": "2026-07-05",
        },
        headers=auth_headers,
    )
    resp = await client.get(
        f"/api/v1/businesses/{business_id}/transactions?type=income",
        headers=auth_headers,
    )
    assert resp.status_code == 200
    assert resp.json()["total"] == 0
