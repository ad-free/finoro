from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Depends, Query
from fastapi.responses import Response
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.deps import get_current_user, parse_id
from app.modules.identity.models import User
from app.modules.recipes.schemas import (
    RecipeCreate,
    RecipeIngredientCreate,
    RecipeIngredientResponse,
    RecipeResponse,
    RecipeUpdate,
)
from app.modules.recipes.service import (
    add_ingredient,
    create_recipe,
    delete_recipe,
    get_recipe,
    get_recipe_ingredients,
    get_recipe_ingredients_batch,
    list_recipes,
    remove_ingredient,
    update_recipe,
)

router = APIRouter(tags=["recipes"])


def _build_recipe_response(recipe: Any, ingredients: list[Any]) -> dict[str, Any]:
    return {
        "id": recipe.id,
        "name": recipe.name,
        "item_id": recipe.item_id,
        "yield_quantity": recipe.yield_quantity,
        "yield_unit": recipe.yield_unit,
        "instructions": recipe.instructions,
        "cost_price": recipe.cost_price,
        "selling_price": recipe.selling_price,
        "ingredients": [RecipeIngredientResponse.model_validate(i) for i in ingredients],
        "created_at": recipe.created_at,
        "updated_at": recipe.updated_at,
    }


# --- Recipes ---


@router.post(
    "/businesses/{business_id}/recipes",
    response_model=RecipeResponse,
    status_code=201,
)
async def create_recipe_endpoint(
    business_id: str,
    body: RecipeCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    recipe, ingredients = await create_recipe(
        db,
        bid,
        user.id,
        **body.model_dump(),
    )
    return _build_recipe_response(recipe, ingredients)


@router.get(
    "/businesses/{business_id}/recipes",
    response_model=list[RecipeResponse],
)
async def list_recipes_endpoint(
    business_id: str,
    search: str | None = Query(None),
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    recipes, _ = await list_recipes(db, bid, search, page, per_page)

    # Batch-load ingredients for all returned recipes
    recipe_ids = [r.id for r in recipes]
    ing_map: dict[Any, list[Any]] = {}
    if recipe_ids:
        all_ingredients = await get_recipe_ingredients_batch(db, recipe_ids)
        for ing in all_ingredients:
            ing_map.setdefault(ing.recipe_id, []).append(ing)

    return [_build_recipe_response(r, ing_map.get(r.id, [])) for r in recipes]


@router.get(
    "/businesses/{business_id}/recipes/{recipe_id}",
    response_model=RecipeResponse,
)
async def get_recipe_endpoint(
    business_id: str,
    recipe_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    rid = parse_id(recipe_id)
    recipe = await get_recipe(db, bid, rid)
    ingredients = await get_recipe_ingredients(db, recipe.id)
    return _build_recipe_response(recipe, ingredients)


@router.patch(
    "/businesses/{business_id}/recipes/{recipe_id}",
    response_model=RecipeResponse,
)
async def update_recipe_endpoint(
    business_id: str,
    recipe_id: str,
    body: RecipeUpdate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    rid = parse_id(recipe_id)
    recipe = await update_recipe(db, bid, rid, **body.model_dump(exclude_unset=True))
    ingredients = await get_recipe_ingredients(db, recipe.id)
    return _build_recipe_response(recipe, ingredients)


@router.delete("/businesses/{business_id}/recipes/{recipe_id}")
async def delete_recipe_endpoint(
    business_id: str,
    recipe_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    rid = parse_id(recipe_id)
    await delete_recipe(db, bid, rid)
    return Response(status_code=204)


# --- Ingredients ---


@router.post(
    "/businesses/{business_id}/recipes/{recipe_id}/ingredients",
    response_model=RecipeIngredientResponse,
    status_code=201,
)
async def add_ingredient_endpoint(
    business_id: str,
    recipe_id: str,
    body: RecipeIngredientCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    rid = parse_id(recipe_id)
    ing = await add_ingredient(db, bid, rid, user.id, **body.model_dump())
    return ing


@router.delete(
    "/businesses/{business_id}/recipes/{recipe_id}/ingredients/{ingredient_id}",
)
async def remove_ingredient_endpoint(
    business_id: str,
    recipe_id: str,
    ingredient_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    rid = parse_id(recipe_id)
    iid = parse_id(ingredient_id)
    await remove_ingredient(db, bid, rid, iid)
    return Response(status_code=204)
