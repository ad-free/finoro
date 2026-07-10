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
        json={"name": "Bank Business", "industry_template_id": str(template_id)},
        headers=auth_headers,
    )
    return str(resp.json()["id"])


@pytest_asyncio.fixture
async def bank_account_id(
    client: AsyncClient,
    auth_headers: dict[str, str],
    business_id: str,
) -> str:
    resp = await client.post(
        f"/api/v1/businesses/{business_id}/bank-accounts",
        json={
            "account_name": "Operating Account",
            "account_number": "1234567890",
            "bank_name": "Vietcombank",
        },
        headers=auth_headers,
    )
    return str(resp.json()["id"])


@pytest.mark.asyncio
async def test_create_bank_account(
    client: AsyncClient,
    auth_headers: dict[str, str],
    business_id: str,
) -> None:
    resp = await client.post(
        f"/api/v1/businesses/{business_id}/bank-accounts",
        json={
            "account_name": "Savings Account",
            "account_number": "0987654321",
            "bank_name": "Techcombank",
            "branch": "Hanoi Branch",
        },
        headers=auth_headers,
    )
    assert resp.status_code == 201
    data = resp.json()
    assert data["account_name"] == "Savings Account"
    assert data["account_number"] == "0987654321"
    assert data["bank_name"] == "Techcombank"
    assert data["is_active"] is True


@pytest.mark.asyncio
async def test_list_bank_accounts(
    client: AsyncClient,
    auth_headers: dict[str, str],
    business_id: str,
    bank_account_id: str,
) -> None:
    resp = await client.get(
        f"/api/v1/businesses/{business_id}/bank-accounts",
        headers=auth_headers,
    )
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) >= 1
    assert data[0]["account_name"] == "Operating Account"


@pytest.mark.asyncio
async def test_get_bank_account(
    client: AsyncClient,
    auth_headers: dict[str, str],
    business_id: str,
    bank_account_id: str,
) -> None:
    resp = await client.get(
        f"/api/v1/businesses/{business_id}/bank-accounts/{bank_account_id}",
        headers=auth_headers,
    )
    assert resp.status_code == 200
    assert resp.json()["account_name"] == "Operating Account"


@pytest.mark.asyncio
async def test_update_bank_account(
    client: AsyncClient,
    auth_headers: dict[str, str],
    business_id: str,
    bank_account_id: str,
) -> None:
    resp = await client.patch(
        f"/api/v1/businesses/{business_id}/bank-accounts/{bank_account_id}",
        json={"account_name": "Updated Account"},
        headers=auth_headers,
    )
    assert resp.status_code == 200
    assert resp.json()["account_name"] == "Updated Account"


@pytest.mark.asyncio
async def test_delete_bank_account(
    client: AsyncClient,
    auth_headers: dict[str, str],
    business_id: str,
    bank_account_id: str,
) -> None:
    resp = await client.delete(
        f"/api/v1/businesses/{business_id}/bank-accounts/{bank_account_id}",
        headers=auth_headers,
    )
    assert resp.status_code == 204


@pytest.mark.asyncio
async def test_get_bank_account_not_found(
    client: AsyncClient,
    auth_headers: dict[str, str],
    business_id: str,
) -> None:
    resp = await client.get(
        f"/api/v1/businesses/{business_id}/bank-accounts/00000000-0000-0000-0000-000000000000",
        headers=auth_headers,
    )
    assert resp.status_code == 404


@pytest.mark.asyncio
async def test_create_bank_transaction(
    client: AsyncClient,
    auth_headers: dict[str, str],
    business_id: str,
    bank_account_id: str,
) -> None:
    resp = await client.post(
        f"/api/v1/businesses/{business_id}/bank-accounts/{bank_account_id}/transactions",
        json={
            "transaction_date": "2025-06-15",
            "description": "Customer payment",
            "credit_amount": 5000000,
            "balance": 15000000,
        },
        headers=auth_headers,
    )
    assert resp.status_code == 201
    data = resp.json()
    assert data["description"] == "Customer payment"
    assert data["credit_amount"] == 5000000


@pytest.mark.asyncio
async def test_list_bank_transactions(
    client: AsyncClient,
    auth_headers: dict[str, str],
    business_id: str,
    bank_account_id: str,
) -> None:
    await client.post(
        f"/api/v1/businesses/{business_id}/bank-accounts/{bank_account_id}/transactions",
        json={"transaction_date": "2025-06-20", "debit_amount": 1000000, "balance": 14000000},
        headers=auth_headers,
    )
    resp = await client.get(
        f"/api/v1/businesses/{business_id}/bank-accounts/{bank_account_id}/transactions",
        headers=auth_headers,
    )
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) >= 1


@pytest.mark.asyncio
async def test_get_bank_transaction(
    client: AsyncClient,
    auth_headers: dict[str, str],
    business_id: str,
    bank_account_id: str,
) -> None:
    create = await client.post(
        f"/api/v1/businesses/{business_id}/bank-accounts/{bank_account_id}/transactions",
        json={"transaction_date": "2025-07-01", "credit_amount": 2000000, "balance": 16000000},
        headers=auth_headers,
    )
    transaction_id = create.json()["id"]
    resp = await client.get(
        f"/api/v1/businesses/{business_id}/transactions/{transaction_id}",
        headers=auth_headers,
    )
    assert resp.status_code == 200
    assert resp.json()["credit_amount"] == 2000000


@pytest.mark.asyncio
async def test_delete_bank_transaction(
    client: AsyncClient,
    auth_headers: dict[str, str],
    business_id: str,
    bank_account_id: str,
) -> None:
    create = await client.post(
        f"/api/v1/businesses/{business_id}/bank-accounts/{bank_account_id}/transactions",
        json={"transaction_date": "2025-07-05", "debit_amount": 500000, "balance": 15500000},
        headers=auth_headers,
    )
    transaction_id = create.json()["id"]
    resp = await client.delete(
        f"/api/v1/businesses/{business_id}/transactions/{transaction_id}",
        headers=auth_headers,
    )
    assert resp.status_code == 204


@pytest.mark.asyncio
async def test_create_bank_account_unauthorized(
    client: AsyncClient,
    business_id: str,
) -> None:
    resp = await client.post(
        f"/api/v1/businesses/{business_id}/bank-accounts",
        json={
            "account_name": "No Auth",
            "account_number": "0000000000",
            "bank_name": "Unknown",
        },
    )
    assert resp.status_code == 401
