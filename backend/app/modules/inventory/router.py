from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Depends, Query
from fastapi.responses import Response
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.deps import get_current_user, parse_id
from app.core.errors import AppError
from app.modules.identity.models import User
from app.modules.inventory.schemas import (
    ItemCreate,
    ItemResponse,
    ItemUpdate,
    LowStockItem,
    StockMovementCreate,
    StockMovementResponse,
)
from app.modules.inventory.service import (
    create_item,
    create_stock_movement,
    delete_item,
    get_item,
    get_low_stock_items,
    list_items,
    list_stock_movements,
    update_item,
)

router = APIRouter(tags=["inventory"])


# --- Items ---


@router.post("/businesses/{business_id}/inventory/items", response_model=ItemResponse, status_code=201)
async def create_item_endpoint(
    business_id: str,
    body: ItemCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    item = await create_item(
        db,
        bid,
        user.id,
        name=body.name,
        sku=body.sku,
        barcode=body.barcode,
        category_id=parse_id(body.category_id) if body.category_id else None,
        unit=body.unit,
        current_stock=body.current_stock,
        min_stock_level=body.min_stock_level,
        cost_price=body.cost_price,
        selling_price=body.selling_price,
    )
    return item


@router.get("/businesses/{business_id}/inventory/items", response_model=list[ItemResponse])
async def list_items_endpoint(
    business_id: str,
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    search: str | None = Query(None),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    items, _ = await list_items(db, bid, page, per_page, search)
    return items


@router.get("/businesses/{business_id}/inventory/items/{item_id}", response_model=ItemResponse)
async def get_item_endpoint(
    business_id: str,
    item_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    iid = parse_id(item_id)
    return await get_item(db, bid, iid)


@router.patch("/businesses/{business_id}/inventory/items/{item_id}", response_model=ItemResponse)
async def update_item_endpoint(
    business_id: str,
    item_id: str,
    body: ItemUpdate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    iid = parse_id(item_id)
    item = await update_item(
        db,
        bid,
        iid,
        **body.model_dump(exclude_unset=True),
    )
    return item


@router.delete("/businesses/{business_id}/inventory/items/{item_id}")
async def delete_item_endpoint(
    business_id: str,
    item_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    iid = parse_id(item_id)
    await delete_item(db, bid, iid)
    return Response(status_code=204)


@router.get("/businesses/{business_id}/inventory/low-stock", response_model=list[LowStockItem])
async def low_stock_endpoint(
    business_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    items = await get_low_stock_items(db, bid)
    return [
        LowStockItem(
            id=i.id,
            name=i.name,
            sku=i.sku,
            current_stock=i.current_stock,
            min_stock_level=i.min_stock_level,
        )
        for i in items
    ]


# --- Stock Movements ---


@router.post("/businesses/{business_id}/inventory/movements", response_model=StockMovementResponse, status_code=201)
async def create_movement_endpoint(
    business_id: str,
    body: StockMovementCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    movement = await create_stock_movement(
        db,
        bid,
        user.id,
        item_id=parse_id(body.item_id),
        movement_type=body.type,
        quantity=body.quantity,
        unit_cost=body.unit_cost,
        total_cost=body.total_cost,
        notes=body.notes,
        moved_at=body.moved_at,
    )
    return movement


@router.get("/businesses/{business_id}/inventory/movements", response_model=list[StockMovementResponse])
async def list_movements_endpoint(
    business_id: str,
    item_id: str | None = Query(None),
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Any:
    bid = parse_id(business_id)
    iid = parse_id(item_id) if item_id else None
    movements, _ = await list_stock_movements(db, bid, iid, page, per_page)
    return movements
