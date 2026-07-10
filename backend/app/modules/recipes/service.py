from __future__ import annotations

import uuid
from typing import Any

from sqlalchemy import delete as sa_delete
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.crud_base import get_entity_or_error, update_entity
from app.core.errors import AppError
from app.modules.recipes.models import Recipe, RecipeIngredient


async def create_recipe(
    db: AsyncSession, business_id: uuid.UUID, user_id: uuid.UUID, **data: Any
) -> tuple[Recipe, list[RecipeIngredient]]:
    ingredients_data = data.pop("ingredients", None) or []
    if data.get("item_id"):
        data["item_id"] = uuid.UUID(data["item_id"])
    recipe = Recipe(business_id=business_id, created_by=user_id, **data)
    db.add(recipe)
    await db.flush()

    ingredients: list[RecipeIngredient] = []
    for ing_data in ingredients_data:
        ing = RecipeIngredient(
            business_id=business_id,
            recipe_id=recipe.id,
            created_by=user_id,
            item_id=uuid.UUID(ing_data.item_id),
            quantity=ing_data.quantity,
            unit=ing_data.unit,
            waste_percentage=ing_data.waste_percentage,
        )
        db.add(ing)
        ingredients.append(ing)

    if ingredients:
        await db.flush()
        for ing in ingredients:
            await db.refresh(ing)

    await db.refresh(recipe)
    return recipe, ingredients


async def list_recipes(
    db: AsyncSession,
    business_id: uuid.UUID,
    search: str | None = None,
    page: int = 1,
    per_page: int = 20,
) -> tuple[list[Recipe], int]:
    query = select(Recipe).where(Recipe.business_id == business_id, Recipe.deleted_at.is_(None))
    if search:
        query = query.where(Recipe.name.ilike(f"%{search}%"))
    count = await db.execute(select(func.count()).select_from(query.subquery()))
    total = count.scalar() or 0
    result = await db.execute(query.order_by(Recipe.name.asc()).offset((page - 1) * per_page).limit(per_page))
    return list(result.scalars().all()), total


async def get_recipe(db: AsyncSession, business_id: uuid.UUID, recipe_id: uuid.UUID) -> Recipe:
    return await get_entity_or_error(db, Recipe, business_id, recipe_id, "Recipe")


async def get_recipe_ingredients(db: AsyncSession, recipe_id: uuid.UUID) -> list[RecipeIngredient]:
    result = await db.execute(select(RecipeIngredient).where(RecipeIngredient.recipe_id == recipe_id))
    return list(result.scalars().all())


async def get_recipe_ingredients_batch(db: AsyncSession, recipe_ids: list[uuid.UUID]) -> list[RecipeIngredient]:
    result = await db.execute(select(RecipeIngredient).where(RecipeIngredient.recipe_id.in_(recipe_ids)))
    return list(result.scalars().all())


async def update_recipe(
    db: AsyncSession,
    business_id: uuid.UUID,
    recipe_id: uuid.UUID,
    **data: Any,
) -> Recipe:
    return await update_entity(db, Recipe, business_id, recipe_id, data)


async def delete_recipe(db: AsyncSession, business_id: uuid.UUID, recipe_id: uuid.UUID) -> None:
    recipe = await get_entity_or_error(db, Recipe, business_id, recipe_id, "Recipe")
    # Delete ingredients first, then recipe
    await db.execute(sa_delete(RecipeIngredient).where(RecipeIngredient.recipe_id == recipe.id))
    recipe.deleted_at = func.now()
    await db.flush()


async def add_ingredient(
    db: AsyncSession,
    business_id: uuid.UUID,
    recipe_id: uuid.UUID,
    user_id: uuid.UUID,
    **data: Any,
) -> RecipeIngredient:
    # Verify recipe exists
    await get_entity_or_error(db, Recipe, business_id, recipe_id, "Recipe")
    ing = RecipeIngredient(
        business_id=business_id,
        recipe_id=recipe_id,
        created_by=user_id,
        item_id=uuid.UUID(data["item_id"]),
        quantity=data["quantity"],
        unit=data.get("unit"),
        waste_percentage=data.get("waste_percentage"),
    )
    db.add(ing)
    await db.flush()
    await db.refresh(ing)
    return ing


async def remove_ingredient(
    db: AsyncSession,
    business_id: uuid.UUID,
    recipe_id: uuid.UUID,
    ingredient_id: uuid.UUID,
) -> None:
    # Verify recipe exists
    await get_entity_or_error(db, Recipe, business_id, recipe_id, "Recipe")
    result = await db.execute(
        select(RecipeIngredient).where(
            RecipeIngredient.id == ingredient_id,
            RecipeIngredient.recipe_id == recipe_id,
            RecipeIngredient.business_id == business_id,
        )
    )
    ing = result.scalar_one_or_none()
    if not ing:
        raise AppError("INGREDIENT_NOT_FOUND", "Ingredient not found", 404)
    await db.delete(ing)
    await db.flush()
