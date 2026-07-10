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
        json={"name": "Rpt Business", "industry_template_id": str(template_id)},
        headers=auth_headers,
    )
    biz_id = resp.json()["id"]

    # Create a category
    cat = await client.post(
        f"/api/v1/businesses/{biz_id}/categories",
        json={"name": "Food", "slug": "food", "type": "expense"},
        headers=auth_headers,
    )
    cat_id = cat.json()["id"]

    # Create a transaction
    await client.post(
        f"/api/v1/businesses/{biz_id}/transactions",
        json={
            "category_id": cat_id,
            "type": "expense",
            "amount": 100000,
            "description": "Test expense",
            "transaction_date": "2026-07-05",
        },
        headers=auth_headers,
    )

    return str(biz_id)


@pytest.mark.asyncio
async def test_period_summary(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    resp = await client.get(
        f"/api/v1/businesses/{business_id}/reports/summary",
        params={"date_from": "2026-01-01", "date_to": "2026-12-31"},
        headers=auth_headers,
    )
    assert resp.status_code == 200
    data = resp.json()
    assert "total_income" in data
    assert "total_expense" in data
    assert data["transaction_count"] >= 1


@pytest.mark.asyncio
async def test_monthly_summary(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    resp = await client.get(
        f"/api/v1/businesses/{business_id}/reports/monthly",
        params={"year": 2026},
        headers=auth_headers,
    )
    assert resp.status_code == 200
    data = resp.json()
    assert isinstance(data, list)
    assert len(data) == 12
    assert data[6]["month"] == "2026-07"  # July
    assert data[6]["expense"] >= 100000


@pytest.mark.asyncio
async def test_pnl_report(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    resp = await client.get(
        f"/api/v1/businesses/{business_id}/reports/pnl",
        params={"date_from": "2026-01-01", "date_to": "2026-12-31"},
        headers=auth_headers,
    )
    assert resp.status_code == 200
    data = resp.json()
    assert "total_income" in data
    assert "total_expense" in data
    assert "income_breakdown" in data
    assert "expense_breakdown" in data


@pytest.mark.asyncio
async def test_cash_flow(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    resp = await client.get(
        f"/api/v1/businesses/{business_id}/reports/cash-flow",
        params={"date_from": "2026-01-01", "date_to": "2026-12-31"},
        headers=auth_headers,
    )
    assert resp.status_code == 200
    data = resp.json()
    assert isinstance(data, list)


@pytest.mark.asyncio
async def test_recent_transactions(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    resp = await client.get(
        f"/api/v1/businesses/{business_id}/reports/recent",
        params={"limit": 5},
        headers=auth_headers,
    )
    assert resp.status_code == 200
    data = resp.json()
    assert isinstance(data, list)
    assert len(data) >= 1
    assert data[0]["description"] == "Test expense"


@pytest.mark.asyncio
async def test_create_budget(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    cat = await client.post(
        f"/api/v1/businesses/{business_id}/categories",
        json={"name": "Budget Cat", "slug": "budget-cat", "type": "expense"},
        headers=auth_headers,
    )
    cat_id = cat.json()["id"]
    resp = await client.post(
        f"/api/v1/businesses/{business_id}/budgets",
        json={
            "category_id": cat_id,
            "period": "2026-07",
            "period_start": "2026-07-01",
            "period_end": "2026-07-31",
            "amount": 5000000,
        },
        headers=auth_headers,
    )
    assert resp.status_code == 201
    assert "id" in resp.json()


@pytest.mark.asyncio
async def test_list_budgets(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    cat = await client.post(
        f"/api/v1/businesses/{business_id}/categories",
        json={"name": "List Budget", "slug": "list-budget", "type": "expense"},
        headers=auth_headers,
    )
    cat_id = cat.json()["id"]
    await client.post(
        f"/api/v1/businesses/{business_id}/budgets",
        json={
            "category_id": cat_id,
            "period": "2026-07",
            "period_start": "2026-07-01",
            "period_end": "2026-07-31",
            "amount": 3000000,
        },
        headers=auth_headers,
    )
    resp = await client.get(
        f"/api/v1/businesses/{business_id}/budgets",
        params={"period": "2026-07"},
        headers=auth_headers,
    )
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) >= 1
    assert data[0]["amount"] == 3000000


@pytest.mark.asyncio
async def test_delete_budget(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    cat = await client.post(
        f"/api/v1/businesses/{business_id}/categories",
        json={"name": "Del Budget", "slug": "del-budget", "type": "expense"},
        headers=auth_headers,
    )
    cat_id = cat.json()["id"]
    create = await client.post(
        f"/api/v1/businesses/{business_id}/budgets",
        json={
            "category_id": cat_id,
            "period": "2026-07",
            "period_start": "2026-07-01",
            "period_end": "2026-07-31",
            "amount": 1000000,
        },
        headers=auth_headers,
    )
    budget_id = create.json()["id"]
    resp = await client.delete(
        f"/api/v1/businesses/{business_id}/budgets/{budget_id}",
        headers=auth_headers,
    )
    assert resp.status_code == 204


@pytest.mark.asyncio
async def test_delete_budget_not_found(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    resp = await client.delete(
        f"/api/v1/businesses/{business_id}/budgets/00000000-0000-0000-0000-000000000000",
        headers=auth_headers,
    )
    assert resp.status_code == 404


@pytest.mark.asyncio
async def test_report_unauthorized(client: AsyncClient, business_id: str) -> None:
    resp = await client.get(
        f"/api/v1/businesses/{business_id}/reports/summary",
        params={"date_from": "2026-01-01", "date_to": "2026-12-31"},
    )
    assert resp.status_code == 401
