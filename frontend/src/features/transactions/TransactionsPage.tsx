import { useState } from "react"
import { useTranslation } from "react-i18next"
import { Link, useParams } from "react-router-dom"
import { useTransactions, type TransactionFilters, useDeleteTransaction } from "./hooks"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { formatVND } from "@/lib/money"
import { ListPageShell } from "@/components/ui/ListPageShell"

type SortDir = "asc" | "desc"

export function TransactionsPage() {
  const { businessId } = useParams<{ businessId: string }>()
  const { t } = useTranslation()
  const [page, setPage] = useState(1)
  const [filterType, setFilterType] = useState<string>("")
  const [sortBy, setSortBy] = useState("transaction_date")
  const [sortDir, setSortDir] = useState<SortDir>("desc")
  const deleteTx = useDeleteTransaction(businessId!)

  const filters: TransactionFilters = { page, per_page: 20, type: filterType || undefined, sort_by: sortBy, sort_dir: sortDir }
  const { data, isLoading, isError } = useTransactions(businessId!, filters)

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortDir(sortDir === "asc" ? "desc" : "asc")
    } else {
      setSortBy(field)
      setSortDir("desc")
    }
  }

  const SortIcon = ({ field }: { field: string }) => {
    if (sortBy !== field) return <span className="ml-1 text-text-muted">↕</span>
    return <span className="ml-1">{sortDir === "asc" ? "↑" : "↓"}</span>
  }

  return (
    <ListPageShell
      title={t("transaction.title")}
      isLoading={isLoading}
      isError={isError}
      isEmpty={false}
      headerExtra={
        <Link to={`/app/${businessId}/transactions/new`}>
          <Button>{t("transaction.new")}</Button>
        </Link>
      }
    >
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={filterType}
              onChange={(e) => { setFilterType(e.target.value); setPage(1) }}
              className="h-10 rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="">{t("common.all")}</option>
              <option value="income">{t("transaction.income")}</option>
              <option value="expense">{t("transaction.expense")}</option>
            </select>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border text-left text-sm text-text-muted">
                  <th className="cursor-pointer px-4 py-3 font-medium" onClick={() => handleSort("transaction_date")}>
                    {t("transaction.date")}<SortIcon field="transaction_date" />
                  </th>
                  <th className="px-4 py-3 font-medium">{t("transaction.type")}</th>
                  <th className="px-4 py-3 font-medium">{t("transaction.category")}</th>
                  <th className="px-4 py-3 font-medium">{t("transaction.description")}</th>
                  <th className="cursor-pointer px-4 py-3 text-right font-medium" onClick={() => handleSort("amount")}>
                    {t("transaction.amount")}<SortIcon field="amount" />
                  </th>
                  <th className="px-4 py-3 font-medium">{t("common.status")}</th>
                  <th className="px-4 py-3 font-medium">{t("common.actions")}</th>
                </tr>
              </thead>
              <tbody>
                {data?.items.map((tx) => (
                  <tr key={tx.id} className="border-b border-border text-sm hover:bg-surface-secondary">
                    <td className="px-4 py-3 text-text-primary">{tx.transaction_date}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                        tx.type === "income" ? "bg-income/10 text-income" : "bg-expense/10 text-expense"
                      }`}>
                        {tx.type === "income" ? t("transaction.incomeLabel") : t("transaction.expenseLabel")}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-text-primary">{tx.description || "--"}</td>
                    <td className="px-4 py-3 text-text-muted max-w-[200px] truncate">{tx.description || "--"}</td>
                    <td className={`px-4 py-3 text-right font-medium tabular-nums ${
                      tx.type === "income" ? "text-income" : "text-expense"
                    }`}>
                      {tx.type === "income" ? "+" : "-"}{formatVND(tx.amount)}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center rounded-full bg-pending-bg px-2 py-0.5 text-xs font-medium text-pending-text">
                        {tx.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Link
                          to={`/app/${businessId}/transactions/${tx.id}/edit`}
                          className="text-xs text-brand-600 hover:text-brand-700"
                        >
                          {t("common.edit")}
                        </Link>
                        <button
                          onClick={() => { if (confirm(t("common.confirm") + "?")) deleteTx.mutate(tx.id) }}
                          className="text-xs text-danger hover:opacity-80 cursor-pointer"
                        >
                          {t("common.delete")}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {(!data?.items || data.items.length === 0) && (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center text-sm text-text-muted">
                      {t("common.noData")}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {data && data.pages > 1 && (
            <div className="flex items-center justify-between border-t border-border px-4 py-3 text-sm text-text-muted">
              <span>{t("common.page")} {data.page} {t("common.of")} {data.pages} ({data.total} {t("common.total")})</span>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="rounded-md px-3 py-1 text-sm hover:bg-surface-secondary disabled:opacity-50 cursor-pointer"
                >
                  {t("common.back")}
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(data.pages, p + 1))}
                  disabled={page >= data.pages}
                  className="rounded-md px-3 py-1 text-sm hover:bg-surface-secondary disabled:opacity-50 cursor-pointer"
                >
                  {t("common.next")}
                </button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </ListPageShell>
  )
}
