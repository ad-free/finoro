from __future__ import annotations

import math
from collections.abc import Sequence
from typing import Any

from sqlalchemy import Select, func
from sqlalchemy.ext.asyncio import AsyncSession

from pydantic import BaseModel


class PaginatedResponse[T](BaseModel):
    items: list[T]
    total: int
    page: int
    per_page: int
    pages: int


def paginate[T](items: Sequence[T], total: int, page: int, per_page: int) -> PaginatedResponse[T]:
    return PaginatedResponse(
        items=list(items),
        total=total,
        page=page,
        per_page=per_page,
        pages=math.ceil(total / per_page) if total > 0 else 0,
    )


async def paginated_query(
    db: AsyncSession,
    query: Select,
    page: int = 1,
    per_page: int = 20,
) -> tuple[Sequence[Any], int]:
    """Execute a paginated SQLAlchemy select query.

    Returns (results, total_count) so callers can avoid duplicating
    count + fetch logic.
    """
    count_q = select(func.count()).select_from(query.subquery())
    total = (await db.execute(count_q)).scalar() or 0
    result = await db.execute(query.offset((page - 1) * per_page).limit(per_page))
    return result.scalars().all(), total
