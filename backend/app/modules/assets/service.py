from __future__ import annotations

import uuid
from collections.abc import Sequence
from typing import Any

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.crud_base import create_entity, delete_entity, get_entity_or_error, list_entities, update_entity
from app.modules.assets.models import Asset, DepreciationSchedule, MaintenanceRecord


# --- Assets ---


async def create_asset(db: AsyncSession, business_id: uuid.UUID, user_id: uuid.UUID, **data: Any) -> Asset:
    return await create_entity(db, Asset, business_id, user_id, data)


async def list_assets(
    db: AsyncSession, business_id: uuid.UUID, page: int = 1, per_page: int = 20
) -> tuple[Sequence[Asset], int]:
    return await list_entities(db, Asset, business_id, page, per_page, order_by=Asset.name.asc())


async def get_asset(db: AsyncSession, business_id: uuid.UUID, asset_id: uuid.UUID) -> Asset:
    return await get_entity_or_error(db, Asset, business_id, asset_id, "Asset")


async def update_asset(db: AsyncSession, business_id: uuid.UUID, asset_id: uuid.UUID, **data: Any) -> Asset:
    return await update_entity(db, Asset, business_id, asset_id, data)


async def delete_asset(db: AsyncSession, business_id: uuid.UUID, asset_id: uuid.UUID) -> None:
    await delete_entity(db, Asset, business_id, asset_id)


# --- Maintenance Records ---


async def create_maintenance(
    db: AsyncSession, business_id: uuid.UUID, user_id: uuid.UUID, asset_id: uuid.UUID, **data: Any
) -> MaintenanceRecord:
    await get_entity_or_error(db, Asset, business_id, asset_id, "Asset")
    return await create_entity(db, MaintenanceRecord, business_id, user_id, data, asset_id=asset_id)


async def list_maintenance(
    db: AsyncSession,
    business_id: uuid.UUID,
    asset_id: uuid.UUID,
    page: int = 1,
    per_page: int = 20,
) -> tuple[Sequence[MaintenanceRecord], int]:
    filters = [MaintenanceRecord.asset_id == asset_id]
    return await list_entities(
        db, MaintenanceRecord, business_id, page, per_page, filters, MaintenanceRecord.performed_at.desc()
    )


async def get_maintenance(db: AsyncSession, business_id: uuid.UUID, record_id: uuid.UUID) -> MaintenanceRecord:
    return await get_entity_or_error(db, MaintenanceRecord, business_id, record_id, "Maintenance record")


async def delete_maintenance(db: AsyncSession, business_id: uuid.UUID, record_id: uuid.UUID) -> None:
    await delete_entity(db, MaintenanceRecord, business_id, record_id)


# --- Depreciation Schedules ---


async def create_depreciation(
    db: AsyncSession, business_id: uuid.UUID, user_id: uuid.UUID, asset_id: uuid.UUID, **data: Any
) -> DepreciationSchedule:
    await get_entity_or_error(db, Asset, business_id, asset_id, "Asset")
    return await create_entity(db, DepreciationSchedule, business_id, user_id, data, asset_id=asset_id)


async def list_depreciation_schedules(
    db: AsyncSession,
    business_id: uuid.UUID,
    asset_id: uuid.UUID,
    page: int = 1,
    per_page: int = 20,
) -> tuple[Sequence[DepreciationSchedule], int]:
    filters = [DepreciationSchedule.asset_id == asset_id]
    return await list_entities(
        db, DepreciationSchedule, business_id, page, per_page, filters, DepreciationSchedule.start_date.desc()
    )


async def get_depreciation_schedule(
    db: AsyncSession, business_id: uuid.UUID, schedule_id: uuid.UUID
) -> DepreciationSchedule:
    return await get_entity_or_error(db, DepreciationSchedule, business_id, schedule_id, "Depreciation schedule")


async def update_depreciation_schedule(
    db: AsyncSession, business_id: uuid.UUID, schedule_id: uuid.UUID, **data: Any
) -> DepreciationSchedule:
    return await update_entity(db, DepreciationSchedule, business_id, schedule_id, data)


async def delete_depreciation_schedule(db: AsyncSession, business_id: uuid.UUID, schedule_id: uuid.UUID) -> None:
    await delete_entity(db, DepreciationSchedule, business_id, schedule_id)
