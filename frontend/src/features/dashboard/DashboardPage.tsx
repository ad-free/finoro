import { useParams } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { usePeriodSummary, useMonthlySummaries, usePnLReport, useRecentTransactions } from "./hooks"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatVND } from "@/lib/money"

const now = new Date()
const currentYear = now.getFullYear()
const currentMonth = `${currentYear}-${String(now.getMonth() + 1).padStart(2, "0")}`
const monthStart = `${currentMonth}-01`
const monthEnd = now.toISOString().split("T")[0]

const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

export function DashboardPage() {
  const { businessId } = useParams<{ businessId: string }>()
  const { t } = useTranslation()

  const { data: summary } = usePeriodSummary(businessId!, monthStart, monthEnd)
  const { data: monthly } = useMonthlySummaries(businessId!, currentYear)
  const { data: pnl } = usePnLReport(businessId!, monthStart, monthEnd)
  const { data: recent } = useRecentTransactions(businessId!, 10)

  const maxMonthly = monthly ? Math.max(...monthly.map((m) => Math.max(m.income, m.expense)), 1) : 1

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">{t("nav.dashboard")}</h1>
        <p className="text-sm text-text-muted">{t("dashboard.subtitle")}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-income">{t("dashboard.income")}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-text-primary tabular-nums">
              {summary ? formatVND(summary.total_income) : "--"}
            </p>
            <p className="text-xs text-text-muted">{summary ? `${summary.income_count} ${t("dashboard.transactions").toLowerCase()}` : ""}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-expense">{t("dashboard.expense")}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-text-primary tabular-nums">
              {summary ? formatVND(summary.total_expense) : "--"}
            </p>
            <p className="text-xs text-text-muted">{summary ? `${summary.expense_count} ${t("dashboard.transactions").toLowerCase()}` : ""}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-text-muted">{t("dashboard.netProfit")}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className={`text-2xl font-bold tabular-nums ${summary?.net && summary.net >= 0 ? "text-income" : "text-expense"}`}>
              {summary ? formatVND(Math.abs(summary.net)) : "--"}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-text-muted">{t("dashboard.balance")}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-text-primary tabular-nums">
              {pnl ? formatVND(pnl.total_income - pnl.total_expense) : "--"}
            </p>
          </CardContent>
        </Card>
      </div>

      {monthly && monthly.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>{t("dashboard.monthlyChart")} {currentYear}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end justify-between gap-1" style={{ height: 160 }}>
              {monthly.map((m) => {
                const incH = (m.income / maxMonthly) * 140
                const expH = (m.expense / maxMonthly) * 140
                const monthNum = parseInt(m.month.split("-")[1], 10) - 1
                return (
                  <div key={m.month} className="flex flex-1 flex-col items-center gap-1">
                    <div className="flex w-full flex-col items-center justify-end" style={{ height: 140 }}>
                      <div
                        className="w-full max-w-[24px] rounded-t-sm bg-income transition-all"
                        style={{ height: Math.max(incH, 2) }}
                        title={`${t("dashboard.income")}: ${formatVND(m.income)}`}
                      />
                      <div
                        className="w-full max-w-[24px] rounded-t-sm bg-expense transition-all"
                        style={{ height: Math.max(expH, 2) }}
                        title={`${t("dashboard.expense")}: ${formatVND(m.expense)}`}
                      />
                    </div>
                    <span className="text-[10px] text-text-muted">{monthNames[monthNum]}</span>
                  </div>
                )
              })}
            </div>
            <div className="mt-3 flex items-center justify-center gap-6 text-xs text-text-muted">
              <span className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded-sm bg-income" /> {t("dashboard.income")}</span>
              <span className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded-sm bg-expense" /> {t("dashboard.expense")}</span>
            </div>
          </CardContent>
        </Card>
      )}

      {pnl && (pnl.expense_breakdown.length > 0 || pnl.income_breakdown.length > 0) && (
        <div className="grid gap-6 lg:grid-cols-2">
          {pnl.expense_breakdown.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">{t("dashboard.expenseBreakdown")}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {pnl.expense_breakdown.map((c) => (
                  <div key={c.category_name}>
                    <div className="flex justify-between text-sm">
                      <span className="text-text-primary">{c.category_name}</span>
                      <span className="font-medium tabular-nums text-text-primary">{formatVND(c.amount)}</span>
                    </div>
                    <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-surface-secondary">
                      <div className="h-full rounded-full bg-expense" style={{ width: `${c.percentage}%` }} />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
          {pnl.income_breakdown.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">{t("dashboard.incomeBreakdown")}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {pnl.income_breakdown.map((c) => (
                  <div key={c.category_name}>
                    <div className="flex justify-between text-sm">
                      <span className="text-text-primary">{c.category_name}</span>
                      <span className="font-medium tabular-nums text-text-primary">{formatVND(c.amount)}</span>
                    </div>
                    <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-surface-secondary">
                      <div className="h-full rounded-full bg-income" style={{ width: `${c.percentage}%` }} />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{t("dashboard.recentTransactions")}</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {recent && recent.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border text-left text-sm text-text-muted">
                    <th className="px-4 py-3 font-medium">{t("common.date")}</th>
                    <th className="px-4 py-3 font-medium">{t("common.description")}</th>
                    <th className="px-4 py-3 font-medium">{t("transaction.category")}</th>
                    <th className="px-4 py-3 text-right font-medium">{t("common.amount")}</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((tx) => (
                    <tr key={tx.id} className="border-b border-border text-sm hover:bg-surface-secondary">
                      <td className="px-4 py-3 text-text-muted">{tx.transaction_date}</td>
                      <td className="px-4 py-3 text-text-primary">{tx.description || tx.vendor_name || "--"}</td>
                      <td className="px-4 py-3 text-text-muted">{tx.category_name || "--"}</td>
                      <td className={`px-4 py-3 text-right font-medium tabular-nums ${tx.type === "income" ? "text-income" : "text-expense"}`}>
                        {tx.type === "income" ? "+" : "-"}{formatVND(tx.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-8 text-center text-sm text-text-muted">{t("common.noData")}</div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
