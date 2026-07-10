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
        json={"name": "Recipe Business", "industry_template_id": str(template_id)},
        headers=auth_headers,
    )
    return str(resp.json()["id"])


@pytest_asyncio.fixture
async def inventory_item_id(
    client: AsyncClient,
    auth_headers: dict[str, str],
    business_id: str,
) -> str:
    resp = await client.post(
        f"/api/v1/businesses/{business_id}/inventory/items",
        json={"name": "Flour", "unit": "kg", "current_stock": 100},
        headers=auth_headers,
    )
    return str(resp.json()["id"])


@pytest_asyncio.fixture
async def recipe_id(
    client: AsyncClient,
    auth_headers: dict[str, str],
    business_id: str,
) -> str:
    resp = await client.post(
        f"/api/v1/businesses/{business_id}/recipes",
        json={
            "name": "Test Recipe",
            "yield_quantity": 1.0,
            "yield_unit": "serving",
            "cost_price": 15000,
            "selling_price": 35000,
        },
        headers=auth_headers,
    )
    return str(resp.json()["id"])


@pytest.mark.asyncio
async def test_create_recipe(
    client: AsyncClient,
    auth_headers: dict[str, str],
    business_id: str,
) -> None:
    resp = await client.post(
        f"/api/v1/businesses/{business_id}/recipes",
        json={
            "name": "New Recipe",
            "yield_quantity": 2.5,
            "yield_unit": "portions",
            "instructions": "Mix and bake",
        },
        headers=auth_headers,
    )
    assert resp.status_code == 201
    data = resp.json()
    assert data["name"] == "New Recipe"
    assert data["yield_quantity"] == 2.5
    assert data["instructions"] == "Mix and bake"
    assert data["ingredients"] == []


@pytest.mark.asyncio
async def test_list_recipes(
    client: AsyncClient,
    auth_headers: dict[str, str],
    business_id: str,
    recipe_id: str,
) -> None:
    resp = await client.get(
        f"/api/v1/businesses/{business_id}/recipes",
        headers=auth_headers,
    )
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) >= 1
    assert data[0]["name"] == "Test Recipe"


@pytest.mark.asyncio
async def test_get_recipe(
    client: AsyncClient,
    auth_headers: dict[str, str],
    business_id: str,
    recipe_id: str,
) -> None:
    resp = await client.get(
        f"/api/v1/businesses/{business_id}/recipes/{recipe_id}",
        headers=auth_headers,
    )
    assert resp.status_code == 200
    assert resp.json()["name"] == "Test Recipe"


@pytest.mark.asyncio
async def test_update_recipe(
    client: AsyncClient,
    auth_headers: dict[str, str],
    business_id: str,
    recipe_id: str,
) -> None:
    resp = await client.patch(
        f"/api/v1/businesses/{business_id}/recipes/{recipe_id}",
        json={"selling_price": 45000},
        headers=auth_headers,
    )
    assert resp.status_code == 200
    assert resp.json()["selling_price"] == 45000


@pytest.mark.asyncio
async def test_delete_recipe(
    client: AsyncClient,
    auth_headers: dict[str, str],
    business_id: str,
    recipe_id: str,
) -> None:
    resp = await client.delete(
        f"/api/v1/businesses/{business_id}/recipes/{recipe_id}",
        headers=auth_headers,
    )
    assert resp.status_code == 204


@pytest.mark.asyncio
async def test_get_recipe_after_delete(
    client: AsyncClient,
    auth_headers: dict[str, str],
    business_id: str,
    recipe_id: str,
) -> None:
    await client.delete(
        f"/api/v1/businesses/{business_id}/recipes/{recipe_id}",
        headers=auth_headers,
    )
    resp = await client.get(
        f"/api/v1/businesses/{business_id}/recipes/{recipe_id}",
        headers=auth_headers,
    )
    assert resp.status_code == 404


@pytest.mark.asyncio
async def test_add_ingredient(
    client: AsyncClient,
    auth_headers: dict[str, str],
    business_id: str,
    recipe_id: str,
    inventory_item_id: str,
) -> None:
    resp = await client.post(
        f"/api/v1/businesses/{business_id}/recipes/{recipe_id}/ingredients",
        json={
            "item_id": inventory_item_id,
            "quantity": 0.5,
            "unit": "kg",
        },
        headers=auth_headers,
    )
    assert resp.status_code == 201
    data = resp.json()
    assert data["quantity"] == 0.5
    assert data["unit"] == "kg"


@pytest.mark.asyncio
async def test_remove_ingredient(
    client: AsyncClient,
    auth_headers: dict[str, str],
    business_id: str,
    recipe_id: str,
    inventory_item_id: str,
) -> None:
    add = await client.post(
        f"/api/v1/businesses/{business_id}/recipes/{recipe_id}/ingredients",
        json={"item_id": inventory_item_id, "quantity": 1.0},
        headers=auth_headers,
    )
    ingredient_id = add.json()["id"]
    resp = await client.delete(
        f"/api/v1/businesses/{business_id}/recipes/{recipe_id}/ingredients/{ingredient_id}",
        headers=auth_headers,
    )
    assert resp.status_code == 204


@pytest.mark.asyncio
async def test_create_recipe_unauthorized(
    client: AsyncClient,
    business_id: str,
) -> None:
    resp = await client.post(
        f"/api/v1/businesses/{business_id}/recipes",
        json={"name": "No Auth", "yield_quantity": 1.0},
    )
    assert resp.status_code == 401
