import { useState, useMemo } from "react"
import { useTranslation } from "react-i18next"
import { useParams } from "react-router-dom"
import {
  usePeriodSummary,
  useMonthlySummaries,
  usePnLReport,
  useCashFlow,
  useBudgets,
  useCreateBudget,
  useDeleteBudget,
} from "./hooks"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatVND } from "@/lib/money"

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

function todayStr() {
  const d = new Date()
  return d.toISOString().split("T")[0]
}

function monthStartStr() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`
}

function KpiCard({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <Card>
      <CardContent className="pt-6">
        <p className="text-sm font-medium text-text-muted">{label}</p>
        <p className={`mt-2 text-2xl font-bold tabular-nums ${color}`}>{value}</p>
      </CardContent>
    </Card>
  )
}

export function ReportingPage() {
  const { businessId } = useParams<{ businessId: string }>()
  const { t } = useTranslation()

  const today = todayStr()
  const monthStart = monthStartStr()
  const currentYear = new Date().getFullYear()

  const [startDate, setStartDate] = useState(monthStart)
  const [endDate, setEndDate] = useState(today)
  const [year, setYear] = useState(currentYear)

  const { data: periodSummary, isLoading: loadingSummary } = usePeriodSummary(businessId!, startDate, endDate)
  const { data: monthlyData } = useMonthlySummaries(businessId!, year)
  const { data: pnl } = usePnLReport(businessId!, startDate, endDate)
  const { data: cashFlow } = useCashFlow(businessId!, startDate, endDate)
  const { data: budgets, isLoading: loadingBudgets } = useBudgets(businessId!)
  const createBudget = useCreateBudget(businessId!)
  const deleteBudget = useDeleteBudget(businessId!)

  const [budgetName, setBudgetName] = useState("")
  const [budgetAmount, setBudgetAmount] = useState("")
  const [budgetStart, setBudgetStart] = useState(monthStart)
  const [budgetEnd, setBudgetEnd] = useState(today)

  const maxMonthlyValue = useMemo(() => {
    if (!monthlyData || monthlyData.length === 0) return 1
    return Math.max(...monthlyData.map((m) => Math.max(m.income, m.expense)), 1)
  }, [monthlyData])

  const handleCreateBudget = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!budgetName.trim() || !budgetAmount.trim()) return
    try {
      await createBudget.mutateAsync({
        name: budgetName.trim(),
        amount: Math.round(parseFloat(budgetAmount.replace(/[,.]/g, "")) * 100),
        period_start: budgetStart,
        period_end: budgetEnd,
      })
      setBudgetName("")
      setBudgetAmount("")
      setBudgetStart(monthStart)
      setBudgetEnd(today)
    } catch {
      alert(t("common.error"))
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-text-primary">{t("reporting.title")}</h1>
      </div>

      {/* Date filters */}
      <div className="flex flex-wrap items-end gap-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-text-muted">{t("reporting.startDate")}</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="h-10 rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-text-muted">{t("reporting.endDate")}</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="h-10 rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-text-muted">{t("reporting.monthlyChart")}</label>
          <input
            type="number"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            min={2020}
            max={2099}
            className="h-10 w-24 rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>
      </div>

      {/* KPI Cards */}
      <div>
        <h2 className="mb-3 text-lg font-semibold text-text-primary">{t("reporting.periodSummary")}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <KpiCard
            label={t("reporting.income")}
            value={loadingSummary ? t("common.loading") : formatVND(periodSummary?.income)}
            color="text-income"
          />
          <KpiCard
            label={t("reporting.expense")}
            value={loadingSummary ? t("common.loading") : formatVND(periodSummary?.expense)}
            color="text-expense"
          />
          <KpiCard
            label={t("reporting.netProfit")}
            value={loadingSummary ? t("common.loading") : formatVND(periodSummary?.net_profit)}
            color="text-brand-600"
          />
          <KpiCard
            label={t("reporting.cashFlow")}
            value={loadingSummary ? t("common.loading") : formatVND(cashFlow?.net_cash_flow)}
            color="text-brand-600"
          />
        </div>
      </div>

      {/* Monthly bar chart */}
      <Card>
        <CardHeader>
          <CardTitle>{t("reporting.monthlyChart")}</CardTitle>
        </CardHeader>
        <CardContent>
          {!monthlyData || monthlyData.length === 0 ? (
            <p className="py-8 text-center text-sm text-text-muted">{t("common.noData")}</p>
          ) : (
            <div className="flex items-end gap-2" style={{ height: 200 }}>
              {monthlyData.map((item) => {
                const incomeHeight = maxMonthlyValue > 0 ? (item.income / maxMonthlyValue) * 180 : 0
                const expenseHeight = maxMonthlyValue > 0 ? (item.expense / maxMonthlyValue) * 180 : 0
                return (
                  <div key={item.month} className="flex flex-1 flex-col items-center gap-1">
                    <div className="flex w-full flex-col items-center justify-end gap-0.5" style={{ height: 180 }}>
                      <div
                        className="w-full max-w-[32px] rounded-t bg-income transition-all"
                        style={{ height: `${Math.max(incomeHeight, 2)}px` }}
                        title={`${t("reporting.income")}: ${formatVND(item.income)}`}
                      />
                      <div
                        className="w-full max-w-[32px] rounded-t bg-expense transition-all"
                        style={{ height: `${Math.max(expenseHeight, 2)}px` }}
                        title={`${t("reporting.expense")}: ${formatVND(item.expense)}`}
                      />
                    </div>
                    <span className="text-xs text-text-muted">{MONTH_NAMES[item.month - 1]}</span>
                  </div>
                )
              })}
            </div>
          )}
          <div className="mt-3 flex items-center gap-4 text-xs text-text-muted">
            <div className="flex items-center gap-1">
              <span className="inline-block h-3 w-3 rounded bg-income" />
              <span>{t("reporting.income")}</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="inline-block h-3 w-3 rounded bg-expense" />
              <span>{t("reporting.expense")}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* P&L Section */}
      <Card>
        <CardHeader>
          <CardTitle>{t("reporting.pnl")}</CardTitle>
        </CardHeader>
        <CardContent>
          {!pnl ? (
            <p className="py-4 text-center text-sm text-text-muted">{t("common.loading")}</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <p className="text-sm text-text-muted">{t("reporting.totalRevenue")}</p>
                <p className="text-xl font-bold tabular-nums text-income">{formatVND(pnl.total_revenue)}</p>
              </div>
              <div>
                <p className="text-sm text-text-muted">{t("reporting.income")}</p>
                <p className="text-xl font-bold tabular-nums text-income">{formatVND(pnl.income)}</p>
              </div>
              <div>
                <p className="text-sm text-text-muted">{t("reporting.expense")}</p>
                <p className="text-xl font-bold tabular-nums text-expense">{formatVND(pnl.expense)}</p>
              </div>
              <div>
                <p className="text-sm text-text-muted">{t("reporting.grossProfit")}</p>
                <p className="text-xl font-bold tabular-nums text-brand-600">{formatVND(pnl.gross_profit)}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Cash Flow Section */}
      <Card>
        <CardHeader>
          <CardTitle>{t("reporting.cashFlow")}</CardTitle>
        </CardHeader>
        <CardContent>
          {!cashFlow ? (
            <p className="py-4 text-center text-sm text-text-muted">{t("common.loading")}</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <div>
                <p className="text-sm text-text-muted">{t("reporting.inflows")}</p>
                <p className="text-xl font-bold tabular-nums text-income">{formatVND(cashFlow.inflows)}</p>
              </div>
              <div>
                <p className="text-sm text-text-muted">{t("reporting.outflows")}</p>
                <p className="text-xl font-bold tabular-nums text-expense">{formatVND(cashFlow.outflows)}</p>
              </div>
              <div>
                <p className="text-sm text-text-muted">{t("reporting.netCashFlow")}</p>
                <p className="text-xl font-bold tabular-nums text-brand-600">{formatVND(cashFlow.net_cash_flow)}</p>
              </div>
              <div>
                <p className="text-sm text-text-muted">{t("reporting.openingBalance")}</p>
                <p className="text-xl font-bold tabular-nums text-text-primary">{formatVND(cashFlow.opening_balance)}</p>
              </div>
              <div>
                <p className="text-sm text-text-muted">{t("reporting.closingBalance")}</p>
                <p className="text-xl font-bold tabular-nums text-text-primary">{formatVND(cashFlow.closing_balance)}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Budgets Section */}
      <Card>
        <CardHeader>
          <CardTitle>{t("reporting.budgets")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Create budget form */}
          <form onSubmit={handleCreateBudget} className="flex flex-wrap items-end gap-3 rounded-lg border border-border bg-surface-secondary p-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-text-muted">{t("reporting.budgetName")}</label>
              <input
                type="text"
                value={budgetName}
                onChange={(e) => setBudgetName(e.target.value)}
                placeholder={t("reporting.budgetName")}
                required
                className="h-10 w-48 rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-muted">{t("reporting.budgetAmount")}</label>
              <input
                type="text"
                value={budgetAmount}
                onChange={(e) => setBudgetAmount(e.target.value)}
                placeholder={t("reporting.budgetAmount")}
                required
                className="h-10 w-36 rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-muted">{t("reporting.startDate")}</label>
              <input
                type="date"
                value={budgetStart}
                onChange={(e) => setBudgetStart(e.target.value)}
                required
                className="h-10 rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-muted">{t("reporting.endDate")}</label>
              <input
                type="date"
                value={budgetEnd}
                onChange={(e) => setBudgetEnd(e.target.value)}
                required
                className="h-10 rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <Button type="submit" disabled={createBudget.isPending}>
              {createBudget.isPending ? t("common.loading") : t("reporting.newBudget")}
            </Button>
          </form>

          {/* Budgets table */}
          {loadingBudgets ? (
            <div className="flex items-center justify-center py-8">
              <div className="h-6 w-6 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border text-left text-sm text-text-muted">
                    <th className="px-4 py-3 font-medium">{t("reporting.budgetName")}</th>
                    <th className="px-4 py-3 text-right font-medium">{t("reporting.budgetAmount")}</th>
                    <th className="px-4 py-3 text-right font-medium">{t("reporting.spent")}</th>
                    <th className="px-4 py-3 font-medium">{t("reporting.period")}</th>
                    <th className="px-4 py-3 font-medium">{t("common.actions")}</th>
                  </tr>
                </thead>
                <tbody>
                  {budgets?.map((budget) => {
                    const spentPct = budget.amount > 0 ? Math.round((budget.spent / budget.amount) * 100) : 0
                    return (
                      <tr key={budget.id} className="border-b border-border text-sm hover:bg-surface-secondary">
                        <td className="px-4 py-3 font-medium text-text-primary">{budget.name}</td>
                        <td className="px-4 py-3 text-right tabular-nums text-text-primary">{formatVND(budget.amount)}</td>
                        <td className="px-4 py-3 text-right tabular-nums text-text-primary">
                          {formatVND(budget.spent)}
                          <span className="ml-1 text-xs text-text-muted">({spentPct}%)</span>
                        </td>
                        <td className="px-4 py-3 text-text-muted">{budget.period_start} → {budget.period_end}</td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => { if (confirm(t("common.confirm") + "?")) deleteBudget.mutate(budget.id) }}
                            disabled={deleteBudget.isPending}
                            className="text-xs text-danger hover:opacity-80 cursor-pointer disabled:opacity-50"
                          >
                            {t("common.delete")}
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                  {(!budgets || budgets.length === 0) && (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-sm text-text-muted">
                        {t("common.noData")}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
