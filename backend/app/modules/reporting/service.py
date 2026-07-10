from __future__ import annotations

import uuid
from typing import Any

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.errors import AppError
from app.modules.reporting.models import Budget
from app.modules.reporting.schemas import (
    BudgetWithSpend,
    CashFlowItem,
    CategoryBreakdown,
    MonthlySummary,
    PeriodSummary,
    PnLReport,
    RecentTransaction,
)
from app.modules.transactions.models import Category, Transaction


async def get_period_summary(db: AsyncSession, business_id: uuid.UUID, date_from: str, date_to: str) -> PeriodSummary:
    result = await db.execute(
        select(
            func.coalesce(func.sum(Transaction.amount).filter(Transaction.type == "income"), 0).label("total_income"),
            func.coalesce(func.sum(Transaction.amount).filter(Transaction.type == "expense"), 0).label("total_expense"),
            func.count().label("transaction_count"),
            func.count().filter(Transaction.type == "income").label("income_count"),
            func.count().filter(Transaction.type == "expense").label("expense_count"),
        ).where(
            Transaction.business_id == business_id,
            Transaction.status != "cancelled",
            Transaction.transaction_date >= date_from,
            Transaction.transaction_date <= date_to,
        )
    )
    row = result.one()
    total_income = row.total_income or 0
    total_expense = row.total_expense or 0
    return PeriodSummary(
        total_income=total_income,
        total_expense=total_expense,
        net=total_income - total_expense,
        transaction_count=row.transaction_count or 0,
        income_count=row.income_count or 0,
        expense_count=row.expense_count or 0,
    )


async def get_monthly_summaries(db: AsyncSession, business_id: uuid.UUID, year: int) -> list[MonthlySummary]:
    prefix = str(year)
    rows: list[MonthlySummary] = []
    for m in range(1, 13):
        month_str = f"{prefix}-{m:02d}"
        result = await db.execute(
            select(
                func.coalesce(func.sum(Transaction.amount).filter(Transaction.type == "income"), 0).label("income"),
                func.coalesce(func.sum(Transaction.amount).filter(Transaction.type == "expense"), 0).label("expense"),
            ).where(
                Transaction.business_id == business_id,
                Transaction.status != "cancelled",
                Transaction.transaction_date.like(f"{month_str}%"),
            )
        )
        row = result.one()
        inc = row.income or 0
        exp = row.expense or 0
        rows.append(MonthlySummary(month=month_str, income=inc, expense=exp, net=inc - exp))
    return rows


async def get_pnl_report(db: AsyncSession, business_id: uuid.UUID, date_from: str, date_to: str) -> PnLReport:
    summary = await get_period_summary(db, business_id, date_from, date_to)

    async def category_breakdown(tx_type: str) -> list[CategoryBreakdown]:
        result = await db.execute(
            select(
                Transaction.category_id,
                func.sum(Transaction.amount).label("amount"),
                func.count().label("tx_count"),
            )
            .where(
                Transaction.business_id == business_id,
                Transaction.type == tx_type,
                Transaction.status != "cancelled",
                Transaction.transaction_date >= date_from,
                Transaction.transaction_date <= date_to,
            )
            .group_by(Transaction.category_id)
        )
        raw = result.all()
        total = summary.total_income if tx_type == "income" else summary.total_expense
        out: list[CategoryBreakdown] = []
        for r in raw:
            cat_result = await db.execute(select(Category).where(Category.id == r.category_id))
            cat = cat_result.scalar_one_or_none()
            amt = r.amount or 0
            out.append(
                CategoryBreakdown(
                    category_id=r.category_id,
                    category_name=cat.name if cat else "Unknown",
                    type=tx_type,
                    amount=amt,
                    percentage=round(amt / total * 100, 1) if total > 0 else 0,
                    count=r.tx_count or 0,
                )
            )
        return out

    return PnLReport(
        period_start=date_from,
        period_end=date_to,
        total_income=summary.total_income,
        total_expense=summary.total_expense,
        net_profit=summary.net,
        income_breakdown=await category_breakdown("income"),
        expense_breakdown=await category_breakdown("expense"),
    )


async def get_cash_flow(db: AsyncSession, business_id: uuid.UUID, date_from: str, date_to: str) -> list[CashFlowItem]:
    result = await db.execute(
        select(
            Transaction.transaction_date,
            func.coalesce(func.sum(Transaction.amount).filter(Transaction.type == "income"), 0).label("income"),
            func.coalesce(func.sum(Transaction.amount).filter(Transaction.type == "expense"), 0).label("expense"),
        )
        .where(
            Transaction.business_id == business_id,
            Transaction.status != "cancelled",
            Transaction.transaction_date >= date_from,
            Transaction.transaction_date <= date_to,
        )
        .group_by(Transaction.transaction_date)
        .order_by(Transaction.transaction_date.asc())
    )
    rows = result.all()
    balance = 0
    items: list[CashFlowItem] = []
    for r in rows:
        inc = r.income or 0
        exp = r.expense or 0
        balance += inc - exp
        items.append(CashFlowItem(date=r.transaction_date, income=inc, expense=exp, balance=balance))
    return items


async def get_recent_transactions(db: AsyncSession, business_id: uuid.UUID, limit: int = 10) -> list[RecentTransaction]:
    result = await db.execute(
        select(Transaction, Category.name.label("category_name"))
        .outerjoin(Category, Transaction.category_id == Category.id)
        .where(Transaction.business_id == business_id)
        .order_by(Transaction.transaction_date.desc())
        .limit(limit)
    )
    items: list[RecentTransaction] = []
    for row in result.all():
        tx, cat_name = row
        items.append(
            RecentTransaction(
                id=tx.id,
                type=tx.type,
                amount=tx.amount,
                description=tx.description,
                transaction_date=tx.transaction_date,
                category_name=cat_name,
                vendor_name=tx.vendor_name,
            )
        )
    return items


# --- Budgets ---


async def create_budget(db: AsyncSession, business_id: uuid.UUID, user_id: uuid.UUID, **data: Any) -> Budget:
    budget = Budget(business_id=business_id, created_by=user_id, **data)
    db.add(budget)
    await db.flush()
    await db.refresh(budget)
    return budget


async def list_budgets_with_spend(
    db: AsyncSession, business_id: uuid.UUID, period: str | None = None
) -> list[BudgetWithSpend]:
    query = select(Budget).where(Budget.business_id == business_id, Budget.deleted_at.is_(None))
    if period:
        query = query.where(Budget.period == period)
    result = await db.execute(query.order_by(Budget.period_start.desc()))
    budgets = result.scalars().all()

    items: list[BudgetWithSpend] = []
    for b in budgets:
        spent_result = await db.execute(
            select(func.coalesce(func.sum(Transaction.amount), 0)).where(
                Transaction.business_id == business_id,
                Transaction.category_id == b.category_id,
                Transaction.status != "cancelled",
                Transaction.transaction_date >= b.period_start,
                Transaction.transaction_date <= b.period_end,
            )
        )
        spent = spent_result.scalar() or 0
        remaining = b.amount - spent
        percentage = round(spent / b.amount * 100, 1) if b.amount > 0 else 0
        items.append(
            BudgetWithSpend(
                id=b.id,
                category_id=b.category_id,
                period=b.period,
                period_start=b.period_start,
                period_end=b.period_end,
                amount=b.amount,
                notes=b.notes,
                created_at=b.created_at,
                updated_at=b.updated_at,
                spent=spent,
                remaining=remaining,
                percentage=percentage,
            )
        )
    return items


async def delete_budget(db: AsyncSession, business_id: uuid.UUID, budget_id: uuid.UUID) -> None:
    result = await db.execute(select(Budget).where(Budget.id == budget_id, Budget.business_id == business_id))
    b = result.scalar_one_or_none()
    if not b:
        raise AppError("BUDGET_NOT_FOUND", "Budget not found", 404)
    b.deleted_at = func.now()
    await db.flush()
