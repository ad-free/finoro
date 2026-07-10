from __future__ import annotations

import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict


class RecipeIngredientCreate(BaseModel):
    item_id: str
    quantity: float
    unit: str | None = None
    waste_percentage: float | None = None


class RecipeCreate(BaseModel):
    name: str
    item_id: str | None = None
    yield_quantity: float
    yield_unit: str | None = None
    instructions: str | None = None
    cost_price: int | None = None
    selling_price: int | None = None
    ingredients: list[RecipeIngredientCreate] | None = None


class RecipeUpdate(BaseModel):
    name: str | None = None
    yield_quantity: float | None = None
    yield_unit: str | None = None
    instructions: str | None = None
    cost_price: int | None = None
    selling_price: int | None = None


class RecipeIngredientResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    recipe_id: uuid.UUID
    item_id: uuid.UUID
    quantity: float
    unit: str | None
    waste_percentage: float | None
    created_at: datetime
    updated_at: datetime | None


class RecipeResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    name: str
    item_id: uuid.UUID | None
    yield_quantity: float
    yield_unit: str | None
    instructions: str | None
    cost_price: int | None
    selling_price: int | None
    ingredients: list[RecipeIngredientResponse]
    created_at: datetime
    updated_at: datetime | None
