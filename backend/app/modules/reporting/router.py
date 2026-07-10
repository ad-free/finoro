from __future__ import annotations

from fastapi import APIRouter, Depends, Query
from fastapi.responses import Response
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.deps import get_current_user, parse_id
from app.modules.identity.models import User
from app.modules.reporting.schemas import (
    BudgetCreate,
    BudgetWithSpend,
    CashFlowItem,
    MonthlySummary,
    PeriodSummary,
    PnLReport,
    RecentTransaction,
)
from app.modules.reporting.service import (
    create_budget,
    delete_budget,
    get_cash_flow,
    get_monthly_summaries,
    get_period_summary,
    get_pnl_report,
    get_recent_transactions,
    list_budgets_with_spend,
)

router = APIRouter(tags=["reports"])


# --- Reports ---


@router.get("/businesses/{business_id}/reports/summary", response_model=PeriodSummary)
async def period_summary_endpoint(
    business_id: str,
    date_from: str = Query(...),
    date_to: str = Query(...),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> PeriodSummary:
    bid = parse_id(business_id)
    return await get_period_summary(db, bid, date_from, date_to)


@router.get("/businesses/{business_id}/reports/monthly", response_model=list[MonthlySummary])
async def monthly_summary_endpoint(
    business_id: str,
    year: int = Query(2026),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> list[MonthlySummary]:
    bid = parse_id(business_id)
    return await get_monthly_summaries(db, bid, year)


@router.get("/businesses/{business_id}/reports/pnl", response_model=PnLReport)
async def pnl_endpoint(
    business_id: str,
    date_from: str = Query(...),
    date_to: str = Query(...),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> PnLReport:
    bid = parse_id(business_id)
    return await get_pnl_report(db, bid, date_from, date_to)


@router.get("/businesses/{business_id}/reports/cash-flow", response_model=list[CashFlowItem])
async def cash_flow_endpoint(
    business_id: str,
    date_from: str = Query(...),
    date_to: str = Query(...),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> list[CashFlowItem]:
    bid = parse_id(business_id)
    return await get_cash_flow(db, bid, date_from, date_to)


@router.get("/businesses/{business_id}/reports/recent", response_model=list[RecentTransaction])
async def recent_endpoint(
    business_id: str,
    limit: int = Query(10, ge=1, le=50),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> list[RecentTransaction]:
    bid = parse_id(business_id)
    return await get_recent_transactions(db, bid, limit)


# --- Budgets ---


@router.post("/businesses/{business_id}/budgets", status_code=201)
async def create_budget_endpoint(
    business_id: str,
    body: BudgetCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> dict[str, str]:
    bid = parse_id(business_id)
    b = await create_budget(db, bid, user.id, **body.model_dump())
    return {"id": str(b.id)}


@router.get("/businesses/{business_id}/budgets", response_model=list[BudgetWithSpend])
async def list_budgets_endpoint(
    business_id: str,
    period: str | None = Query(None),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> list[BudgetWithSpend]:
    bid = parse_id(business_id)
    return await list_budgets_with_spend(db, bid, period)


@router.delete("/businesses/{business_id}/budgets/{budget_id}")
async def delete_budget_endpoint(
    business_id: str,
    budget_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Response:
    bid = parse_id(business_id)
    bid_id = parse_id(budget_id)
    await delete_budget(db, bid, bid_id)
    return Response(status_code=204)
