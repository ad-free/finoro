from __future__ import annotations

import io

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
        json={"name": "Doc Business", "industry_template_id": str(template_id)},
        headers=auth_headers,
    )
    return str(resp.json()["id"])


@pytest.mark.asyncio
async def test_upload_document(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    content = io.BytesIO(b"fake pdf content for testing")
    resp = await client.post(
        f"/api/v1/businesses/{business_id}/documents/upload",
        files={"file": ("test.pdf", content, "application/pdf")},
        headers=auth_headers,
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["original_filename"] == "test.pdf"
    assert data["status"] == "uploaded"


@pytest.mark.asyncio
async def test_list_documents(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    content = io.BytesIO(b"list test")
    await client.post(
        f"/api/v1/businesses/{business_id}/documents/upload",
        files={"file": ("list.pdf", content, "application/pdf")},
        headers=auth_headers,
    )
    resp = await client.get(f"/api/v1/businesses/{business_id}/documents", headers=auth_headers)
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) >= 1


@pytest.mark.asyncio
async def test_get_document_detail(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    content = io.BytesIO(b"detail test")
    upload = await client.post(
        f"/api/v1/businesses/{business_id}/documents/upload",
        files={"file": ("detail.pdf", content, "application/pdf")},
        headers=auth_headers,
    )
    doc_id = upload.json()["id"]
    resp = await client.get(
        f"/api/v1/businesses/{business_id}/documents/{doc_id}",
        headers=auth_headers,
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["document"]["id"] == doc_id


@pytest.mark.asyncio
async def test_trigger_extraction(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    content = io.BytesIO(b"extract test")
    upload = await client.post(
        f"/api/v1/businesses/{business_id}/documents/upload",
        files={"file": ("invoice.pdf", content, "application/pdf")},
        headers=auth_headers,
    )
    doc_id = upload.json()["id"]
    resp = await client.post(
        f"/api/v1/businesses/{business_id}/documents/{doc_id}/extract",
        headers=auth_headers,
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["extraction_source"] == "placeholder"


@pytest.mark.asyncio
async def test_confirm_extraction(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    content = io.BytesIO(b"confirm test")
    upload = await client.post(
        f"/api/v1/businesses/{business_id}/documents/upload",
        files={"file": ("confirm.pdf", content, "application/pdf")},
        headers=auth_headers,
    )
    doc_id = upload.json()["id"]

    await client.post(
        f"/api/v1/businesses/{business_id}/documents/{doc_id}/extract",
        headers=auth_headers,
    )

    cat = await client.post(
        f"/api/v1/businesses/{business_id}/categories",
        json={"name": "Doc Expense", "slug": "doc-expense", "type": "expense"},
        headers=auth_headers,
    )
    cat_id = cat.json()["id"]

    resp = await client.post(
        f"/api/v1/businesses/{business_id}/documents/{doc_id}/confirm",
        json={
            "category_id": cat_id,
            "type": "expense",
            "vendor_name": "Test Vendor",
            "description": "From document",
            "amount": 200000,
            "transaction_date": "2026-07-05",
        },
        headers=auth_headers,
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "confirmed"
    assert "transaction_id" in data


@pytest.mark.asyncio
async def test_delete_document(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    content = io.BytesIO(b"delete test")
    upload = await client.post(
        f"/api/v1/businesses/{business_id}/documents/upload",
        files={"file": ("delete.pdf", content, "application/pdf")},
        headers=auth_headers,
    )
    doc_id = upload.json()["id"]
    resp = await client.delete(
        f"/api/v1/businesses/{business_id}/documents/{doc_id}",
        headers=auth_headers,
    )
    assert resp.status_code == 204


@pytest.mark.asyncio
async def test_document_not_found(client: AsyncClient, auth_headers: dict[str, str], business_id: str) -> None:
    resp = await client.get(
        f"/api/v1/businesses/{business_id}/documents/00000000-0000-0000-0000-000000000000",
        headers=auth_headers,
    )
    assert resp.status_code == 404


@pytest.mark.asyncio
async def test_document_unauthorized(client: AsyncClient, business_id: str) -> None:
    resp = await client.get(f"/api/v1/businesses/{business_id}/documents", headers={})
    assert resp.status_code == 401
